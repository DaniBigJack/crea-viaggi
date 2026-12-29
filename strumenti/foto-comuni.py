"""Free Flickr pictures with map position, from CommonCatalog on huggingface.co (CC BY 2.0 and CC BY-SA 2.0; very big, read only in small pieces).
Needs huggingface.co and us.aws.cdn.hf.co among the allowed sites, and:  python3 -m venv pv && pv/bin/pip install pyarrow requests pillow

    pv/bin/python strumenti/foto-comuni.py cerca  <folder> name=lat_min,lat_max,lon_min,lon_max [name=...]
    pv/bin/python strumenti/foto-comuni.py prendi <folder> <photoid> [<photoid> ...]

"cerca" reads only the positions of all the files (one to two hours, 1.2 GB of memory; it can be stopped and started again) and writes <folder>/hits.jsonl:
title, author, licence, page, position, size. "prendi" saves <folder>/foto/<photoid>.jpg (longest side at most 1280) with its data in .json.
Then: look at every picture. The position is written by the author and can be a whole town away: the title and the picture decide.
Not together with a model running on the same computer: "prendi" needs up to 1.5 GB more.
"""
import requests,io,threading,time,json,sys,os,collections,concurrent.futures as cf,pyarrow.parquet as pq
L=threading.local()
def s():
    if not hasattr(L,'s'):L.s=requests.Session()
    return L.s
class R(io.RawIOBase):
    """file read by ranges over HTTP"""
    def __init__(f,u):
        f.u=u;f.p=0
        for k in range(5):
            r=s().head(u,allow_redirects=False,timeout=30)
            if r.status_code in(200,302,307):break
            time.sleep(5*(k+1) if r.status_code!=429 else 40)
        f.n=int(r.headers.get('x-linked-size') or r.headers['content-length']);f.d=r.headers.get('location') or u;f.c=[]
    def seekable(f):return True
    def readable(f):return True
    def tell(f):return f.p
    def seek(f,o,w=0):f.p=o if w==0 else f.p+o if w==1 else f.n+o;return f.p
    def get(f,a,b):
        for x,d in f.c:
            if x<=a and b<=x+len(d):return d[a-x:b-x]
        for k in range(5):
            try:
                r=s().get(f.d,headers={'Range':f'bytes={a}-{b-1}'},timeout=60)
                if r.status_code==206:return r.content
            except requests.RequestException:pass
            time.sleep(3*(k+1))
        raise IOError('range')
    def pre(f,a,b):f.c.append((a,f.get(max(a,0),b)))
    def read(f,n=-1):
        if n<0:n=f.n-f.p
        n=min(n,f.n-f.p)
        if n<=0:return b''
        d=f.get(f.p,f.p+n);f.p+=n;return d
    def readinto(f,b):d=f.read(len(b));b[:len(d)]=d;return len(d)
def url(ds,p):return f'https://huggingface.co/datasets/common-canvas/{ds}/resolve/main/{p}'
COL=['photoid','unickname','title','usertags','longitude','latitude','pageurl','licensename','licenseurl','width','height','datetaken']
def cerca(D,BOX):
    fatti=set(open(D+'/fatti.txt').read().split('\n')) if os.path.exists(D+'/fatti.txt') else set();J=[]
    for ds in('commoncatalog-cc-by','commoncatalog-cc-by-sa'):
        for s in requests.get('https://huggingface.co/api/datasets/common-canvas/'+ds,timeout=60).json()['siblings']:
            p=s['rfilename']
            if p.endswith('parquet') and '256-512' not in p and '512-768' not in p and ds+'/'+p not in fatti:J.append((ds,p))
    K=threading.Lock();H=open(D+'/hits.jsonl','a');F=open(D+'/fatti.txt','a');print(len(J),'file da leggere',flush=True)
    def job(x):
        ds,p=x
        try:
            f=R(url(ds,p));f.pre(max(0,f.n-(1<<19)),f.n);q=pq.ParquetFile(f);m=q.metadata;N={m.schema.column(i).path:i for i in range(m.num_columns)};out=[]
            for g in range(m.num_row_groups):
                c=[m.row_group(g).column(N[k]) for k in('longitude','latitude')];st=[k.dictionary_page_offset or k.data_page_offset for k in c]
                f.pre(min(st),max(s+k.total_compressed_size for s,k in zip(st,c)));t=q.read_row_group(g,columns=['latitude','longitude']).to_pydict()
                I=[(i,n) for i,(la,lo) in enumerate(zip(t['latitude'],t['longitude'])) if la is not None for n,B in BOX.items() if B[0]<=la<=B[1] and B[2]<=lo<=B[3]]
                if I:
                    w=q.read_row_group(g,columns=[k for k in COL if k in N])
                    for i,n in I:out.append({**w.slice(i,1).to_pylist()[0],'box':n,'file':ds+'/'+p,'rg':g,'row':i})
            with K:
                for d in out:H.write(json.dumps(d,default=str,ensure_ascii=False)+'\n')
                H.flush();F.write(ds+'/'+p+'\n');F.flush()
        except Exception as e:print('non letto',p,repr(e)[:120],flush=True)
    with cf.ThreadPoolExecutor(20) as x:list(x.map(job,J))
def prendi(D,W):
    from PIL import Image,ImageOps
    os.makedirs(D+'/foto',exist_ok=True);G=collections.defaultdict(dict)
    for l in open(D+'/hits.jsonl'):
        d=json.loads(l);i=str(d['photoid'])
        if i in W:W.discard(i);G[(d['file'],d['rg'])][d['row']]=d
    for (F,g),r in G.items():
        ds,p=F.split('/',1);f=R(url(ds,p));f.pre(max(0,f.n-(1<<19)),f.n);q=pq.ParquetFile(f);m=q.metadata
        c=next(m.row_group(g).column(i) for i in range(m.num_columns) if m.schema.column(i).path=='jpg');a=c.dictionary_page_offset or c.data_page_offset
        f.pre(a,a+c.total_compressed_size);t=q.read_row_group(g,columns=['jpg']).column('jpg')
        for n,d in r.items():
            im=ImageOps.exif_transpose(Image.open(io.BytesIO(t[n].as_py()))).convert('RGB');d['original']=im.size;im.thumbnail((1280,1280))
            im.save(f"{D}/foto/{d['photoid']}.jpg",quality=88);json.dump(d,open(f"{D}/foto/{d['photoid']}.json",'w'),ensure_ascii=False);print(d['photoid'],d['title'],flush=True)
if __name__=='__main__':
    A,D=sys.argv[1:3];os.makedirs(D,exist_ok=True)
    if A=='cerca':cerca(D,{k:tuple(map(float,v.split(','))) for k,v in(x.split('=') for x in sys.argv[3:])})
    else:prendi(D,set(sys.argv[3:]))

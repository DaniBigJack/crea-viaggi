"""Free pictures from two open collections, for places whose pictures we cannot download elsewhere.

1. Google Landmarks v2 (pictures from Wikimedia Commons, longest side 800 px), https://s3.amazonaws.com/google-landmark
   Titles: metadata/train_attribution.csv (id, Commons page, author, licence, title). Look for the place there
   (names also in Vietnamese, French, Spanish...; without accents), then:
       python3 -I strumenti/foto-aperte.py train <folder> <id> <id> ...
   Second half, only CC0 / public domain and without titles: metadata/index_label_to_category.csv (category number),
   metadata/index_image_to_landmark.csv (id, number), then the same with "index". The page has to be found on Commons.
2. Open Images (pictures from Flickr, 1024 px, all CC BY 2.0): titles in
   https://storage.googleapis.com/openimages/2018_04/image_ids_and_rotation.csv (3 GB, read it as a stream), picture at
   https://open-images-dataset.s3.amazonaws.com/<train|validation|test>/<id>.jpg (many are not there: 404).

Then: look at every picture, and read author and licence on its own page before using it.
"""
import sys,re,urllib.request,os,concurrent.futures as cf
A,DIR=sys.argv[1:3];N={'train':500,'index':100}[A]
B='https://s3.amazonaws.com/google-landmark/%s/images_%03d.tar'
def rng(u,a,b):
    r=urllib.request.Request(u,headers={'Range':f'bytes={a}-{b}','User-Agent':'crea-viaggi photo picker'});return urllib.request.urlopen(r,timeout=40).read()
H=re.compile(rb'([0-9a-f]/[0-9a-f]/[0-9a-f]/[0-9a-f]{16}\.jpg)\0{60,}')
def head(u,pos,end):
    d=b'';p=pos
    while p<end:
        d+=rng(u,p,min(p+262143,end-1));m=H.search(d)
        if m and len(d)>=m.start()+512:return m.group(1).decode()[-20:-4],pos+m.start(),int(d[m.start()+124:m.start()+136].strip(b'\0 '),8)
        p=pos+len(d)
    return None
def uno(i):
    import time
    for k in range(4):
        try:return due(i)
        except Exception as e:time.sleep(2*(k+1))
    return i,'errore'
def due(i):
    if os.path.exists(f'{DIR}/{i}.jpg'):return i,'gia'
    t0=int(i[:3],16)*N//4096
    for t in (t0,t0-1,t0+1):
        if not 0<=t<N:continue
        u=B%(A,t);q=urllib.request.Request(u,method='HEAD',headers={'User-Agent':'crea-viaggi photo picker'});n=int(urllib.request.urlopen(q,timeout=40).headers['Content-Length']);lo,hi=0,n
        f=head(u,0,n)
        if f[0]>i:continue
        while lo<hi:
            mid=(lo+hi)//2//512*512;h=head(u,mid,hi)
            if h is None or h[0]>i:
                if hi-lo<2<<20:break
                hi=mid;continue
            if h[0]==i:lo=h[1];break
            lo=h[1]+512
            if hi-lo<2<<20:break
        # last piece: read in order
        p=lo
        for _ in range(60):
            h=head(u,p,n)
            if h is None or h[0]>i:break
            if h[0]==i:
                open(f'{DIR}/{i}.jpg','wb').write(rng(u,h[1]+512,h[1]+511+h[2]));return i,'ok'
            p=h[1]+512+h[2]
    return i,'no'
if __name__=='__main__':
    os.makedirs(DIR,exist_ok=True)
    with cf.ThreadPoolExecutor(4) as x:
        for r in x.map(uno,sys.argv[3:]):print(*r,flush=True)

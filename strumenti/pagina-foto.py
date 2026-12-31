"""One-button page for photos that a program cannot download (Wikimedia answers 429, a site refuses programs).
Daniele opens the page, presses the button, and attaches the zip in the chat (asked by Daniele, 31 December 2026: always do it this way).

    python3 strumenti/pagina-foto.py list.json page.html "Title"

list.json: [["key-1","Name of the place","https://address of the picture"], ...]; the picture in the zip is called key-1.jpg.
Give the first and the second choice of every place. Test with stand-in pictures, then send page.html with SendUserFile.
Works only with sites that let other pages read their pictures (upload.wikimedia.org does); author and licence are read first, on the page of the picture.
Afterwards look at every picture as always. Do not put page.html in the repository.
"""
import json,re,sys,html
H='''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>__T__</title>
<style>body{font:17px/1.5 system-ui,sans-serif;max-width:760px;margin:0 auto;padding:24px 16px;color:#1d2b26;background:#fafaf7}h1{font-size:26px;margin:0 0 8px}button,#z{font:600 18px system-ui;background:#1f6f54;color:#fff;border:0;border-radius:10px;padding:14px 22px;cursor:pointer;display:inline-block;text-decoration:none}button:disabled{opacity:.5}#s{margin:16px 0;font-weight:600}#g{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px}figure{margin:0}img{width:100%;height:110px;object-fit:cover;border-radius:8px;background:#ddd}figcaption{font-size:14px}</style>
<h1>__T__</h1><p>Press the button and wait about a minute. You get one file, <b>photos.zip</b>, in your Downloads. Attach that file in the chat.</p>
<button id="b">Get the photos</button><p id="s" role="status"></p><p id="f"></p><div id="g"></div>
<script>
const P=__P__,$=i=>document.getElementById(i),wait=t=>new Promise(r=>setTimeout(r,t)),PAUSE=window.PAUSE??3000;
const T=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n>>>0});
const crc=d=>{let c=~0;for(const x of d)c=T[(c^x)&255]^(c>>>8);return ~c>>>0};
function zip(F){const out=[],dir=[];let o=0,ds=0;for(const [n,d] of F){const N=new TextEncoder().encode(n),c=crc(d),h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(12,33,true);h.setUint32(14,c,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,N.length,true);
const e=new DataView(new ArrayBuffer(46));e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(14,33,true);e.setUint32(16,c,true);e.setUint32(20,d.length,true);e.setUint32(24,d.length,true);e.setUint16(28,N.length,true);e.setUint32(42,o,true);out.push(h.buffer,N,d);dir.push(e.buffer,N);o+=30+N.length+d.length;ds+=46+N.length}
const z=new DataView(new ArrayBuffer(22));z.setUint32(0,0x06054b50,true);z.setUint16(8,F.length,true);z.setUint16(10,F.length,true);z.setUint32(12,ds,true);z.setUint32(16,o,true);return new Blob([...out,...dir,z.buffer],{type:'application/zip'})}
const ok={};
$('b').onclick=async()=>{$('b').disabled=true;$('f').textContent='';let stop='',bad=0;
for(const [i,[k,n,u]] of P.entries()){if(ok[k])continue;$('s').textContent=`Photo ${i+1} of ${P.length}: ${n}…`;
try{const r=await fetch(u);if(r.status==429){stop='The photo site asks us to slow down. Wait ten minutes, then press the button again.';break}
if(r.ok){const b=await r.blob();ok[k]=new Uint8Array(await b.arrayBuffer());const g=document.createElement('figure'),m=new Image();m.src=URL.createObjectURL(b);m.alt=n;const c=document.createElement('figcaption');c.textContent=n;g.append(m,c);$('g').append(g);bad=0}}catch(e){if(++bad==2){stop='The photo site does not answer. Wait ten minutes, then press the button again.';break}}
await wait(PAUSE)}
const F=P.filter(p=>ok[p[0]]).map(p=>[p[0]+'.jpg',ok[p[0]]]),miss=P.filter(p=>!ok[p[0]]);
if(F.length){const a=document.createElement('a');a.href=URL.createObjectURL(zip(F));a.download='photos.zip';a.click()}
$('s').textContent=stop||(miss.length?`Saved ${F.length} of ${P.length}. Attach the zip anyway.`:`Done: all ${F.length} photos saved. Attach photos.zip in the chat.`);
if(miss.length){$('f').append('Missing, open and save by hand: ');for(const m of miss){const a=document.createElement('a');a.href=m[2];a.target='_blank';a.textContent=m[1];$('f').append(a,' · ')}$('b').textContent='Try the missing ones again';$('b').disabled=false}}
</script></html>'''
if __name__=='__main__':
    if len(sys.argv)!=4: sys.exit(__doc__)
    P=json.load(open(sys.argv[1],encoding='utf-8-sig')); K=[p[0] for p in P]
    if len(set(K))!=len(K): sys.exit('the same key twice')
    for k,n,u in P:
        if not re.fullmatch(r'[a-z0-9-]+',k) or not u.startswith('https://'): sys.exit('wrong line: '+k)
    open(sys.argv[2],'w',encoding='utf-8',newline='').write(H.replace('__T__',html.escape(sys.argv[3])).replace('__P__',json.dumps(P,ensure_ascii=False).replace('<','\\u003c')))
    print(len(P),'pictures')

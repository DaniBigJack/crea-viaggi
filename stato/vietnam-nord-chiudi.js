// chiudi.js <repo>: part A of Vietnam ready for publication (17 pictures: 16 + tran-quoc)
const fs=require('fs'),R=process.argv[2],D=R+'/catalogo/vietnam-nord/';const rd=f=>JSON.parse(fs.readFileSync(D+f)),wr=(f,o)=>fs.writeFileSync(D+f,JSON.stringify(o,null,1)+'\n');
const ph=rd('foto.json').photos,b=rd('blocchi.json'),z=rd('bozze.json'),p=rd('percorsi.json'),c=rd('collegamenti.json');
const out=b.blocks.filter(x=>!ph[x.photo]);b.blocks=b.blocks.filter(x=>ph[x.photo]);
for(const x of out){delete x.photo;x.cost_note=(x.cost_note||'').trim()+' Manca una foto con licenza libera.';x.cost_note=x.cost_note.trim();z.drafts.push(x)}
const ids=new Set(b.blocks.map(x=>x.id));const gone=p.routes.filter(r=>r.days.some(d=>(d.stops||[]).some(s=>s.block&&!ids.has(s.block))));p.routes=p.routes.filter(r=>!gone.includes(r));
const used=new Set(JSON.stringify(p.routes).match(/"link":"[^"]+"/g).map(x=>x.slice(8,-1)));const k=Array.isArray(c.links)?'links':Object.keys(c).find(q=>Array.isArray(c[q]));c[k]=c[k].filter(l=>used.has(l.id));
wr('blocchi.json',b);wr('bozze.json',z);wr('percorsi.json',p);wr('collegamenti.json',c);
const i=R+'/catalogo/indice.json',t=fs.readFileSync(i,'utf8');if(!t.includes('"vietnam-nord"'))fs.writeFileSync(i,t.replace(/("destinations": \[[^\]]*")(\s*\])/,'$1, "vietnam-nord"$2'));
console.log('posti',b.blocks.length,'bozze',z.drafts.length,'viaggi',p.routes.map(r=>r.id),'tolti',gone.map(r=>r.id),k,c[k].length);

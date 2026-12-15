// W2-6: flat icon set in the browser. Palette and canvas icons for all 49 types, computed stroke follows the category token,
// node box rules stay off icon rects, and the PNG export carries the icons with real colours.
const {launch,api,sleep}=require('./lib');const fs=require('fs');
(async()=>{const {b,p,errs,dl}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(300);
 // expected colour per category, read from the live tokens
 await A.ev(()=>{window.__exp={};for(const c of ['client','edge','compute','data','realtime','security','observe']){const s=document.createElement('span');s.style.color='var(--ic-'+c+')';document.body.append(s);__exp[c]=getComputedStyle(s).color;s.remove()}});
 const exp=await A.ev(()=>__exp);t(new Set(Object.values(exp)).size==7&&Object.values(exp).every(v=>/^rgb\(/.test(v)),'7 distinct category colours resolve: '+JSON.stringify(exp));
 const probe=sel=>A.ev(sel=>[...document.querySelectorAll(sel)].map(svg=>{const g=svg.querySelector('g.ico');if(!g)return{bad:'no .ico'};const cat=[...g.classList].find(c=>c.startsWith('k-')).slice(2);const cs=getComputedStyle(g);const bb=g.getBBox();
   const rects=[...g.querySelectorAll('rect')].map(r=>getComputedStyle(r).strokeWidth);
   return{vb:svg.getAttribute('viewBox'),hidden:svg.getAttribute('aria-hidden'),cat,stroke:cs.stroke,col:cs.color,sw:cs.strokeWidth,bb:[bb.x,bb.y,bb.width,bb.height].map(v=>+v.toFixed(1)),rects,grad:/Gradient|url\(#blur\)/.test(svg.innerHTML)}}),sel);
 const judge=(rows,where,n)=>{const bad=rows.filter(r=>r.bad||r.vb!='0 0 24 24'||r.hidden!='true'||r.stroke!=exp[r.cat]||r.grad||r.bb[2]<6||r.bb[3]<6||r.bb[0]<0.5||r.bb[1]<0.5||r.bb[0]+r.bb[2]>23.5||r.bb[1]+r.bb[3]>23.5||r.rects.some(w=>w!='1.75px'));
   t(rows.length==n,where+': '+rows.length+' icons (want '+n+')');t(bad.length==0,where+': viewBox 24, aria-hidden, stroke = category token, inside the 24 grid, no gradient'+(bad.length?' BAD '+JSON.stringify(bad.slice(0,3)):''))};
 for(const [track,n] of [['backend',19],['frontend',30]]){
  await A.ev(tr=>{if(SysDraw.track!==tr)SysDraw.setTrack(tr)},track);await sleep(300);
  judge(await probe('.pi .ic svg'),track+' palette',n);
  // every type on the canvas, in a grid
  await A.ev(()=>{const ks=Object.keys(SysDraw.track=='frontend'?FRONTEND_C:BACKEND_C);build(ks.map((k,i)=>[k,20+(i%5)*200,20+Math.floor(i/5)*90]),[])});await sleep(200);
  judge(await probe('g.node>svg'),track+' canvas',n);
  const box=await A.ev(()=>{const r=document.querySelector('g.node>rect');const cs=getComputedStyle(r);return{sw:cs.strokeWidth,st:cs.stroke}});t(box.sw=='2.5px','node box keeps its 2.5px ink stroke ('+box.sw+')');
 }
 // PNG export: capture the serialised SVG and the canvas pixels
 await A.ev(()=>{const ser=XMLSerializer.prototype.serializeToString;XMLSerializer.prototype.serializeToString=function(n){const s=ser.call(this,n);window.__svg=s;return s};
  const tb=HTMLCanvasElement.prototype.toBlob;HTMLCanvasElement.prototype.toBlob=function(...a){const x=this.getContext('2d');const d=x.getImageData(0,0,this.width,this.height).data;const want=Object.entries(__exp).map(([c,v])=>[c,v.match(/\d+/g).map(Number)]);const hit={};
   for(let i=0;i<d.length;i+=4){if(d[i+3]<200)continue;for(const [c,[r,g,b]] of want)if(Math.abs(d[i]-r)+Math.abs(d[i+1]-g)+Math.abs(d[i+2]-b)<24)hit[c]=(hit[c]||0)+1}window.__px=hit;return tb.apply(this,a)}});
 await A.ev(()=>{P.pro=true;exportPNG()});await sleep(1500);
 const ex=await A.ev(()=>{const doc=new DOMParser().parseFromString(__svg,'image/svg+xml');const ic=[...doc.querySelectorAll('g.node g.ico')];return{nodes:doc.querySelectorAll('g.node').length,icons:ic.length,cols:ic.map(g=>g.getAttribute('color')),cats:ic.map(g=>[...g.classList].find(c=>c.startsWith('k-')).slice(2)),px:window.__px}});
 t(ex.icons==ex.nodes&&ex.nodes==30,'export SVG has one icon per node ('+ex.icons+'/'+ex.nodes+')');
 t(ex.cols.every((c,i)=>c==exp[ex.cats[i]]),'export inlines each icon colour from its category token (no currentColor left to chance)');
 const cats=[...new Set(ex.cats)];t(cats.every(c=>(ex.px||{})[c]>20),'export PNG pixels carry every category colour: '+JSON.stringify(ex.px));
 const files=fs.readdirSync(dl);t(files.some(f=>f.endsWith('.png')&&fs.statSync(dl+'/'+f).size>5000),'PNG downloaded '+files.join(','));
 t(errs.length==0,'no page errors '+errs.join('|'));await b.close()})().catch(e=>{console.log('FAIL slice48 crashed '+e.stack);process.exit(1)});

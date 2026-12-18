// usage: node shots.js <before|after> <outdir> <repo root>   (run from tests/e2e so puppeteer resolves)
const {launch,api,sleep}=require('/workspace/sysdraw/tests/e2e/lib');const {start}=require('/workspace/sysdraw/tests/e2e/serve');
const [,,tag,out,root]=process.argv;const fs=require('fs'),http=require('http'),path=require('path');fs.mkdirSync(out,{recursive:true});
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.pdf':'application/pdf','.xml':'application/xml','.txt':'text/plain'};
const srv=http.createServer((q,s)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(root,u);fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);s.end();return}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});s.end(d)})});
(async()=>{await new Promise(r=>srv.listen(0,r));const BASE='http://localhost:'+srv.address().port+'/';
 for(const [w,h] of [[1440,900],[375,812]]){
  const {b,p}=await launch(BASE);const A=api(p);await p.setViewport({width:w,height:h});
  await A.ev(()=>{localStorage.clear()});await p.reload();await sleep(500);await A.ev(()=>{Onboarding.active&&Onboarding.finish(true)});
  const panel=async()=>{if(w===375){await A.ev(()=>setDrawer('side'));await sleep(500)}};
  const sideShot=async name=>{const el=await p.$('#side');const box=await el.boundingBox();
    if(w===375)await p.screenshot({path:out+'/'+tag+'-'+name+'-'+w+'.png'});
    else await p.screenshot({path:out+'/'+tag+'-'+name+'-'+w+'.png',clip:{x:0,y:0,width:Math.ceil(box.x+box.width+4),height:h}});};
  for(const [id,kind] of [['b3','backend'],['e1','backend-expert'],['fi3','frontend']]){
   await A.ev(id=>{const s=findS(id);if(s.track&&s.track!==curTrack)setTrack(s.track,{keepScenario:true});cur=s;lastRes=null;revealed=new Set();setGraph(s.start);updateHeader();setTab('brief');document.querySelector('#sideBody').scrollTop=0},id);await sleep(300);
   await panel();await sideShot('brief-'+kind+'-'+id);
   await A.ev(()=>{doCheck();document.querySelector('#toasts').innerHTML='';document.querySelector('#sideBody').scrollTop=0});await sleep(400);
   await panel();await sideShot('results-'+kind+'-'+id);
   const m=await A.ev(()=>{const sb=document.querySelector('#sideBody');const h3=[...sb.querySelectorAll('h3')].find(h=>/^Requirements/.test(h.textContent));return h3?Math.round(h3.getBoundingClientRect().top+sb.scrollTop):null});
   console.log(tag,w,id,'Requirements top',m);
  }
  if(tag==='after'){
   await A.ev(()=>{const s=findS('b3');if(s.track&&s.track!==curTrack)setTrack(s.track,{keepScenario:true});cur=s;lastRes=null;setGraph(s.start);updateHeader();setTab('brief');doCheck();document.querySelector('#toasts').innerHTML=''});await sleep(300);
   const ok=await A.ev(()=>{const x=document.querySelector('#readStory');if(!x)return false;x.click();return true});await sleep(1800);
   await p.screenshot({path:out+'/'+tag+'-story-opened-b3-'+w+'.png'});
   console.log(tag,w,'story opened',ok,await A.ev(()=>({open:Reader.open,id:Reader.id,mode:Reader.mode})));
  }
  await b.close();
 }
 srv.close()})();

// usage: node shots.js <before|after> <outdir> <repo root>   (run from tests/e2e so puppeteer resolves)
const {launch,api,sleep}=require('/workspace/sysdraw/tests/e2e/lib');
const [,,tag,out,root]=process.argv;const fs=require('fs'),http=require('http'),path=require('path');fs.mkdirSync(out,{recursive:true});
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.pdf':'application/pdf','.xml':'application/xml','.txt':'text/plain'};
const srv=http.createServer((q,s)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(root,u);fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);s.end();return}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});s.end(d)})});
(async()=>{await new Promise(r=>srv.listen(0,r));const BASE='http://localhost:'+srv.address().port+'/';
 for(const [w,h] of [[1440,900],[375,812]]){
  // frontend campaign
  {const {b,p}=await launch(BASE);const A=api(p);await p.setViewport({width:w,height:h});
   await A.ev(()=>{Onboarding.active&&Onboarding.finish(true);setTrack('frontend');FRONTEND_SCENARIOS.forEach(s=>P.best[s.id]={stars:3,xp:1});showCampaign()});await sleep(600);
   await p.setViewport({width:w,height:w===375?2400:1300});await sleep(400);await p.screenshot({path:out+'/'+tag+'-fe-campaign-'+w+'.png'});await b.close()}
  // key frontend scenarios, with the check run so checklist hints and model show
  {const {b,p}=await launch(BASE);const A=api(p);await p.setViewport({width:w,height:h});
   await A.ev(()=>{Onboarding.active&&Onboarding.finish(true);setTrack('frontend')});
   for(const id of ['fi1','fi2','fa1','fa2']){
    await A.ev(id=>{document.querySelectorAll('#toasts *').forEach(x=>x.remove());openScenario(id,{quiet:true,fromLanding:true});doCheck();document.querySelectorAll('details').forEach(d=>d.open=true)},id);await sleep(500);
    if(w===375){await p.click('#btnPanel').catch(()=>{});await sleep(500)}
    await p.screenshot({path:out+'/'+tag+'-'+id+'-'+w+'.png'});
    if(w===375){await p.keyboard.press('Escape');await sleep(300)}
   }
   // backend b6 checklist hints (shared RL hints)
   await A.ev(()=>{setTrack('backend');openScenario('a6',{quiet:true,fromLanding:true});doCheck();document.querySelectorAll('details').forEach(d=>d.open=true)});await sleep(500);
   if(w===375){await p.click('#btnPanel').catch(()=>{});await sleep(500)}
   await p.screenshot({path:out+'/'+tag+'-a6-hints-'+w+'.png'});
   await b.close()}
  // palettes and inspect for cache
  for(const tr of ['backend','frontend']){
   const {b,p}=await launch(BASE);const A=api(p);await p.setViewport({width:w,height:h});
   await A.ev(tr=>{Onboarding.active&&Onboarding.finish(true);setTrack(tr);freeBuild&&freeBuild()},tr).catch(()=>{});await sleep(400);
   if(w===375){const ok=await A.ev(()=>{const b=[...document.querySelectorAll('button')].find(x=>/parts|components|palette/i.test(x.getAttribute('aria-label')||x.textContent));if(b){b.click();return b.getAttribute('aria-label')||b.textContent}return null});console.log(w,tr,'drawer',ok);await sleep(500)}
   await p.screenshot({path:out+'/'+tag+'-palette-'+tr+'-'+w+'.png'});
   if(tr==='backend'){await A.ev(()=>{inspect('cache')});await sleep(400);
    if(w===375){await p.click('#btnPanel').catch(()=>{});await sleep(500)}
    await p.screenshot({path:out+'/'+tag+'-inspect-cache-'+w+'.png'});}
   await b.close()}
  // landing demo, both states
  {const {b,p}=await launch(BASE,{landing:true});const A=api(p);await p.setViewport({width:w,height:h});await sleep(800);
   for(const st of ['fix','problem']){
    await A.ev(st=>{Landing.setState(st);document.querySelector('#lCanvas').scrollIntoView({block:'center'})},st);await sleep(2500);
    const el=await p.$('#lCanvas');const box=await el.boundingBox();
    await p.screenshot({path:out+'/'+tag+'-landing-'+st+'-'+w+'.png',clip:{x:Math.max(0,box.x-10),y:Math.max(0,box.y-10),width:Math.min(w,box.width+20),height:box.height+20}});
   }
   await b.close()}
 }
 srv.close()})();

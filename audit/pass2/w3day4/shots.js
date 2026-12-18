// usage: node shots.js <before|after> <outdir> <repo root>   (run from tests/e2e so puppeteer resolves)
const {launch,api,sleep}=require('/workspace/sysdraw/tests/e2e/lib');
const [,,tag,out,root]=process.argv;const fs=require('fs'),http=require('http'),path=require('path');fs.mkdirSync(out,{recursive:true});
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.pdf':'application/pdf','.xml':'application/xml','.txt':'text/plain'};
const srv=http.createServer((q,s)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(root,u);fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);s.end();return}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});s.end(d)})});
(async()=>{await new Promise(r=>srv.listen(0,r));const BASE='http://localhost:'+srv.address().port+'/';
 for(const [w,h] of [[1440,900],[375,812]]){
  const shot=async(p,name)=>p.screenshot({path:out+'/'+tag+'-'+name+'-'+w+'.png'});
  const panel=async p=>{if(w===375){await p.click('#btnPanel').catch(()=>{});await sleep(500)}};
  {const {b,p}=await launch(BASE,{landing:true});const A=api(p);await p.setViewport({width:w,height:h});await sleep(800);
   for(const st of ['problem','fix']){await A.ev(st=>{Landing.setState(st);document.querySelector('#lDemo').scrollIntoView({block:'center'})},st);await sleep(2500);
    const el=await p.$('#lDemo');const box=await el.boundingBox();
    await p.screenshot({path:out+'/'+tag+'-landing-'+st+'-'+w+'.png',clip:{x:Math.max(0,box.x-10),y:Math.max(0,box.y-10),width:Math.min(w,box.width+20),height:box.height+20}});}
   await b.close()}
  {const {b,p}=await launch(BASE);const A=api(p);await p.setViewport({width:w,height:h});
   await A.ev(()=>{Onboarding.active&&Onboarding.finish(true);P.best.b1={stars:3,xp:1};showCampaign()});await sleep(600);await shot(p,'campaign');await p.keyboard.press('Escape');await sleep(300);
   await A.ev(()=>{const d=dailyScenario();openScenario(d.id,{quiet:true});document.querySelectorAll('details').forEach(x=>x.open=true)});await sleep(500);await panel(p);await shot(p,'daily-learnfirst');
   if(w===375){await p.keyboard.press('Escape');await sleep(300)}
   await A.ev(()=>{openScenario('b1',{quiet:true});document.querySelector('#toasts').innerHTML='';hintBtn()});await sleep(400);
   if(w===375){await p.keyboard.press('Escape');await sleep(300)}
   await shot(p,'hint-toast');
   await A.ev(()=>{document.querySelector('#toasts').innerHTML='';saveDesign()});await sleep(400);await shot(p,'save-toast');
   await A.ev(()=>{document.querySelector('#toasts').innerHTML='';showCampaign();openScenario('b4')});await sleep(400);await p.keyboard.press('Escape');await sleep(300);await shot(p,'locked-toast');
   await A.ev(()=>{document.querySelector('#toasts').innerHTML='';document.querySelector('.dd>button').click()});await sleep(300);await shot(p,'file-menu');
   await A.ev(()=>{document.body.click();openScenario('b1',{quiet:true});build([['client',40,180],['server',300,180]],[[1,2]]);clearCanvas()});await sleep(400);await shot(p,'clear-confirm');
   await p.keyboard.press('Escape');await sleep(300);
   await A.ev(()=>{build([['client',40,180],['server',300,180]],[[1,2]]);resetDesign()});await sleep(400);await shot(p,'reset-confirm');
   await p.keyboard.press('Escape');await sleep(300);
   await A.ev(()=>{showProfile();window.__c=window.confirm;window.confirm=m=>{window.__msg=m;return false}});
   await A.ev(()=>{[...document.querySelectorAll('#mbox button')].find(x=>x.textContent.trim()=='Reset progress').click()});await sleep(300);await shot(p,'profile');
   console.log(w,'profile confirm:',await A.ev(()=>window.__msg));await A.ev(()=>{window.confirm=window.__c;closeModal()});
   await A.ev(()=>{freeBuild()});await sleep(400);await panel(p);await shot(p,'free-build');
   await b.close()}
  {const {b,p}=await launch(BASE,{keepTour:true});const A=api(p);await p.setViewport({width:w,height:h});
   await A.ev(()=>{Onboarding.start(true);Onboarding.go(1)});await sleep(600);await shot(p,'coach-step2');await b.close()}
 }
 srv.close()})();

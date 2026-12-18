// usage: node shots.js <before|after> <outdir>   (run from tests/e2e so puppeteer resolves)
const {launch,api,sleep}=require('/workspace/sysdraw/tests/e2e/lib');const {start}=require('/workspace/sysdraw/tests/e2e/serve');
const [,,tag,out]=process.argv;const fs=require('fs');fs.mkdirSync(out,{recursive:true});
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';
 for(const [w,h] of [[1440,900],[375,812]]){
  const {b,p}=await launch(BASE);const A=api(p);await p.setViewport({width:w,height:h});await A.ev(()=>{CONFIG.LIVE_TIERS.includes('Expert')||CONFIG.LIVE_TIERS.push('Expert')});
  await A.ev(()=>{Onboarding.active&&Onboarding.finish(true);BACKEND_SCENARIOS.forEach(s=>P.best[s.id]={stars:3,xp:1});showCampaign()});await sleep(600);
  await p.setViewport({width:w,height:w===375?2600:1500});await sleep(400);await p.screenshot({path:out+'/'+tag+'-campaign-'+w+'.png'});await p.setViewport({width:w,height:h});
  for(const id of ['b2','i3','a1','e2']){
   await A.ev(()=>{document.querySelectorAll('#toasts *').forEach(x=>x.remove())});await A.ev(id=>{openScenario(id,{quiet:true,fromLanding:true});document.querySelectorAll('details').forEach(d=>d.open=true)},id);await sleep(500);
   const side=await p.$('#side')||await p.$('aside');
   if(w===375){await p.click('#btnPanel');await sleep(500)}
   await p.screenshot({path:out+'/'+tag+'-'+id+'-'+w+'.png'});
  }
  await b.close()}
 srv.close()})();

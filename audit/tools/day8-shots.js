// Day 8 before/after screenshots: app (empty + part selected), File menu open, at 375 / 768 / 820 / 1024 / 1440.
// usage: NODE_PATH=/workspace/audit-tools/node_modules node audit/tools/day8-shots.js <outdir> <port>
const {chromium}=require('playwright-core');const path=require('path'),fs=require('fs');
const OUT=path.resolve(process.argv[2]||'.'),PORT=process.argv[3]||'8780',BASE=`http://localhost:${PORT}/`;fs.mkdirSync(OUT,{recursive:true});
const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const R={};
for(const [w,h] of [[375,812],[768,1024],[820,1180],[1024,768],[1440,900]]){const c=await b.newContext({viewport:{width:w,height:h},hasTouch:w<=900,isMobile:w<=900});const p=await c.newPage();
 await p.goto(BASE+'?app=1');await p.waitForFunction(()=>typeof SysDraw=='object');await p.evaluate(()=>localStorage.clear());await p.goto(BASE+'?app=1');await p.waitForFunction(()=>typeof SysDraw=='object');await sl(500);
 await p.evaluate(()=>{if(Onboarding.active)Onboarding.finish(true);document.body.classList.add('nofx');openScenario('b1',{quiet:true});build([['client',20,120],['server',230,120],['sql',440,120]],[[1,2],[2,3]]);if(document.body.hasAttribute('data-drawer'))setDrawer('')});await sl(300);
 const m=await p.evaluate(()=>{const r=document.querySelector('#wrap').getBoundingClientRect();return{wrapW:Math.round(r.width),docW:document.documentElement.scrollWidth,vw:innerWidth}});
 await p.screenshot({path:path.join(OUT,`app-${w}.png`)});
 // File menu
 await p.evaluate(()=>{const d=document.querySelector('.dd>button');d.click()});await sl(300);
 const fm=await p.evaluate(()=>{const items=[...document.querySelectorAll('.ddm button')].map(e=>{const r=e.getBoundingClientRect();const t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return{id:e.id,on:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&!!(t&&e.contains(t))}});return{open:document.querySelector('.dd').classList.contains('open'),items:items.length,onScreen:items.filter(i=>i.on).length,offIds:items.filter(i=>!i.on).map(i=>i.id)}});
 await p.screenshot({path:path.join(OUT,`file-menu-${w}.png`)});
 R[w]={...m,fileMenu:fm};await c.close()}
fs.writeFileSync(path.join(OUT,'shots.json'),JSON.stringify(R,null,1));console.log(JSON.stringify(R));await b.close()})();

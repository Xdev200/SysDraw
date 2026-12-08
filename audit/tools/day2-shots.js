// Day 2 before/after screenshots: canvas toolbar, Clear click, mobile canvas. usage: node day2-shots.js <port> <outdir> <before|after>
const {chromium}=require('playwright-core');const path=require('path');const fs=require('fs');
(async()=>{const [port,out,mode]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});const sl=ms=>new Promise(r=>setTimeout(r,ms));
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
for(const [name,w,h] of [['1440',1440,900],['768',768,900],['375',375,800]]){
 const p=await (await b.newContext({viewport:{width:w,height:h}})).newPage();await p.goto(`http://localhost:${port}/?app=1`);await p.waitForFunction(()=>typeof SysDraw=='object');
 await p.evaluate(()=>{localStorage.clear()});await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sl(400);
 await p.evaluate(()=>{Onboarding.active&&Onboarding.finish(true);document.body.classList.add('nofx');openScenario('b1');build([['client',30,120],['server',260,120],['sql',480,120]],[[1,2],[2,3]]);if(typeof touch=='function')touch();document.getElementById('toasts').innerHTML=''});
 await sl(700);await p.screenshot({path:path.join(out,`canvas-${name}.png`)});
 if(name=='1440'){await p.evaluate(()=>document.querySelector('#clr').click());await sl(400);await p.screenshot({path:path.join(out,mode=='before'?'clear-click-1440.png':'clear-confirm-1440.png')});
  console.log(mode,JSON.stringify(await p.evaluate(()=>({nodes:SysDraw.graph.nodes.length,dialog:document.querySelector('#modal').classList.contains('on')}))))}
 await p.context().close()}
await b.close()})();

// Pass 2 Day 2 checks: #selftest, axe on the Pass 1 screens, plus canvas screenshots.
// usage: NODE_PATH=/workspace/audit-tools/node_modules node audit/tools/day2.js <outdir> <before|after>   (serve.js on :8765)
const {chromium}=require('playwright-core');const fs=require('fs');const path=require('path');
const OUT=path.resolve(process.argv[2]||'.');const MODE=process.argv[3]||'after';fs.mkdirSync(OUT,{recursive:true});
const BASE='http://localhost:8765/';const axeSrc=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const sl=ms=>new Promise(r=>setTimeout(r,ms));const R={};
const ready=p=>p.waitForFunction(()=>typeof SysDraw=='object');
const app=async p=>{await p.goto(BASE+'?app=1');await ready(p);await sl(500);await p.evaluate(()=>Onboarding.active&&Onboarding.finish(true))};
async function axe(p){await p.addScriptTag({content:axeSrc});return p.evaluate(async()=>(await axe.run(document,{resultTypes:['violations']})).violations.map(v=>[v.id,v.nodes.length]))}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:1440,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(BASE+'?app=1#selftest');await p.waitForSelector('#selftest',{timeout:30000});
R.selftest=await p.evaluate(()=>{const l=document.querySelector('#selftest').textContent.split('\n');return{pass:l.filter(x=>/^PASS/.test(x)).length,fail:l.filter(x=>/^FAIL/.test(x)),title:document.title}});
const screens={landing:async()=>{await p.goto(BASE);await sl(1500)},appFirst:async()=>{await app(p)},
 canvas:async()=>{await app(p);await p.evaluate(()=>{document.body.classList.add('nofx');SysDraw.openScenario('b2');build([['client',40,180],['lb',260,180],['server',480,100],['server',480,260],['sql',720,180]],[[1,2],[2,3],[2,4],[3,5],[4,5]])})},
 checkResult:async()=>{await app(p);await p.evaluate(()=>{document.body.classList.add('nofx');SysDraw.openScenario('b1');build([['client',40,180],['server',300,180]],[[1,2]]);doCheck()})},
 campaign:async()=>{await app(p);await p.evaluate(()=>showCampaign())},learn:async()=>{await app(p);await p.evaluate(()=>showLearn())},
 reader:async()=>{await app(p);await p.evaluate(()=>openTopic('load-balancer'));await sl(400)},profile:async()=>{await app(p);await p.evaluate(()=>showProfile())},
 inspect:async()=>{await app(p);await p.evaluate(()=>inspect('lb'))}};
R.axe={};for(const [k,f] of Object.entries(screens)){await p.goto(BASE+'?app=1');await ready(p);await p.evaluate(()=>localStorage.clear());await f();await sl(300);
 if(k=='canvas')await p.screenshot({path:path.join(OUT,'canvas.png')});
 const v=await axe(p);R.axe[k]={violations:v.length,nodes:v.reduce((a,x)=>a+x[1],0),rules:Object.fromEntries(v)}}
// clear-canvas click: what does the user see?
await screens.canvas();await p.evaluate(()=>{document.querySelector('.dd>button').click()});await p.click('#clr');await sl(400);
R.afterClear={nodes:await p.evaluate(()=>SysDraw.graph.nodes.length),modalOn:await p.evaluate(()=>document.querySelector('#modal').classList.contains('on'))};
await p.screenshot({path:path.join(OUT,MODE=='before'?'clear-click.png':'clear-confirm.png')});
R.errors=errs;fs.writeFileSync(path.join(OUT,'checks.json'),JSON.stringify(R,null,1));
console.log(JSON.stringify({selftest:{pass:R.selftest.pass,fail:R.selftest.fail.length},axe:Object.fromEntries(Object.entries(R.axe).map(([k,v])=>[k,v.violations+'v/'+v.nodes+'n'])),afterClear:R.afterClear,errors:errs.length}));
await b.close()})();

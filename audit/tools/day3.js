// Pass 2 Day 3 checks: #selftest, axe on the Pass 1 screens (+ empty canvas), panel measurements, Check feedback, screenshots at 1440/768/375.
// usage: NODE_PATH=/workspace/audit-tools/node_modules node audit/tools/day3.js <outdir> <port>
const {chromium}=require('playwright-core');const fs=require('fs');const path=require('path');
const OUT=path.resolve(process.argv[2]||'.');const PORT=process.argv[3]||'8765';fs.mkdirSync(OUT,{recursive:true});
const BASE=`http://localhost:${PORT}/`;const axeSrc=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const sl=ms=>new Promise(r=>setTimeout(r,ms));const R={};
const ready=p=>p.waitForFunction(()=>typeof SysDraw=='object');
const fresh=async(p,hash='')=>{await p.goto(BASE+'?app=1'+hash);await ready(p);await p.evaluate(()=>localStorage.clear());await p.goto(BASE+'?app=1'+hash);await ready(p);await sl(400);await p.evaluate(()=>{Onboarding.active&&Onboarding.finish(true);document.body.classList.add('nofx')});await sl(100)};
async function axe(p){await p.addScriptTag({content:axeSrc});return p.evaluate(async()=>(await axe.run(document,{resultTypes:['violations']})).violations.map(v=>[v.id,v.nodes.length]))}
const partial=()=>{openScenario('b1');build([['client',40,180],['server',300,180],['sql',560,180]],[[1,2]]);document.getElementById('toasts').innerHTML='';doCheck()};
const zero=()=>{openScenario('b1');build([['client',40,180],['server',300,180]],[[1,2]]);document.getElementById('toasts').innerHTML='';doCheck()};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:1440,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(BASE+'?app=1#selftest');await p.waitForSelector('#selftest',{timeout:30000});
R.selftest=await p.evaluate(()=>{const l=document.querySelector('#selftest').textContent.split('\n');return{pass:l.filter(x=>/^PASS/.test(x)).length,fail:l.filter(x=>/^FAIL/.test(x)),title:document.title}});
// axe
const screens={landing:async()=>{await p.goto(BASE);await sl(1500)},appFirst:async()=>{await fresh(p)},
 emptyCanvas:async()=>{await fresh(p);await p.evaluate(()=>{openScenario('b1');setGraph()})},
 checkResult:async()=>{await fresh(p);await p.evaluate(partial);await sl(200)},
 campaign:async()=>{await fresh(p);await p.evaluate(()=>showCampaign())},learn:async()=>{await fresh(p);await p.evaluate(()=>showLearn())},
 reader:async()=>{await fresh(p);await p.evaluate(()=>openTopic('load-balancer'));await sl(400)},profile:async()=>{await fresh(p);await p.evaluate(()=>showProfile())},
 inspect:async()=>{await fresh(p);await p.evaluate(()=>inspect('lb'))}};
R.axe={};for(const [k,f] of Object.entries(screens)){await f();await sl(300);const v=await axe(p);R.axe[k]={violations:v.length,nodes:v.reduce((a,x)=>a+x[1],0),rules:Object.fromEntries(v)}}
// measurements at 1440x900, b1, fresh profile
await fresh(p);
R.panel=await p.evaluate(()=>{const sb=document.querySelector('#sideBody'),hs=[...sb.querySelectorAll('h3')],req=hs.find(h=>/^Requirements/i.test(h.textContent)),ln=sb.querySelector('details.learn'),tops=h=>h?Math.round(h.getBoundingClientRect().top):null;
 return{reqTop:tops(req),learnTop:tops(ln),learnOpen:ln?ln.open:null,ruleRowsBeforeCheck:sb.querySelectorAll('.rule').length,gradedChecks:scenarioRules(cur).length,reqBullets:sb.querySelectorAll('ul.req li').length,aff:sb.querySelectorAll('.aff').length,viewportH:innerHeight}});
R.empty=await p.evaluate(()=>{setGraph();return{emptyState:!!document.querySelector('.empty-state:not([hidden])'),tip:document.querySelector('.tip').innerText}});
await p.evaluate(()=>{addNode('client',100,100)});R.empty.afterFirstNode=await p.evaluate(()=>!!document.querySelector('.empty-state:not([hidden])'));
// partial Check feedback (b1 client -> server only)
await fresh(p);await p.evaluate(partial);await sl(250);
R.partial=await p.evaluate(()=>({stars:lastRes.stars,toasts:[...document.querySelectorAll('#toasts .toast')].map(t=>t.innerText.replace(/\n/g,' | ')),score:document.querySelector('#sideBody .score')?.innerText||null,rows:document.querySelectorAll('#sideBody .rule').length}));
await fresh(p);await p.evaluate(()=>{openScenario('b1');build([['client',40,180],['server',300,180],['sql',560,180]],[[1,2]]);document.getElementById('toasts').innerHTML='';lastRes=null;window.__max=0;new MutationObserver(()=>{__max=Math.max(__max,document.querySelectorAll('#toasts .toast').length)}).observe(document.getElementById('toasts'),{childList:true});doCheck()});await sl(1200);
R.partial.maxToastsAtOnce=await p.evaluate(()=>__max);
await fresh(p);await p.evaluate(zero);await sl(250);R.zero=await p.evaluate(()=>({stars:lastRes.stars,toasts:[...document.querySelectorAll('#toasts .toast')].map(t=>t.innerText.replace(/\n/g,' | ')),score:document.querySelector('#sideBody .score')?.innerText||null}));
// 3-star solve toasts
await fresh(p);await p.evaluate(()=>{openScenario('b1');build([['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]]);document.getElementById('toasts').innerHTML='';window.__max=0;new MutationObserver(()=>{__max=Math.max(__max,document.querySelectorAll('#toasts .toast').length)}).observe(document.getElementById('toasts'),{childList:true});doCheck()});await sl(1200);
R.solved=await p.evaluate(()=>({stars:lastRes.stars,maxToastsAtOnce:__max}));
// accuracy facts
R.accuracy=await p.evaluate(()=>{const gg=(ts,es)=>({nodes:ts.map((t,i)=>({id:i+1,t,x:0,y:0})),edges:es.map(([a,c])=>({a,b:c}))});const rep=RL.replica;
 return{serverReplicaPasses:rep.test(gg(['server','replica'],[[1,2]])),dbReplicaPasses:rep.test(gg(['sql','replica'],[[1,2]])),replicaHint:rep.hint,queueLabel:BACKEND_C.queue[1],a1ModelHasShock:/shock absorber/.test(findS('a1').model),a1Model:findS('a1').model.slice(150,330)}});
// screenshots
for(const [name,w,h] of [['1440',1440,900],['768',768,900],['375',375,800]]){
 const pg=await (await b.newContext({viewport:{width:w,height:h}})).newPage();
 await fresh(pg);await pg.evaluate(()=>{openScenario('b1')});await sl(300);await pg.screenshot({path:path.join(OUT,`panel-first-load-${name}.png`)});
 await pg.evaluate(()=>{setGraph()});await sl(300);await pg.screenshot({path:path.join(OUT,`empty-canvas-${name}.png`)});
 await pg.evaluate(partial);await sl(350);await pg.screenshot({path:path.join(OUT,`partial-check-${name}.png`)});
 await pg.context().close()}
R.errors=errs;fs.writeFileSync(path.join(OUT,'checks.json'),JSON.stringify(R,null,1));
console.log(JSON.stringify({selftest:{pass:R.selftest.pass,fail:R.selftest.fail.length},axe:Object.fromEntries(Object.entries(R.axe).map(([k,v])=>[k,v.violations+'v/'+v.nodes+'n'])),panel:R.panel,empty:R.empty,partial:R.partial,zero:R.zero,solved:R.solved,accuracy:R.accuracy,errors:errs.length},null,1));
await b.close()})();

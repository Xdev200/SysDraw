// Pass 2 Day 1 checks: selftest, axe on the Pass 1 screens, kitchen-sink grading on all 39 scenarios,
// b1 partial, reference solutions, affiliate scan, and the Learn-first screenshot (b1 results shot: b1shot.js).
// usage: node audit/tools/day1.js <outdir>   (needs tests/e2e/serve.js on :8765; run from /workspace/audit-tools for deps)
const {chromium}=require('playwright-core');const fs=require('fs');const path=require('path');
const OUT=path.resolve(process.argv[2]||'.');fs.mkdirSync(OUT,{recursive:true});
const BASE='http://localhost:8765/';const axeSrc=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const SOL=require(path.join(__dirname,'../../tests/e2e/solutions.js'));
const sl=ms=>new Promise(r=>setTimeout(r,ms));const R={};
const ready=p=>p.waitForFunction(()=>typeof SysDraw=='object');
const app=async p=>{await p.goto(BASE+'?app=1');await ready(p);await sl(500);await p.evaluate(()=>Onboarding.active&&Onboarding.finish(true))};
async function axe(p){await p.addScriptTag({content:axeSrc});return p.evaluate(async()=>(await axe.run(document,{resultTypes:['violations']})).violations.map(v=>[v.id,v.nodes.length]))}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:1440,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
// selftest
await p.goto(BASE+'?app=1#selftest');await p.waitForSelector('#selftest',{timeout:30000});
R.selftest=await p.evaluate(()=>{const l=document.querySelector('#selftest').textContent.split('\n');return{pass:l.filter(x=>/^PASS/.test(x)).length,fail:l.filter(x=>/^FAIL/.test(x)),title:document.title}});
// axe on the Pass 1 screens
const screens={landing:async()=>{await p.goto(BASE);await sl(1500)},appFirst:async()=>{await app(p)},
 checkResult:async()=>{await app(p);await p.evaluate(()=>{document.body.classList.add('nofx');SysDraw.openScenario('b1');build([['client',40,180],['server',300,180]],[[1,2]]);doCheck()})},
 campaign:async()=>{await app(p);await p.evaluate(()=>showCampaign())},learn:async()=>{await app(p);await p.evaluate(()=>showLearn())},
 reader:async()=>{await app(p);await p.evaluate(()=>openTopic('load-balancer'));await sl(400)},profile:async()=>{await app(p);await p.evaluate(()=>showProfile())},
 inspect:async()=>{await app(p);await p.evaluate(()=>inspect('lb'))}};
R.axe={};for(const [k,f] of Object.entries(screens)){await p.goto(BASE+'?app=1');await ready(p);await p.evaluate(()=>localStorage.clear());await f();await sl(300);
 const v=await axe(p);R.axe[k]={violations:v.length,nodes:v.reduce((a,x)=>a+x[1],0),rules:Object.fromEntries(v)};}
// grading + affiliates
await app(p);
R.grading=await p.evaluate(sol=>{const sink=types=>{const nodes=types.map((t,i)=>({id:i+1,t,x:0,y:0})),edges=[];nodes.forEach(a=>nodes.forEach(c=>{if(a!=c)edges.push({a:a.id,b:c.id})}));return{nodes,edges}};
 const all=[...BACKEND_SCENARIOS,...FRONTEND_SCENARIOS];const fail=r=>r.rs.filter(x=>!x.ok).map(x=>x.label);
 const ks=all.map(s=>{const r=grade(s,sink(Object.keys(s.track=='frontend'?FRONTEND_C:BACKEND_C)));return[s.id,r.pct,r.stars,fail(r)]});
 const g=(ts,es)=>({nodes:ts.map((t,i)=>({id:i+1,t,x:i*200,y:0})),edges:es.map(([a,c])=>({a,b:c}))});
 const b1p=grade(findS('b1'),g(['client','server'],[[1,2]]));
 const sols=[...Object.entries(sol).map(([id,[ts,es]])=>[id,grade(findS(id),g(ts,es))]),...Object.entries(FRONTEND_SOLUTIONS).map(([id,s])=>[id,grade(findS(id),g(s.nodes.map(n=>n[0]),s.edges))])].map(([id,r])=>[id,r.stars,fail(r)]);
 const affHits=all.filter(s=>/class=aff|placeholder/i.test(learnHTML(s))).map(s=>s.id);
 return{n:all.length,ks,ksMaxStars:Math.max(...ks.map(x=>x[2])),ks3:ks.filter(x=>x[2]==3).length,ksLe1:ks.filter(x=>x[2]<=1).length,
  b1partial:{pct:b1p.pct,stars:b1p.stars,failed:fail(b1p)},solutions:sols,sol3:sols.filter(x=>x[1]==3).length,solN:sols.length,
  affiliates:(CONFIG.AFFILIATES||[]).length,affLearnHits:affHits,affResults:/class=aff|placeholder/i.test(affiliateHTML('results'))}},SOL);
// DOM scan: Learn first + results for b1, then Learn-first screenshot
await p.evaluate(()=>{SysDraw.openScenario('b1')});await sl(300);
R.dom={learnAff:await p.evaluate(()=>document.querySelectorAll('.aff').length),learnPlaceholder:await p.evaluate(()=>/placeholder/i.test(document.body.innerText))};
const lf=await p.$('details.learn');if(lf)await lf.screenshot({path:path.join(OUT,'learn-first.png')});await p.screenshot({path:path.join(OUT,'learn-first-full.png')});
await p.evaluate(()=>{build([['client',40,180],['server',300,180]],[[1,2]]);doCheck()});await sl(300);
R.dom.resultsAff=await p.evaluate(()=>document.querySelectorAll('.aff').length);R.dom.resultsPlaceholder=await p.evaluate(()=>/placeholder/i.test(document.body.innerText));
R.errors=errs;fs.writeFileSync(path.join(OUT,'checks.json'),JSON.stringify(R,null,1));
const G=R.grading;console.log(JSON.stringify({selftest:{pass:R.selftest.pass,fail:R.selftest.fail.length},axe:Object.fromEntries(Object.entries(R.axe).map(([k,v])=>[k,v.violations+'v/'+v.nodes+'n'])),
 ks:{n:G.n,max:G.ksMaxStars,threeStar:G.ks3,le1:G.ksLe1},b1partial:G.b1partial,solutions:G.sol3+'/'+G.solN,affiliates:G.affiliates,affLearnHits:G.affLearnHits.length,affResults:G.affResults,dom:R.dom,errors:errs.length}));
await b.close()})();

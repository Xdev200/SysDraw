// Pass 2 Day 7 (week wrap-up): the same measurements on any build, served through the Day 7 comparison server (same server for Day 0 and HEAD).
// Sections: selftest, axe on all screens (impact), kitchen-sink grading + reference solutions, 375/768 canvas width, keyboard-only b1 build,
// payload (requests and bytes, compressed and plain), LCP, screenshots of key screens at 1440/768/375.
// usage: NODE_PATH=/workspace/audit-tools/node_modules node audit/tools/day7.js <outdir> <label> <portCompressed> <portPlain>
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
const OUT=path.resolve(process.argv[2]||'.'),LABEL=process.argv[3]||'build',PC=process.argv[4]||'8775',PP=process.argv[5]||'8777';fs.mkdirSync(OUT,{recursive:true});
const BASE=`http://localhost:${PC}/`;const axeSrc=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const SOL=require(path.join(__dirname,'../../tests/e2e/solutions.js'));
const sl=ms=>new Promise(r=>setTimeout(r,ms));const R={label:LABEL};
const ready=p=>p.waitForFunction(()=>typeof SysDraw=='object');
const VP={'1440':[1440,900],'768':[768,1024],'375':[375,812]};
async function ctx(b,w=1440,h=900,o={}){return b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,...o})}
async function app(p,url=BASE){await p.goto(url+'?app=1');await ready(p);await p.evaluate(()=>localStorage.clear());await p.goto(url+'?app=1');await ready(p);await sl(500);await p.evaluate(()=>{if(typeof Onboarding!='undefined'&&Onboarding.active)Onboarding.finish(true);document.body.classList.add('nofx')});await sl(200)}
async function axe(p){await p.addScriptTag({content:axeSrc});return p.evaluate(async()=>(await axe.run(document,{resultTypes:['violations']})).violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.length})))}
const shot=async(p,name)=>p.screenshot({path:path.join(OUT,`${LABEL}-${name}.png`)});
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});const errs=[];
// ---- selftest + axe on all screens (1440) ----
{const c=await ctx(b);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto(BASE+'?app=1#selftest');await p.waitForSelector('#selftest',{timeout:30000});
 R.selftest=await p.evaluate(()=>{const l=document.querySelector('#selftest').textContent.split('\n');return{pass:l.filter(x=>/^PASS/.test(x)).length,fail:l.filter(x=>/^FAIL/.test(x)).length}});
 const screens={
  landing:async()=>{await p.goto(BASE);await sl(1500)},
  appFirst:async()=>{await app(p)},
  emptyCanvas:async()=>{await app(p);await p.evaluate(()=>openScenario('b1',{quiet:true}))},
  checkResult:async()=>{await app(p);await p.evaluate(()=>{openScenario('b1',{quiet:true});build([['client',40,180],['server',300,180]],[[1,2]]);doCheck()})},
  campaign:async()=>{await app(p);await p.evaluate(()=>showCampaign())},
  learn:async()=>{await app(p);await p.evaluate(()=>showLearn())},
  reader:async()=>{await app(p);await p.evaluate(()=>openTopic('load-balancer'));await sl(1500)},
  profile:async()=>{await app(p);await p.evaluate(()=>showProfile())},
  inspect:async()=>{await app(p);await p.evaluate(()=>inspect('lb'))}};
 R.axe={};for(const [k,f] of Object.entries(screens)){await f();await sl(400);
  const v=await axe(p);const serious=v.filter(x=>x.impact=='serious'||x.impact=='critical');
  R.axe[k]={violations:v.length,nodes:v.reduce((a,x)=>a+x.nodes,0),seriousNodes:serious.reduce((a,x)=>a+x.nodes,0),rules:v.map(x=>`${x.id}:${x.impact}:${x.nodes}`)};
  if(k=='campaign'||k=='profile')await shot(p,k+'-1440')}
 // ---- grading: kitchen sink and reference solutions ----
 await app(p);
 R.grading=await p.evaluate(sol=>{const sink=types=>{const nodes=types.map((t,i)=>({id:i+1,t,x:0,y:0})),edges=[];nodes.forEach(a=>nodes.forEach(c=>{if(a!=c)edges.push({a:a.id,b:c.id})}));return{nodes,edges}};
  const all=[...BACKEND_SCENARIOS,...FRONTEND_SCENARIOS];
  const ks=all.map(s=>{const r=grade(s,sink(Object.keys(s.track=='frontend'?FRONTEND_C:BACKEND_C)));return[s.id,r.pct,r.stars]});
  const sols=Object.entries(sol).map(([id,[ts,es]])=>{const s=all.find(x=>x.id==id);const g={nodes:ts.map((t,i)=>({id:i+1,t,x:i*200,y:0})),edges:es.map(([a,c])=>({a,b:c}))};return[id,grade(s,g).stars]});
  return{scenarios:all.length,ks3:ks.filter(x=>x[2]==3).length,ksLe1:ks.filter(x=>x[2]<=1).length,ksMaxStars:Math.max(...ks.map(x=>x[2])),b1:ks.find(x=>x[0]=='b1').slice(1),
   refN:sols.length,ref3:sols.filter(x=>x[1]==3).length,affiliates:(CONFIG.AFFILIATES||[]).length}},SOL);
 R.grading.placeholderAffiliate=await p.evaluate(()=>{SysDraw.openScenario('b1',{quiet:true});return document.querySelectorAll('.aff').length});
 await c.close()}
// ---- canvas width at 375 / 768 and screenshots at 3 widths ----
R.layout={};
for(const [name,[w,h]] of Object.entries(VP)){const c=await ctx(b,w,h,{hasTouch:w<1000,isMobile:w<1000});const p=await c.newPage();
 await p.goto(BASE);await sl(1600);await shot(p,'landing-'+name);
 await app(p);
 const m=await p.evaluate(()=>{const r=document.querySelector('#wrap').getBoundingClientRect();const hdr=document.querySelector('header').getBoundingClientRect();
  return{wrapW:Math.round(r.width),wrapH:Math.round(r.height),vw:innerWidth,docScrollW:document.documentElement.scrollWidth,headerH:Math.round(hdr.height)}});
 R.layout[name]={emptyCanvas:m};await shot(p,'app-empty-'+name);
 // b1 with the reference design and a 3-star Check
 await p.evaluate(()=>{openScenario('b1',{quiet:true});const x=innerWidth<600?16:40;build([['client',x,120],['server',x+(innerWidth<600?0:260),innerWidth<600?280:120],['sql',x+(innerWidth<600?0:520),innerWidth<600?440:120]],[[1,2],[2,3]]);doCheck()});await sl(600);
 const m2=await p.evaluate(()=>{const r=document.querySelector('#wrap').getBoundingClientRect();return{wrapW:Math.round(r.width),stars:lastRes?lastRes.stars:null,docScrollW:document.documentElement.scrollWidth}});
 R.layout[name].b1Checked=m2;await shot(p,'b1-checked-'+name);
 // reader
 await app(p);await p.evaluate(()=>openTopic('load-balancer'));await sl(1800);await shot(p,'reader-'+name);
 await c.close()}
// ---- keyboard-only b1 build (1440) ----
{const c=await ctx(b);const p=await c.newPage();await app(p);
 await p.evaluate(()=>{openScenario('b1',{quiet:true});window.__mouse=0;for(const ev of ['mousedown','mouseup','mousemove','pointerdown','pointerup','pointermove','dblclick','contextmenu','wheel'])addEventListener(ev,()=>{__mouse++},true);addEventListener('click',e=>{if(e.detail>0)__mouse++},true)});
 const K=p.keyboard;const act=()=>p.evaluate(()=>{const e=document.activeElement;if(!e||e===document.body)return{};const n=e.closest&&e.closest('#ng .node');return{pal:!!(e.classList&&e.classList.contains('pi')),t:e.dataset&&e.dataset.t,node:!!n,label:n&&n.getAttribute('aria-label')}});
 R.kb={steps:[]};const note=(s,ok)=>R.kb.steps.push((ok?'ok ':'FAIL ')+s);
 const toPalette=async()=>{for(let i=0;i<60;i++){if((await act()).pal)return true;await K.press('Tab')}return false};
 const palTo=async t=>{for(let i=0;i<30;i++){if((await act()).t==t)return true;await K.press('ArrowDown')}return false};
 let ok=await toPalette();note('Tab reaches a palette item',ok);
 if(ok){for(const t of ['client','server','sql']){if(!(await toPalette())){note('back to palette for '+t,false);break}
  if(!(await palTo(t))){note('arrow to '+t,false);break}await K.press('Enter');await sl(150);note('Enter adds '+t,(await p.evaluate(t=>SysDraw.graph.nodes.some(n=>n.t==t),t)))}
 const focusNode=async name=>{for(let i=0;i<40&&!(await act()).node;i++)await K.press('Shift+Tab');for(const key of ['ArrowRight','ArrowLeft','ArrowRight','ArrowRight','ArrowLeft','ArrowLeft']){if(((await act()).label||'').startsWith(name))return true;await K.press(key);await sl(40)}return ((await act()).label||'').startsWith(name)};
 for(const [from,to] of [['Client','Web/App Server'],['Web/App Server','SQL DB']]){if(!(await focusNode(from))){note('focus node '+from,false);break}await K.press('c');await sl(60);let hit=false;for(const key of ['ArrowRight','ArrowDown','ArrowLeft','ArrowUp']){await K.press(key);await sl(60);if(((await act()).label||'').startsWith(to)){hit=true;break}}if(hit){await K.press('Enter');await sl(120)}note('C, arrows, Enter connects '+from+' → '+to,hit)}
 await K.press('Control+Enter');await sl(300);}
 R.kb.mouseEvents=await p.evaluate(()=>window.__mouse);R.kb.stars=await p.evaluate(()=>lastRes?lastRes.stars:null);R.kb.nodes=await p.evaluate(()=>SysDraw.graph.nodes.length);R.kb.edges=await p.evaluate(()=>SysDraw.graph.edges.length);
 R.kb.stepsOk=R.kb.steps.filter(s=>s.startsWith('ok')).length;
 await shot(p,'keyboard-1440');await c.close()}
// ---- payload and LCP (compressed server = CDN-like, plain server = uncompressed) ----
const kind=u=>/stories\.js|snippets\.js/.test(u)?'stories/snippets':/story-index/.test(u)?'story-index':/\/js\//.test(u)?'js':/\/data\//.test(u)?'data':/\.css/.test(u)?'css':/\.png/.test(u)?'png':'doc';
async function load(base,url,w=1440,h=900){const c=await ctx(b,w,h);const p=await c.newPage();const reqs=[];
 p.on('requestfinished',async r=>{try{const s=await r.sizes();reqs.push({url:r.url().replace(base,'/'),enc:s.responseBodySize})}catch(e){}});
 await p.addInitScript(()=>{window.__csp=[];addEventListener('securitypolicyviolation',e=>__csp.push(e.violatedDirective+' '+e.blockedURI))});
 await p.goto(base+url);await sl(2200);
 const lcp=await p.evaluate(()=>new Promise(r=>{let v=0;new PerformanceObserver(l=>{for(const e of l.getEntries())v=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});setTimeout(()=>r(Math.round(v)),150)}));
 const sum=a=>({n:a.length,enc:a.reduce((x,y)=>x+(y.enc||0),0)});const by={};reqs.forEach(r=>{const k=kind(r.url);(by[k]=by[k]||[]).push(r)});
 const o={requests:reqs.length,encodedKB:Math.round(sum(reqs).enc/102.4)/10,byKind:Object.fromEntries(Object.entries(by).map(([k,v])=>[k,sum(v)])),storiesRequested:reqs.some(r=>/stories\.js/.test(r.url)),lcpMs:lcp};
 await c.close();return o}
R.payload={};
for(const [mode,port] of [['compressed',PC],['plain',PP]]){const base=`http://localhost:${port}/`;R.payload[mode]={landing:await load(base,''),app:await load(base,'?app=1')}}
R.errors=errs;
fs.writeFileSync(path.join(OUT,`${LABEL}-checks.json`),JSON.stringify(R,null,1));
console.log(JSON.stringify({selftest:R.selftest,axe:Object.fromEntries(Object.entries(R.axe).map(([k,v])=>[k,`${v.violations}v/${v.nodes}n/${v.seriousNodes}serious`])),grading:R.grading,layout:R.layout,kb:{ok:R.kb.stepsOk,of:R.kb.steps.length,stars:R.kb.stars,mouse:R.kb.mouseEvents},payload:Object.fromEntries(Object.entries(R.payload).map(([m,o])=>[m,Object.fromEntries(Object.entries(o).map(([k,v])=>[k,`${v.requests}req/${v.encodedKB}KB/lcp${v.lcpMs}`]))])),errors:errs.length}));
await b.close()})();

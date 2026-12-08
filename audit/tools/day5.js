// Pass 2 Day 5 checks: keyboard-only build, a11y semantics, axe (with impact), target sizes, reduced motion, screenshots.
// usage: NODE_PATH=/workspace/audit-tools/node_modules node audit/tools/day5.js <outdir> <port>
const {chromium}=require('playwright-core');const fs=require('fs');const path=require('path');
const OUT=path.resolve(process.argv[2]||'.');const PORT=process.argv[3]||'8765';fs.mkdirSync(OUT,{recursive:true});
const BASE=`http://localhost:${PORT}/`;const axeSrc=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const sl=ms=>new Promise(r=>setTimeout(r,ms));const R={};const errs=[];
const ready=p=>p.waitForFunction(()=>typeof SysDraw=='object');
const fresh=async(p,hash='')=>{await p.goto(BASE+'?app=1'+hash);await ready(p);await p.evaluate(()=>localStorage.clear());await p.goto(BASE+'?app=1'+hash);await ready(p);await sl(400);await p.evaluate(()=>{Onboarding.active&&Onboarding.finish(true);document.body.classList.add('nofx')});await sl(100)};
const axe=async p=>{await p.addScriptTag({content:axeSrc});return p.evaluate(async()=>(await axe.run(document,{resultTypes:['violations']})).violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length})))};
const sumAxe=v=>({violations:v.length,nodes:v.reduce((a,x)=>a+x.n,0),serious:v.filter(x=>x.impact=='serious'||x.impact=='critical').reduce((a,x)=>a+x.n,0),rules:Object.fromEntries(v.map(x=>[x.id+':'+x.impact,x.n]))});
const ctxOf=(b,w=1440,h=900,extra={})=>b.newContext({viewport:{width:w,height:h},...extra});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await ctxOf(b),p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto(BASE+'?app=1#selftest');await p.waitForSelector('#selftest',{timeout:30000});
R.selftest=await p.evaluate(()=>{const l=document.querySelector('#selftest').textContent.split('\n');return{pass:l.filter(x=>/^PASS/.test(x)).length,fail:l.filter(x=>/^FAIL/.test(x))}});
// ---- axe with impact ----
const part=()=>{openScenario('b1',{quiet:true});build([['client',40,180],['server',300,180],['sql',560,180]],[[1,2]]);document.getElementById('toasts').innerHTML='';doCheck()};
const screens={landing:async()=>{await p.goto(BASE);await sl(1500)},appFirst:async()=>{await fresh(p)},emptyCanvas:async()=>{await fresh(p);await p.evaluate(()=>{openScenario('b1',{quiet:true});setGraph()})},
 checkResult:async()=>{await fresh(p);await p.evaluate(part);await sl(200)},campaign:async()=>{await fresh(p);await p.evaluate(()=>showCampaign())},learn:async()=>{await fresh(p);await p.evaluate(()=>showLearn())},
 reader:async()=>{await fresh(p);await p.evaluate(()=>openTopic('load-balancer'));await sl(400)},profile:async()=>{await fresh(p);await p.evaluate(()=>showProfile())},inspect:async()=>{await fresh(p);await p.evaluate(()=>inspect('lb'))}};
R.axe={};for(const [k,f] of Object.entries(screens)){await f();await sl(300);R.axe[k]=sumAxe(await axe(p))}
// ---- keyboard-only build of b1 to 3 stars, with a mouse-event counter ----
await fresh(p);await p.evaluate(()=>{openScenario('b1',{quiet:true});window.__mouse=0;for(const ev of ['mousedown','mouseup','mousemove','pointerdown','pointerup','pointermove','dblclick','contextmenu','wheel'])addEventListener(ev,()=>{__mouse++},true);addEventListener('click',e=>{if(e.detail>0)__mouse++},true)});
const K=p.keyboard;const act=()=>p.evaluate(()=>{const e=document.activeElement;if(!e||e===document.body)return{};const n=e.closest&&e.closest('#ng .node');return{pal:!!(e.classList&&e.classList.contains('pi')),t:e.dataset&&e.dataset.t,node:!!n,label:n&&n.getAttribute('aria-label'),id:e.id}});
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
// ---- semantics ----
await fresh(p);
R.sem={};R.sem.paletteFocusable=await p.evaluate(()=>[...document.querySelectorAll('.pi')].filter(e=>e.tabIndex>=0).length+'/'+document.querySelectorAll('.pi').length);
R.sem.paletteTag=await p.evaluate(()=>document.querySelector('.pi').tagName);
R.sem.nodesFocusable=await p.evaluate(()=>{openScenario('b1',{quiet:true});build([['client',40,180],['server',300,180]],[[1,2]]);return [...document.querySelectorAll('#ng g.node')].filter(e=>e.tabIndex>=0).length+'/'+document.querySelectorAll('#ng g.node').length});
R.sem.nodeLabels=await p.evaluate(()=>[...document.querySelectorAll('#ng g.node')].map(e=>e.getAttribute('aria-label')));
R.sem.liveRegions=await p.evaluate(()=>[...document.querySelectorAll('[aria-live],[role=status],[role=alert]')].map(e=>(e.id||e.className)+':'+(e.getAttribute('role')||'')+'/'+(e.getAttribute('aria-live')||'')));
await p.focus('#btnMap');await p.keyboard.press('Enter');await sl(300);
R.sem.modal=await p.evaluate(()=>{const m=document.querySelector('#mbox'),x=m.querySelector('.x');return{role:m.getAttribute('role'),ariaModal:m.getAttribute('aria-modal'),labelledby:m.getAttribute('aria-labelledby'),label:m.getAttribute('aria-label'),focusInside:m.contains(document.activeElement),closeLabel:x&&x.getAttribute('aria-label'),mainInert:document.querySelector('main').inert,headerInert:document.querySelector('header').inert}});
await p.keyboard.press('Escape');await sl(200);R.sem.modal.focusReturnedTo=await p.evaluate(()=>document.activeElement&&(document.activeElement.id||document.activeElement.tagName));
// ---- target sizes at 3 viewports (app, File menu, drawers, modal) ----
R.sizes={};
for(const [name,w,h] of [['1440',1440,900],['768',768,900],['375',375,812]]){
 const c=await ctxOf(b,w,h,{hasTouch:w<800}),q=await c.newPage();q.on('pageerror',e=>errs.push(e.message));await fresh(q);
 await q.evaluate(()=>{openScenario('b1',{quiet:true});build([['client',40,120],['server',40,300]],[[1,2]])});
 const scan=async state=>q.evaluate(state=>{const vis=e=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!='hidden'&&cs.display!='none'&&r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight};
  return[...document.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button],[tabindex="0"],.porthit')].filter(vis).map(e=>{const r=e.getBoundingClientRect();const lab=(e.id?'#'+e.id:(e.className&&e.className.baseVal===undefined?'.'+String(e.className).split(' ')[0]:e.tagName))+' '+((e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,16));return{state,lab,w:Math.round(r.width),h:Math.round(r.height),hdr:!!e.closest('header'),seg:!!e.closest('#trackSw')}})},state);
 let all=await scan('app');
 await q.evaluate(()=>document.querySelector('.dd>button').click());await sl(100);all=all.concat(await scan('file-menu'));await q.evaluate(()=>document.querySelector('.dd').classList.remove('open'));
 if(w<=768){await q.evaluate(()=>setDrawer('pal'));await sl(350);all=all.concat(await scan('parts-drawer'));await q.evaluate(()=>setDrawer('side'));await sl(350);all=all.concat(await scan('panel-drawer'));await q.evaluate(()=>setDrawer(''))}
 await q.evaluate(()=>showCampaign());await sl(250);all=all.concat((await scan('modal')).filter(x=>/^\.x|✕/.test(x.lab)));
 const seen=new Set();all=all.filter(x=>{const k=x.state+x.lab+x.w+x.h;if(seen.has(k))return false;seen.add(k);return true});
 R.sizes[name]={under24:all.filter(x=>Math.min(x.w,x.h)<24),headerUnder32:all.filter(x=>x.hdr&&x.h<32),trackSwitch:all.filter(x=>x.seg).map(x=>[x.lab,x.w,x.h]),smallest:all.map(x=>Math.min(x.w,x.h)).sort((a,b)=>a-b)[0],controls:all.length};
 await c.close()}
// ---- reduced motion ----
async function motion(reduce){const c=await ctxOf(b,1440,900,{reducedMotion:reduce?'reduce':'no-preference'}),q=await c.newPage();q.on('pageerror',e=>errs.push(e.message));
 await q.goto(BASE+'?app=1');await ready(q);await q.evaluate(()=>localStorage.clear());await q.goto(BASE+'?app=1');await ready(q);await sl(900);
 const tour=await q.evaluate(()=>({tourActive:Onboarding.active,anim:document.getAnimations().filter(a=>a.playState=='running'&&(a.effect&&a.effect.getTiming().iterations===Infinity)).length}));
 await q.evaluate(()=>{Onboarding.finish(true);window.__cf=0;const cv=document.getElementById('confetti');new MutationObserver(()=>{if(cv.style.display=='block')__cf++}).observe(cv,{attributes:true,attributeFilter:['style']});openScenario('b1',{quiet:true});build([['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]]);doCheck()});
 await sl(500);const out=await q.evaluate(()=>({confettiShown:__cf>0,stars:lastRes.stars,toastAnim:[...document.querySelectorAll('#toasts .toast')].map(t=>getComputedStyle(t).animationName+'/'+getComputedStyle(t).animationDuration),transition:getComputedStyle(document.querySelector('button')).transitionDuration}));
 await c.close();return{...tour,...out}}
R.motion={reduced:await motion(true),normal:await motion(false)};
// ---- screenshots ----
const shot=async(name,w,h,f,clip)=>{const c=await ctxOf(b,w,h,{hasTouch:w<800}),q=await c.newPage();await fresh(q);await f(q);await sl(350);await q.screenshot({path:path.join(OUT,name),clip});await c.close()};
await shot('header-1440.png',1440,900,async()=>{},{x:0,y:0,width:1440,height:130});
await shot('header-375.png',375,812,async()=>{},{x:0,y:0,width:375,height:300});
await shot('inspect-node-1440.png',1440,900,async q=>{await q.evaluate(()=>{openScenario('b1',{quiet:true});build([['client',60,160],['server',320,160],['sql',580,160]],[[1,2],[2,3]]);const n=SysDraw.graph.nodes[1];inspect(n.t,n.id)});await sl(600);await q.evaluate(()=>{const c=document.getElementById('cnH');if(c)c.scrollIntoView({block:'center'})})});
await shot('keyboard-focus-1440.png',1440,900,async q=>{await q.evaluate(()=>{openScenario('b1',{quiet:true});build([['client',60,160],['server',320,160],['sql',580,160]],[[1,2]])});for(let i=0;i<60;i++){const on=await q.evaluate(()=>!!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#ng .node')));if(on)break;await q.keyboard.press('Tab')}});
await shot('modal-1440.png',1440,900,async q=>{await q.evaluate(()=>showCampaign())});
await shot('connect-mode-1440.png',1440,900,async q=>{await q.evaluate(()=>{openScenario('b1',{quiet:true});build([['client',60,160],['server',320,160],['sql',580,160]],[[1,2]])});for(let i=0;i<60;i++){const on=await q.evaluate(()=>!!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#ng .node')));if(on)break;await q.keyboard.press('Tab')}await q.keyboard.press('Shift+ArrowRight').catch(()=>{});await q.keyboard.press('c')});
R.errors=errs;fs.writeFileSync(path.join(OUT,'checks.json'),JSON.stringify(R,null,1));
console.log(JSON.stringify({selftest:{pass:R.selftest.pass,fail:R.selftest.fail.length},axe:Object.fromEntries(Object.entries(R.axe).map(([k,v])=>[k,v.violations+'v/'+v.nodes+'n/'+v.serious+'serious'])),kb:R.kb,sem:R.sem,sizes:Object.fromEntries(Object.entries(R.sizes).map(([k,v])=>[k,{under24:v.under24.length,headerUnder32:v.headerUnder32.length,track:v.trackSwitch,smallest:v.smallest,controls:v.controls}])),motion:R.motion,errors:errs.length},null,1));
await b.close()})();

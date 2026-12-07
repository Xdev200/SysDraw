// Pass 2 Day 4 checks: layout widths, touch gestures (CDP touch), #selftest, axe, screenshots at 1440/768/375.
// usage: NODE_PATH=/workspace/audit-tools/node_modules node audit/tools/day4.js <outdir> <port>
const {chromium}=require('playwright-core');const fs=require('fs');const path=require('path');
const OUT=path.resolve(process.argv[2]||'.');const PORT=process.argv[3]||'8765';fs.mkdirSync(OUT,{recursive:true});
const BASE=`http://localhost:${PORT}/`;const axeSrc=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const sl=ms=>new Promise(r=>setTimeout(r,ms));const R={};
const ready=p=>p.waitForFunction(()=>typeof SysDraw=='object');
const fresh=async(p,hash='')=>{await p.goto(BASE+'?app=1'+hash);await ready(p);await p.evaluate(()=>localStorage.clear());await p.goto(BASE+'?app=1'+hash);await ready(p);await sl(400);await p.evaluate(()=>{Onboarding.active&&Onboarding.finish(true);document.body.classList.add('nofx')});await sl(100)};
const axe=async p=>{await p.addScriptTag({content:axeSrc});return p.evaluate(async()=>(await axe.run(document,{resultTypes:['violations']})).violations.map(v=>[v.id,v.nodes.length]))};
const mobile=(b,w=375,h=812)=>b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
// ---- selftest + desktop axe (same screens as Day 3) ----
const dctx=await b.newContext({viewport:{width:1440,height:900}});const p=await dctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(BASE+'?app=1#selftest');await p.waitForSelector('#selftest',{timeout:30000});
R.selftest=await p.evaluate(()=>{const l=document.querySelector('#selftest').textContent.split('\n');return{pass:l.filter(x=>/^PASS/.test(x)).length,fail:l.filter(x=>/^FAIL/.test(x))}});
const part=()=>{openScenario('b1');build([['client',40,180],['server',300,180],['sql',560,180]],[[1,2]]);document.getElementById('toasts').innerHTML='';doCheck()};
const screens={landing:async()=>{await p.goto(BASE);await sl(1500)},appFirst:async()=>{await fresh(p)},emptyCanvas:async()=>{await fresh(p);await p.evaluate(()=>{openScenario('b1');setGraph()})},
 checkResult:async()=>{await fresh(p);await p.evaluate(part);await sl(200)},campaign:async()=>{await fresh(p);await p.evaluate(()=>showCampaign())},learn:async()=>{await fresh(p);await p.evaluate(()=>showLearn())},
 reader:async()=>{await fresh(p);await p.evaluate(()=>openTopic('load-balancer'));await sl(400)},profile:async()=>{await fresh(p);await p.evaluate(()=>showProfile())},inspect:async()=>{await fresh(p);await p.evaluate(()=>inspect('lb'))}};
R.axe={};const addAxe=async(k,v)=>{R.axe[k]={violations:v.length,nodes:v.reduce((a,x)=>a+x[1],0),rules:Object.fromEntries(v)}};
for(const [k,f] of Object.entries(screens)){await f();await sl(300);await addAxe(k,await axe(p))}
// ---- layout widths + reachability at 3 viewports ----
R.layout={};
for(const [name,w,h] of [['1440',1440,900],['768',768,900],['375',375,812]]){
 const c=await mobile(b,w,h),q=await c.newPage();q.on('pageerror',e=>errs.push(e.message));await fresh(q);
 await q.evaluate(()=>{openScenario('b1',{quiet:true});setGraph()});await sl(250);
 const m=await q.evaluate(()=>{const vis=e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1};const w=document.querySelector('#wrap').getBoundingClientRect();
  return{wrapW:Math.round(w.width),wrapH:Math.round(w.height),undoOnScreen:vis(document.querySelector('#undo')),redoOnScreen:vis(document.querySelector('#redo')),emptyCardOnScreen:vis(document.querySelector('.empty-state:not([hidden])')),addBtnOnScreen:vis(document.querySelector('#esAdd')),palOnScreen:vis(document.querySelector('#pal')),sideOnScreen:vis(document.querySelector('#side')),hdrH:Math.round(document.querySelector('header').getBoundingClientRect().height),vw:innerWidth,docScrollW:document.documentElement.scrollWidth}});
 R.layout[name]=m;
 await q.screenshot({path:path.join(OUT,`empty-canvas-${name}.png`)});
 await q.evaluate(()=>{build([['client',16,120],['server',16,300]],[])});await sl(200);await q.screenshot({path:path.join(OUT,`mid-build-${name}.png`)});
 if(name=='375'){
  await addAxe('app375',await axe(q));
  // drawers (after only)
  const has=await q.evaluate(()=>typeof setDrawer=='function');R.layout[name].hasDrawers=has;
  if(has){await q.evaluate(()=>setDrawer('side'));await sl(400);await q.screenshot({path:path.join(OUT,`drawer-panel-375.png`)});await addAxe('drawerPanel375',await axe(q));
   await q.evaluate(()=>setDrawer('pal'));await sl(400);await q.screenshot({path:path.join(OUT,`drawer-parts-375.png`)});await addAxe('drawerParts375',await axe(q));await q.evaluate(()=>setDrawer(''))}
 }
 await c.close()}
// ---- touch gestures at 375x812 (CDP touch events) ----
const tctx=await mobile(b),tp=await tctx.newPage();const nav=[];tp.on('framenavigated',f=>nav.push(f.url()));tp.on('pageerror',e=>errs.push(e.message));
await fresh(tp);await tp.evaluate(()=>{openScenario('b1',{quiet:true});build([['client',16,120],['server',16,300]],[])});await sl(300);
const cdp=await tctx.newCDPSession(tp);const T=(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[{x:pt.x,y:pt.y}]:[]});
const ctr=sel=>tp.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}},sel);
const nodeC=i=>tp.evaluate(i=>{const r=document.querySelectorAll('#ng .node rect')[i].getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}},i);
const edges=()=>tp.evaluate(()=>SysDraw.graph.edges.length);const pan=()=>tp.evaluate(()=>({...SysDraw.pan}));const nodes=()=>tp.evaluate(()=>SysDraw.graph.nodes.map(n=>[n.x,n.y]));
R.touch={};
const port=await ctr('#ng .port');const n2=await nodeC(1);
R.touch.portOnScreen=await tp.evaluate(p=>p.x>=0&&p.x<=innerWidth,port);
R.touch.nodeOnScreen=await tp.evaluate(p=>p.x>=0&&p.x<=innerWidth,n2);
await T('touchStart',port);for(let i=1;i<=12;i++)await T('touchMove',{x:port.x+(n2.x-port.x)*i/12,y:port.y+(n2.y-port.y)*i/12});await T('touchEnd');await sl(300);
R.touch.dragPortToNode_edges=await edges();
// tap port, then tap node (needs an unconnected pair again)
await tp.evaluate(()=>{build([['client',16,120],['server',16,300]],[])});await sl(200);
const port2=await ctr('#ng .port'),n22=await nodeC(1);
await T('touchStart',port2);await T('touchEnd');await sl(150);await T('touchStart',n22);await T('touchEnd');await sl(300);
R.touch.tapPortThenTapNode_edges=await edges();
// drag a node
const before=await nodes();const nc=await nodeC(0);await T('touchStart',nc);for(let i=1;i<=8;i++)await T('touchMove',{x:nc.x+i*3,y:nc.y+i*6});await T('touchEnd');await sl(200);
R.touch.nodeDrag={before:before[0],after:(await nodes())[0]};
// horizontal swipe on the empty canvas
const navBefore=nav.length,p0=await pan();await T('touchStart',{x:320,y:560});for(let i=1;i<=10;i++)await T('touchMove',{x:320-i*25,y:560});await T('touchEnd');await sl(400);
R.touch.swipe={navigations:nav.length-navBefore,url:tp.url(),panDx:(await pan()).x-p0.x,scrollX:await tp.evaluate(()=>scrollX)};
// palette reachable by touch?
R.touch.palette=await tp.evaluate(()=>{const e=document.querySelector('#pal').getBoundingClientRect();return{left:Math.round(e.left),width:Math.round(e.width),vw:innerWidth}});
R.errors=errs;
// ---- screenshots at 3 viewports: first load + partial Check ----
for(const [name,w,h] of [['1440',1440,900],['768',768,900],['375',375,812]]){
 const c=await mobile(b,w,h),q=await c.newPage();await fresh(q);await q.evaluate(()=>{openScenario('b1',{quiet:true})});await sl(350);await q.screenshot({path:path.join(OUT,`first-load-${name}.png`)});
 await q.evaluate(part);await sl(500);await q.screenshot({path:path.join(OUT,`partial-check-${name}.png`)});await c.close()}
fs.writeFileSync(path.join(OUT,'checks.json'),JSON.stringify(R,null,1));
console.log(JSON.stringify({selftest:{pass:R.selftest.pass,fail:R.selftest.fail.length},axe:Object.fromEntries(Object.entries(R.axe).map(([k,v])=>[k,v.violations+'v/'+v.nodes+'n'])),layout:R.layout,touch:R.touch,errors:errs.length},null,1));
await b.close()})();

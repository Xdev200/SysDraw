// Day 7 real-user smoke pass (Puppeteer, like a user) at 1440 / 768 / 375.
// landing → app → b1 → build reference → Check 3★ → reload (autosave restores) → undo/redo → Clear confirm → keyboard-only build → reader opens (lazy stories) → profile.
// Mobile widths use touch (Parts drawer tap-to-add, tap port → tap node); desktop widths use the mouse. Screenshots in <outdir>.
// usage: node audit/tools/day7-smoke.js <outdir> <port>      (run from tests/e2e for puppeteer-core)
const path=require('path');const {launch,api,sleep}=require(path.resolve(__dirname,'../../tests/e2e/lib'));
const OUT=path.resolve(process.argv[2]||'.'),PORT=process.argv[3]||'8778';const BASE=`http://localhost:${PORT}/`;
const fs=require('fs');fs.mkdirSync(OUT,{recursive:true});
const VPS=[[1440,900],[768,1024],[375,812]];
(async()=>{const results={};
for(const [W,H] of VPS){const mobile=W<=768;const touch=W<768;let b,p,errs,A,rows=[];try{({b,p,errs}=await launch(BASE,{landing:true}));A=api(p);
 await p.setViewport({width:W,height:H,isMobile:mobile,hasTouch:mobile});
 const t=(ok,m)=>{rows.push((ok?'PASS ':'FAIL ')+`[${W}] `+m)};
 const reqs=[];p.on('request',r=>reqs.push(r.url()));
 const csp=[];await p.evaluateOnNewDocument(()=>{window.__csp=[];addEventListener('securitypolicyviolation',e=>__csp.push(e.violatedDirective))});
 const shot=n=>p.screenshot({path:path.join(OUT,`smoke-${W}-${n}.png`)});
 const tapAt=async(x,y)=>{if(mobile)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);await sleep(300)};
 const tapSel=async sel=>{const r=await A.ev(s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return{x:b.x+b.width/2,y:b.y+b.height/2}},sel);if(!r)throw new Error('no '+sel);await tapAt(r.x,r.y)};
 const K=p.keyboard;
 const shape=()=>A.ev(()=>`${SysDraw.graph.nodes.length}n${SysDraw.graph.edges.length}e`);
 await p.goto(BASE);await p.evaluate(()=>localStorage.clear());await p.goto(BASE);await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(700);
 // 1 landing → app
 t(await A.ev(()=>document.querySelector('#landing').classList.contains('on')),'landing page is shown');await shot('1-landing');
 await tapSel('.lcta-pri[data-act="enter"]');await sleep(600);
 t(await A.ev(()=>!document.querySelector('#landing').classList.contains('on')),'Start Designing opens the canvas app');
 const tour=await A.ev(()=>typeof Onboarding!='undefined'&&Onboarding.active);
 if(tour){const sk=await p.$('button[title="Skip tour"]');if(sk){const bb=await sk.boundingBox();if(bb)await tapAt(bb.x+bb.width/2,bb.y+bb.height/2)}}
 t(!(await A.ev(()=>typeof Onboarding!='undefined'&&Onboarding.active)),'the onboarding tour can be closed'+(tour?'':' (it did not open)'));
 // 2 b1
 await A.ev(()=>openScenario('b1',{quiet:true}));await sleep(300);
 t(await A.ev(()=>cur&&cur.id)=='b1','b1 is open');await shot('2-b1-empty');
 // 3 build the reference: client, server, sql + 2 wires
 const addPart=async type=>{
  if(mobile){await tapSel('#btnParts');await sleep(300);await tapSel(`#pal .pi[data-t="${type}"]`);await sleep(400)}
  else{const h=await p.$(`.pi[data-t="${type}"]`);await h.evaluate(e=>e.scrollIntoView({block:'nearest'}));const bb=await h.boundingBox();
   const cv=await A.ev(()=>{const r=document.querySelector('#cv').getBoundingClientRect();return{l:r.left,t:r.top,w:r.width,h:r.height}});
   const n=(await A.graph()).nodes.length;const x=cv.l+cv.w*(0.22+0.3*n),y=cv.t+Math.min(cv.h*0.35,220)+(mobile?0:0);
   await p.mouse.move(bb.x+20,bb.y+bb.height/2);await p.mouse.down();await p.mouse.move(x,y,{steps:14});await p.mouse.up();await sleep(250)}};
 for(const ty of ['client','server','sql'])await addPart(ty);
 const ids=(await A.graph()).nodes.map(n=>n.id);
 t(await shape()=='3n0e',`three parts added (${mobile?'Parts drawer, tap to add':'mouse drag from palette'}): `+await shape());
 const portOf=i=>A.ev(i=>{const n=document.querySelectorAll('#ng .node')[i];const pt=(n.closest('g')||n).querySelector('.port')||n.querySelector('.port');const r=pt.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}},i);
 const nodeC=i=>A.ev(i=>{const r=document.querySelectorAll('#ng .node rect')[i].getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}},i);
 for(const [a,c] of [[0,1],[1,2]]){
  if(mobile){await tapAt(...Object.values(await portOf(a)));await tapAt(...Object.values(await nodeC(c)))}
  else{await A.connectNodes(ids[a],ids[c])}}
 t(await shape()=='3n2e',`two connections drawn (${mobile?'tap port, tap node':'mouse drag port → node'}): `+await shape());await shot('3-b1-built');
 // 4 Check → 3★
 await tapSel('#chk');await sleep(600);
 const st=await A.ev(()=>lastRes&&lastRes.stars);t(st==3,'Check design gives 3★ (got '+st+')');await shot('4-check-3star');
 // 5 reload restores
 const before=await A.ev(()=>JSON.stringify(SysDraw.graph));await sleep(700);
 await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(900);
 const onLanding=await A.ev(()=>document.querySelector('#landing').classList.contains('on'));
 if(onLanding){await tapSel('.lcta-pri[data-act="enter"]');await sleep(700)}
 const bootCur=await A.ev(()=>cur&&cur.id);
 if(bootCur!='b1'){await tapSel('#btnMap');await sleep(500);const ok=await A.ev(()=>{const c=[...document.querySelectorAll('#modal .mn')].find(e=>/openScenario\('b1'/.test(e.getAttribute('onclick')));if(c){c.click();return true}return false});await sleep(500);if(!ok){await p.keyboard.press('Escape')}}
 t(await A.ev(()=>cur&&cur.id)=='b1'&&await A.ev(()=>JSON.stringify(SysDraw.graph))==before,(onLanding?'reload shows the landing again (URL has no ?app=1), Start Designing reopens the app; ':'reload reopens the app; ')+(bootCur!='b1'?`it opens ${bootCur} (next unsolved) instead of b1, so b1 is reopened from 🗺 Campaign; `:'')+'b1 has the autosaved design restored ('+await shape()+')');await shot('5-after-reload');
 const closeDrawers=async()=>{if(await A.ev(()=>document.body.hasAttribute('data-drawer'))){await p.keyboard.press('Escape');await sleep(350)}};
 await closeDrawers();
 // 6 undo / redo
 // history starts fresh after a reload (by design), so make one new edit first: select the SQL DB and press Delete
 const sqlId=await A.ev(()=>(SysDraw.graph.nodes.find(n=>n.t=='sql')||{}).id);const nb=await A.nodeBox(sqlId);
 await tapAt(nb.x+90,nb.y+34);await p.keyboard.press('Delete');await sleep(300);
 t(await shape()=='2n1e','selecting the SQL DB and pressing Delete removes it ('+await shape()+')');
 const s0='3n2e';await tapSel('#undo');const s1=await shape();await tapSel('#redo');const s2=await shape();
 t(s1=='3n2e'&&s2=='2n1e',`Undo brings the deleted part back (${s1}) and Redo removes it again (${s2})`);
 await tapSel('#undo');
 // 7 Clear confirm
 const menuVisible=async()=>A.ev(()=>{const r=document.querySelector('#clr').getBoundingClientRect();if(!(r.width>0&&r.left>=0&&r.right<=innerWidth))return false;const t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!(t&&document.querySelector('#clr').contains(t))});
 let clearVia='';
 await tapSel('.dd > button');await sleep(350);
 if(await menuVisible()){clearVia='tap';await tapSel('#clr');await sleep(350)}
 else{clearVia='keyboard';if(!(await A.ev(()=>document.querySelector('.dd').classList.contains('open')))){await p.evaluate(()=>document.querySelector('.dd>button').focus());await K.press('Enter');await sleep(300)}
  for(let i=0;i<14;i++){if(await A.ev(()=>document.activeElement&&document.activeElement.id)=='clr')break;await K.press('Tab')}
  await K.press('Enter');await sleep(350)}
 const dlg=await A.ev(()=>({on:document.querySelector('#modal').classList.contains('on'),title:(document.querySelector('#cfT')||{}).innerText}));
 t(dlg.on&&/Clear the canvas/.test(dlg.title||''),`Clear opens the "Clear the canvas?" confirm dialog (${clearVia=='keyboard'?'via keyboard: the File menu opens off the left edge of the screen at this width, a pre-existing issue':'via tap'})`);await shot('6-clear-confirm');
 await tapSel('#cfCancel');t(await shape()==s0,'Cancel keeps the design ('+await shape()+')');
 // 8 keyboard-only build (desktop/tablet widths with a keyboard)
 await p.keyboard.press('Escape');await sleep(200);
 await A.ev(()=>{openScenario('b1',{quiet:true});g.nodes=[];g.edges=[];setGraph()});await sleep(300);await closeDrawers();
const act=()=>A.ev(()=>{const e=document.activeElement;if(!e||e===document.body)return{};const n=e.closest&&e.closest('#ng .node');return{pal:!!(e.classList&&e.classList.contains('pi')),t:e.dataset&&e.dataset.t,node:!!n,label:n&&n.getAttribute('aria-label')}});
 const toPalette=async()=>{for(let i=0;i<70;i++){if((await act()).pal)return true;await K.press('Tab')}return false};
 const palTo=async ty=>{for(let i=0;i<40;i++){if((await act()).t==ty)return true;await K.press('ArrowDown')}return false};
 const kbLog=[];
 if(mobile){await p.evaluate(()=>document.activeElement&&document.activeElement.blur());let hit=false;for(let i=0;i<70;i++){if(await A.ev(()=>document.activeElement&&document.activeElement.id)=='btnParts'){hit=true;break}await K.press('Tab')}
  kbLog.push('Tab→Parts:'+hit);if(hit){await K.press('Enter');await sleep(400)}kbLog.push('drawer:'+await A.ev(()=>document.body.getAttribute('data-drawer')))}
 let ok=await toPalette();kbLog.push('palette:'+ok);
 const openPartsKb=async()=>{if(!mobile)return;if(await A.ev(()=>document.body.getAttribute('data-drawer'))=='pal')return;await p.evaluate(()=>document.activeElement&&document.activeElement.blur());for(let i=0;i<70;i++){if(await A.ev(()=>document.activeElement&&document.activeElement.id)=='btnParts'){await K.press('Enter');await sleep(400);return}await K.press('Tab')}};
 if(ok){for(const ty of ['client','server','sql']){await openPartsKb();await toPalette();const got=await palTo(ty);if(got){await K.press('Enter');await sleep(200)}kbLog.push(ty+':'+got)}
  const focusNode=async name=>{for(let i=0;i<40&&!(await act()).node;i++)await (async()=>{await K.down('Shift');await K.press('Tab');await K.up('Shift')})();const on=async()=>((await act()).label||'').startsWith(name);for(const key of ['ArrowLeft','ArrowUp','ArrowRight','ArrowDown']){for(let r=0;r<4;r++){if(await on())return true;await K.press(key);await sleep(60)}}return on()};
  const armedFrom=()=>A.ev(()=>armed?nodeLabel(N(armed)):null);
  for(const [from,to] of [['Client','Web/App Server'],['Web/App Server','SQL DB']]){const f=await focusNode(from);let hit=false;if(f){await K.press('c');await sleep(80);
    for(let r=0;r<6&&!hit;r++){await K.press('Tab');await sleep(80);const lab=(await act()).label||'';if(lab.startsWith(to)&&(await armedFrom()||"").startsWith(from))hit=true}
    if(hit){await K.press('Enter');await sleep(150)}else await K.press('Escape')}kbLog.push(from+'→'+to+':'+hit)}
  await K.down('Control');await K.press('Enter');await K.up('Control');await sleep(500)}
 const kbs=await A.ev(()=>lastRes&&lastRes.stars);const kshape=await shape();
 t(kshape=='3n2e'&&kbs==3,`keyboard-only build of b1 to 3★ (${kshape}, ${kbs}★) `+kbLog.join(' '));await shot('7-keyboard');
 // 9 reader opens, lazy stories load
 const hadStories=reqs.some(u=>/\/data\/stories\.js/.test(u));
 t(!hadStories,'stories.js was not requested before the reader opened');
 await p.goto(BASE+'?app=1');await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(500);
 await tapSel('#btnLearn');await sleep(600);
 const tile=await p.$('.gtile');if(tile){await tile.evaluate(e=>e.scrollIntoView({block:'center'}));const tb=await tile.boundingBox();await tapAt(tb.x+tb.width/2,tb.y+tb.height/2);await sleep(600)}
 let card=null;for(const c of await p.$$('.lcard')){const ok=await c.evaluate(e=>{const r=e.getBoundingClientRect();if(r.width<2||r.height<2)return false;e.scrollIntoView({block:'center'});const q=e.getBoundingClientRect();const t=document.elementFromPoint(q.x+q.width/2,q.y+Math.min(q.height/2,30));return q.top>=0&&q.bottom<=innerHeight&&!!(t&&e.contains(t))});if(ok){card=c;break}}
 await sleep(200);if(card){const bb=await card.boundingBox();await tapAt(bb.x+bb.width/2,bb.y+Math.min(bb.height/2,30))}
 await sleep(1800);
 const rd=await A.ev(()=>({open:!!document.querySelector('.reader.on, #reader.on, .rd.on')||!!document.querySelector('[class*=reader]'),words:document.body.innerText.length}));
 const ropen=await A.ev(()=>typeof Reader!='undefined'&&Reader.open);
 t(ropen&&reqs.filter(u=>/\/data\/stories\.js/.test(u)).length==1,'Learn → a topic opens the reader; stories.js is fetched once, on that open');await shot('8-reader');
 // 10 profile
 await p.keyboard.press('Escape');await sleep(300);await p.goto(BASE+'?app=1');await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(500);
 await tapSel('#chip');await sleep(400);
 t(await A.ev(()=>document.querySelector('#modal').classList.contains('on')&&/profile/i.test(document.querySelector('#mbox').textContent)),'the profile chip opens the profile');await shot('9-profile');
 const c2=await A.ev(()=>window.__csp);t(c2.length==0,'no CSP violations');t(errs.length==0,'no console/page errors '+errs.join(' | '));
 results[W]=rows}catch(e){rows.push(`FAIL [${W}] smoke script stopped: ${e.message}`)}
 results[W]=results[W]||rows;await b.close()}
const all=Object.values(results).flat();all.forEach(r=>console.log(r));console.log(`TOTAL ${all.filter(r=>r.startsWith('PASS')).length} PASS / ${all.filter(r=>r.startsWith('FAIL')).length} FAIL`);
fs.writeFileSync(path.join(OUT,'smoke.txt'),all.join('\n')+`\nTOTAL ${all.filter(r=>r.startsWith('PASS')).length} PASS / ${all.filter(r=>r.startsWith('FAIL')).length} FAIL\n`)})();

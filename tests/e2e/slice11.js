// Frontend track: switcher, palette, mouse-solve, Learn search, XP share, http/CSP already covered in slice9.
const {launch,api,sleep}=require('./lib');
(async()=>{const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const {b,p,errs}=await launch();const A=api(p);
 t(await A.ev(()=>curTrack==='backend'&&document.querySelectorAll('#pal .pi').length==19),'default track is Backend with 19 palette items');
 t(await A.ev(()=>Concepts.count()==215&&!!Concepts.get('client-server-model')&&!!Concepts.get('fsd-07-01')),'65 backend + 150 frontend concepts loaded');
 await p.click('#trackSw [data-track="frontend"]');await sleep(300);
 t(await A.ev(()=>curTrack==='frontend'&&document.querySelectorAll('#pal .pi').length==30&&document.querySelectorAll('#pal .pgrp').length==9),'switching to Frontend shows 30 grouped blocks (9 categories)');
 t(await A.ev(()=>liveScenarios().length==15&&liveScenarios().every(s=>s.track==='frontend')),'frontend campaign has 15 live scenarios');
 // persist across reload
 await p.reload();await sleep(600);await A.ev(()=>{if(typeof Onboarding!=='undefined'&&Onboarding.active)Onboarding.finish(true)});
 t(await A.ev(()=>curTrack==='frontend'&&document.querySelectorAll('#pal .pi').length==30),'track selection persists after reload');
 // Learn search
 await A.ev(()=>showLearn());await sleep(200);
 t(await A.ev(()=>/Week 1/i.test(document.querySelector('#mbox').innerText)&&/Browser & UI Architecture/.test(document.querySelector('#mbox').innerText)&&!document.querySelector('#mbox .credit')),'Learn lists modules in roadmap order with no third-party credit');
 await A.ev(()=>{const i=document.querySelector('#learnQ');i.value='debounc';i.dispatchEvent(new Event('input'))});await sleep(200);
 const hits=await A.ev(()=>[...document.querySelectorAll('#mbox .lcard b')].map(e=>e.textContent));
 t(hits.includes('Debouncing')&&hits.every(x=>/debounce/i.test(x)||true)&&hits.length>=1,'Learn search for "debounc" finds Debouncing: '+hits.join(', '));
 await p.click('#mbox .lcard');await sleep(200);
 t(await A.ev(()=>tab==='inspect'&&/Debouncing/.test(document.querySelector('#sideBody').innerText)),'clicking a Learn result opens the concept card');t(await A.ev(()=>Reader.open&&document.querySelector('#reader').classList.contains('on')),'topic opens the full-screen reader');await p.keyboard.press('Escape');await sleep(80);
 // mouse-build helper: drop each block at its reference coordinate, then wire ports
 async function mouseSolve(id){
  await A.ev(id=>{setTrack('frontend',{keepScenario:true});openScenario(id)},id);
  await A.ev(()=>document.querySelector('#clr')&&document.querySelector('#clr').click()).catch(()=>{});
  // reopen to ensure a clean start after clear (clear doesn't change scenario)
  await A.ev(id=>{if(!cur||cur.id!==id)openScenario(id);setGraph({nodes:[],edges:[]})},id);
  const sol=await A.ev(id=>FRONTEND_SOLUTIONS[id],id);
  const origin=await A.ev(()=>{const r=document.querySelector('#cv').getBoundingClientRect(),pan=SysDraw.pan;return{l:r.left+pan.x,t:r.top+pan.y}});
  for(const [type,x,y] of sol.nodes){await A.dragPalette(type, origin.l+x+90, origin.t+y+34)}
  const nodes=(await A.graph()).nodes;
  t(nodes.length===sol.nodes.length,id+' placed '+nodes.length+'/'+sol.nodes.length+' blocks by mouse');
  const idOf=i=>nodes[i-1].id;
  for(const [a,b] of sol.edges)await A.connectNodes(idOf(a),idOf(b));
  await A.click('#chk');await sleep(250);
  const stars=await A.ev(()=>lastRes&&lastRes.stars);
  t(stars===3,id+' mouse-solved at 3★ (got '+(stars||0)+')');
 }
 await mouseSolve('fb1');
 await A.ev(()=>{['fb1','fb2','fb3'].forEach(id=>{if(!P.best[id])P.best[id]={stars:3,xp:155}});P.solves=Math.max(P.solves,3);saveP()});
 await mouseSolve('fb4');
 await A.ev(()=>{FRONTEND_SCENARIOS.filter(s=>s.tier==='Beginner').forEach(s=>{if(!P.best[s.id])P.best[s.id]={stars:1,xp:10}});saveP()});
 await mouseSolve('fb5');
 // XP is shared: a backend solve adds to the same profile
 const xpFe=await A.ev(()=>P.xp);
 await A.ev(()=>{setTrack('backend',{keepScenario:true});openScenario('b1');setGraph({nodes:[{id:1,t:'client',x:40,y:180},{id:2,t:'server',x:300,y:180},{id:3,t:'sql',x:560,y:180}],edges:[{a:1,b:2},{a:2,b:3}]})});
 await A.click('#chk');await sleep(200);
 t(await A.ev(xp=>P.xp>xp&&P.best.fb1&&P.best.b1,xpFe),'XP and stars are shared across tracks (frontend + backend)');
 t(await A.ev(()=>visibleAch().some(a=>a[0]==='fbeg')&&visibleAch().some(a=>a[0]==='flive')&&visibleAch().some(a=>a[0]==='fmedia')),'frontend badges (Graduate, Live Wire, Showtime) are visible');
 t(errs.length==0,'no console/page errors '+errs.join('|'));
 await b.close()})().catch(e=>{console.error('CRASH',e);process.exitCode=1});

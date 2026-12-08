// Day 8 fix 3: the File menu opens fully on screen on phones and tablets, and Save / Load / Clear can be tapped (real touch taps).
const {launch,api,sleep}=require('./lib');
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 await p.keyboard.press('Escape');
 const rect=s=>A.ev(s=>{const r=document.querySelector(s).getBoundingClientRect();return{l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}},s);
 const tap=async s=>{const r=await rect(s);await p.touchscreen.tap(r.l+r.w/2,r.t+r.h/2);await sleep(350)};
 const open=()=>A.ev(()=>document.querySelector('.dd').classList.contains('open'));
 const fits=()=>A.ev(()=>{const m=document.querySelector('.ddm').getBoundingClientRect(),vw=document.documentElement.clientWidth;
  const hit=[...document.querySelectorAll('.ddm button')].map(e=>{const r=e.getBoundingClientRect(),x=document.elementFromPoint(r.left+r.width/2,r.top+Math.min(r.height/2,r.height-1));return{id:e.id,ok:r.left>=0&&r.right<=vw&&r.top>=0&&r.bottom<=innerHeight&&!!x&&e.contains(x),h:r.height}});
  return{inside:m.left>=0&&m.right<=vw&&m.top>=0&&m.bottom<=innerHeight,bad:hit.filter(h=>!h.ok).map(h=>h.id),minH:Math.min(...hit.map(h=>h.h)),n:hit.length}});
 for(const [w,h] of [[375,812],[768,1024],[820,1180]]){
  await p.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
  await A.ev(()=>localStorage.clear());await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(400);
  await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true);openScenario('b1',{quiet:true});setGraph({nodes:[{id:1,t:'client',x:20,y:90},{id:2,t:'server',x:20,y:260}],edges:[{a:1,b:2}]})});await sleep(300);
  await tap('.dd>button');t(await open(),`${w}: tapping File opens the menu`);
  const f=await fits();t(f.inside&&f.bad.length==0&&f.n==10,`${w}: the whole menu is inside the viewport and every one of its ${f.n} items can be tapped (off: ${f.bad.join(',')||'none'})`);
  t(f.minH>=31.5,`${w}: items are ≥32 px tall (${Math.round(f.minH)})`);
  await tap('#sv');t(!(await open())&&await A.ev(()=>/Saved/.test(document.querySelector('#toasts').innerText)),`${w}: tapping Save saves and closes the menu`);
  await A.ev(()=>setGraph({nodes:[{id:1,t:'client',x:20,y:90}],edges:[]}));await sleep(200);
  await tap('.dd>button');await tap('#ld');let g=await A.graph();t(g.nodes.length==2&&g.edges.length==1,`${w}: tapping Load restores the saved design`);
  await tap('.dd>button');await tap('#clr');t(await A.ev(()=>!!document.querySelector('#modal.on #cfOk')),`${w}: tapping Clear asks first`);
  await tap('#cfOk');g=await A.graph();t(g.nodes.length==0,`${w}: confirming Clear empties the canvas`)}
 // a menu that is already open stays on screen after the phone rotates
 await p.setViewport({width:812,height:375,isMobile:true,hasTouch:true});await sleep(300);await tap('.dd>button');const r=await fits();t(r.inside,'812×375 landscape: the menu box is capped to the screen (items scroll inside it)');
 t(errs.length==0,'no console/page errors '+errs.join(' | '));await b.close()})();

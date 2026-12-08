// Day 8 fix 2: the drawer / canvas-first layout now starts at 900 px, so tablet portrait (iPad 820) gets a full-width canvas.
const {launch,api,sleep}=require('./lib');
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 await p.keyboard.press('Escape');
 const vp=async(w,h,m)=>{await p.setViewport({width:w,height:h,isMobile:!!m,hasTouch:!!m});await sleep(250)};
 const boot=async()=>{await A.ev(()=>localStorage.clear());await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(400);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true);openScenario('b1',{quiet:true});setGraph()});await sleep(200)};
 const rect=s=>A.ev(s=>{const r=document.querySelector(s).getBoundingClientRect();return{l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}},s);
 const tap=async s=>{const r=await rect(s);await p.touchscreen.tap(r.l+r.w/2,r.t+r.h/2);await sleep(400)};
 const vis=s=>A.ev(s=>{const e=document.querySelector(s);return getComputedStyle(e).visibility!='hidden'&&e.getBoundingClientRect().right>0&&e.getBoundingClientRect().left<innerWidth},s);
 for(const [w,h] of [[820,1180],[900,1100]]){await vp(w,h,true);await boot();
  const L=await A.ev(()=>({w:document.querySelector('#wrap').getBoundingClientRect().width,sw:document.documentElement.scrollWidth,vw:innerWidth}));
  t(L.w>=w-2&&L.sw<=w,`${w} px portrait: canvas is ${Math.round(L.w)} px wide (full width), no horizontal overflow`);
  t(!(await vis('#side'))&&!(await vis('#pal')),`${w} px: Panel and Parts start as closed drawers`);
  const on=await Promise.all(['#btnPanel','#btnParts','#undo','#chk'].map(async s=>{const r=await rect(s);return r.w>0&&r.l>=0&&r.r<=w}));t(on.every(Boolean),`${w} px: Panel, Parts, Undo and Check are on screen`);
  await tap('#btnParts');t(await vis('#pal')&&(await rect('#pal')).w<=340.5,`${w} px: Parts drawer opens (≤340 px)`);
  await tap('#pal .pi[data-t="cdn"]');let g=await A.graph();t(g.nodes.length==1&&g.nodes[0].t=='cdn','tapping a part in the drawer adds it to the canvas');
  const nb=await A.nodeBox(g.nodes[0].id);t(nb.x>=0&&nb.x+nb.w<=w,'the new part is on screen');
  await A.ev(()=>setDrawer(''))}
 for(const w of [901,1024]){await vp(w,900,false);await boot();
  const d=await A.ev(()=>({side:getComputedStyle(document.querySelector('#side')).position,pal:getComputedStyle(document.querySelector('#pal')).position,w:document.querySelector('#wrap').getBoundingClientRect().width,sw:document.documentElement.scrollWidth}));
  t(d.side=='static'&&d.pal=='static'&&d.w>=380&&d.sw<=w,`${w} px: three-column layout kept (canvas ${Math.round(d.w)} px), no overflow`)}
 t(errs.length==0,'no console/page errors '+errs.join(' | '));await b.close()})();

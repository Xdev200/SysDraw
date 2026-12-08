// Day 8 fix 1: a touch-reachable Delete. A visible, aria-labelled 🗑 button appears when a part or arrow is selected (toolbar and Inspect),
// works by tap on a phone, and is undoable. Keyboard Delete still works.
const {launch,api,sleep}=require('./lib');
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 await p.keyboard.press('Escape');
 await p.setViewport({width:375,height:812,isMobile:true,hasTouch:true});
 await A.ev(()=>localStorage.clear());await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(400);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});await sleep(150);
 const rect=s=>A.ev(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return{l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height,vis:getComputedStyle(e).display!='none'&&!e.hidden}},s);
 const tap=async s=>{const r=await rect(s);await p.touchscreen.tap(r.l+r.w/2,r.t+r.h/2);await sleep(250)};
 const tapNode=async id=>{const nb=await A.nodeBox(id);await p.touchscreen.tap(nb.x+90,nb.y+14);await sleep(250)};
 const seed=()=>A.ev(()=>{openScenario('b1',{quiet:true});setGraph({nodes:[{id:1,t:'client',x:20,y:90},{id:2,t:'server',x:20,y:260},{id:3,t:'sql',x:20,y:430}],edges:[{a:1,b:2},{a:2,b:3}]});setDrawer&&setDrawer('')});
 await seed();await sleep(250);
 t(!(await rect('#delSel')).vis,'no selection: the Delete button is hidden');
 await tapNode(2);
 let d=await rect('#delSel');const lab=await A.ev(()=>document.querySelector('#delSel').getAttribute('aria-label'));
 t(d.vis&&d.l>=0&&d.r<=375&&d.t>=0&&d.b<=812&&d.h>=31.5,'selecting a part on a phone shows the 🗑 Delete button on screen, ≥32 px tall');
 t(/^Delete .*Server/i.test(lab),'the button has an aria-label naming the part ("'+lab+'")');
 const bh=await A.ev(()=>document.querySelector('#cvbar').getBoundingClientRect().height);t(bh<45,'the toolbar stays on one row with the Delete button showing ('+Math.round(bh)+' px tall), so it never covers the canvas');
 await tap('#delSel');let g=await A.graph();
 t(g.nodes.length==2&&!g.nodes.some(n=>n.id==2)&&g.edges.length==0,'tapping Delete removes the part and its arrows');
 t(!(await rect('#delSel')).vis,'the button hides again once nothing is selected');
 await tap('#undo');g=await A.graph();
 t(g.nodes.length==3&&g.edges.length==2,'Undo (tap) brings the part and both arrows back');
 // arrow
 const ep=await A.ev(()=>{const e=[...document.querySelectorAll('.ehit')].find(x=>x.dataset.a=='1'&&x.dataset.b=='2');const r=document.querySelector('#cv').getBoundingClientRect();
  for(let tt=.3;tt<.8;tt+=.05){const L=e.getTotalLength(),pt=e.getPointAtLength(L*tt),m=document.querySelector('#vp').getScreenCTM(),x=pt.x*m.a+m.e,y=pt.y*m.d+m.f,h=document.elementFromPoint(x,y);if(h===e)return{x,y}}return null});
 await p.touchscreen.tap(ep.x,ep.y);await sleep(250);
 d=await rect('#delSel');const l2=await A.ev(()=>document.querySelector('#delSel').getAttribute('aria-label'));
 t(d.vis&&/arrow/i.test(l2),'selecting an arrow shows the button labelled for the arrow ("'+l2+'")');
 await tap('#delSel');g=await A.graph();t(g.edges.length==1&&g.nodes.length==3,'tapping Delete removes only the selected arrow');
 await tap('#undo');g=await A.graph();t(g.edges.length==2,'Undo restores the arrow');
 // Inspect
 await A.ev(()=>{sel={n:N(3)};inspect('sql',3);setDrawer('side')});await sleep(350);
 const ins=await A.ev(()=>({btn:!!document.querySelector('#insDel'),al:(document.querySelector('#insDel')||{getAttribute(){}}).getAttribute('aria-label'),txt:document.querySelector('#sideBody').innerText}));
 t(ins.btn&&/Delete/.test(ins.al||''),'Inspect shows a labelled Delete button for the selected part ("'+ins.al+'")');
 t(!/Press Delete to remove the selected node/.test(ins.txt)&&/Delete this part/.test(ins.txt),'the old keyboard-only "Press Delete…" copy is replaced');
 await tap('#insDel');g=await A.graph();t(g.nodes.length==2&&!g.nodes.some(n=>n.id==3),'tapping Inspect › Delete removes the part');
 t(!(await A.ev(()=>!!document.querySelector('#insDel'))),'Inspect drops the Delete button after the part is gone');
 await A.ev(()=>setDrawer(''));await sleep(400);await tap('#undo');g=await A.graph();t(g.nodes.length==3,'Undo restores it');
 // keyboard unchanged
 await p.setViewport({width:1440,height:900});await sleep(250);await seed();await sleep(200);
 const nb=await A.nodeBox(3);await p.mouse.click(nb.x+90,nb.y+14);await sleep(150);await p.keyboard.press('Delete');await sleep(120);g=await A.graph();
 t(g.nodes.length==2,'keyboard Delete still removes the selected part on desktop');
 t(errs.length==0,'no console/page errors '+errs.join(' | '));await b.close()})();

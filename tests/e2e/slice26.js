// W1-4: canvas-first layout at ≤900 px (Day 8: was 768). Taps use the touchscreen at 375; widths at 1440 / 1024 / 901 / 900 / 768 / 375.
const {launch,api,sleep}=require('./lib');
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 await p.keyboard.press('Escape');
 const vp=async(w,h,mobile)=>{await p.setViewport({width:w,height:h,isMobile:!!mobile,hasTouch:!!mobile})};
 const boot=async(keepTour)=>{await A.ev(()=>localStorage.clear());await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(400);if(!keepTour)await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});await sleep(150)};
 const rect=sel=>A.ev(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return{l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}},sel);
 const inView=async sel=>{const r=await rect(sel);return !!r&&r.w>0&&r.h>0&&r.l>=-0.5&&r.t>=-0.5&&r.r<=(await A.ev(()=>innerWidth))+0.5&&r.b<=(await A.ev(()=>innerHeight))+0.5};
 const vis=sel=>A.ev(s=>{const e=document.querySelector(s);return !!e&&getComputedStyle(e).visibility!='hidden'&&e.getBoundingClientRect().right>0&&e.getBoundingClientRect().left<innerWidth},sel);
 const drawer=()=>A.ev(()=>document.body.getAttribute('data-drawer'));
 const tap=async sel=>{await A.ev(s=>document.querySelector(s).scrollIntoView({block:'nearest'}),sel);const r=await rect(sel);await p.touchscreen.tap(r.l+r.w/2,r.t+r.h/2);await sleep(350)};
 // ---------- 375 ----------
 await vp(375,812,true);await boot();await A.ev(()=>openScenario('b1',{quiet:true}));await sleep(200);
 const L=await A.ev(()=>({vw:innerWidth,sw:document.documentElement.scrollWidth,w:document.querySelector('#wrap').getBoundingClientRect().width,h:document.querySelector('#wrap').getBoundingClientRect().height}));
 t(L.w>=343&&L.vw==375&&L.sw<=375,'375×812: #wrap is '+Math.round(L.w)+' px wide (≥343), no horizontal overflow (viewport '+L.vw+', doc '+L.sw+')');
 t(L.h>=450,'375×812: canvas is '+Math.round(L.h)+' px tall');
 t((await Promise.all(['#undo','#redo','#btnPanel','#btnParts','#chk'].map(inView))).every(Boolean),'toolbar (Undo, Redo, Panel, Parts) and Check design are on screen');
 t(!(await vis('#side'))&&!(await vis('#pal'))&&!(await drawer()),'both drawers start closed (visibility hidden, out of the tab order)');
 await A.ev(()=>{openScenario('b1',{quiet:true});setGraph()});await sleep(150);
 const card=await rect('.empty-state'),w0=await rect('#wrap');
 t(!!card&&card.l>=w0.l&&card.r<=w0.r&&await inView('.empty-state')&&await inView('#esAdd'),'slice25 re-check: the empty-state card and its Add Client button are inside the canvas and on screen at 375');
 await tap('#esAdd');let g=await A.graph();
 t(g.nodes.length==1&&g.nodes[0].t=='client'&&!(await A.ev(()=>!!document.querySelector('.empty-state:not([hidden])'))),'tapping Add Client places a Client and hides the card');
 const nb0=await A.nodeBox(g.nodes[0].id);t(nb0.x>=0&&nb0.x+nb0.w<=375&&nb0.y>=0,'the placed node is fully on screen ('+Math.round(nb0.x)+','+Math.round(nb0.y)+')');
 // parts drawer
 await tap('#btnParts');t(await drawer()=='pal'&&await vis('#pal')&&await A.ev(()=>document.querySelector('#btnParts').getAttribute('aria-expanded'))=='true','Parts opens the palette drawer (aria-expanded=true)');
 const pr=await rect('#pal');t(pr.l>=0&&pr.r<=375+0.5&&pr.w<=0.85*375+1,'drawer fits the screen and leaves a strip of canvas ('+Math.round(pr.w)+' px)');
 t(await A.ev(()=>{const s=document.querySelector('#scrim');return getComputedStyle(s).opacity=='1'&&s.getBoundingClientRect().width>=375}),'scrim dims the canvas');
 await p.touchscreen.tap(20,400);await sleep(350);t(!(await drawer())&&!(await vis('#pal')),'tapping the scrim closes the drawer');
 await tap('#btnParts');await p.keyboard.press('Escape');await sleep(350);t(!(await drawer()),'Escape closes it');
 await tap('#btnParts');await tap('#pal .dclose');t(!(await drawer()),'✕ Close closes it');
 t(await A.ev(()=>document.activeElement&&document.activeElement.id=='btnParts'),'focus returns to the Parts button');
 await tap('#btnParts');await tap('#pal .pi[data-t="server"]');g=await A.graph();
 t(g.nodes.length==2&&g.nodes[1].t=='server'&&!(await drawer()),'tapping a part adds it and closes the drawer');
 await tap('#btnParts');await tap('#pal .pi[data-t="sql"]');await tap('#btnParts');await tap('#pal .pi[data-t="cache"]');g=await A.graph();
 const boxes=await Promise.all(g.nodes.map(n=>A.nodeBox(n.id)));
 const overlap=boxes.some((a,i)=>boxes.some((c,j)=>i<j&&Math.abs(a.x-c.x)<a.w&&Math.abs(a.y-c.y)<a.h));
 t(g.nodes.length==4&&!overlap,'four tapped parts do not overlap each other');
 t(boxes.every(x=>x.x>=0&&x.x+x.w<=375)&&boxes.at(-1).y+boxes.at(-1).h<=await A.ev(()=>innerHeight),'every tapped part, including the last, is on screen horizontally and the last is panned into view');
 // panel drawer + Check
 await tap('#btnPanel');t(await drawer()=='side'&&await vis('#side')&&await A.ev(()=>/Requirements/i.test(document.querySelector('#sideBody').innerText)),'Panel opens the brief and checklist drawer');
 await tap('#side .dclose');
 await A.ev(()=>{openScenario('b1',{quiet:true});build([['client',16,100],['server',16,260],['sql',16,420]],[[1,2]])});await sleep(150);
 await tap('#chk');
 t(await drawer()=='side'&&await inView('#sideBody .res .score')||await A.ev(()=>{const e=document.querySelector('#sideBody .score').getBoundingClientRect();return e.top>=0&&e.bottom<=innerHeight}),'Check design opens the Panel drawer with the stars and score line in view');
 t(await A.ev(()=>document.querySelector('#side .dclose').getBoundingClientRect().top>=0&&document.querySelector('main').scrollTop==0&&document.querySelector('#side .tabs').getBoundingClientRect().top>=0),'the drawer header and tabs stay put while the result scrolls inside the panel');
 t(await A.ev(()=>{const e=document.querySelector('#sideBody .res .stars').getBoundingClientRect(),sc=document.querySelector('#sideBody .score').getBoundingClientRect(),at=(x,y)=>{const n=document.elementFromPoint(x,y);return !!n&&!n.closest('#toasts')};return e.top>=0&&at(e.left+10,e.top+e.height/2)&&at(sc.left+10,sc.top+sc.height/2)}),'after Check the stars and score line are scrolled into view and not covered by a toast');
 const tr=await A.ev(()=>[...document.querySelectorAll('#toasts .toast')].map(e=>{const r=e.getBoundingClientRect();return[r.left>=0,r.right<=innerWidth]}));
 t(tr.length>0&&tr.every(x=>x[0]&&x[1]),'toasts fit the 375 px screen ('+tr.length+')');
 {const n0=await A.ev(()=>document.querySelectorAll('#toasts .toast').length);const tr0=await rect('#toasts .toast');await p.touchscreen.tap(tr0.l+tr0.w/2,tr0.t+tr0.h/2);await sleep(200);t(n0>0&&await A.ev(()=>document.querySelectorAll('#toasts .toast').length)==n0-1,'tapping a toast dismisses it on a phone')}
 await tap('#side .dclose');
 await A.ev(()=>{openScenario('b2',{fromLanding:true})});await sleep(350);t(await drawer()=='side','opening a scenario (campaign / daily / Next) opens the brief drawer');
 await A.ev(()=>setDrawer(''));await A.ev(()=>{openScenario('b3',{fromLanding:true,quiet:true})});await sleep(350);t(!(await drawer()),'opening with {quiet:true} (page load, track switch) leaves the canvas clear');
 // palette item no longer inspects on narrow
 // ---------- tour at 375 ----------
 await boot(true);
 const tour=await A.ev(()=>({on:Onboarding.active,step:Onboarding.i,title:document.querySelector('#coach .ctitle').innerText}));
 t(tour.on&&tour.step==0&&/Add a component/.test(tour.title),'mobile tour starts with "Add a component"');
 const co=await rect('#coach'),ring=await rect('#coachRing'),pb=await rect('#btnParts');
 t(co.l>=0&&co.r<=375&&co.t>=0&&co.b<=812&&ring.l<=pb.l+1&&ring.r>=pb.r-1&&ring.t<=pb.t+1&&ring.b>=pb.b-1,'coach card is on screen and the ring surrounds the 🧩 Parts button');
 t(/Tap <b>🧩 Parts<\/b>|Tap 🧩 Parts/.test(await A.ev(()=>document.querySelector('#coach .cbody').innerHTML))||/Tap\s+🧩 Parts/.test(await A.ev(()=>document.querySelector('#coach .cbody').innerText)),'tour wording is for touch (tap Parts, tap a component)');
 await tap('#btnParts');await sleep(450);
 const ring2=await rect('#coachRing'),first=await rect('#pal .pi');
 t(ring2.l<=first.l+1&&ring2.r>=first.r-1&&Math.abs(ring2.t-first.t)<12,'with Parts open the ring moves to the first part '+JSON.stringify([ring2,first]));
 await p.touchscreen.tap(first.l+first.w/2,first.t+first.h/2);await sleep(400);
 t(await A.ev(()=>Onboarding.i==1&&g.nodes.length==1)&&!(await drawer()),'tapping a part adds it, closes the drawer and advances the tour to step 2');
 t(await inView('#coach')&&await A.ev(()=>/Connect/.test(document.querySelector('#coach .ctitle').innerText)),'step 2 coach is on screen, anchored to a visible node');
 await A.ev(()=>Onboarding.finish(true));
 // ---------- 768 ----------
 await vp(768,900,true);await boot();await A.ev(()=>openScenario('b1',{quiet:true}));await sleep(150);
 const w768=await A.ev(()=>document.querySelector('#wrap').getBoundingClientRect().width);t(w768>=700,'768×900: #wrap is '+Math.round(w768)+' px wide (≥700)');
 t(!(await vis('#side'))&&!(await vis('#pal'))&&await inView('#btnPanel')&&await inView('#btnParts'),'768: drawers closed, toggles on screen');
 await tap('#btnParts');t(await vis('#pal')&&(await rect('#pal')).w<=340.5,'768: Parts drawer opens (≤340 px wide)');await tap('#pal .dclose');
 // ---------- 769, 1024 and 1440 stay three-column ----------
 for(const w of [901,1024,1440]){await vp(w,900,false);await sleep(250);
  const d=await A.ev(()=>({side:getComputedStyle(document.querySelector('#side')).position,pal:getComputedStyle(document.querySelector('#pal')).position,nar:getComputedStyle(document.querySelector('#btnParts')).display,head:getComputedStyle(document.querySelector('#pal .dhead')).display,w:document.querySelector('#wrap').getBoundingClientRect().width,sv:getComputedStyle(document.querySelector('#side')).visibility}));
  t(d.side=='static'&&d.pal=='static'&&d.nar=='none'&&d.head=='none'&&d.sv=='visible'&&d.w>200,w+' px: unchanged three-column layout, no drawer buttons (canvas '+Math.round(d.w)+' px)')}
 // palette tap on desktop still inspects (does not add)
 await A.ev(()=>{openScenario('b1',{quiet:true});setGraph()});const n0=(await A.graph()).nodes.length;await A.click('#pal .pi[data-t="cdn"]');
 t((await A.graph()).nodes.length==n0&&await A.ev(()=>tab)=='inspect','desktop: tapping a palette item still opens Inspect and adds nothing');
 // resizing a phone-sized window up closes an open drawer
 await vp(375,812,true);await sleep(200);await A.ev(()=>setDrawer('pal'));await vp(1024,800,false);await sleep(300);t(!(await drawer()),'growing past 900 px closes an open drawer');
 t(errs.length==0,'no console/page errors '+errs.join(' | '));await b.close()})();

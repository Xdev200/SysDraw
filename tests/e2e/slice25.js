// W1-10: empty-canvas card, progressive tip pill. Real mouse for every step.
const {launch,api,sleep}=require('./lib');
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 await p.keyboard.press('Escape');
 const boot=async(seed)=>{await A.ev(s=>{localStorage.clear();for(const k in s)localStorage.setItem(k,s[k])},seed||{});await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(300);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});await sleep(100)};
 const card=()=>A.ev(()=>{const e=document.querySelector('.empty-state');if(!e||e.hidden||!e.offsetParent)return null;const r=e.getBoundingClientRect(),w=document.querySelector('#wrap').getBoundingClientRect();return{txt:e.innerText.replace(/\n/g,' | '),inCanvas:r.left>=w.left&&r.right<=w.right&&r.top>=w.top&&r.bottom<=w.bottom,btn:e.querySelector('button').innerText}});
 const tip=()=>A.ev(()=>{const e=document.querySelector('.tip');return e.hidden||!e.offsetParent?'':e.innerText});
 await boot();
 const c0=await card();t(!!c0&&c0.inCanvas&&c0.btn=='Add Client','empty b1 canvas shows .empty-state with an "Add Client" button '+JSON.stringify(c0));
 t((await tip())=='','the tip pill stays hidden while the card is showing');
 // dropping a palette part on top of the card still works (the card does not eat the drop)
 await A.dragPalette('client',(await A.ev(()=>{const r=document.querySelector('#wrap').getBoundingClientRect();return r.left+r.width/2}))|0,(await A.ev(()=>{const r=document.querySelector('#wrap').getBoundingClientRect();return r.top+r.height/2}))|0);
 t((await A.graph()).nodes.length==1&&!(await card()),'dragging a part onto the card places it and hides the card');
 await A.ev(()=>{Hist.undo()});await sleep(80);t(!!(await card()),'undo back to an empty canvas brings the card back');
 // the button
 await p.click('#esAdd');await sleep(150);let g=await A.graph();
 t(g.nodes.length==1&&g.nodes[0].t=='client'&&!(await card()),'clicking "Add Client" places a Client and the card disappears');
 const nb=await A.nodeBox(g.nodes[0].id);const wr=await A.ev(()=>{const r=document.querySelector('#wrap').getBoundingClientRect();return{l:r.left,t:r.top,w:r.width,h:r.height}});
 t(nb.x>=wr.l&&nb.x+nb.w<=wr.l+wr.w&&nb.y>=wr.t&&nb.y+nb.h<=wr.t+wr.h,'the placed node is fully inside the visible canvas');
 // tip pill: step 1 until the first connection
 t((await tip())==await A.ev(()=>TIP_A)&&/blue dot/.test(await tip()),'tip pill A (connect instruction) shows once a node exists: "'+await tip()+'"');
 await A.dragPalette('server',900,300);g=await A.graph();t(/blue dot/.test(await tip()),'still tip A with two unconnected nodes');
 await A.connectNodes(g.nodes[0].id,g.nodes[1].id);await sleep(100);
 t(/Delete removes the selection/.test(await tip())&&/pan/.test(await tip()),'after the first connection the pill switches to the Delete / pan tips');
 await sleep(8400);t((await tip())==''&&await A.ev(()=>STORE.get('ui.tipDone'))=='1','the tips hide by themselves after 8 s (ui.tipDone=1)');
 await A.ev(()=>{Hist.undo()});await sleep(80);t((await tip())=='','after that the pill never comes back (even with no connections)');
 await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(300);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});
 t((await tip())=='','still hidden after a reload');
 // clear canvas → card is back
 await A.clear();await sleep(100);t(!!(await card()),'Clear canvas brings the card back');
 // the tour owns the empty canvas
 await A.ev(()=>Onboarding.start(true));await sleep(150);t(!(await card()),'the card is hidden while the tutorial runs');
 await A.ev(()=>Onboarding.finish(true));await sleep(100);t(!!(await card()),'skipping the tutorial on an empty canvas shows the card');
 // returning user: a saved design with arrows never sees the pill
 const draft={v:1,at:new Date().toISOString(),graph:{nodes:[{id:1,t:'client',x:60,y:200},{id:2,t:'server',x:300,y:200}],edges:[{a:1,b:2}]}};
 await boot({'sysdraw-test.draft.b1':JSON.stringify(draft),'sysdraw.draft.b1':JSON.stringify(draft)});
 t((await A.graph()).edges.length==1&&(await tip())==''&&!(await card()),'a saved design with arrows opens with no card and no tip pill');
 // frontend track
 await boot();await A.ev(()=>setTrack('frontend'));await sleep(200);await A.clear();await sleep(100);
 const cf=await card();t(!!cf&&cf.btn=='Add Browser','frontend track: button says "Add Browser" '+JSON.stringify(cf));
 await p.click('#esAdd');await sleep(150);t((await A.graph()).nodes[0].t=='browser-client','it places the track\'s first part (browser-client)');
 await A.ev(()=>setTrack('backend'));
 // small screens: card is inside the canvas, pill is hidden by the existing ≤768px rule
 // 768: fits. 375: the canvas itself is still pushed off-screen by the side panel + palette (W1-4 fixes that layout), so only the logic is asserted there.
 for(const [w,h] of [[768,900],[375,800]]){await p.setViewport({width:w,height:h});await boot();await A.ev(()=>{setGraph();});await sleep(150);
  const c=await card();t(!!c&&c.btn=='Add Client',w+'px: the empty card is shown with its button');
  if(w==768){t(c.inCanvas,'768px: the card fits inside the canvas');t(await A.ev(()=>{const e=document.querySelector('#esAdd').getBoundingClientRect();return e.width>0&&e.right<=innerWidth&&e.bottom<=innerHeight}),'768px: the Add button is on screen')}}
 await p.setViewport({width:1440,height:900});
 t(errs.length==0,'no console/page errors '+errs.join(' | '));await b.close()})();

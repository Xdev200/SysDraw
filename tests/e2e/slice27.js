// W1-5: pointer events. Real CDP touch events at 375×812 for drag, pan, tap port → tap target, cancel; mouse parity at 1440.
const {launch,api,sleep}=require('./lib');
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 await p.keyboard.press('Escape');
 const nav=[];p.on('framenavigated',f=>nav.push(f.url()));
 await p.setViewport({width:375,height:812,isMobile:true,hasTouch:true});
 await A.ev(()=>localStorage.clear());await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(400);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true);openScenario('b1',{quiet:true})});await sleep(200);
 const cdp=await p.createCDPSession();
 const T=(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[{x:pt.x,y:pt.y}]:[]});
 const tapAt=async pt=>{await T('touchStart',pt);await sleep(30);await T('touchEnd');await sleep(120)};
 const dragTo=async(a,c,steps=12)=>{await T('touchStart',a);for(let i=1;i<=steps;i++)await T('touchMove',{x:a.x+(c.x-a.x)*i/steps,y:a.y+(c.y-a.y)*i/steps});await T('touchEnd');await sleep(200)};
 const nodeC=i=>A.ev(i=>{const r=document.querySelectorAll('#ng .node>rect')[i].getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}},i);
 const portC=i=>A.ev(i=>{const r=document.querySelectorAll('#ng .port')[i].getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}},i);
 const edges=()=>A.ev(()=>SysDraw.graph.edges.length),pan=()=>A.ev(()=>({...SysDraw.pan}));
 const rect=sel=>A.ev(s=>{const r=document.querySelector(s).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height}},sel);
 const tapEl=async sel=>{const r=await rect(sel);await tapAt(r)};
 // ---- build on the phone with taps only ----
 await A.ev(()=>setGraph());await sleep(100);
 await tapEl('#esAdd');await tapEl('#btnParts');await tapEl('#pal .pi[data-t="server"]');
 let g=await A.graph();t(g.nodes.length==2,'two parts placed by tapping (Add Client, Parts → Web/App Server)');
 t(await A.ev(()=>getComputedStyle(document.querySelector('#wrap')).touchAction)=='none'&&await A.ev(()=>getComputedStyle(document.querySelector('#cv')).touchAction)=='none','touch-action is none on #wrap and #cv');
 t(await A.ev(()=>parseFloat(getComputedStyle(document.querySelector('.porthit')).r))>=20,'port touch target is ≥44 px across on a coarse pointer (r='+await A.ev(()=>getComputedStyle(document.querySelector('.porthit')).r)+')');
 // ---- roadmap acceptance: touch drag port → node creates 1 edge ----
 await dragTo(await portC(0),await nodeC(1));
 t(await edges()==1,'touch drag from a port onto another node creates 1 edge');
 t(await A.ev(()=>!document.querySelector('.edge.pending')&&!document.querySelector('#armNote:not([hidden])')),'no pending line or armed state is left behind');
 // ---- tap port → tap target ----
 await A.ev(()=>{const n=SysDraw.graph.nodes;SysDraw.graph.edges.length=0;draw()});await sleep(100);
 await tapAt(await portC(0));
 t(await A.ev(()=>!!document.querySelector('.node.armed')&&!document.querySelector('#armNote').hidden&&/Tap another part/.test(document.querySelector('#armNote').innerText)),'tapping a port arms it: node highlighted and "Tap another part to connect" shown');
 t(await edges()==0,'arming creates no edge yet');
 await tapAt(await nodeC(1));
 t(await edges()==1&&await A.ev(()=>!document.querySelector('.node.armed')&&document.querySelector('#armNote').hidden),'tapping a second node completes the connection and disarms');
 g=await A.graph();t(g.edges[0].a==g.nodes[0].id&&g.edges[0].b==g.nodes[1].id,'direction is port-node → target');
 // tapping again to repeat does not duplicate
 await tapAt(await portC(0));await tapAt(await nodeC(1));t(await edges()==1,'repeating the same connection does not add a duplicate');
 // disarm paths
 await tapAt(await portC(1));t(await A.ev(()=>!!document.querySelector('.node.armed')),'armed (second node)');
 await tapAt(await portC(1));t(await A.ev(()=>!document.querySelector('.node.armed')),'tapping the same port again disarms');
 await tapAt(await portC(1));await tapAt({x:300,y:700});t(await A.ev(()=>!document.querySelector('.node.armed')),'tapping empty canvas disarms');
 await tapAt(await portC(1));await p.keyboard.press('Escape');await sleep(100);t(await A.ev(()=>!document.querySelector('.node.armed')),'Escape disarms');
 // tap port, then tap the *port* of another node
 await A.ev(()=>{SysDraw.graph.edges.length=0;draw()});await sleep(100);
 await tapAt(await portC(1));await tapAt(await portC(0));g=await A.graph();
 t(g.edges.length==1&&g.edges[0].a==g.nodes[1].id&&g.edges[0].b==g.nodes[0].id,'tap port, then tap another node\'s port also connects (target is that node)');
 // ---- node drag with a finger ----
 const n0=(await A.graph()).nodes[0],c0=await nodeC(0);
 await dragTo({x:c0.x-30,y:c0.y},{x:c0.x-30+40,y:c0.y+60},10);
 let m=(await A.graph()).nodes[0];t(m.x==n0.x+40&&m.y==n0.y+60,'finger drag moves the node by the drag distance ('+(m.x-n0.x)+','+(m.y-n0.y)+')');
 const histBefore=await A.ev(()=>Hist.canUndo?1:0);
 const c1=await nodeC(0);await T('touchStart',{x:c1.x-30,y:c1.y});await T('touchMove',{x:c1.x-27,y:c1.y+3});await T('touchEnd');await sleep(200);
 const m2=(await A.graph()).nodes[0];t(m2.x==m.x&&m2.y==m.y&&await A.ev(()=>tab)=='inspect','a 3 px finger wobble is a tap: node does not move, Inspect opens');
 // ---- swipe on the canvas pans and does not navigate ----
 const p0=await pan(),nb=nav.length;
 await T('touchStart',{x:330,y:640});for(let i=1;i<=10;i++)await T('touchMove',{x:330-i*28,y:640});await T('touchEnd');await sleep(400);
 const p1=await pan();
 t(Math.abs((p1.x-p0.x)+280)<=2,'a horizontal swipe on the canvas pans it by the swipe distance ('+(p1.x-p0.x)+')');
 t(nav.length==nb&&/\?app=1/.test(p.url())&&await A.ev(()=>scrollX)==0,'the swipe does not navigate the page (no back-swipe, no page scroll)');
 // edge-to-edge swipes from both screen edges
 for(const [x0,x1] of [[2,300],[373,70]]){const nb2=nav.length;await T('touchStart',{x:x0,y:600});for(let i=1;i<=10;i++)await T('touchMove',{x:x0+(x1-x0)*i/10,y:600});await T('touchEnd');await sleep(300);t(nav.length==nb2&&/\?app=1/.test(p.url()),'swipe starting at the screen edge ('+x0+' → '+x1+') does not navigate')}
 // ---- cancel (system gesture) mid-drag leaves nothing stuck ----
 await A.ev(()=>{SysDraw.graph.edges.length=0;draw()});const pc=await portC(0);
 await T('touchStart',pc);for(let i=1;i<=4;i++)await T('touchMove',{x:pc.x-20*i,y:pc.y+20*i});await T('touchCancel');await sleep(200);
 t(await edges()==0&&await A.ev(()=>!document.querySelector('.edge.pending')&&!document.body.classList.contains('x')),'touchcancel mid-link: no edge, no pending line');
 const pc2=await portC(0);await dragTo(pc2,await nodeC(1));t(await edges()==1,'the next gesture works after a cancel');
 // ---- edge select by touch (pan back first: the swipe above moved the canvas) ----
 await A.ev(()=>{SysDraw.pan.x=0;SysDraw.pan.y=0;draw()});await sleep(100);
 const mid=await A.ev(()=>{const e=document.querySelector('.edge:not(.pending)'),L=e.getTotalLength(),pt=e.getPointAtLength(L/2),m=e.getScreenCTM();return{x:pt.x*m.a+m.e,y:pt.y*m.d+m.f}});
 const hitEl=await A.ev(([x,y])=>{const e=document.elementFromPoint(x,y);return e&&(e.getAttribute('class')||e.tagName)},[mid.x+8,mid.y]);await tapAt({x:mid.x+8,y:mid.y});t(await A.ev(()=>!!document.querySelector('.edge.sel')),'tapping 8 px off an edge selects it (wider touch hit area) '+JSON.stringify({mid,hitEl}));
 // ---- after Check, the drawer shows the result ----
 await tapEl('#chk');t(await A.ev(()=>document.body.getAttribute('data-drawer'))=='side','Check design by touch opens the Panel drawer');
 // ---- 1440: the mouse behaves the same ----
 await p.setViewport({width:1440,height:900,isMobile:false,hasTouch:false});await sleep(250);
 await A.ev(()=>{openScenario('b1',{quiet:true});setGraph()});await A.dragPalette('client',450,250);await A.dragPalette('server',750,250);g=await A.graph();
 await A.connectNodes(g.nodes[0].id,g.nodes[1].id);t((await A.graph()).edges.length==1,'mouse: drag port → node still creates 1 edge');
 const P0=await A.ev(()=>{const r=document.querySelectorAll('#ng .port')[1].getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}}),N0=await A.nodeBox(g.nodes[0].id);
 await p.mouse.click(P0.x,P0.y);await sleep(100);t(await A.ev(()=>!!document.querySelector('.node.armed')),'mouse: a plain click on a port arms it too');
 await p.mouse.click(N0.x+60,N0.y+30);await sleep(100);t((await A.graph()).edges.length==2&&await A.ev(()=>!document.querySelector('.node.armed')),'mouse: then a click on a node connects (server → client)');
 t(await A.ev(()=>parseFloat(getComputedStyle(document.querySelector('.porthit')).r))==14,'mouse: port hit radius stays 14');
 t(errs.length==0,'no console/page errors '+errs.join(' | '));await b.close()})();

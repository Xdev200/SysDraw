const {launch,api,sleep}=require('./lib');const fs=require('fs');
(async()=>{const {b,p,errs,dl}=await launch();const A=api(p);const R=[];const t=(ok,m)=>{R.push((ok?'PASS ':'FAIL ')+m)};
 await p.keyboard.press('Escape');await A.clear();
 t(await A.ev(()=>{const s=document.querySelector('#side').getBoundingClientRect(),w=document.querySelector('#wrap').getBoundingClientRect(),p=document.querySelector('#pal').getBoundingClientRect();return s.right<=w.left+1&&w.right<=p.left+1&&s.left<8&&p.right>innerWidth-8}),'reading panel is on the left, palette on the right');
 
 await A.dragPalette('client',450,250);await A.dragPalette('server',750,250);await A.dragPalette('sql',1000,420);
 let g=await A.graph();t(g.nodes.length==3,'palette drag → canvas x3');const [c,s,d]=g.nodes.map(n=>n.id);
 await A.ev(()=>setTab('brief'));const before=g.nodes[0];await A.moveNode(c,-60,40);g=await A.graph();
 t(g.nodes[0].x==before.x-60&&g.nodes[0].y==before.y+40,'drag moves node');t(await A.ev(()=>tab)=='brief','dragging a node does NOT switch side panel to Inspect');
 await A.clickNode(s);t(await A.ev(()=>tab+':'+inspectT)=='inspect:server','plain click on node opens Inspect');
 await A.connectNodes(c,s);await A.connectNodes(s,d);g=await A.graph();t(g.edges.length==2,'port → node connect x2');
 // escape cancels a pending link
 const S=await A.nodeBox(s);await p.mouse.move(S.x+S.w,S.y+S.h/2);await p.mouse.down();await p.mouse.move(600,600,{steps:5});await p.keyboard.press('Escape');await p.mouse.move(1000,450,{steps:5});await p.mouse.up();await sleep(50);
 g=await A.graph();t(g.edges.length==2&&await A.ev(()=>!document.querySelector('.edge.pending')),'Esc cancels an in-progress connection');
 const mid=await A.ev(()=>{const e=document.querySelector('.edge');const L=e.getTotalLength(),pt=e.getPointAtLength(L/2);const m=e.getScreenCTM();return{x:pt.x*m.a+m.e,y:pt.y*m.d+m.f}});
 await p.mouse.click(mid.x,mid.y+5);await sleep(50);t(await A.ev(()=>!!document.querySelector('.edge.sel')),'edge selectable 5px off the line');
 await p.keyboard.press('Delete');await sleep(50);g=await A.graph();t(g.edges.length==1,'Delete removes selected edge');
 await A.clickNode(d);await p.keyboard.press('Backspace');await sleep(50);g=await A.graph();t(g.nodes.length==2&&g.edges.length==0,'select node + Backspace removes node and its edges');
 t(!(await A.ev(()=>document.querySelector('#sideBody').innerText)).includes('Press Delete'),'Inspect panel drops stale "Press Delete" text after delete');
 // delete guarded while modal open
 await A.clickNode(c);await A.ev(()=>showCampaign());await p.keyboard.press('Delete');g=await A.graph();t(g.nodes.length==2,'Delete ignored while a modal is open');await p.keyboard.press('Escape');
 const p0=await A.ev(()=>({...pan}));await A.pan(700,700,-100,-50);const p1=await A.ev(()=>({...pan}));t(p1.x==p0.x-100&&p1.y==p0.y-50,'drag background pans');
 await A.dragPalette('sql',1000,600);g=await A.graph();const nd=g.nodes.at(-1);const nb=await A.nodeBox(nd.id);t(Math.abs(nb.x+90-1000)<2&&Math.abs(nb.y+34-600)<2,'drop lands under cursor after pan');
 await A.connectNodes(s,nd.id);g=await A.graph();t(g.edges.length==1,'connect after pan');
 // right-click does not start a drag
 const bx=await A.nodeBox(c);await p.mouse.move(bx.x+100,bx.y+15);await p.mouse.down({button:'right'});await p.mouse.move(bx.x+300,bx.y+200,{steps:5});await p.mouse.up({button:'right'});const nb2=await A.nodeBox(c);t(nb2.x==bx.x&&nb2.y==bx.y,'right-drag does not move node');
 // hints. W3-5: the first Hints show the scenario's tips (slice57 covers that order), so walk past them to the check hints this slice tests.
 await A.ev(()=>{const n=((cur&&cur.tips)||[]).length;for(let i=0;i<n;i++)hintBtn();document.querySelector('#toasts').innerHTML=''});await sleep(100);
 await A.click('#hint');t(/Hint/.test(await A.ev(()=>document.querySelector('#toasts').innerText)),'💡 Hint shows a toast');
 t(await A.ev(()=>{const t=document.querySelector('#toasts .toast').getBoundingClientRect(),s=document.querySelector('#side').getBoundingClientRect(),p=document.querySelector('#pal').getBoundingClientRect();return t.left>=s.right-2&&t.right<=p.left+2}),'toast sits in the canvas gutter, clear of both panels');
 await sleep(4600);let side=await A.ev(()=>document.querySelector('#sideBody').innerText);t(/Hints/i.test(side)||await A.ev(()=>!!document.querySelector('#sideBody .rule .h')),'💡 Hint persists in the Scenario panel after the toast fades');
 const h1=await A.ev(()=>[...revealed]);await A.click('#hint');const h2=await A.ev(()=>[...revealed]);t(h2.length==h1.length+1,'second 💡 Hint reveals a different failing check ('+h2.length+')');
 await A.click('#chk');t(await A.ev(()=>document.querySelectorAll('#sideBody .rule .h').length)>=2,'revealed hints survive a re-Check');
 const rv=await p.$('#sideBody .rule button[data-act="revealHint"]');if(rv){const n0=await A.ev(()=>revealed.size);await rv.click();await sleep(80);t(await A.ev(()=>revealed.size)==n0+1,'Reveal hint button on a failed check works')}
 await A.ev(()=>{P.pro=true});await A.ev(()=>exportPNG());await sleep(1500);const files=fs.readdirSync(dl);t(files.some(f=>f.endsWith('.png')&&fs.statSync(dl+'/'+f).size>5000),'Export PNG downloads a file '+files.join(','));
 if(files[0])fs.copyFileSync(dl+'/'+files[0],'/tmp/export-test.png');
 t(errs.length==0,'no console/page errors '+errs.join(' | '));console.log(R.join('\n'));await b.close()})();

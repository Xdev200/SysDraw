// W1-3: autosave. Edits are written to draft.<scenario> (debounced), restored on reload, kept per scenario,
// never replace the explicit Save, flushed when leaving, and a failing write does not break the canvas.
const {launch,api,sleep}=require('./lib');
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 await p.keyboard.press('Escape');
 const reload=async()=>{await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(300);await A.ev(()=>Onboarding.active&&Onboarding.finish(true));await p.keyboard.press('Escape')};
 const gr=()=>A.ev(()=>JSON.parse(JSON.stringify({nodes:SysDraw.graph.nodes,edges:SysDraw.graph.edges})));
 const draft=id=>A.ev(id=>JSON.parse(localStorage.getItem('sysdraw.draft.'+id)),id);
 await A.ev(()=>{localStorage.clear();P.best.b1={stars:3,xp:155};P.solves=1;saveP()});await reload();
 t(await A.ev(()=>cur&&cur.id)=='b2','profile with b1 solved reopens on b2');
 // ---- 1. mouse edits survive a reload ----
 await A.dragPalette('client',450,250);await A.dragPalette('lb',750,250);await A.dragPalette('server',1000,250);
 const ids=(await A.graph()).nodes.map(n=>n.id);await A.connectNodes(ids[0],ids[1]);await A.connectNodes(ids[1],ids[2]);
 t((await A.ev(()=>document.querySelector('#asv').innerText))=='Saving…','status says "Saving…" while the write is pending');
 await sleep(700);
 t((await A.ev(()=>document.querySelector('#asv').innerText)).trim()=='Draft saved'&&await A.ev(()=>document.querySelector('#asv use').getAttribute('href'))=='#ui-check','status says "Draft saved" with a check icon after the debounce');
 const before=await gr();const d1=await draft('b2');
 t(d1&&d1.v==1&&typeof d1.at=='string'&&JSON.stringify(d1.graph)==JSON.stringify(before),'draft.b2 holds the canvas in a versioned envelope');
 await reload();
 const after=await gr();t(JSON.stringify(after)==JSON.stringify(before)&&after.nodes.length==3&&after.edges.length==2,'reload restores 3 components and 2 connections exactly');
 t(await A.ev(()=>cur.id)=='b2','…on the same scenario');
 // moving a node counts as an edit
 await A.moveNode(ids[2],0,120);await sleep(700);const moved=await gr();await reload();
 t(JSON.stringify(await gr())==JSON.stringify(moved)&&moved.nodes[2].y!=before.nodes[2].y,'dragging a node is autosaved too');
 // ---- 2. debounce: many edits, one write ----
 await A.ev(()=>{window.__w=0;const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k=='sysdraw.draft.b2')__w++;return o.call(this,k,v)}});
 await A.ev(()=>{for(let i=0;i<6;i++)addNode('cache',100+i*30,500)});await sleep(900);
 t(await A.ev(()=>__w)==1,'6 rapid edits produce 1 write (debounced) — writes: '+await A.ev(()=>__w));
 // ---- 3. leaving flushes; drafts are per scenario ----
 await A.ev(()=>{build([['client',40,40]],[]);addNode('server',300,40);openScenario('b1')});
 t((await draft('b2')).graph.nodes.length==2,'switching scenario inside the debounce window still saves the old one to its own slot');
 await A.ev(()=>{addNode('sql',560,180)});await sleep(700);
 const b1d=await draft('b1');t(b1d.graph.nodes.length==1&&b1d.graph.nodes[0].t=='sql','b1 has its own draft (1 component), b2 untouched');
 await A.ev(()=>openScenario('b2'));t(await A.ev(()=>g.nodes.map(n=>n.t).join())=='client,server','reopening b2 restores its draft, not b1\'s');
 await A.ev(()=>openScenario('b1'));t(await A.ev(()=>g.nodes.map(n=>n.t).join())=='sql','reopening b1 restores b1');
 // reload right after an edit (inside the debounce window)
 await A.ev(()=>addNode('cache',100,100));await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(300);
 t(await A.ev(()=>JSON.stringify(storedGraph('draft.b1').nodes.map(n=>n.t)))=='["sql","cache"]','reload inside the debounce window loses nothing (pagehide flush)');
 // ---- 4. explicit Save and Load are unchanged ----
 await A.ev(()=>{openScenario('b1');setGraph({nodes:[{id:1,t:'client',x:1,y:1}],edges:[]});saveDesign();addNode('server',300,40)});await sleep(700);await reload();await A.ev(()=>openScenario('b1'));
 t(await A.ev(()=>cur.id+g.nodes.length)=='b12','autosaved draft (newest) wins over the explicit save on reload');
 await A.ev(()=>loadDesign());t(await A.ev(()=>g.nodes.length)==1,'📂 Load still restores the explicit save');await sleep(700);
 t(await A.ev(()=>JSON.parse(localStorage.getItem('sysdraw.design.b1')).nodes.length)==1,'design.b1 (explicit save) was never overwritten by autosave');
 // ---- 5. incident: edits to the broken starting design persist ----
 await A.ev(()=>{['b2','b3','b4','b5'].forEach(id=>P.best[id]={stars:3,xp:1});saveP();openScenario('i1')});const i1=await gr();
 await A.ev(()=>{g.edges.pop();touch()});await sleep(700);await A.ev(()=>{P.best.i1=undefined;delete P.best.i1;saveP()});await reload();await A.ev(()=>openScenario('i1'));
 t((await gr()).edges.length==i1.edges.length-1&&i1.nodes.length==6,'incident i1: an edited starting design restores ('+i1.edges.length+' → '+(await gr()).edges.length+' edges)');
 // ---- 6. Reset discards both copies ----
 await A.ev(()=>resetDesign());await sleep(80);await A.click('#cfOk');t(await A.ev(()=>localStorage.getItem('sysdraw.draft.i1')==null&&g.edges.length)==i1.edges.length,'Reset restores the start and removes the draft');
 await sleep(600);t(await A.ev(()=>localStorage.getItem('sysdraw.draft.i1'))==null,'…and nothing re-creates it');
 // ---- 7. free build ----
 await A.ev(()=>{freeBuild();setGraph({nodes:[],edges:[]});addNode('cdn',50,50);addNode('dns',300,50)});await sleep(700);await reload();await A.ev(()=>{freeBuild()});
 t(await A.ev(()=>cur===null&&g.nodes.map(n=>n.t).join())=='cdn,dns','free build sandbox restores its own draft');
 // ---- 8. a failing write leaves the canvas working ----
 await A.ev(()=>{Storage.prototype.setItem=function(){throw new DOMException('full','QuotaExceededError')}});
 await A.ev(()=>{addNode('sql',400,400)});await sleep(700);
 t((await A.ev(()=>document.querySelector('#asv').innerText)).trim()=='Not saved'&&await A.ev(()=>document.querySelector('#asv use').getAttribute('href'))=='#ui-warning'&&await A.ev(()=>g.nodes.length)==3,'write failure shows "Not saved" with a warning icon and the canvas keeps working');
 t(errs.length==0,'no errors '+errs.join('|'));await b.close()})();

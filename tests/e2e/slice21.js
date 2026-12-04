// W1-9: undo/redo (buttons + shortcuts) and confirm-before-destroy on Clear and Reset. Real mouse and keyboard.
const {launch,api,sleep}=require('./lib');
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 await p.keyboard.press('Escape');
 const shape=()=>A.ev(()=>`${g.nodes.length}n${g.edges.length}e`);
 const key=async(k,mods=[])=>{for(const m of mods)await p.keyboard.down(m);await p.keyboard.press(k);for(const m of mods)await p.keyboard.up(m);await sleep(60)};
 const st=()=>A.ev(()=>({u:document.querySelector('#undo').disabled,r:document.querySelector('#redo').disabled}));
 // ---- buttons ----
 const lab=await A.ev(()=>({u:document.querySelector('#undo').getAttribute('aria-label'),r:document.querySelector('#redo').getAttribute('aria-label'),role:document.querySelector('#cvbar').getAttribute('role')}));
 t(/^Undo/.test(lab.u)&&/^Redo/.test(lab.r)&&lab.role=='toolbar','Undo and Redo buttons exist with accessible names '+JSON.stringify(lab));
 t(JSON.stringify(await st())=='{"u":true,"r":true}'&&/nothing to undo/.test(lab.u),'both disabled on a fresh scenario, label says nothing to undo');
 // ---- build with the mouse, then walk back and forward ----
 await A.clear();await A.dragPalette('client',450,250);await A.dragPalette('server',750,250);await A.dragPalette('sql',1050,250);
 const [c,s,d]=(await A.graph()).nodes.map(n=>n.id);await A.connectNodes(c,s);await A.connectNodes(s,d);
 t(await shape()=='3n2e'&&(await st()).u===false,'built 3 components, 2 connections; Undo enabled');
 await A.click('#undo');t(await shape()=='3n1e'&&(await st()).r===false,'Undo button removes the last connection; Redo enabled');
 await A.click('#undo');await A.click('#undo');t(await shape()=='2n0e','two more undos remove the SQL DB and the other connection → 2n0e');
 await A.click('#redo');await A.click('#redo');t(await shape()=='3n1e','Redo button re-adds the SQL DB and a connection');
 await key('z',['Control']);t(await shape()=='3n0e','Ctrl+Z undoes');
 await key('z',['Control','Shift']);t(await shape()=='3n1e','Ctrl+Shift+Z redoes');
 await key('z',['Control']);await key('y',['Control']);t(await shape()=='3n1e','Ctrl+Y redoes');
 await key('z',['Meta']);t(await shape()=='3n0e','Cmd+Z (Meta) undoes');await key('z',['Meta','Shift']);t(await shape()=='3n1e','Cmd+Shift+Z redoes');
 // a new edit drops the redo branch
 await key('z',['Control']);await A.dragPalette('cache',900,420);t(await shape()=='4n0e'&&(await st()).r===true,'a new edit after undo clears Redo');
 // ---- every kind of edit is undoable ----
 const before=await A.graph();await A.moveNode(s,0,150);const moved=await A.graph();
 t(moved.nodes.find(n=>n.id==s).y!=before.nodes.find(n=>n.id==s).y,'moved a node');await key('z',['Control']);
 t(JSON.stringify((await A.graph()).nodes)==JSON.stringify(before.nodes),'Ctrl+Z puts a dragged node back exactly');
 await A.clickNode(s);await p.keyboard.press('Delete');await sleep(60);const afterDel=await shape();await key('z',['Control']);
 t(afterDel=='3n0e'&&await shape()=='4n0e','Delete of a node is undone ('+afterDel+' → '+await shape()+')');
 // ids stay unique after undo/redo then new nodes
 await A.dragPalette('mon',200,500);const idsU=(await A.graph()).nodes.map(n=>n.id);t(new Set(idsU).size==idsU.length,'node ids stay unique after undo → new node '+idsU.join());
 // ---- shortcuts ignored while a dialog is open ----
 const n0=await shape();await A.ev(()=>showCampaign());await key('z',['Control']);t(await shape()==n0,'Ctrl+Z does nothing while a dialog is open');await p.keyboard.press('Escape');
 // ---- Clear: confirm ----
 const keepG=await A.graph();await A.ev(()=>document.querySelector('#clr').click());await sleep(80);
 const dlg=await A.ev(()=>({on:document.querySelector('#modal').classList.contains('on'),role:document.querySelector('#mbox').getAttribute('role'),title:document.querySelector('#cfT')?.innerText,focus:document.activeElement.id,body:document.querySelector('#mbox p').innerText}));
 t(dlg.on&&dlg.role=='alertdialog'&&dlg.title=='Clear the canvas?'&&dlg.focus=='cfCancel','Clear opens a confirm dialog (alertdialog, labelled, Cancel focused) '+JSON.stringify(dlg).slice(0,200));
 t(/removes 4 components/.test(dlg.body)&&/undo/i.test(dlg.body),'dialog says what will be removed and that it can be undone');
 await A.click('#cfCancel');t(JSON.stringify(await A.graph())==JSON.stringify(keepG),'Cancel keeps the whole design');
 await A.ev(()=>document.querySelector('#clr').click());await sleep(80);await p.keyboard.press('Escape');await sleep(60);
 t(JSON.stringify(await A.graph())==JSON.stringify(keepG)&&await A.ev(()=>!document.querySelector('#modal').classList.contains('on')),'Escape cancels too');
 await sleep(700);t(await A.ev(()=>storedGraph('draft.b1').nodes.length)==keepG.nodes.length,'…and the autosaved draft still has every component');
 await A.ev(()=>document.querySelector('#clr').click());await sleep(80);await A.click('#cfOk');
 t(await shape()=='0n0e','Confirm clears the canvas');await key('z',['Control']);t(JSON.stringify(await A.graph())==JSON.stringify(keepG),'Ctrl+Z after Clear brings the whole design back');
 await A.clear();await A.ev(()=>document.querySelector('#clr').click());await sleep(80);
 t(await A.ev(()=>!document.querySelector('#modal').classList.contains('on')),'Clear on an empty canvas asks nothing');
 // ---- Reset: confirm, saved copy kept aside ----
 await A.ev(()=>{openScenario('b1');setGraph({nodes:[{id:1,t:'client',x:30,y:30},{id:2,t:'server',x:300,y:30}],edges:[{a:1,b:2}]});saveDesign();addNode('sql',560,30)});await sleep(700);
 const mine=await A.graph();const savedRaw=await A.ev(()=>localStorage.getItem('sysdraw.design.b1'));
 await A.ev(()=>document.querySelector('#rst').click());await sleep(80);
 t(await A.ev(()=>document.querySelector('#cfT')?.innerText)=='Reset this scenario?'&&await A.ev(()=>/saved copy/.test(document.querySelector('#mbox p').innerText)),'Reset opens a confirm that mentions the saved copy');
 await A.click('#cfCancel');t(JSON.stringify(await A.graph())==JSON.stringify(mine)&&await A.ev(()=>localStorage.getItem('sysdraw.design.b1'))===savedRaw&&await A.ev(()=>localStorage.getItem('sysdraw.draft.b1')!=null),'Cancel keeps canvas, saved design and draft');
 await A.ev(()=>document.querySelector('#rst').click());await sleep(80);await A.click('#cfOk');
 t(await shape()=='0n0e'&&await A.ev(()=>localStorage.getItem('sysdraw.design.b1'))==null&&await A.ev(()=>localStorage.getItem('sysdraw.draft.b1'))==null,'Confirm resets b1 to its start and drops saved design + draft');
 t(await A.ev(()=>localStorage.getItem('sysdraw.backup.reset.design.b1'))===savedRaw,'the discarded saved design is kept as backup.reset.design.b1');
 await key('z',['Control']);t(JSON.stringify(await A.graph())==JSON.stringify(mine),'Ctrl+Z after Reset restores the canvas');await sleep(700);
 // pristine reset: no dialog
 await A.ev(()=>{['b1','b2','b3','b4','b5'].forEach(id=>P.best[id]={stars:3,xp:1});saveP();openScenario('i1')});await A.ev(()=>{resetDesign()});t(await A.ev(()=>!document.querySelector('#modal').classList.contains('on'))&&await shape()=='6n7e','Reset on an untouched incident asks nothing and keeps the start design');
 // incident: broken start edited, reset asks
 await A.ev(()=>{g.edges.pop();touch()});await A.ev(()=>resetDesign());t(await A.ev(()=>document.querySelector('#cfT')?.innerText)=='Reset this scenario?','Reset on an edited incident asks first');await A.click('#cfOk');t(await shape()=='6n7e','…and restores its starting design');
 // ---- history is per scenario; cap ----
 await A.ev(()=>{openScenario('b1')});t((await st()).u===true,'opening a scenario starts a fresh history');
 await A.ev(()=>{setGraph();for(let i=0;i<130;i++)addNode('cache',(i%10)*40,Math.floor(i/10)*30)});t(await A.ev(()=>Hist.u.length)==101,'history is capped at 100 steps');
 await A.ev(()=>{for(let i=0;i<100;i++)Hist.undo()});t(await shape()=='30n0e'&&(await st()).u===true,'100 undos reach the oldest kept state (30 components)');
 // undo survives into autosave
 await A.ev(()=>{Hist.redo()});await sleep(700);t(await A.ev(()=>storedGraph('draft.b1').nodes.length)==31,'undo/redo results are autosaved');
 t(errs.length==0,'no errors '+errs.join('|'));await b.close()})();

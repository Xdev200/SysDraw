// Week 1 carry-overs: arrows are keyboard-focusable (one Tab stop, ←/→ between arrows, ↓/↑ to the target/source part, Enter selects,
// Delete removes, undo brings back); campaign cards and Read first cards are keyboard buttons (Enter/Space); File → Recover backups lists
// backup.reset.*, corrupt.* and migration backups with Download and Restore, never deleting a backup. 1440x900 and 375x812.
const {launch,api,sleep}=require('./lib');const fs=require('fs');
(async()=>{const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
for(const [w,h] of [[1440,900],[375,812]]){const tag=w+': ';
 const {b,p,errs,dl}=await launch();const A=api(p);await p.setViewport({width:w,height:h});
 const boot=async seed=>{await A.ev(s=>{localStorage.clear();for(const k in s||{})localStorage.setItem(k,s[k])},seed);await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(300);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true);for(const s of SCENARIOS)P.best[s.id]={stars:3}})};
 const act=()=>A.ev(()=>{const a=document.activeElement;return{cls:a.getAttribute('class')||'',lab:a.getAttribute('aria-label')||a.textContent.trim().slice(0,40),id:a.id}});
 await boot();
 // ---- edges ----
 await A.ev(()=>{openScenario('b2');build([['client',40,200],['lb',280,200],['server',520,110],['server',520,290],['sql',740,200]],[[1,2],[2,3],[2,4],[3,5],[4,5]]);if(document.body.hasAttribute('data-drawer'))setDrawer('')});await sleep(200);
 const eh=await A.ev(()=>[...document.querySelectorAll('#eg .ehit')].map(x=>({role:x.getAttribute('role'),ti:x.getAttribute('tabindex'),lab:x.getAttribute('aria-label')})));
 t(eh.length==5&&eh.every(x=>x.role=='button'&&/^Connection .+ to .+$/.test(x.lab))&&eh.filter(x=>x.ti=='0').length==1,tag+'arrows are buttons with labels, one Tab stop '+JSON.stringify(eh[0]));
 let hit=false;for(let i=0;i<45&&!hit;i++){await p.keyboard.press('Tab');hit=await A.ev(()=>document.activeElement.classList.contains('ehit'))}
 t(hit,tag+'Tab reaches an arrow');
 await p.keyboard.press('Tab');const nx=await act();t(/node/.test(nx.cls),tag+'the next Tab goes to the parts ('+nx.cls+')');
 await p.keyboard.down('Shift');await p.keyboard.press('Tab');await p.keyboard.up('Shift');
 await p.keyboard.press('ArrowRight');let a1=await act();
 await p.keyboard.press('Enter');await sleep(100);
 const selE=await A.ev(()=>sel&&sel.e?sel.e.a+'>'+sel.e.b:null);
 t(selE&&(await act()).cls=='ehit',tag+'→ moves to the next arrow and Enter selects it ('+a1.lab+', selected '+selE+')');
 t(/Selected connection/.test(await A.ev(()=>document.querySelector('#sr').textContent)),tag+'selecting an arrow is announced');
 await p.keyboard.press('Delete');await sleep(150);
 let st=await A.ev(()=>({n:g.edges.length,focus:document.activeElement.classList.contains('ehit'),sr:document.querySelector('#sr').textContent}));
 t(st.n==4&&st.focus&&/^Connection removed/.test(st.sr),tag+'Delete removes the selected arrow and focus stays on an arrow '+JSON.stringify(st));
 await p.keyboard.down('Control');await p.keyboard.press('z');await p.keyboard.up('Control');await sleep(150);
 t(await A.ev(()=>g.edges.length)==5,tag+'undo brings the arrow back');
 await A.ev(()=>document.querySelector('#eg .ehit').focus());await p.keyboard.press('ArrowDown');const dn=await act();
 t(/node/.test(dn.cls),tag+'↓ moves from an arrow to its target part ('+dn.lab+')');
 // pointer selection of an arrow unchanged
 await A.ev(()=>document.activeElement.blur());
 let clicked=true;try{await A.clickEdge(1,2)}catch(e){clicked=false}
 t(clicked&&await A.ev(()=>!!(sel&&sel.e&&sel.e.a==1&&sel.e.b==2)),tag+'clicking an arrow still selects it');
 // ---- click-only divs ----
 await A.ev(()=>showCampaign());await sleep(300);
 const mn=await A.ev(()=>[...document.querySelectorAll('#mbox .mn')].map(e=>e.getAttribute('role')=='button'&&e.tabIndex==0&&e.dataset.keys=='clickOnKey'));
 t(mn.length>5&&mn.every(Boolean),tag+'campaign cards are keyboard buttons ('+mn.length+')');
 await A.ev(()=>document.querySelector('#mbox .mn[data-id="b1"]').focus());await p.keyboard.press('Enter');await sleep(300);
 t(await A.ev(()=>cur&&cur.id=='b1'&&!document.querySelector('#modal').classList.contains('on')),tag+'Enter on a campaign card opens the scenario');
 await A.ev(()=>{openScenario('b1');const d=document.querySelector('#sideBody details.learn');if(d)d.open=true});await sleep(200);
 const lc=await A.ev(()=>[...document.querySelectorAll('#sideBody .lcard')].map(e=>e.getAttribute('role')=='button'&&e.tabIndex==0));
 t(lc.length>0&&lc.every(Boolean),tag+'Read first cards are keyboard buttons ('+lc.length+')');
 await A.ev(()=>document.querySelector('#sideBody .lcard').focus());await p.keyboard.press('Space');await sleep(300);
 t(await A.ev(()=>tab=='inspect'&&!!inspectC),tag+'Space on a Read first card opens the concept');
 // ---- backups ----
 await boot();
 await A.ev(()=>{openScenario('b1');build([['client',40,200],['server',300,200],['sql',560,200]],[[1,2],[2,3]]);saveDesign();resetDesign()});await sleep(200);
 await A.ev(()=>{const c=document.querySelector('#cfOk');c&&c.click()});await sleep(200);
 const resetBk=await A.ev(()=>localStorage.getItem('sysdraw.backup.reset.design.b1'));
 t(!!resetBk,tag+'Reset stored backup.reset.design.b1');
 await A.ev(()=>{localStorage.setItem('sysdraw.corrupt.design.b3.0',JSON.stringify({at:'2026-12-20T10:00:00.000Z',why:'unparseable',raw:'{"nodes":[{"id":1,"t":"client","x":10,"y":10}],"edges":[]}'}));
  localStorage.setItem('sysdraw.corrupt.profile.v1.0',JSON.stringify({at:'2026-12-20T10:00:00.000Z',why:'unparseable',raw:'{bad'}));
  localStorage.setItem('sysdraw.backup.0.design.b2',JSON.stringify({nodes:[{id:1,t:'client',x:5,y:5}],edges:[]}))});
 await A.ev(()=>document.querySelector('#bkp').click());await sleep(300);
 const rows=await A.ev(()=>[...document.querySelectorAll('#mbox .bkrow')].map(r=>({txt:r.innerText.replace(/\s+/g,' '),dl:!!r.querySelector('[data-act="backupDownload"]'),rs:!!r.querySelector('[data-act="backupRestore"]')})));
 t(rows.length==4&&rows.every(r=>r.dl),tag+'Recover backups lists reset, corrupt and migration backups, each with Download '+JSON.stringify(rows.map(r=>r.txt)));
 t(rows.filter(r=>r.rs).length==3&&rows.some(r=>/Cannot be restored/.test(r.txt)),tag+'unreadable profile copy offers Download only');
 t(rows.some(r=>/Hello, Production/.test(r.txt)&&/Replaced by Reset/.test(r.txt)),tag+'reset backup names its scenario');
 await A.ev(()=>document.querySelector('[data-act="backupDownload"]').click());await sleep(900);
 const files=fs.readdirSync(dl).filter(f=>/^sysdraw-backup-/.test(f));
 t(files.length==1,tag+'Download saves the backup as a file '+files.join(','));
 const keysBefore=await A.ev(()=>STORE.keys().filter(k=>/^(backup|corrupt)\./.test(k)).sort());
 const idx=await A.ev(()=>backupList().findIndex(b=>b.k=='backup.reset.design.b1'));
 await A.ev(i=>document.querySelector('[data-act="backupRestore"][data-i="'+i+'"]').click(),idx);await sleep(200);
 t(await A.ev(()=>/Restore this backup\?/.test(document.querySelector('#mbox').innerText)),tag+'Restore asks first');
 await A.ev(()=>document.querySelector('#cfCancel').click());await sleep(200);
 t(await A.ev(()=>localStorage.getItem('sysdraw.design.b1')==null&&SysDraw.graph.nodes.length==0),tag+'cancelling Restore changes nothing');
 await A.ev(()=>document.querySelector('#bkp').click());await sleep(200);
 await A.ev(i=>document.querySelector('[data-act="backupRestore"][data-i="'+i+'"]').click(),idx);await sleep(200);
 await A.ev(()=>document.querySelector('#cfOk').click());await sleep(300);
 const after=await A.ev(()=>({saved:localStorage.getItem('sysdraw.design.b1'),nodes:g.nodes.length,bk:STORE.keys().filter(k=>/^(backup|corrupt)\./.test(k)).sort(),cur:cur&&cur.id}));
 t(after.saved===resetBk&&after.nodes==3&&after.cur=='b1',tag+'Restore puts the saved design back and shows it on the canvas '+JSON.stringify({nodes:after.nodes}));
 t(keysBefore.every(k=>after.bk.includes(k)),tag+'no backup was deleted by Restore '+after.bk.join(','));
 // corrupt design restore writes the quarantined payload back
 await A.ev(()=>document.querySelector('#bkp').click());await sleep(200);
 const ic=await A.ev(()=>backupList().findIndex(b=>b.k=='sysdraw.corrupt.design.b3.0'||b.k=='corrupt.design.b3.0'));
 await A.ev(i=>document.querySelector('[data-act="backupRestore"][data-i="'+i+'"]').click(),ic);await sleep(200);
 await A.ev(()=>document.querySelector('#cfOk').click());await sleep(300);
 t(await A.ev(()=>{const d=storedGraph('design.b3');return !!d&&d.nodes.length==1}),tag+'a readable quarantined design can be restored to its slot');
 t(await A.ev(()=>STORE.keys().includes('corrupt.design.b3.0')),tag+'the quarantined copy is still kept after restoring it');
 t(await A.ev(()=>document.documentElement.scrollWidth<=innerWidth+1),tag+'no horizontal overflow');
 t(errs.length==0,tag+'no page errors '+errs.join('|'));
 await b.close()}
})();

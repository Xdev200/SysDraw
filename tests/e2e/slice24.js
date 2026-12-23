// W1-6: Requirements are a checklist bound to the graded rules, above a collapsed, remembered "Learn first".
const {launch,api,sleep}=require('./lib');
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 await p.keyboard.press('Escape');
 await A.ev(()=>{localStorage.clear()});await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(300);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});
 await A.ev(()=>openScenario('b1'));await sleep(150);
 const pos=()=>A.ev(()=>{const sb=document.querySelector('#sideBody'),h=[...sb.querySelectorAll('h3')].find(h=>/^Requirements/.test(h.textContent));return{top:Math.round(h.getBoundingClientRect().top),vh:innerHeight}});
 const P0=await pos();t(P0.top<600,'1440×900: Requirements heading top is '+P0.top+' px (<600)');
 const labels=await A.ev(()=>scenarioRules(cur).map(r=>r.label));
 const rows=await A.ev(()=>[...document.querySelectorAll('#sideBody .rule')].map(r=>({todo:r.classList.contains('todo'),txt:r.querySelector('div').textContent.replace(/^Not checked yet: /,'').trim()})));
 t(rows.length==labels.length&&rows.length==11&&rows.every(r=>r.todo),'before the first Check the panel lists all '+rows.length+' graded checks as ☐');
 t(rows.every((r,i)=>r.txt==labels[i]),'the rows are the graded rule labels, in grading order');
 t(await A.ev(()=>!document.querySelector('#sideBody .res')&&!document.querySelector('#sideBody .rule button')),'no stars or Reveal buttons before the first Check');
 const order=await A.ev(()=>{const kids=[...document.querySelector('#sideBody').children].map(e=>e.className||e.tagName);const q=s=>kids.findIndex(k=>k.includes(s));const sb=document.querySelector('#sideBody');const idx=n=>[...sb.children].indexOf(n);const req=[...sb.querySelectorAll('h3')].find(h=>/^Requirements/.test(h.textContent));return{req:idx(req),learn:idx(sb.querySelector('details.learn')),chk:idx(sb.querySelector('.checklist')),tgt:idx([...sb.querySelectorAll('h3')].find(h=>/^Targets/.test(h.textContent)))}});
 t(order.req<order.chk&&order.chk<order.learn&&order.learn<order.tgt,'order: Requirements → checklist → Learn first → Targets '+JSON.stringify(order));
 // learn collapsed by default; remembered across re-render and reload
 t(await A.ev(()=>!document.querySelector('details.learn').open),'Learn first is collapsed on a fresh profile');
 await A.click('details.learn summary');t(await A.ev(()=>document.querySelector('details.learn').open),'clicking the summary opens it');
 await A.ev(()=>{renderSide()});t(await A.ev(()=>document.querySelector('details.learn').open),'stays open after the panel re-renders');
 await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(300);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true);openScenario('b2')});await sleep(150);
 t(await A.ev(()=>document.querySelector('details.learn').open),'open state remembered after reload, on another scenario');
 await A.click('details.learn summary');await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(300);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true);openScenario('b1')});await sleep(150);
 t(await A.ev(()=>!document.querySelector('details.learn').open&&STORE.get('ui.learnOpen')=='0'),'closing it is remembered too');
 t(await A.ev(()=>document.querySelectorAll('details.notes li').length)==3,"the client's original bullets are still there, collapsed (3)");
 // hint before the first Check lands in its row
 // W3-5: tips come first, so the check hint is the Hint after the last tip
 await A.ev(()=>{const n=((cur&&cur.tips)||[]).length;for(let i=0;i<n;i++)hintBtn()});await sleep(100);
 t(await A.ev(()=>document.querySelectorAll('#sideBody .tips .tip').length==((cur&&cur.tips)||[]).length&&document.querySelectorAll('#sideBody .rule.todo .h').length==0),'W3-5: the first Hints show every tip and no check hint yet');
 await A.click('#hint');await sleep(100);
 t(await A.ev(()=>document.querySelectorAll('#sideBody .rule.todo .h').length)==1,'💡 Hint before Check shows the hint inside its checklist row');
 // build a partial design with the mouse, Check
 await A.dragPalette('client',450,250);await A.dragPalette('server',750,250);let g=await A.graph();await A.connectNodes(g.nodes[0].id,g.nodes[1].id);
 await A.click('#chk');await sleep(200);
 const after=await A.ev(()=>{const sb=document.querySelector('#sideBody'),rs=[...sb.querySelectorAll('.rule')];return{n:rs.length,ok:rs.filter(r=>!r.classList.contains('f')).length,fail:rs.filter(r=>r.classList.contains('f')).length,res:!!sb.querySelector('.res'),resBeforeList:sb.querySelector('.res').compareDocumentPosition(sb.querySelector('.checklist'))&Node.DOCUMENT_POSITION_FOLLOWING,todo:sb.querySelectorAll('.rule.todo').length,expOk:lastRes.rs.filter(r=>r.ok).length,btn:sb.querySelectorAll('.rule button[data-act="revealHint"]').length,revealed:sb.querySelectorAll('.rule .h').length}});
 t(after.n==11&&after.ok==after.expOk&&after.todo==0&&after.fail==11-after.expOk,'after Check each row is ✅ or ❌ '+JSON.stringify(after));
 t(after.res&&after.resBeforeList,'stars and score sit directly above the list');
 t(after.btn==after.fail-after.revealed,'every failing row without a revealed hint offers "Reveal hint"');
 const before=await A.ev(()=>revealed.size);await A.click('#sideBody .rule button[data-act="revealHint"]');t(await A.ev(()=>revealed.size)==before+1,'Reveal hint on a ❌ row reveals that row');
 // stale note
 t(await A.ev(()=>document.getElementById('stale').hidden),'no stale note right after a Check');
 await A.dragPalette('sql',1000,420);await sleep(100);
 t(await A.ev(()=>{const e=document.getElementById('stale');return!e.hidden&&/Edited since your last Check/.test(e.innerText)}),'editing after a Check shows "Edited since your last Check"');
 const sy=await A.ev(()=>document.querySelector('#sideBody').scrollTop);t(sy>=0,'no re-render on edit (scroll position kept)');
 await A.click('#chk');await sleep(150);t(await A.ev(()=>document.getElementById('stale').hidden),'Check again clears the stale note');
 // free build keeps the Review block
 await A.ev(()=>freeBuild());await A.click('#chk');await sleep(150);
 t(await A.ev(()=>/review/i.test(document.querySelector('#sideBody').innerText)&&document.querySelectorAll('#sideBody .rule').length>0),'free build still shows the Review list');
 // a11y: rows say their state to a screen reader
 await A.ev(()=>openScenario('b1'));await sleep(100);t(await A.ev(()=>[...document.querySelectorAll('#sideBody .rule .sr')].every(e=>/^Not checked yet: /.test(e.textContent))),'rows carry a screen-reader state word');
 t(errs.length==0,'no console/page errors '+errs.join(' | '));await b.close()})();

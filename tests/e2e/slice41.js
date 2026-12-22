// Day 8 fix 5: re-entering the app reopens the scenario you were last working on (with its draft), not the next unsolved one.
// ui.lastScenario is an additive localStorage key: no schema change, and a profile without it (legacy) still opens the next unsolved scenario.
const {launch,api,sleep}=require('./lib');
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const boot=async()=>{await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(500);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)})};
 const curId=()=>A.ev(()=>cur&&cur.id);
 await A.ev(()=>{localStorage.clear()});await boot();
 await A.ev(()=>{seedDemo()});await sleep(200);await boot();
 const nxt=await curId();t(/^b[4-9]\d*$/.test(nxt)&&nxt!='b1','baseline: with b1–b3 solved and nothing remembered, a legacy profile opens the next unsolved one ('+nxt+')');
 // work on an earlier, already solved scenario
 await A.ev(()=>openScenario('b2',{quiet:true}));await sleep(200);await A.dragPalette('cdn',700,380);await sleep(200);
 const n2=(await A.graph()).nodes.length;
 t(await A.ev(()=>STORE.get('ui.lastScenario'))=='b2','opening a scenario records ui.lastScenario = b2');
 await boot();
 t(await curId()=='b2','reload: the app reopens b2 (the one I was working on), not '+nxt);
 const g=await A.graph();t(g.nodes.length==n2&&g.nodes.some(n=>n.t=='cdn'),'its autosaved draft is restored ('+g.nodes.length+' parts, CDN still there)');
 // switch scenario via the campaign map (real UI path)
 await A.ev(()=>showCampaign());await sleep(300);await A.ev(()=>{const c=document.querySelector('.trk .mn[data-act="openScenario"][data-id="b3"]');c.click()});await sleep(400);
 const via=await curId();
 await boot();t(via=='b3'&&await curId()==via,'after picking a scenario from the campaign map ('+via+'), reload reopens it');
 // legacy / bad values fall back to the old behaviour
 for(const [label,val] of [['a locked scenario','b9'],['an unknown id','nope'],['no key at all',null]]){
  await A.ev(v=>{v==null?STORE.del?STORE.del('ui.lastScenario'):localStorage.removeItem(STORE.ns+'ui.lastScenario'):STORE.set('ui.lastScenario',v)},val);await sleep(100);
  await p.evaluate(()=>{flushAutosave&&flushAutosave()});await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(500);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});
  const id=await curId(),want=await A.ev(()=>campaignScenarios().find(s=>playable(s)&&!(P.best[s.id]||{}).stars).id);t(id==want&&id!='b2',label+' → falls back to the next unsolved scenario ('+id+')')}
 // a fresh visitor still gets b1
 await A.ev(()=>localStorage.clear());await boot();t(await curId()=='b1','a brand-new profile still starts on b1');
 t(errs.length==0,'no console/page errors '+errs.join(' | '));await b.close()})();

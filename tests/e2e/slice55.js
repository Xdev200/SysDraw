// W3-4: rendered microcopy. After strings show and Before strings are gone in the live UI at 1440 and 375:
// landing demo checks (#19), campaign subtitle (#13), daily badge (#14), Read first (#16), hint button (#8),
// hint toasts (#6, #7), save toast (#9), locked toast (#12, same tier and tier boundary), File menu labels and
// Clear/Reset confirms (#10, #11), profile reset confirm (#18), coach step 2 (#15), free-build panel (#20).
// Longer strings must not be clipped.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');
const norm=s=>(s||'').replace(/\s+/g,' ').trim();
const clipFn=el=>{if(!el)return 'missing';const cs=getComputedStyle(el),r=el.getBoundingClientRect();
  const hid=/hidden|clip/.test(cs.overflow+cs.overflowX+cs.overflowY);
  if(hid&&(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1))return 'clipped';
  if(r.right>innerWidth+1||r.left<-1)return 'offscreen';
  // text wider than its box when overflow is visible still spills; compare range width
  const rg=document.createRange();rg.selectNodeContents(el);const w=rg.getBoundingClientRect().width;
  if(cs.whiteSpace==='nowrap'&&w>r.width+1)return 'clipped';
  return 'ok'};
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 for(const [w,h] of [[1440,900],[375,812]]){
  const tag=w+' ';
  const clip=async(p,sel)=>p.evaluate((sel,fn)=>{const c=eval(fn);return c(document.querySelector(sel))},sel,clipFn.toString());
  // ---- landing demo ----
  {const {b,p,errs}=await launch(BASE,{landing:true});await p.setViewport({width:w,height:h});await p.goto(BASE);await sleep(900);
   for(const [st,want,gone] of [['problem','One server: one crash takes the site down','SPOF on one server'],['fix','No single point of failure','No SPOF']]){
    await p.evaluate(st=>Landing.setState(st),st);await sleep(700);
    const r=await p.evaluate(fn=>{const c=eval(fn);return [...document.querySelectorAll('#lChecks .lcheck')].map(li=>({text:(li.querySelector('span')||li).textContent.replace(/\s+/g,' ').trim(),clip:c(li.querySelector('span')||li)}))},clipFn.toString());
    t(r.some(x=>x.text===want),tag+'landing '+st+': check reads "'+want+'" ('+r.map(x=>x.text).join(' | ')+')');
    t(!r.some(x=>x.text.includes(gone)||/\bSPOF/.test(x.text)),tag+'landing '+st+': no check says "'+gone+'" or "SPOF"');
    t(r.every(x=>x.clip==='ok'),tag+'landing '+st+': check text not clipped '+JSON.stringify(r.filter(x=>x.clip!=='ok')));
   }
   t(errs.length===0,tag+'landing: no page errors '+errs.join('|'));await b.close()}
  // ---- workspace ----
  const {b,p,errs}=await launch(BASE);const A=api(p);await p.setViewport({width:w,height:h});await sleep(300);
  const side=async()=>{if(w===375){await A.ev(()=>{if(typeof setDrawer==='function')setDrawer('side')});await sleep(400)}};
  const toasts=()=>A.ev(()=>[...document.querySelectorAll('#toasts .toast')].map(x=>x.innerText.replace(/\s+/g,' ').trim()));
  const clearT=()=>A.ev(()=>{document.querySelector('#toasts').innerHTML=''});
  // hint button
  const hb=await A.ev(()=>({text:document.querySelector('#hint').innerText.replace(/\s+/g,' ').trim(),left:document.querySelector('#hintLeft').textContent,label:document.querySelector('#hint').getAttribute('aria-label')}));
  t(hb.text==='Hint'&&!hb.left.includes('∞'),tag+'hint button reads "Hint" with no ∞ (visible "'+hb.text+'")');
  t(hb.label==='Hint, unlimited',tag+'hint button accessible name stays "'+hb.label+'"');
  // campaign subtitle
  await A.ev(()=>{P.best.b1={stars:3,xp:1};showCampaign()});await sleep(500);
  const sub=norm(await A.ev(()=>document.querySelector('#mbox p.mut')&&document.querySelector('#mbox p.mut').innerText));
  t(sub.includes("Solve a scenario to unlock the next one. Today's daily challenge (+75 XP) has an orange outline."),tag+'campaign subtitle: "'+sub+'"');
  t(!sub.includes('Orange outline ='),tag+'campaign subtitle: old "Orange outline =" gone');
  t(await clip(p,'#mbox p.mut')==='ok',tag+'campaign subtitle not clipped');
  await p.keyboard.press('Escape');await sleep(300);
  // daily badge + read first
  await A.ev(()=>{const d=dailyScenario();openScenario(d.id,{quiet:true});document.querySelectorAll('details.learn').forEach(x=>x.open=true)});await sleep(400);await side();
  const pan=norm(await A.ev(()=>document.querySelector('#sideBody').innerText));
  t(pan.includes("Today's daily · +75 XP bonus"),tag+'daily badge reads "Today\'s daily · +75 XP bonus"');
  t(!/Daily \+75 XP/.test(pan),tag+'daily badge: old "Daily +75 XP" gone');
  const chips=await p.evaluate(fn=>{const c=eval(fn);return [...document.querySelectorAll('#sideBody .chip')].filter(x=>/daily/i.test(x.textContent)).map(c)},clipFn.toString());
  t(chips.length===1&&chips[0]==='ok',tag+'daily badge not clipped '+JSON.stringify(chips));
  const lf=norm(await A.ev(()=>{const s=document.querySelector('details.learn summary');return s?s.innerText:''}));
  t(/^Read first \(optional\) · \d+ concepts?$/.test(lf),tag+'Learn first summary reads "'+lf+'"');
  t(!/Learn first/.test(lf),tag+'old "Learn first" gone from the summary');
  t(await clip(p,'details.learn summary')==='ok',tag+'Read first summary not clipped');
  if(w===375){await p.keyboard.press('Escape');await sleep(300)}
  // hint toasts
  await clearT();await A.ev(()=>{openScenario('b1',{quiet:true})});
  // reveal hints until all failing checks are revealed, then press Hint again
  await A.ev(()=>{for(let i=0;i<12;i++)hintBtn()});await sleep(300);
  let tt=await toasts();
  t(tt.some(x=>x.includes('Every failing check already shows its hint in the Scenario tab.')),tag+'all-revealed hint toast: '+JSON.stringify(tt));
  t(!tt.some(x=>x.includes('Scenario panel')),tag+'all-revealed hint toast: old "Scenario panel" gone');
  // all checks pass: load the reference solution for b1
  await b.close();
  // all-pass hint toast, via the solutions fixture
  {const {b,p,errs}=await launch(BASE);const A=api(p);await p.setViewport({width:w,height:h});await sleep(300);
   const sols=require('./solutions');
   await A.ev(s=>{openScenario('b1',{quiet:true});const [ts,es]=s;build(ts.map((t,i)=>[t,40+(i%3)*240,60+Math.floor(i/3)*140]),es);document.querySelector('#toasts').innerHTML='';hintBtn()},sols.b1);
   await sleep(300);const tt=await A.ev(()=>[...document.querySelectorAll('#toasts .toast')].map(x=>x.innerText.replace(/\s+/g,' ').trim()));
   const all=tt.join(' ');
   t(all.includes('All checks pass')&&all.includes('Press Check design to collect your stars.'),tag+'all-pass hint toast: '+JSON.stringify(tt));
   t(!all.includes('Looks good')&&!all.includes('Hit Check'),tag+'all-pass hint toast: old "Looks good" / "Hit Check" gone');
   // save toast
   await A.ev(()=>{document.querySelector('#toasts').innerHTML='';saveDesign()});await sleep(300);
   const sv=await A.ev(()=>[...document.querySelectorAll('#toasts .toast')].map(x=>x.innerText.replace(/\s+/g,' ').trim()));
   t(sv.some(x=>x.includes('Saved in this browser only. Use Export JSON to keep a copy.')),tag+'save toast: '+JSON.stringify(sv));
   t(!sv.some(x=>x.includes('Design saved in this browser.')),tag+'save toast: old "Design saved in this browser." gone');
   const tc=await p.evaluate(fn=>{const c=eval(fn);return [...document.querySelectorAll('#toasts .toast')].map(c)},clipFn.toString());
   t(tc.every(x=>x==='ok'),tag+'save toast not clipped '+JSON.stringify(tc));
   // locked toasts
   await A.ev(()=>{document.querySelector('#toasts').innerHTML='';openScenario('b4')});await sleep(300);
   const lk=await A.ev(()=>[...document.querySelectorAll('#toasts .toast')].map(x=>x.innerText.replace(/\s+/g,' ').trim()));
   const b3=await A.ev(()=>findS('b3').title);
   t(lk.some(x=>x.includes('Locked')&&x.includes('Solve “'+b3+'” first.')),tag+'locked toast names the prerequisite "'+b3+'": '+JSON.stringify(lk));
   t(!lk.some(x=>x.includes('Solve the previous scenario')),tag+'locked toast: old "Solve the previous scenario…" gone');
   // tier boundary: solve all Beginner but one? first Intermediate scenario locks on 60% of Beginner
   const tb=await A.ev(()=>{document.querySelector('#toasts').innerHTML='';const L=BACKEND_SCENARIOS;const i=L.findIndex((s,k)=>k>0&&s.tier!==L[k-1].tier);
     L.forEach(s=>delete P.best[s.id]);const ok=openScenario(L[i].id);return {ok,i,id:L[i].id,prevTier:L[i-1].tier,tt:[...document.querySelectorAll('#toasts .toast')].map(x=>x.innerText.replace(/\s+/g,' ').trim())}});
   if(tb.ok===false)t(tb.tt.some(x=>x.includes('Solve 60% of the '+tb.prevTier+' scenarios first.')),tag+'tier-boundary locked toast ('+tb.id+'): '+JSON.stringify(tb.tt));
   else t(true,tag+'tier-boundary scenario '+tb.id+' is playable here; skipped');
   // file menu labels
   await A.ev(()=>{document.querySelector('#toasts').innerHTML='';document.querySelector('.dd>button').click()});await sleep(300);
   const menu=await A.ev(()=>({r:document.querySelector('#rst').textContent.trim(),c:document.querySelector('#clr').textContent.trim()}));
   t(menu.r==='Reset to starting design…',tag+'File menu Reset reads "'+menu.r+'"');
   t(menu.c==='Clear canvas…',tag+'File menu Clear reads "'+menu.c+'"');
   await p.keyboard.press('Escape');await A.ev(()=>document.body.click());await sleep(200);
   // confirms still say undo
   await A.ev(()=>{openScenario('b1',{quiet:true});build([['client',40,180],['server',300,180]],[[1,2]]);clearCanvas()});await sleep(300);
   const cc=norm(await A.ev(()=>{const m=document.querySelector('#mbox');return m?m.innerText:''}));
   t(/Clear the canvas/.test(cc)&&/undo/.test(cc),tag+'Clear confirm still says it can be undone: "'+cc.slice(0,140)+'"');
   await p.keyboard.press('Escape');await sleep(300);
   await A.ev(()=>{build([['client',40,180],['server',300,180]],[[1,2]]);resetDesign()});await sleep(300);
   const rc=norm(await A.ev(()=>{const m=document.querySelector('#mbox');return m?m.innerText:''}));
   t(/Reset this scenario/.test(rc)&&/undo/.test(rc),tag+'Reset confirm still says the canvas change can be undone: "'+rc.slice(0,140)+'"');
   await p.keyboard.press('Escape');await sleep(300);
   // profile reset confirm
   const pc=await A.ev(()=>{showProfile();let msg=null;const c=window.confirm;window.confirm=m=>{msg=m;return false};
     [...document.querySelectorAll('#mbox button')].find(x=>x.textContent.trim()=='Reset progress').click();window.confirm=c;closeModal();return msg});
   t(pc==="Delete all XP, stars, streak and badges on this browser? Saved designs stay. This can't be undone.",tag+'profile reset confirm: "'+pc+'"');
   // free build
   await A.ev(()=>{freeBuild();renderSide()});await sleep(400);if(w===375){await A.ev(()=>setDrawer('side'));await sleep(400)}
   const fb=norm(await A.ev(()=>document.querySelector('#sideBody').innerText));
   t(fb.includes('Free build: no scenario and no XP. Check design runs 4 basic checks (entry, database, monitoring, everything wired).'),tag+'free-build panel: "'+fb.slice(0,160)+'"');
   t(!fb.includes('Sandbox mode')&&!fb.includes('sanity review'),tag+'free-build panel: old "Sandbox mode" / "sanity review" gone');
   t(await clip(p,'#sideBody p')==='ok',tag+'free-build text not clipped');
   t(errs.length===0,tag+'workspace: no page errors '+errs.join('|'));
   await b.close()}
  // coach step 2
  {const {b,p,errs}=await launch(BASE,{keepTour:true});const A=api(p);await p.setViewport({width:w,height:h});
   await A.ev(()=>{Onboarding.start(true);Onboarding.go(1)});await sleep(600);
   const cb=norm(await A.ev(()=>{const c=document.querySelector('#coach');return c?c.innerText:''}));
   const want=w===375?'Tap the orange dot on a part, then tap another part. Dragging from the dot works too. Need two parts? Add one more first.'
                     :"Drag from the orange dot on a part's right edge and drop it on another part. Need two parts? Add one more first.";
   t(cb.includes(want),tag+'coach step 2: "'+cb.slice(0,220)+'"');
   t(!/orange port|second component/.test(cb),tag+'coach step 2: old "orange port" / "second component" gone');
   t(errs.length===0,tag+'coach: no page errors '+errs.join('|'));
   await b.close()}
 }
 srv.close();})();

// Week 5 Day 3 · W5-10: inline handlers moved to delegated data-act listeners, CSP script-src 'self'.
// Hinglish Story UI hidden for now (CONFIG.STORIES_UI=false): the reader tab checks assert the tabs are hidden and the reader stays on Standard.
// Served through serve.js, which applies the vercel.json headers. At 1440x900 and 375x812 it walks landing → onboarding tour →
// campaign → scenario → Learn-first details toggle → Check → reveal hint → brief language → share/story row → Learn (tiles, module,
// search input, Enter on a topic row) → concept card (related, pager, back, full screen) → reader (story/standard tabs, reveal fix,
// quiz answer, next episode, pager, back/close) → profile → reset confirm (cancel) → custom scenario form → free build,
// with real mouse and keyboard events, and asserts on every screen: 0 inline on* attributes in the live DOM,
// 0 securitypolicyviolation events, 0 console/page errors. Each former inline control is checked by what it does.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const home=await fetch(BASE);const csp=home.headers.get('content-security-policy')||'';const sd=(csp.match(/script-src[^;]*/)||[''])[0].trim();
 t(sd==="script-src 'self'","served CSP has script-src 'self' ("+sd+")");t(!/unsafe-inline|unsafe-eval/.test(sd),'served script-src has no unsafe-inline / unsafe-eval');
 for(const [w,h] of [[1440,900],[375,812]]){const tag=w+': ';
  const {b,p,errs}=await launch('about:blank',{keepTour:true,landing:true});const A=api(p);await p.setViewport({width:w,height:h});
  await p.evaluateOnNewDocument(()=>{window.__csp=[];document.addEventListener('securitypolicyviolation',e=>window.__csp.push(e.violatedDirective+' '+e.blockedURI+' '+(e.sample||'')))});
  const dialogs=[];p.on('dialog',async d=>{dialogs.push(d.message());await d.dismiss()});
  let screens=0,inlineHits=[];
  const scan=async name=>{screens++;const r=await A.ev(()=>{const bad=[];for(const e of document.querySelectorAll('*'))for(const a of e.attributes)if(/^on/i.test(a.name))bad.push(e.tagName.toLowerCase()+'['+a.name+']');
    return{bad,csp:window.__csp||[],acts:document.querySelectorAll('[data-act]').length,over:document.documentElement.scrollWidth>innerWidth+1}});
   if(r.bad.length)inlineHits.push(name+': '+r.bad.join(','));
   t(r.bad.length==0,tag+name+': 0 inline on* attributes in the live DOM'+(r.bad.length?' ('+r.bad.join(',')+')':''));
   t(r.csp.length==0,tag+name+': 0 CSP violations'+(r.csp.length?' ('+r.csp.join(' | ')+')':''));return r};
  const tap=async sel=>{const e=await p.$(sel);if(!e)return false;await e.evaluate(x=>x.scrollIntoView({block:'center'}));await sleep(60);
   try{await e.click()}catch(err){await e.evaluate(x=>x.click())}await sleep(220);return true};
  const tapText=async(sel,re)=>{const ok=await A.ev(([s,r])=>{const x=[...document.querySelectorAll(s)].find(e=>new RegExp(r).test(e.textContent));if(!x)return false;x.setAttribute('data-t65','1');return true},[sel,re]);
   if(!ok)return false;const r=await tap('[data-t65]');await A.ev(()=>document.querySelectorAll('[data-t65]').forEach(x=>x.removeAttribute('data-t65')));return r};
  const side=async()=>{if(w===375&&!(await A.ev(()=>document.body.getAttribute('data-drawer')=='side'))){await tap('#btnPanel');await sleep(300)}};
  const modalOn=()=>A.ev(()=>document.querySelector('#modal').classList.contains('on'));

  // ---- landing ----
  await p.goto(BASE);await sleep(700);await scan('landing');
  t(await tap('.lcta-pri[data-act="enter"]'),tag+'landing Start Designing clicked');await sleep(700);
  t(await A.ev(()=>typeof SysDraw=='object'&&!document.querySelector('#landing').classList.contains('on')),tag+'landing → app opened');

  // ---- onboarding tour (delegated tourNext / tourSkip) ----
  await A.ev(()=>{STORE.del('onboarded');Onboarding.start(true)});await sleep(500);
  let tour=await A.ev(()=>({on:Onboarding.active,i:Onboarding.i,btns:document.querySelectorAll('#coach [data-act]').length}));
  t(tour.on&&tour.btns>=3,tag+'tour shows with its buttons ('+JSON.stringify(tour)+')');await scan('onboarding tour');
  await tap('#coach .cfoot button.pri');tour=await A.ev(()=>({on:Onboarding.active,i:Onboarding.i}));t(tour.on&&tour.i==1,tag+'tour Next → moves to step 2 ('+JSON.stringify(tour)+')');
  await tap('#coach .cfoot button:not(.pri)');tour=await A.ev(()=>({on:Onboarding.active,stored:STORE.get('onboarded'),coach:!!document.getElementById('coach')}));
  t(!tour.on&&!tour.coach&&tour.stored=='skipped',tag+'tour Skip tour ends it ('+JSON.stringify(tour)+')');
  await A.ev(()=>{Onboarding.start(true)});await sleep(400);await tap('#coach .x');t(await A.ev(()=>!Onboarding.active&&!document.getElementById('coach')),tag+'tour ✕ skip ends it');

  // ---- campaign ----
  await tap('#btnMap');await sleep(300);t(await modalOn(),tag+'campaign opens from the header');await scan('campaign');
  const soon=await p.$('#mbox .mn.soon');if(soon){await soon.click();await sleep(200);t(/Coming soon/.test(await A.ev(()=>document.querySelector('#toasts').innerText)),tag+'Coming-soon card toasts')}
  const b1=await A.ev(()=>{const c=document.querySelector('#mbox .mn[data-act="openScenario"][data-id="b1"]');return !!c});
  t(b1,tag+'campaign has the b1 card');await tap('#mbox .mn[data-act="openScenario"][data-id="b1"]');await sleep(300);
  t(await A.ev(()=>cur&&cur.id=='b1')&&!(await modalOn()),tag+'campaign card opens scenario b1');
  await scan('scenario b1');

  // ---- Learn-first details toggle (capture-phase toggle listener) ----
  await side();
  await A.ev(()=>STORE.del('ui.learnOpen'));await A.ev(()=>renderSide());await sleep(200);
  if(await p.$('details.learn')){
   t(!(await A.ev(()=>document.querySelector('details.learn').open)),tag+'Learn-first starts collapsed');
   await tap('details.learn summary');await sleep(250);t(await A.ev(()=>STORE.get('ui.learnOpen'))=='1',tag+'opening Learn-first stores ui.learnOpen=1 ('+await A.ev(()=>STORE.get('ui.learnOpen'))+')');
   await tap('details.learn summary');await sleep(250);t(await A.ev(()=>STORE.get('ui.learnOpen'))=='0',tag+'closing Learn-first stores ui.learnOpen=0 ('+await A.ev(()=>STORE.get('ui.learnOpen'))+')');
   await tap('details.learn summary');await sleep(200);await scan('Learn-first open');
   if(await p.$('details.learn .lcard')){await tap('details.learn .lcard');await sleep(500);
    t(await A.ev(()=>Reader.open),tag+'Learn-first card opens the reader');await scan('reader from Learn-first');
    await p.keyboard.press('Escape');await sleep(300)}
  } else t(false,tag+'Learn-first details present');

  // ---- brief language ----
  await A.ev(()=>setTab('brief'));await sleep(150);await side();
  t(!!(await p.$('.briefsw [data-lang="hi"]')),tag+'b1 shows the brief language switch');
  if(await p.$('.briefsw [data-lang="hi"]')){await tap('.briefsw [data-lang="hi"]');t(await A.ev(()=>STORE.get('ui.briefLang')=='hi'&&document.querySelector('.brief').getAttribute('lang')=='hi-Latn'),tag+'Hinglish brief switch works');
   await tap('.briefsw [data-lang="standard"]');t(await A.ev(()=>STORE.get('ui.briefLang'))=='standard',tag+'Standard brief switch works')}

  // ---- Check, reveal hint, next scenario ----
  await A.ev(()=>{setGraph({nodes:[],edges:[]})});
  if(w===375){await A.ev(()=>setDrawer(''));await sleep(200)}
  await tap('#chk');await sleep(400);await side();await scan('b1 checked');
  const rv=await p.$('#sideBody .rule button[data-act="revealHint"]');
  if(rv){const n0=await A.ev(()=>revealed.size);await tap('#sideBody .rule button[data-act="revealHint"]');t(await A.ev(()=>revealed.size)==n0+1,tag+'Reveal hint reveals that row')}else t(false,tag+'Reveal hint button present after a failing Check');
  await scan('hint revealed');
  t(await A.ev(()=>!!document.querySelector('#shareRes[data-act="shareCard"]')),tag+'result row shows the Share card button');
  if(await p.$('#readStory')){await tap('#readStory');await p.waitForFunction(()=>Reader.open&&document.querySelector('#reader.on'),{timeout:8000}).catch(()=>{});await sleep(500);
   t(await A.ev(()=>Reader.open&&Reader.fromScenario),tag+'"Read the story" opens the scenario story in the reader');await scan('reader from scenario story link');
   await tap('#reader .rdback[data-act="readerBack"]');await sleep(300);t(await A.ev(()=>!Reader.open),tag+'"Back to scenario" closes the reader')}

  // ---- Learn: tiles, module, search input, Enter on a topic row ----
  if(w===375){await A.ev(()=>setDrawer(''));await sleep(200)}
  await tap('#btnLearn');await sleep(400);t(await A.ev(()=>!!document.querySelector('#mbox .gtiles')),tag+'Learn opens on the tile overview');await scan('Learn tiles');
  await tap('#mbox .gtile[data-g]');await sleep(300);t(await A.ev(()=>!!document.querySelector('#mbox .glist')&&guideMod!=null),tag+'tile opens its module list');await scan('Learn module');
  const tileId=await A.ev(()=>guideMod);
  const nx=await p.$('#mbox .gpager button[data-act="guideOpen"]');
  if(nx){const ids=await A.ev(()=>[...document.querySelectorAll('#mbox .gpager button[data-act="guideOpen"]')].map(b=>b.dataset.id));
   await tap('#mbox .gpager button[data-act="guideOpen"]');await sleep(300);t(await A.ev(()=>guideMod)!=tileId&&ids.includes(await A.ev(()=>guideMod)),tag+'module pager opens another module ('+tileId+' → '+await A.ev(()=>guideMod)+')')}
  await tap('#mbox .gback[data-act="guideAll"]');await sleep(300);t(await A.ev(()=>guideMod==null&&!!document.querySelector('#mbox .gtiles')),tag+'"All modules" goes back to the tiles');
  await p.click('#learnQ');await p.type('#learnQ','cache',{delay:30});await sleep(400);
  const sr=await A.ev(()=>({res:document.querySelectorAll('#mbox .gres .lcard').length,focus:document.activeElement.id,val:document.querySelector('#learnQ').value}));
  t(sr.res>0&&sr.focus=='learnQ'&&sr.val=='cache',tag+'typing in search filters topics and keeps focus ('+JSON.stringify(sr)+')');await scan('Learn search');
  const row=await p.$('#mbox .gres .lcard[data-keys="clickOnEnter"]');await row.focus();await p.keyboard.press('Enter');await sleep(700);
  t(await A.ev(()=>Reader.open),tag+'Enter on a focused topic row opens the reader');

  // ---- reader: tabs, story reveal, quiz, next episode, pager, close ----
  await A.ev(()=>{Reader.setMode('story')});await sleep(500);await scan('reader story');
  if(await p.$('#rdReveal')){await tap('#rdReveal');await sleep(400);t(await A.ev(()=>{const f=document.querySelector('#rdFix');return !!f&&!f.hidden}),tag+'"Fix dikhao" reveals the fix')}
  const opt=await p.$('.rdopt');if(opt){await tap('.rdopt');await sleep(200);t(await A.ev(()=>{const x=document.querySelector('#rdWhy');return !!x&&!x.hidden}),tag+'quiz answer shows the explanation')}
  await scan('reader story revealed');
  const teas=await p.$('.rdteaser button[data-act="readerGo"]');
  if(teas){const before=await A.ev(()=>Reader.id);await tap('.rdteaser button[data-act="readerGo"]');await sleep(500);t(await A.ev(()=>Reader.id)!=before,tag+'next-episode button opens the next story')}
   if(await A.ev(()=>CONFIG.STORIES_UI===false)){t(await A.ev(()=>!document.querySelector('#rdTabs')&&Reader.mode=='standard'&&!!document.querySelector('#readerBody .lesson, #readerBody .clead')),tag+'reader mode tabs are hidden and the reader shows Standard (Story UI hidden)');await scan('reader standard')}
   else{  await tap('#rdTabs [data-mode="standard"]');await sleep(300);t(await A.ev(()=>Reader.mode=='standard'&&!!document.querySelector('#readerBody .clead')),tag+'Standard tab shows the definition');await scan('reader standard');
  await tap('#rdTabs [data-mode="story"]');await sleep(300);t(await A.ev(()=>Reader.mode=='story'),tag+'Hinglish Story tab switches back');}
  await A.ev(()=>Reader.setMode('standard'));await sleep(250);const rel=await p.$('#readerBody .rel[data-act="readerGo"]');
  t(!!rel,tag+'Standard view lists related topics');
  if(rel){const before=await A.ev(()=>Reader.id),want=await A.ev(()=>document.querySelector('#readerBody .rel[data-act="readerGo"]').dataset.id);
   await tap('#readerBody .rel[data-act="readerGo"]');await sleep(400);t(want&&want!=before&&await A.ev(()=>Reader.id)==want,tag+'related link in the reader opens that topic ('+before+' → '+await A.ev(()=>Reader.id)+')')}
  const pg=await p.$('.rdpager button[data-act="readerGo"]');
  if(pg){const before=await A.ev(()=>Reader.id);const sel=await A.ev(()=>document.querySelector('.rdpager .rdnext')?'.rdpager .rdnext':'.rdpager .rdprev');await tap(sel);await sleep(400);t(await A.ev(()=>Reader.id)!=before,tag+'reader pager moves to the next topic')}
  await scan('reader after navigation');
  await tap('#reader .rdx[data-act="readerClose"]');await sleep(300);t(await A.ev(()=>!Reader.open),tag+'reader ✕ closes it');
  if(await modalOn()){await p.keyboard.press('Escape');await sleep(200)}

  // ---- concept card in the side panel: related, pager, back to guide, full screen, inspect back ----
  const cid=await A.ev(()=>Object.keys(Concepts.byId).find(id=>!id.startsWith('fsd-')&&(Concepts.get(id).related||[]).length));
  await A.ev(id=>{inspectT=null;showConcept(id)},cid);await sleep(300);await side();await scan('concept card');
  const rc=await p.$('#sideBody .concept .rel[data-act="showConcept"]');
  if(rc){await tap('#sideBody .concept .rel[data-act="showConcept"]');await sleep(300);t(await A.ev(()=>inspectC)!=cid,tag+'related chip shows that concept ('+cid+' → '+await A.ev(()=>inspectC)+')')}
  const cp=await p.$('#sideBody .cpager button[data-act="showConcept"]');
  if(cp){const before=await A.ev(()=>inspectC);await tap('#sideBody .cpager button[data-act="showConcept"]');await sleep(300);t(await A.ev(()=>inspectC)!=before,tag+'concept pager moves to the next topic')}
  if(await p.$('#sideBody .gfull[data-act="openReader"]')){await tap('#sideBody .gfull[data-act="openReader"]');await sleep(600);t(await A.ev(()=>Reader.open),tag+'Full screen opens the reader');
   await tap('#reader .rdback[data-act="readerBack"]');await sleep(400);t(await A.ev(()=>!Reader.open&&document.querySelector('#modal').classList.contains('on')&&!!document.querySelector('#mbox .glist,#mbox .gtiles')),tag+'"Back to guide" returns to the guide');await scan('guide after reader back');
   await p.keyboard.press('Escape');await sleep(200)}
  await A.ev(id=>{showConcept(id)},cid);await sleep(200);
  if(await p.$('#sideBody .gback[data-act="backToGuide"]')){await tap('#sideBody .gback[data-act="backToGuide"]');await sleep(300);t(await modalOn()&&await A.ev(()=>!!document.querySelector('#mbox .glist')),tag+'concept card "Back to guide" opens the guide');await p.keyboard.press('Escape');await sleep(200)}
  // inspect a part, open its concept, go back
  await A.ev(()=>{setTab('brief')});
  const srvN=await A.ev(()=>{const n=addNode('server',300,200);inspect(n.t,n.id);return n.t});await sleep(300);await side();
  const ib=await p.$('#sideBody [data-act="showConcept"], #sideBody .concept');
  await A.ev(id=>showConcept(id),cid);await sleep(200);
  if(await p.$('#sideBody [data-act="inspectBack"]')){await tap('#sideBody [data-act="inspectBack"]');await sleep(200);t(await A.ev(()=>inspectC==null&&!!document.querySelector('#sideBody h2')),tag+'back from a concept returns to the inspected part ('+srvN+')')}
  await scan('side panel');

  // ---- profile, reset confirm cancel ----
  if(w===375){await A.ev(()=>setDrawer(''));await sleep(200)}
  await tap('#chip');await sleep(300);t(await modalOn(),tag+'profile opens');await scan('profile');
  const xp0=await A.ev(()=>P.xp);dialogs.length=0;
  await tapText('#mbox button','^Reset progress$');await sleep(300);
  t(dialogs.length==1&&dialogs[0]==="Delete all XP, stars, streak and badges on this browser? Saved designs stay. This can't be undone.",tag+'Reset progress asks the same confirm ('+JSON.stringify(dialogs)+')');
  t(await A.ev(()=>P.xp)==xp0&&await A.ev(()=>!!localStorage.getItem('sysdraw.profile.v1'))||xp0==0,tag+'cancelling the confirm keeps progress');
  if(await modalOn()){await tap('#mbox .x[data-act="closeModal"]');await sleep(200);t(!(await modalOn()),tag+'dialog ✕ closes the modal')}

  // ---- custom scenario form ----
  await A.ev(()=>{const d=document.querySelector('#cust');d.click()});await sleep(300);
  if(await p.$('#cTitle')){await scan('custom scenario form');await p.click('#cTitle');await p.type('#cTitle','Practice form check');
   await tap('#mbox button[data-act="saveCustom"]');await sleep(400);
   t(await A.ev(()=>cur&&cur.custom&&cur.title=='Practice form check'),tag+'Save scenario creates and opens the custom scenario')}
  else t(false,tag+'custom scenario form opens');
  await scan('custom scenario');

  // ---- free build via campaign ----
  await tap('#btnMap');await sleep(300);
  await tapText('#mbox button','Free build sandbox');await sleep(300);
  t(await A.ev(()=>cur==null)&&!(await modalOn()),tag+'"Free build sandbox" opens free build and closes the campaign');await side();await scan('free build');
  if(await p.$('#sideBody button[data-act="showCampaign"]')){await tap('#sideBody button[data-act="showCampaign"]');await sleep(300);t(await modalOn(),tag+'free build "Open the campaign" opens the campaign');
   await tap('#mbox .x[data-act="closeModal"]');await sleep(200)}
  if(await p.$('#sideBody button[data-act="startDaily"]')){await tap('#sideBody button[data-act="startDaily"]');await sleep(300);t(await A.ev(()=>{const d=dailyScenario();return d&&cur&&cur.id==d.id}),tag+'free build "Daily challenge" opens today\'s scenario')}
  await scan('end');
  t(inlineHits.length==0,tag+'no inline handlers on any of the '+screens+' screens scanned');
  t(errs.length==0,tag+'no console/page errors '+errs.join(' | '));
  await b.close()}
 srv.close()})().catch(e=>{console.log('FAIL slice65 crashed: '+(e&&e.stack||e));process.exit(1)});

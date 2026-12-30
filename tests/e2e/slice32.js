// W5-5: stories.js and snippets.js load on the first reader open (not before); every script is deferred.
// Served through serve.js, so the real CSP header applies.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const {b,errs}=await launch();const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 async function open(url,{block}={}){const p=await b.newPage();await p.setViewport({width:1440,height:900});const reqs=[];const cs=[];p.on('request',r=>reqs.push(r.url().replace(BASE,'/')));
  p.on('pageerror',e=>cs.push('pageerror '+e.message));
  await p.evaluateOnNewDocument(()=>{window.__csp=[];addEventListener('securitypolicyviolation',e=>__csp.push(e.violatedDirective+' '+e.blockedURI))});
  if(block){await p.setRequestInterception(true);p.on('request',r=>{if(block.test(r.url()))r.abort();else r.continue()})}
  await p.goto(url);await sleep(900);return{p,reqs,cs}}
 const has=(reqs,re)=>reqs.filter(u=>re.test(u)).length;
 // ---- the canvas ----
 {const {p,reqs,cs}=await open(BASE+'?app=1');const A=api(p);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});
  t(has(reqs,/stories\.js/)==0&&has(reqs,/snippets\.js/)==0,'?app=1 does not request stories.js or snippets.js');
  t(has(reqs,/story-index\.js/)==1,'the small story index is the only story file requested');
  t(await A.ev(()=>window.SYSDRAW_STORIES===undefined&&window.SYSDRAW_SNIPPETS===undefined&&Stories.loaded===false),'no story data is in memory yet');
  t(await A.ev(()=>[...document.scripts].filter(s=>s.src&&!/\/js\/theme\.js$/.test(s.src)).every(s=>s.defer))&&await A.ev(()=>document.scripts.length)>15,'every script tag in index.html is deferred (except js/theme.js, which runs in <head> before first paint)');
  t(await A.ev(()=>typeof SysDraw=='object'&&document.querySelector('#chk')!=null)&&cs.length==0,'the app boots normally with deferred scripts');
  // the Learn card marks stories without loading them
  await A.ev(()=>showLearn());await sleep(300);await A.ev(()=>showConcept('load-balancer'));await sleep(200);
   if(await A.ev(()=>CONFIG.STORIES_UI===false))t(await A.ev(()=>!!document.querySelector('.gfull')&&document.querySelector('.gfull')?.querySelector('svg.ui use[href="#ui-cup"]')==null),'the "Full screen" cup mark (Hinglish story available) is hidden while the Story UI is hidden');
   else t(await A.ev(()=>document.querySelector('.gfull')?.querySelector('svg.ui use[href="#ui-cup"]')!=null),'the "Full screen" cup mark (Hinglish story available) still shows (from the index)');
  t(has(reqs,/stories\.js/)==0,'browsing Learn still requests no story text');
  await A.ev(()=>closeModal());
  // open the reader from a real button
  await A.ev(()=>{showLearn()});await sleep(200);await A.ev(()=>openTopic('load-balancer'));await sleep(1200);
  t(has(reqs,/stories\.js/)==1&&has(reqs,/snippets\.js/)==1,'opening the reader requests stories.js and snippets.js once each');
  const r=await A.ev(()=>({open:Reader.open,mode:Reader.mode,words:document.querySelector('#readerBody').textContent.trim().split(/\s+/).length,label:document.querySelector('#reader').getAttribute('aria-label'),focusInside:document.querySelector('#reader').contains(document.activeElement)}));
   if(await A.ev(()=>CONFIG.STORIES_UI===false))t(r.open&&r.mode=='standard'&&r.words>300&&r.focusInside,'the reader opens on Standard ('+r.words+' words) with focus inside (Story UI hidden)');
   else t(r.open&&r.mode=='story'&&r.words>300&&r.focusInside,'the reader opens on the story ('+r.words+' words) with focus inside');
  await p.keyboard.press('Escape');await sleep(200);await A.ev(()=>openTopic('caching'));await sleep(400);
  t(has(reqs,/stories\.js/)==1,'a second open does not fetch again');
  t(await A.ev(()=>window.__csp.length)==0&&cs.length==0,'no CSP violations or page errors (script injection is same-origin)');
  await p.close()}
 // ---- the landing page ----
 // a first-time visitor: the ?app=1 visit above marked this browser as having entered the app (Day 8), so start from empty storage
 {const q=await b.newPage();await q.goto(BASE);await q.evaluate(()=>localStorage.clear());await q.close()}
 {const {p,reqs}=await open(BASE);const A=api(p);
  t(has(reqs,/stories\.js/)==0&&has(reqs,/snippets\.js/)==0,'the landing page does not request stories.js or snippets.js');
   if(await A.ev(()=>CONFIG.STORIES_UI===false)){
   t(await A.ev(()=>Stories.count())==200&&await A.ev(()=>!document.querySelector('[data-act=stories]')&&!document.querySelector('[data-stat=stories]')),'the story index still counts 200 stories, and the landing page hides the stories button and stat (Story UI hidden)');
   await A.ev(()=>openReader('load-balancer'));await sleep(1500);
   t(has(reqs,/stories\.js/)==1&&await A.ev(()=>Reader.open&&Reader.mode=='standard'),'opening the reader loads the stories, then opens it on Standard (Story UI hidden)');
   }else{
   t(await A.ev(()=>Stories.count())==200&&await A.ev(()=>!!document.querySelector('#landing [data-act=stories]')),'the story index still counts 200 stories, and enabling the Story UI restores the landing story button');
   await A.ev(()=>document.querySelector('[data-act=stories]').click());await sleep(1500);
   t(has(reqs,/stories\.js/)==1&&await A.ev(()=>Reader.open&&Reader.mode=='story'),'"Read Hinglish Stories" loads the stories, then opens the reader in story mode');
   }
  await p.close()}
 // ---- keyboard open keeps the focus return ----
 {const {p}=await open(BASE+'?app=1');const A=api(p);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true);showLearn()});await sleep(300);
  await A.ev(()=>{closeModal();document.querySelector('#btnLearn').focus()});
  await A.ev(()=>openReader('load-balancer'));await sleep(1200);t(await A.ev(()=>Reader.open&&document.querySelector('#reader').contains(document.activeElement)),'a reader opened after a wait takes focus');await p.keyboard.press('Escape');await sleep(250);
  t(await A.ev(()=>Reader.open)===false&&await A.ev(()=>!document.querySelector('main').inert),'Escape closes a lazily opened reader and releases the app');
  t(await A.ev(()=>document.activeElement.id)=='btnLearn','focus returns to the button that opened the lazily loaded reader');
  await p.close()}
 // ---- offline / blocked ----
 {const {p,cs}=await open(BASE+'?app=1',{block:/stories\.js/});const A=api(p);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});
  await A.ev(()=>openTopic('load-balancer'));await sleep(1200);
  const r=await A.ev(()=>({open:Reader.open,mode:Reader.mode,words:document.querySelector('#readerBody').textContent.trim().split(/\s+/).length}));
  t(r.open&&r.mode=='standard'&&r.words>40,'if stories.js cannot load the reader still opens, on the Standard tab ('+r.words+' words)');
  t(cs.filter(x=>/pageerror/.test(x)).length==0,'a failed load throws no page error');
  await A.ev(()=>Reader.close());await p.setRequestInterception(false).catch(()=>{});
  await p.close()}
 t(errs.length==0,'no console/page errors in the launch page '+errs.join('|'));
 await b.close();srv.close()})();

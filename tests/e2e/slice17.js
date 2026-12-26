// Landing page: a normal visit to / (or index.html) shows the animated intro.
// Workspace tests keep using ?app=1 (lib.js launch() adds it unless {landing:true}).
const {launch,api,sleep,APP,APP_FILE}=require('./lib');
const {start}=require('./serve');
(async()=>{
 const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const srv=await start(0),base='http://localhost:'+srv.address().port+'/';

 // 1. HTTP / shows the landing page, not the workspace
 const {b,p,errs}=await launch(base,{landing:true});const A=api(p);
 await sleep(200);
 t(await A.ev(()=>!!document.querySelector('#landing.on')&&document.body.classList.contains('landing-on')),'GET / shows the landing page');
 t(await A.ev(()=>{const l=document.querySelector('#landing'),h=document.querySelector('body>header');return l&&getComputedStyle(l).display!=='none'&&getComputedStyle(h).visibility==='hidden'}),'workspace header is hidden under the landing overlay');
 t(await A.ev(()=>document.querySelectorAll('#lCanvas [data-node]').length>=8),'animated canvas has architecture nodes');
 t(await A.ev(()=>document.querySelectorAll('#lCanvas [data-pkt],#lCanvas .lpkt').length>=6),'request packets are present on the canvas');
 t(await A.ev(()=>document.querySelectorAll('#lCanvas .ledge').length>=8),'edges are drawn on the canvas');

 const counts=await A.ev(()=>({shown:{s:+document.querySelector('[data-stat="scenarios"]').textContent,c:+document.querySelector('[data-stat="components"]').textContent,k:(e=>e?+e.textContent:0)(document.querySelector('[data-stat="stories"]'))},live:Landing.counts(),stories:Stories.count(),sc:(BACKEND_SCENARIOS||[]).length+(FRONTEND_SCENARIOS||[]).length,comp:Object.keys(BACKEND_C).length+Object.keys(FRONTEND_C).length}));
 t(counts.shown.s===counts.live.scenarios&&counts.shown.s===counts.sc&&counts.shown.s>0,'scenario stat matches live globals ('+counts.shown.s+')');
 t(counts.shown.c===counts.live.components&&counts.shown.c===counts.comp&&counts.shown.c>0,'component stat matches live globals ('+counts.shown.c+')');
  if(await A.ev(()=>CONFIG.STORIES_UI===false))t(counts.shown.k===0&&await A.ev(()=>!document.querySelector('[data-stat="stories"]')&&document.querySelectorAll('#landing .lstat').length===2&&!/Hinglish stor/i.test(document.querySelector('#landing').innerText)),'story stat is hidden while the Hinglish Story UI is hidden');
  else t(counts.shown.k===counts.live.stories&&counts.shown.k===counts.stories&&counts.shown.k>0,'story stat matches live globals ('+counts.shown.k+')');

 // 2. Before / after toggle
 await p.click('.ldemo-toggle [data-state="problem"]');await sleep(200);
 t(await A.ev(()=>document.getElementById('landing').dataset.demo==='problem'&&Landing.state==='problem'),'Problem: Bottleneck toggle sets the demo state');
 t(await A.ev(()=>/one crash takes the site down/i.test(document.getElementById('lChecks').innerText)&&document.querySelectorAll('#lChecks .lcheck.off').length>=3),'problem state shows failed checks (single point of failure / latency)');
 await p.click('.ldemo-toggle [data-state="fix"]');await sleep(200);
 t(await A.ev(()=>document.getElementById('landing').dataset.demo==='fix'&&/No single point of failure/i.test(document.getElementById('lChecks').innerText)&&document.querySelectorAll('#lChecks .lcheck.on').length===4),'Wired Fix: Scaled turns the checks green');

 // 3. Quick-start chip launches that scenario on the canvas
 const chipTitle=await A.ev(()=>{const b=document.querySelector('.lchip[data-id="b5"]');return b?b.innerText:''});
 await p.click('.lchip[data-id="b5"]');await sleep(400);
 t(await A.ev(()=>!document.querySelector('#landing.on')&&!document.body.classList.contains('landing-on')),'problem chip dismisses the landing page');
 t(await A.ev(()=>cur&&cur.id==='b5'&&/URL Shortener/i.test(document.getElementById('scTitle').innerText)),'chip opens Classic: URL Shortener on the canvas ('+chipTitle.replace(/\s+/g,' ').trim()+')');
 t(await A.ev(()=>!!document.querySelector('#pal .pi')&&getComputedStyle(document.querySelector('body>header')).visibility!=='hidden'),'workspace header and palette are visible');

 // 4. Brand / logo returns to the landing page
 await p.click('#brand');await sleep(300);
 t(await A.ev(()=>!!document.querySelector('#landing.on')&&document.body.classList.contains('landing-on')),'clicking the SysDraw logo returns to the landing page');

 // 5. Start Designing opens the workspace
 await p.click('[data-act="enter"].lcta-pri');await sleep(400);
 t(await A.ev(()=>!document.querySelector('#landing.on')&&!!document.querySelector('#wrap')&&!!document.querySelector('#pal .pi')),'Start Designing opens the canvas');

 // 6. Stories CTA opens the Hinglish reader (from landing)
 await p.click('#brand');await sleep(300);
  if(await A.ev(()=>CONFIG.STORIES_UI===false)){
   t(await A.ev(()=>!document.querySelector('[data-act="stories"]')&&![...document.querySelectorAll('#landing button, #landing a')].some(e=>/hinglish stor/i.test(e.textContent))),'"Read Hinglish Stories" is hidden on the landing page (Story UI hidden for now)');
  }else{
  await p.click('[data-act="stories"]');await sleep(500);
  t(await A.ev(()=>!!document.querySelector('#reader.on')&&document.body.classList.contains('reading')),'Read Hinglish Stories opens the reader');
  await p.keyboard.press('Escape');await sleep(250);
  t(await A.ev(()=>!document.querySelector('#reader.on')&&!!document.querySelector('#landing.on')),'closing the reader returns to the landing page');
  }

 // 6b. Study guide cards use live guideGroups counts and open the matching track
 const gc=await A.ev(()=>{
  const live=tr=>{const g=guideGroups(tr);return{groups:g.length,topics:g.reduce((n,x)=>n+x.ids.length,0)}};
  const shown=tr=>({groups:+document.querySelector('[data-guide-groups="'+tr+'"]').textContent,topics:+document.querySelector('[data-guide-topics="'+tr+'"]').textContent});
  return{be:shown('backend'),fe:shown('frontend'),liveBe:live('backend'),liveFe:live('frontend'),via:Landing.guideCounts};
 });
 t(gc.be.groups===gc.liveBe.groups&&gc.be.topics===gc.liveBe.topics&&gc.be.groups>0&&gc.be.topics>0,'backend guide card counts match guideGroups ('+gc.be.groups+' parts · '+gc.be.topics+' concepts)');
 t(gc.fe.groups===gc.liveFe.groups&&gc.fe.topics===gc.liveFe.topics&&gc.fe.groups>0&&gc.fe.topics>0,'frontend guide card counts match guideGroups ('+gc.fe.groups+' modules · '+gc.fe.topics+' topics)');

 await A.ev(()=>document.querySelector('.lguide[data-track="backend"]').scrollIntoView({block:'center'}));
 await p.click('.lguide[data-track="backend"]');await sleep(400);
 t(await A.ev(()=>document.querySelector('#modal').classList.contains('on')&&document.querySelector('.mbox.guide')&&/Learn Backend System Design/.test(document.querySelector('#mbox h1').textContent)&&curTrack==='backend'),'Learn Backend System Design opens the backend study guide');
 t(await A.ev(()=>!!document.querySelector('#landing.on')&&document.body.classList.contains('landing-on')&&!document.body.classList.contains('nofx')&&STORE.ns==='sysdraw.'),'guide opens over the landing page (not the #show= test route)');
 await p.keyboard.press('Escape');await sleep(250);
 t(await A.ev(()=>!document.querySelector('#modal').classList.contains('on')&&!!document.querySelector('#landing.on')),'closing the backend guide returns to the landing page');

 await A.ev(()=>document.querySelector('.lguide[data-track="frontend"]').scrollIntoView({block:'center'}));
 await p.click('.lguide[data-track="frontend"]');await sleep(400);
 t(await A.ev(()=>document.querySelector('#modal').classList.contains('on')&&/Learn Frontend System Design/.test(document.querySelector('#mbox h1').textContent)&&curTrack==='frontend'),'Learn Frontend System Design opens the frontend study guide');
 await p.click('#mbox .x');await sleep(250);
 t(await A.ev(()=>!document.querySelector('#modal').classList.contains('on')&&!!document.querySelector('#landing.on')),'closing the frontend guide with ✕ returns to the landing page');

 t(errs.length===0,'no console/page errors '+errs.join(' | '));
 await b.close();

 // 7. file:// index.html (no query) also shows landing; ?app=1 skips it
 const L2=await launch(APP_FILE,{landing:true});
 await sleep(200);
 t(await L2.p.evaluate(()=>!!document.querySelector('#landing.on')),'file:// index.html shows the landing page');
 t((await L2.p.evaluate(()=>window.errors||[])).length===0,'no JS errors on file:// landing');
 await L2.b.close();

 const L3=await launch(APP);
 await sleep(200);
 t(await L3.p.evaluate(()=>!document.querySelector('#landing.on')&&!!document.querySelector('#pal .pi')),'?app=1 skips the landing page and boots the workspace');
 t(L3.errs.length===0,'no console/page errors on ?app=1 '+L3.errs.join(' | '));
 await L3.b.close();

 // 8. #learn=frontend opens the guide on the landing page, and does not trip #show= test mode
 const L4=await launch(base+'#learn=frontend',{landing:true});
 await sleep(400);
 const deep=await L4.p.evaluate(()=>({land:!!document.querySelector('#landing.on'),modal:document.querySelector('#modal').classList.contains('on'),title:(document.querySelector('#mbox h1')||{}).textContent||'',track:typeof curTrack!=='undefined'?curTrack:'',nofx:document.body.classList.contains('nofx'),ns:STORE.ns,test:/^#(show=|selftest)/.test(location.hash)}));
 t(deep.land&&deep.modal&&/Learn Frontend System Design/.test(deep.title)&&deep.track==='frontend','#learn=frontend opens the frontend guide on the landing page ('+deep.title+')');
 t(!deep.nofx&&deep.ns==='sysdraw.'&&!deep.test,'#learn= does not trigger #show= nofx/test namespace');
 t(L4.errs.length===0,'no console/page errors on #learn=frontend '+L4.errs.join(' | '));
 await L4.b.close();

 srv.close();
})().catch(e=>{console.log('FAIL crash: '+e.stack);process.exitCode=1});

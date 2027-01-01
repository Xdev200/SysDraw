// Landing page: a normal visit to / (or index.html) shows the landing page.
// Workspace tests keep using ?app=1 (lib.js launch() adds it unless {landing:true}).
const {launch,api,sleep,APP,APP_FILE}=require('./lib');
const {start}=require('./serve');
const {loadSupport,SUPPORT_URL}=require('./support-config');
(async()=>{
 const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const srv=await start(0),base='http://localhost:'+srv.address().port+'/';

 // 1. HTTP / shows the landing page, not the workspace
 const {b,p,errs}=await launch(base,{landing:true});const A=api(p);
 await sleep(200);
 t(await A.ev(()=>!!document.querySelector('#landing.on')&&document.body.classList.contains('landing-on')),'GET / shows the landing page');
 t(await A.ev(()=>{const l=document.querySelector('#landing'),h=document.querySelector('body>header');return l&&getComputedStyle(l).display!=='none'&&getComputedStyle(h).visibility==='hidden'}),'workspace header is hidden under the landing overlay');
 t(await A.ev(()=>{const l=document.querySelector('#landing');return l.querySelectorAll('.lmain>section').length===1&&l.querySelectorAll('h1').length===1}),'landing has one main section and one heading');
 const copy=await A.ev(()=>{const l=document.querySelector('#landing');return{text:l.innerText,lead:l.querySelector('.llead').innerText,promises:[...l.querySelectorAll('.lpromise')].map(e=>e.textContent.trim())}});
 t(/Build architectures on a canvas, catch weak spots, and fix them/.test(copy.lead),'landing explains practising on the canvas and fixing weak spots');
 t(/Start learning/i.test(copy.text)&&/Backend/.test(copy.text)&&/Frontend/.test(copy.text)&&/215/.test(copy.text),'landing names the backend and frontend tracks');
 t(copy.promises.length===1&&copy.promises[0]==='Free Open source Works offline No ads','landing shows one Free · Open source · Works offline · No ads promise');
 t(await A.ev(()=>!document.querySelector('#landing .ldemo,#landing .lstats,#landing .lhow,#landing .lguides,#landing .lchips')),'removed demo, stats, steps and guide cards are absent');

 t(await A.ev(()=>{const l=document.querySelector('#landing'),f=l.querySelector('footer');return CONFIG.GURU_DAKSHINA_URL===''&&!l.querySelector('#lGuru,.lguru-note')&&!/Guru Dakshina|Preview:/i.test(l.textContent)&&!!f&&getComputedStyle(f).paddingTop==='0px'&&getComputedStyle(f).borderTopStyle==='none'}),'Guru Dakshina, its support line and the preview note are hidden when no link is set');
 {const L=await launch(base,{landing:true});
  await loadSupport(L.p);
  const guru=await L.p.evaluate(()=>{const a=[...document.querySelectorAll('#landing a')].filter(e=>/Guru Dakshina/.test(e.textContent));const e=a[0];if(!e)return null;
   return{n:a.length,href:e.getAttribute('href'),target:e.target,rel:e.rel,footer:!!e.closest('#landing footer'),text:document.querySelector('#landing footer').innerText,note:!!document.querySelector('.lguru-note')}});
  t(!!guru&&guru.n===1&&guru.footer&&!guru.note&&/If SysDraw helped you, offer a Guru Dakshina\./.test(guru.text),'configured Guru Dakshina button is in the landing footer with the support line');
  t(!!guru&&guru.href===SUPPORT_URL&&guru.target==='_blank'&&guru.rel.split(/\s+/).includes('noopener'),'configured Guru Dakshina uses the configured link and opens a new tab with noopener');
  t(L.errs.length===0,'configured support landing has no console/page errors '+L.errs.join(' | '));
  await L.b.close();}
 t(await A.ev(()=>!document.querySelector('#landing script')&&![...document.querySelectorAll('#landing *')].some(e=>[...e.attributes].some(a=>/^on/i.test(a.name)))),'landing has no inline scripts or event handlers');

 // 3. Start practising opens the workspace and keeps existing saved data
 await A.ev(()=>STORE.set('landing-test-sentinel','keep'));
 t(await A.ev(()=>document.querySelector('.lcta-pri').textContent.trim()==='Start practising'),'primary button reads Start practising');
 await p.click('.lcta-pri[data-act="enter"]');await sleep(400);
 t(await A.ev(()=>!document.querySelector('#landing.on')&&!document.body.classList.contains('landing-on')),'Start practising dismisses the landing page');
 t(await A.ev(()=>!!document.querySelector('#pal .pi')&&getComputedStyle(document.querySelector('body>header')).visibility!=='hidden'),'workspace header and palette are visible');
 t(await A.ev(()=>STORE.get('landing-test-sentinel')==='keep'),'entering the workspace keeps existing stored data');
 await A.ev(()=>localStorage.removeItem(STORE.ns+'landing-test-sentinel'));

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

 // 6b. Lesson count uses live guideGroups counts; learning buttons open the matching track
 const gc=await A.ev(()=>{
  const live=tr=>guideGroups(tr).reduce((n,x)=>n+x.ids.length,0);
  return{shown:+document.querySelector('[data-lessons]').textContent,be:live('backend'),fe:live('frontend'),
   apiBe:Landing.guideCounts('backend').topics,apiFe:Landing.guideCounts('frontend').topics};
 });
 t(gc.be===gc.apiBe&&gc.be===65,'backend guide has 65 lessons ('+gc.be+')');
 t(gc.fe===gc.apiFe&&gc.fe===150,'frontend guide has 150 lessons ('+gc.fe+')');
 t(gc.shown===gc.be+gc.fe&&gc.shown===215,'landing lesson count matches both tracks ('+gc.shown+')');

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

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

 const counts=await A.ev(()=>({shown:{s:+document.querySelector('[data-stat="scenarios"]').textContent,c:+document.querySelector('[data-stat="components"]').textContent,k:+document.querySelector('[data-stat="stories"]').textContent},live:Landing.counts(),stories:Stories.count(),sc:(BACKEND_SCENARIOS||[]).length+(FRONTEND_SCENARIOS||[]).length,comp:Object.keys(BACKEND_C).length+Object.keys(FRONTEND_C).length}));
 t(counts.shown.s===counts.live.scenarios&&counts.shown.s===counts.sc&&counts.shown.s>0,'scenario stat matches live globals ('+counts.shown.s+')');
 t(counts.shown.c===counts.live.components&&counts.shown.c===counts.comp&&counts.shown.c>0,'component stat matches live globals ('+counts.shown.c+')');
 t(counts.shown.k===counts.live.stories&&counts.shown.k===counts.stories&&counts.shown.k>0,'story stat matches live globals ('+counts.shown.k+')');

 // 2. Before / after toggle
 await p.click('.ldemo-toggle [data-state="problem"]');await sleep(200);
 t(await A.ev(()=>document.getElementById('landing').dataset.demo==='problem'&&Landing.state==='problem'),'Problem: Bottleneck toggle sets the demo state');
 t(await A.ev(()=>/SPOF/i.test(document.getElementById('lChecks').innerText)&&document.querySelectorAll('#lChecks .lcheck.off').length>=3),'problem state shows failed checks (SPOF / latency)');
 await p.click('.ldemo-toggle [data-state="fix"]');await sleep(200);
 t(await A.ev(()=>document.getElementById('landing').dataset.demo==='fix'&&/No SPOF/i.test(document.getElementById('lChecks').innerText)&&document.querySelectorAll('#lChecks .lcheck.on').length===4),'Wired Fix: Scaled turns the checks green');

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
 await p.click('[data-act="stories"]');await sleep(500);
 t(await A.ev(()=>!!document.querySelector('#reader.on')&&document.body.classList.contains('reading')),'Read Hinglish Stories opens the reader');
 await p.keyboard.press('Escape');await sleep(250);
 t(await A.ev(()=>!document.querySelector('#reader.on')&&!!document.querySelector('#landing.on')),'closing the reader returns to the landing page');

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

 srv.close();
})().catch(e=>{console.log('FAIL crash: '+e.stack);process.exitCode=1});

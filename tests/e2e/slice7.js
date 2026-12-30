const {launch,api,sleep}=require('./lib');const fs=require('fs');const {spawn}=require('child_process');
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 await A.ev(()=>Onboarding.finish(true));await p.keyboard.press('Escape');
 t(await A.ev(()=>Concepts.count()==215&&!!Concepts.get('client-server-model')&&!!Concepts.get('fsd-07-01')),'215 concepts (65 backend + 150 frontend) loaded on file://');
 t(await A.ev(()=>Object.keys(C).filter(k=>!Concepts.forComponent(k)).join(','))=='','all 19 components mapped to a concept');
 t(await A.ev(()=>Concepts.forComponent('search').id+'|'+Concepts.forComponent('auth').id)=='search-indexing|authentication-authorization','Search → search-indexing, Auth → authentication-authorization');
 // Learn first on b1
 const learn=await A.ev(()=>({cards:[...document.querySelectorAll('details.learn .lcard b')].map(e=>e.textContent),aff:document.querySelectorAll('.aff').length,ph:/placeholder/i.test(document.querySelector('#sideBody').innerText)}));
 t(learn.cards.length==3,'b1 Learn first lists 3 concepts: '+learn.cards.join(' | '));t(!learn.aff&&!learn.ph,'default config: no affiliate block and no placeholder text in Learn first');
 await p.click('details.learn summary');await sleep(80);await p.click('details.learn .lcard');await sleep(100);t(/Concept/i.test(await A.ev(()=>document.querySelector('#sideBody .ckicker')?.innerText||''))&&await A.ev(()=>tab)=='inspect','clicking a Learn-first card opens the concept card');t(await A.ev(()=>Reader.open&&document.querySelector('#reader').classList.contains('on')),'topic opens the full-screen reader');await p.keyboard.press('Escape');await sleep(80);
 // build b1 with mouse, inspect server node
 await A.clear();
 await A.dragPalette('client',450,250);await A.dragPalette('server',750,250);await A.dragPalette('sql',1050,250);const [c,s,d]=(await A.graph()).nodes.map(n=>n.id);
 await A.clickNode(s);const card=await A.ev(()=>({title:document.querySelector('#sideBody .ctitle2')?.innerText,pros:document.querySelectorAll('#sideBody ul.pc.pro li').length,cons:document.querySelectorAll('#sideBody ul.pc.con li').length,rel:document.querySelectorAll('#sideBody button.rel').length,lesson:document.querySelectorAll('#sideBody .lesson h2').length}));
 // The approved Part 4 lesson for Stateless vs Stateful replaces the summary and the Pros/Cons lists on the card.
 t(card.title&&((card.pros>0&&card.cons>0)||card.lesson>=10),'clicking Web/App Server shows concept card with split Pros/Cons, or its lesson '+JSON.stringify(card));
 await p.click('#sideBody button.rel');await sleep(80);const t2=await A.ev(()=>document.querySelector('#sideBody .ctitle2').innerText);t(t2!=card.title,'related chip navigates to '+t2);
 await p.click('#sideBody p button');await sleep(80);t(await A.ev(()=>document.querySelector('#sideBody .ctitle2').innerText)==card.title,'back button returns to component concept');
 await A.ev(()=>{window.__saved=COMPONENT_CONCEPTS.search;delete COMPONENT_CONCEPTS.search});const items=await p.$$('.pi');await items[await A.ev(()=>Object.keys(C).indexOf('search'))].click();await sleep(80);
 t(await A.ev(()=>!document.querySelector('#sideBody .concept')&&/When to use/i.test(document.querySelector('#sideBody').innerText)),'unmapped component falls back to component description');await A.ev(()=>{COMPONENT_CONCEPTS.search=__saved});
 await A.connectNodes(c,s);await A.connectNodes(s,d);await A.click('#chk');
 const log=await A.ev(()=>SYSDRAW_TRACK_LOG.map(e=>e.event+':'+(e.props.id||e.props.name||'')));
 t(log.includes('scenario_start:b1')&&log.includes('scenario_complete:b1'),'track: scenario_start + scenario_complete fired '+log.join(','));
 const def=await A.ev(()=>({cfg:CONFIG.AFFILIATES.length,aff:document.querySelectorAll('.aff').length,ph:/placeholder/i.test(document.body.innerText)}));
 t(def.cfg==0&&def.aff==0&&!def.ph,'default config: AFFILIATES empty, no .aff in Learn first or results, no placeholder text '+JSON.stringify(def));
 // affiliates configured
 await A.ev(()=>{CONFIG.AFFILIATES=[{name:'Test Book',url:'https://example.com/book',blurb:'A test resource'},{name:'Bad',url:'javascript:alert(1)',blurb:'x'}];renderSide()});
 const aff=await A.ev(()=>[...document.querySelectorAll('.aff')].map(a=>({ctx:a.dataset.ctx,items:a.querySelectorAll('.affi').length,disc:/Affiliate link/.test(a.innerText),rel:a.querySelector('.affi').rel})));
 t(aff.length==2&&aff.every(a=>a.items==1&&a.disc&&/sponsored/.test(a.rel)),'with AFFILIATES: block in Learn first + results, disclosure visible, non-https dropped '+JSON.stringify(aff));
 await p.click('.aff[data-ctx="results"] .affi');await sleep(600);
 t(await A.ev(()=>SYSDRAW_TRACK_LOG.some(e=>e.event=='affiliate_click'&&e.props.name=='Test Book'&&e.props.context=='results')),'affiliate click tracked (opens new tab)');
 await A.ev(()=>{window.__h=[];CONFIG.ANALYTICS.handler=(e,pp)=>{__h.push(e);throw new Error('boom')};openScenario('b1')});
 t(await A.ev(()=>__h.includes('scenario_start')),'ANALYTICS.handler receives events; a throwing handler does not break the app');
 t(errs.length==0,'no errors '+errs.join('|'));await b.close();
 // http fallback: block data/concepts.js, loader should fetch data/concepts.json
 // own server on a free port (a fixed 8765 collided silently with a dev server and the step then tested the wrong thing)
 const port=await new Promise(r=>{const s=require('net').createServer().listen(0,()=>{const p=s.address().port;s.close(()=>r(p))})});
 const srv=spawn('python3',['-m','http.server',String(port),'-d',require('path').join(__dirname,'../..')],{stdio:'ignore'});
 let up=false;for(let i=0;i<50&&!up;i++){await sleep(100);up=await new Promise(r=>require('http').get({port,path:'/index.html'},res=>{res.resume();r(res.statusCode==200)}).on('error',()=>r(false)))}
 t(up,'fallback test server is up on its own port '+port);
 const L2=await launch('about:blank');await L2.p.setRequestInterception(true);L2.p.on('request',r=>r.url().endsWith('data/concepts.js')?r.respond({status:404,body:''}):r.continue());
 await L2.p.goto(`http://localhost:${port}/index.html`);await sleep(800);t(await L2.p.evaluate(()=>Concepts.count()==215&&!!Concepts.get('client-server-model')&&!!Concepts.get('fsd-07-01')),'over http without concepts.js: loader fetches data/concepts.json (frontend js still provides 150)');
 await L2.b.close();srv.kill()})();

// W1-8: canvas feedback after Check. After a Check, parts named by failing checks are outlined (.fb, dashed .need-edge where a part
// or arrow is missing); each ❌ row's label is a button that outlines and pulses only that check's parts and announces them.
// Outlines clear on the next edit. Backend (b1) and frontend (fb1), 1440x900 and 375x812, keyboard activation, reduced motion.
const {launch,api,sleep}=require('./lib');const fs=require('fs'),path=require('path');
const SHOTS=path.resolve(__dirname,'../../audit/pass2/fixes-w1w5');fs.mkdirSync(SHOTS,{recursive:true});
(async()=>{const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
for(const [w,h] of [[1440,900],[375,812]]){const tag=w+': ';
 const {b,p,errs}=await launch();const A=api(p);await p.setViewport({width:w,height:h});
 const boot=async()=>{await A.ev(()=>localStorage.clear());await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(300);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)})};
 const nodes=()=>A.ev(()=>[...document.querySelectorAll('#ng g.node')].map(n=>({id:+n.dataset.id,t:SysDraw.graph.nodes.find(x=>x.id==n.dataset.id*1).t,c:n.getAttribute('class')})));
 const drawer=()=>A.ev(()=>document.body.getAttribute('data-drawer'));
 const closePanel=async()=>{if(await drawer()){await A.ev(()=>setDrawer(''));await sleep(300)}};
 await boot();
 // ---- backend b1 without a DB ----
 await A.ev(()=>{openScenario('b1');build([['client',40,160],['server',300,160]],[[1,2]])});await sleep(150);
 t(await A.ev(()=>!document.querySelector('#sideBody .rulego')),tag+'before a Check no row is a "show on canvas" button');
 await A.ev(()=>document.querySelector('#chk').click());await sleep(500);
 let ns=await nodes();const srv=ns.find(n=>n.t=='server');
 t(srv&&/\bfb\b/.test(srv.c)&&/need-edge/.test(srv.c),tag+'b1 without a DB: the server node gets .fb.need-edge after Check '+JSON.stringify(srv));
 const rows=await A.ev(()=>[...document.querySelectorAll('#sideBody .rule.f')].map(r=>{const b=r.querySelector('button.rulego');return{btn:!!b,tag:b&&b.tagName,label:b&&b.textContent.trim(),reveal:!!r.querySelector('[data-act="revealHint"]')}}));
 t(rows.length>=2&&rows.every(r=>r.btn&&r.tag=='BUTTON'&&/Show on canvas/.test(r.label)),tag+'every ❌ row label is a button with "Show on canvas" '+JSON.stringify(rows[0]));
 await p.screenshot({path:SHOTS+'/w1-8-after-'+w+'-b1-check.png'});
 // keyboard: focus the "Durable database" row button and press Enter
 const idx=await A.ev(()=>{const b=[...document.querySelectorAll('#sideBody .rulego')].find(b=>/Durable database/.test(b.textContent));b.focus();return +b.dataset.i});
 await p.keyboard.press('Enter');await sleep(250);
 let st=await A.ev(()=>({sr:document.querySelector('#sr').textContent,focus:document.activeElement.className,pressed:[...document.querySelectorAll('#sideBody .rulego')].filter(b=>b.getAttribute('aria-pressed')=='true').map(b=>+b.dataset.i),drawer:document.body.getAttribute('data-drawer'),focusLabel:document.activeElement.getAttribute('aria-label')}));
 ns=await nodes();
 t(/^Durable database behind the servers: highlighted .*Web\/App Server/.test(st.sr)&&/Missing: SQL DB/.test(st.sr),tag+'Enter on the row announces what was highlighted: '+st.sr);
 t((w<900?/Web\/App Server/.test(st.focusLabel||''):/rulego/.test(st.focus))&&st.pressed.length==1&&st.pressed[0]==idx,tag+(w<900?'focus moves to the highlighted part':'focus stays on the activated row')+' and the row is pressed '+JSON.stringify(st));
 t(ns.find(n=>n.t=='server').c.includes('need-edge')&&!ns.find(n=>n.t=='client').c.includes('fb'),tag+'the row outlines only its own check: server dashed, client not '+JSON.stringify(ns.map(n=>n.t+':'+n.c)));
 if(w<900)t(st.drawer!=='side',tag+'at 375 the Panel drawer closes so the canvas is visible ('+st.drawer+')');
 await sleep(300);await p.screenshot({path:SHOTS+'/w1-8-after-'+w+'-b1-row.png'});
 // Space activates too
 if(w<900){await A.ev(()=>setDrawer('side'));await sleep(300)}
 await A.ev(()=>{const b=[...document.querySelectorAll('#sideBody .rulego')].find(b=>/Uses SQL DB/.test(b.textContent));b.focus()});
 await p.keyboard.press('Space');await sleep(200);
 t(await A.ev(()=>/^Uses SQL DB: highlighted/.test(document.querySelector('#sr').textContent)),tag+'Space on a row activates it: '+await A.ev(()=>document.querySelector('#sr').textContent));
 // edit clears
 await closePanel();
 await A.ev(()=>{addNode('sql',560,160)});await sleep(150);
 ns=await nodes();t(ns.every(n=>!/\bfb\b|need-edge/.test(n.c)),tag+'an edit clears the outlines '+JSON.stringify(ns.map(n=>n.c)));
 t(await A.ev(()=>!document.querySelector('#sideBody .rulego')),tag+'after an edit the ❌ rows are plain text again: '+await A.ev(()=>document.querySelectorAll('#sideBody .rulego').length));
 // re-Check with the DB unconnected: server and DB outlined
 await A.ev(()=>document.querySelector('#chk').click());await sleep(400);
 ns=await nodes();t(ns.find(n=>n.t=='sql').c.includes('fb')&&ns.find(n=>n.t=='server').c.includes('fb'),tag+'re-Check with an unconnected DB outlines the server and the DB '+JSON.stringify(ns.map(n=>n.t+':'+n.c)));
 // passing design: nothing outlined
 await A.ev(()=>{connect(2,3)});await sleep(100);await A.ev(()=>document.querySelector('#chk').click());await sleep(400);
 ns=await nodes();t(await A.ev(()=>lastRes.stars)==3&&ns.every(n=>!/\bfb\b/.test(n.c)),tag+'a 3★ Check outlines nothing');
 // ---- frontend fb1 ----
 await A.ev(()=>{setTrack('frontend');openScenario('fb1');build([['browser-client',40,160],['bff',300,160]],[[1,2]])});await sleep(200);
 await A.ev(()=>document.querySelector('#chk').click());await sleep(500);
 ns=await nodes();t(ns.length==2&&ns.every(n=>/\bfb\b/.test(n.c)),tag+'fb1 with missing parts: the browser and BFF are outlined '+JSON.stringify(ns.map(n=>n.t+':'+n.c)));
 await A.ev(()=>{const b=[...document.querySelectorAll('#sideBody .rulego')].find(b=>/State Store/.test(b.textContent));b&&b.click()});await sleep(250);
 t(await A.ev(()=>/State Store: highlighted Browser/.test(document.querySelector('#sr').textContent)&&/Missing: State Store/.test(document.querySelector('#sr').textContent)),tag+'fb1: the State Store row announces the browser and the missing State Store: '+await A.ev(()=>document.querySelector('#sr').textContent));
 await p.screenshot({path:SHOTS+'/w1-8-after-'+w+'-fb1-row.png'});
 t(await A.ev(()=>document.documentElement.scrollWidth<=innerWidth+1),tag+'no horizontal overflow');
 t(errs.length==0,tag+'no page errors '+errs.join('|'));
 await b.close();}
// ---- reduced motion: the pulse class is applied but no animation runs ----
{const {b,p,errs}=await launch();const A=api(p);await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 await A.ev(()=>{openScenario('b1');build([['client',40,160],['server',300,160]],[[1,2]]);doCheck()});await sleep(300);
 await A.ev(()=>document.querySelector('#sideBody .rulego').click());await sleep(100);
 const rm=await A.ev(()=>{const r=document.querySelector('#ng g.node.fb>rect');return{pulse:!!document.querySelector('#ng .pulse'),anim:r&&getComputedStyle(r).animationName}});
 t(rm.pulse&&rm.anim=='none','reduced motion: outline shown, pulse animation not run '+JSON.stringify(rm));
 t(errs.length==0,'reduced motion: no page errors '+errs.join('|'));await b.close()}
})();

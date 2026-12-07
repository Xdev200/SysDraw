// W5-2: dialog semantics (role, name, focus in, trap, focus return) and live regions (toasts, Check result).
const {launch,api,sleep}=require('./lib');
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);const K=p.keyboard;
 await A.ev(()=>localStorage.clear());await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(400);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true);openScenario('b1',{quiet:true});setGraph()});await sleep(150);
 const dlg=()=>A.ev(()=>{const m=document.querySelector('#mbox'),h=document.getElementById(m.getAttribute('aria-labelledby')||'-'),x=m.querySelector('.x');return{on:document.querySelector('#modal').classList.contains('on'),role:m.getAttribute('role'),modal:m.getAttribute('aria-modal'),name:h?h.textContent.trim():m.getAttribute('aria-label'),inside:m.contains(document.activeElement),xl:x&&x.getAttribute('aria-label'),inert:document.querySelector('main').inert&&document.querySelector('header').inert}});
 const ret=()=>A.ev(()=>document.activeElement.id||document.activeElement.tagName+'.'+document.activeElement.className);
 // opens by keyboard from the Campaign button
 await p.focus('#btnMap');await K.press('Enter');await sleep(250);let d=await dlg();
 t(d.on&&d.role=='dialog'&&d.modal=='true','Campaign: role=dialog, aria-modal=true');t(/Campaign|Adventure|Map|Quest/i.test(d.name||'')||!!d.name,'the dialog has an accessible name ("'+d.name+'")');
 t(d.inside,'focus is inside the dialog on open');t(d.xl=='Close dialog','the ✕ has an accessible name');t(d.inert,'the app behind the dialog is inert');
 let out=0;for(let i=0;i<40;i++){await K.press('Tab');if(!await A.ev(()=>{const e=document.activeElement;return e===document.body||document.querySelector('#mbox').contains(e)}))out++}
 t(out==0,'40 Tab presses never reach the app behind the dialog');
 await K.down('Shift');for(let i=0;i<40;i++){await K.press('Tab');if(!await A.ev(()=>{const e=document.activeElement;return e===document.body||document.querySelector('#mbox').contains(e)}))out++}await K.up('Shift');
 t(out==0,'40 Shift+Tab presses never reach the app behind the dialog');
 await K.press('Escape');await sleep(150);d=await dlg();t(!d.on&&!await A.ev(()=>document.querySelector('main').inert||document.querySelector('header').inert),'Escape closes it and un-inerts the app');
 t(await ret()=='btnMap','focus returns to the button that opened it ('+await ret()+')');
 // ✕ by keyboard, Learn and Profile
 await p.focus('#btnLearn');await K.press('Enter');await sleep(250);d=await dlg();t(d.role=='dialog'&&d.inside&&!!d.name,'Learn: dialog, named ("'+d.name+'"), focus inside');
 await A.ev(()=>document.querySelector('#mbox .x').focus());await K.press('Enter');await sleep(150);t(!(await dlg()).on&&await ret()=='btnLearn','activating ✕ closes it and returns focus to Learn');
 await A.ev(()=>showProfile());await sleep(150);d=await dlg();t(d.role=='dialog'&&d.inside&&!!d.name,'Profile: dialog, named ("'+d.name+'")');await A.ev(()=>closeModal());
 // confirm: opened from the File menu
 await A.ev(()=>{addNode('client',100,100)});await p.focus('.dd>button');await K.press('Enter');await sleep(100);
 t(await A.ev(()=>document.querySelector('.dd').classList.contains('open')),'File menu opens from the keyboard');
 await A.ev(()=>document.querySelector('#clr').focus());await K.press('Enter');await sleep(200);d=await dlg();
 t(d.role=='alertdialog'&&d.modal=='true'&&/Clear the canvas/.test(d.name||''),'Clear canvas: alertdialog named "'+d.name+'"');t(await A.ev(()=>document.activeElement.id)=='cfCancel','focus starts on Cancel (the safe choice)');
 await K.press('Escape');await sleep(150);t(await A.ev(()=>!!document.activeElement.closest('.dd')&&document.activeElement.tagName=='BUTTON'&&!document.activeElement.closest('.ddm')),'after the confirm closes, focus is back on the File menu button ('+await ret()+')');
 // Reader
 await A.ev(()=>openTopic('load-balancer'));await sleep(400);
 const rd=await A.ev(()=>{const r=document.querySelector('#reader');return{role:r.getAttribute('role'),modal:r.getAttribute('aria-modal'),label:r.getAttribute('aria-label'),inside:r.contains(document.activeElement),inert:document.querySelector('main').inert}});
 t(rd.role=='dialog'&&rd.modal=='true'&&!!rd.label&&rd.inside&&rd.inert,'Reader: dialog, named, focus inside, app behind inert');
 await K.press('Escape');await sleep(200);t(!await A.ev(()=>document.querySelector('main').inert),'closing the Reader un-inerts the app');
 // live regions
 t(await A.ev(()=>{const e=document.querySelector('#toasts');return e.getAttribute('role')=='status'&&e.getAttribute('aria-live')=='polite'}),'#toasts is role=status, aria-live=polite');
 t(await A.ev(()=>{const e=document.querySelector('#sr');return e.getAttribute('role')=='status'&&e.getAttribute('aria-live')=='polite'&&!e.closest('header,main')}),'#sr is a role=status region outside the inert areas');
 await A.ev(()=>{setGraph();build([['client',40,180],['server',300,180]],[[1,2]]);doCheck()});await sleep(150);
 const s1=await A.ev(()=>document.querySelector('#sr').textContent);t(/^Check result: \d of 3 stars\. .*Not yet: .+/.test(s1),'an incomplete Check is announced with what is missing: "'+s1+'"');
 await A.ev(()=>{setGraph();build([['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]]);doCheck()});await sleep(150);
 const s2=await A.ev(()=>document.querySelector('#sr').textContent);t(/^Check result: 3 of 3 stars\. All \d+ checks pass\.$/.test(s2),'a 3★ Check is announced: "'+s2+'"');
 await A.ev(()=>{document.querySelector('#toasts').innerHTML='';toast('Saved','Your design is saved.')});t(await A.ev(()=>document.querySelectorAll('#toasts .toast').length==1&&document.querySelector('#toasts').getAttribute('role')=='status'),'a toast is inserted inside the live region');
 t(errs.length==0,'no console/page errors '+errs.join('|'));
 await b.close()})();

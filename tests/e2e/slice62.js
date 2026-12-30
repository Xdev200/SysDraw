// Landing footer and dialogs at 1440x900 and 375x812: Guru Dakshina link, keyboard focus,
// study guide dialog (opens with Enter, traps focus, Esc and close button return focus),
// no horizontal overflow, no CSP violations or console errors.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');
const {loadSupport}=require('./support-config');
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 for(const [w,h] of [[1440,900],[375,812]]){const tag=w+' ';
  const {b,p,errs}=await launch(BASE,{landing:true});const A=api(p);await p.setViewport({width:w,height:h});
  await p.evaluateOnNewDocument(()=>{window.__csp=[];document.addEventListener('securitypolicyviolation',e=>window.__csp.push(e.violatedDirective+' '+e.blockedURI))});
  await p.reload();await sleep(600);
  t(await A.ev(()=>!!document.querySelector('#landing.on')),tag+'landing page is shown');
  const hidden=await A.ev(()=>{const l=document.getElementById('landing'),f=l.querySelector('.lfoot');return !!f&&f.childElementCount===0&&!l.querySelector('#lGuru,.lguru-note')&&!/Guru Dakshina|Preview:/i.test(l.textContent)&&getComputedStyle(f).borderTopStyle==='none'});
  t(hidden,tag+'empty support link hides Guru Dakshina, its line, the footer divider and the preview note');
  await loadSupport(p);await sleep(300);
  await A.ev(()=>{const l=document.getElementById('landing');l.scrollTop=l.scrollHeight});await sleep(300);
  const f=await A.ev(()=>{const f=document.querySelector('#landing .lfoot');if(!f)return null;const r=f.getBoundingClientRect();
   const a=f.querySelector('#lGuru'),b=a&&a.getBoundingClientRect();
   return{inView:r.top>=0&&r.bottom<=innerHeight+1,text:f.innerText,
    a:a&&{tag:a.tagName,href:a.getAttribute('href'),target:a.target,rel:a.rel,w:b.width,h:b.height,l:b.left,r:b.right,vis:b.top>=0&&b.bottom<=innerHeight+1},
    config:CONFIG.GURU_DAKSHINA_URL,ebook:/ebook|\.pdf/i.test(f.innerHTML)||!!document.querySelector('a[href*="ebook" i],a[href$=".pdf" i]'),
    changelog:!!document.querySelector('#landing [data-act=changelog]'),scripts:document.querySelectorAll('#landing iframe,#landing script').length}});
  t(!!f&&f.inView,tag+'footer is visible at the bottom of the landing');
  t(!!f&&!!f.a&&f.a.vis&&/Guru Dakshina/.test(f.text)&&/If SysDraw helped you, offer a Guru Dakshina\./.test(f.text),tag+'Guru Dakshina and its support line are visible');
  t(!!f&&!!f.a&&f.a.tag==='A'&&f.a.href===f.config&&/^https:\/\//.test(f.a.href),tag+'Guru Dakshina links to the configured URL');
  t(!!f&&!!f.a&&f.a.target==='_blank'&&f.a.rel.split(/\s+/).includes('noopener'),tag+'Guru Dakshina opens in a new tab with noopener');
  t(!!f&&!!f.a&&f.a.w>=44&&f.a.h>=44,tag+'Guru Dakshina target is at least 44x44');
  t(!!f&&!!f.a&&f.a.l>=0&&f.a.r<=w,tag+'support link stays inside the viewport width');
  t(!!f&&!f.ebook,tag+'no ebook link on the landing');
  t(!!f&&!f.changelog&&f.scripts===0,tag+'footer has no changelog and landing has no embeds or inline scripts');
  t(!!f&&!/\p{Extended_Pictographic}/u.test(f.text),tag+'footer text has no emoji');

  await A.ev(()=>document.activeElement&&document.activeElement.blur());
  let seen={};
  await A.ev(()=>document.querySelector('#landing [data-theme-toggle]').focus());
  for(let i=0;i<5;i++){
   await p.keyboard.press('Tab');
   const a=await A.ev(()=>{const e=document.activeElement;return{key:e.id||(e.dataset.act||'')+':'+(e.dataset.track||''),fv:e.matches(':focus-visible'),ol:getComputedStyle(e).outlineStyle}});
   if(!seen[a.key]||!seen[a.key].fv)seen[a.key]=a;
  }
  for(const [key,label] of [['lGuru','Guru Dakshina'],['learn:backend','backend learning'],['enter:','practice']]){
   const a=seen[key];t(!!a&&a.fv&&!/^none/.test(a.ol),tag+'Tab reaches '+label+' with a visible focus ring ('+JSON.stringify(a)+')');
  }

  const dialog=()=>A.ev(()=>{const m=document.getElementById('modal'),b=document.getElementById('mbox'),e=document.activeElement;
   return{on:m.classList.contains('on'),role:b.getAttribute('role'),modal:b.getAttribute('aria-modal'),
    label:(document.getElementById(b.getAttribute('aria-labelledby'))||{}).textContent||'',inert:document.getElementById('landing').inert,
    focusIn:b.contains(e),back:e.matches('#landing .lguide[data-track="backend"]'),land:!!document.querySelector('#landing.on')}});
  await A.ev(()=>document.querySelector('#landing .lguide[data-track="backend"]').focus());
  await p.keyboard.press('Enter');await sleep(300);
  let d=await dialog();
  t(d.on&&d.role==='dialog'&&d.modal==='true'&&/Learn Backend System Design/.test(d.label),tag+'Enter opens the study guide as a named modal dialog ('+d.label+')');
  t(d.inert&&d.focusIn,tag+'landing is inert and focus is inside the dialog');
  let trapped=true;
  for(let i=0;i<8;i++){await p.keyboard.press('Tab');if(!await A.ev(()=>{const e=document.activeElement;return document.getElementById('mbox').contains(e)||e===document.body}))trapped=false}
  t(trapped,tag+'Tab never reaches a control outside the open study guide');
  await p.keyboard.press('Escape');await sleep(250);
  d=await dialog();t(!d.on&&!d.inert&&d.back&&d.land,tag+'Escape closes the dialog and returns focus to the learning button '+JSON.stringify(d));
  await p.click('#landing .lguide[data-track="backend"]');await sleep(250);
  t((await dialog()).on,tag+'click opens the study guide');
  await p.click('#mbox .x');await sleep(250);
  d=await dialog();t(!d.on&&d.back&&d.land,tag+'close button closes the dialog and returns focus '+JSON.stringify(d));

  const csp=await A.ev(()=>window.__csp||[]);
  t(csp.length==0,tag+'no CSP violations '+csp.join('|'));
  const ov=await A.ev(()=>{const l=document.getElementById('landing');return document.documentElement.scrollWidth>innerWidth+1||l.scrollWidth>l.clientWidth+1});
  t(!ov,tag+'no horizontal overflow');
  t(errs.length==0,tag+'zero console/page errors '+errs.join('|'));
  await b.close()}
 {const {b,p,errs}=await launch(BASE+'index.html?app=1');const A=api(p);await sleep(300);
  await A.ev(()=>document.getElementById('btnLearn').click());await sleep(300);
  const g=await A.ev(()=>({on:document.getElementById('modal').classList.contains('on'),inert:document.querySelector('header').inert}));
  await p.keyboard.press('Escape');await sleep(200);
  t(g.on&&g.inert&&!await A.ev(()=>document.getElementById('modal').classList.contains('on')),'workspace: Learn dialog opens with header inert and Escape closes it');
  t(errs.length==0,'workspace: zero console/page errors '+errs.join('|'));
  await b.close()}
 srv.close()})().catch(e=>{console.log('FAIL slice62 crashed '+e.stack);process.exit(1)});

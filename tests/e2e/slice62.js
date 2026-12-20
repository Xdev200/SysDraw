// Week 4 Day 4 · W4-4 trust block on the landing footer, at 1440x900 and 375x812:
// visible "Built by xdev200", mailto feedback link, changelog dialog (opens by click and Enter, focus moves in and stays in,
// landing inert, Esc and close button return focus to the button), local-first privacy note, no ebook link,
// link tap targets >= 44 px tall, visible keyboard focus, no horizontal overflow, no console/page errors.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 for(const [w,h] of [[1440,900],[375,812]]){const tag=w+' ';
  const {b,p,errs}=await launch(BASE,{landing:true});const A=api(p);await p.setViewport({width:w,height:h});
  await p.evaluateOnNewDocument(()=>{window.__csp=[];document.addEventListener('securitypolicyviolation',e=>window.__csp.push(e.violatedDirective+' '+e.blockedURI))});
  await p.reload();await sleep(600);
  t(await A.ev(()=>!!document.querySelector('#landing.on')),tag+'landing page is shown');
  await A.ev(()=>{const l=document.getElementById('landing');l.scrollTop=l.scrollHeight});await sleep(300);
  const f=await A.ev(()=>{const f=document.querySelector('#landing .lfoot');if(!f)return null;const r=f.getBoundingClientRect();
   const vis=e=>{const b=e.getBoundingClientRect(),cs=getComputedStyle(e);return b.width>0&&b.height>0&&cs.visibility!=='hidden'&&b.top>=0&&b.bottom<=innerHeight+1};
   const by=f.querySelector('.lfoot-by'),fb=f.querySelector('#lFeedback'),cb=f.querySelector('#lChangelog'),pv=f.querySelector('.lfoot-privacy');
   const box=e=>{const b=e.getBoundingClientRect();return{w:Math.round(b.width),h:Math.round(b.height),l:b.left,r:b.right}};
   return{inView:r.top>=0&&r.bottom<=innerHeight+1,text:f.innerText,by:by&&by.innerText,byVis:!!by&&vis(by),
    fb:fb&&{tag:fb.tagName,href:fb.getAttribute('href'),name:fb.textContent.trim(),vis:vis(fb),...box(fb)},
    cb:cb&&{tag:cb.tagName,vis:vis(cb),popup:cb.getAttribute('aria-haspopup'),...box(cb)},
    pv:pv&&pv.innerText,pvVis:!!pv&&vis(pv),ebook:/ebook|\.pdf/i.test(f.innerHTML)||!!document.querySelector('a[href*="ebook" i],a[href$=".pdf" i]'),
    nav:!!f.querySelector('nav[aria-label]')}});
  t(!!f&&f.inView,tag+'trust block footer is visible at the bottom of the landing');
  t(!!f&&f.byVis&&/Built by xdev200/.test(f.by),tag+'attribution "Built by xdev200" is visible');
  t(!!f&&f.fb&&f.fb.tag=='A'&&f.fb.href=='mailto:xdev200200@gmail.com?subject=SysDraw%20feedback'&&f.fb.vis,tag+'feedback link is a visible mailto to xdev200200@gmail.com ('+(f&&f.fb&&f.fb.href)+')');
  t(!!f&&f.fb&&/^Send feedback/.test(f.fb.name)&&/by email/.test(f.fb.name),tag+'feedback link name says it is by email');
  t(!!f&&f.cb&&f.cb.tag=='BUTTON'&&f.cb.vis&&f.cb.popup=='dialog',tag+'changelog button is visible and marked as opening a dialog');
  t(!!f&&f.fb&&f.cb&&f.fb.h>=44&&f.cb.h>=44&&f.fb.w>=44&&f.cb.w>=44,tag+'feedback and changelog targets are at least 44x44 ('+(f&&f.fb&&f.fb.w)+'x'+(f&&f.fb&&f.fb.h)+', '+(f&&f.cb&&f.cb.w)+'x'+(f&&f.cb&&f.cb.h)+')');
  t(!!f&&f.fb&&f.cb&&f.fb.l>=0&&f.cb.r<=w,tag+'links stay inside the viewport width');
  t(!!f&&f.pvVis&&/stay in this browser/.test(f.pv)&&/No account/.test(f.pv)&&/does not send them to a server/.test(f.pv),tag+'local-first privacy note is visible');
  t(!!f&&!f.ebook,tag+'no ebook link on the landing');
  t(!!f&&f.nav,tag+'footer links sit in a labelled nav');
  t(!!f&&!/\p{Extended_Pictographic}/u.test(f.text),tag+'trust block text has no emoji');
  // keyboard: Tab reaches the feedback link and the changelog button with a visible focus ring
  await A.ev(()=>document.activeElement&&document.activeElement.blur());
  let seen={};
  for(let i=0;i<40&&!(seen.fb&&seen.cb);i++){await p.keyboard.press('Tab');const a=await A.ev(()=>{const e=document.activeElement;return{id:e.id,fv:e.matches(':focus-visible'),ol:getComputedStyle(e).outlineStyle+' '+getComputedStyle(e).outlineWidth}});if(a.id=='lFeedback'||a.id=='lChangelog')seen[a.id=='lFeedback'?'fb':'cb']=a}
  t(!!seen.fb&&seen.fb.fv&&!/^none/.test(seen.fb.ol),tag+'Tab reaches the feedback link with a visible focus ring ('+JSON.stringify(seen.fb)+')');
  t(!!seen.cb&&seen.cb.fv&&!/^none/.test(seen.cb.ol),tag+'Tab reaches the changelog button with a visible focus ring ('+JSON.stringify(seen.cb)+')');
  // Enter opens the changelog dialog
  await A.ev(()=>document.getElementById('lChangelog').focus());
  await p.keyboard.press('Enter');await sleep(300);
  const d=await A.ev(()=>{const m=document.getElementById('modal'),b=document.getElementById('mbox');return{on:m.classList.contains('on'),role:b.getAttribute('role'),modal:b.getAttribute('aria-modal'),
   label:(document.getElementById(b.getAttribute('aria-labelledby'))||{}).textContent,inert:document.getElementById('landing').inert,focusIn:b.contains(document.activeElement),
   entries:b.querySelectorAll('.lchg section').length,times:b.querySelectorAll('.lchg time[datetime]').length,text:b.innerText}});
  t(d.on&&d.role=='dialog'&&d.modal=='true'&&d.label=="What's new",tag+'Enter opens the changelog as a named modal dialog ('+d.label+')');
  t(d.inert&&d.focusIn,tag+'landing is inert and focus is inside the dialog');
  t(d.entries>=3&&d.times==d.entries&&/Share card/.test(d.text),tag+'changelog lists dated entries ('+d.entries+')');
  t(!/\bW\d-\d\b/.test(d.text)&&!/\p{Extended_Pictographic}/u.test(d.text),tag+'changelog has no internal ids or emoji');
  let trapped=true;for(let i=0;i<8;i++){await p.keyboard.press('Tab');if(!await A.ev(()=>{const e=document.activeElement;return document.getElementById('mbox').contains(e)||e===document.body}))trapped=false}
  t(trapped,tag+'Tab never reaches a control outside the open changelog dialog');
  await p.keyboard.press('Escape');await sleep(250);
  let c=await A.ev(()=>({on:document.getElementById('modal').classList.contains('on'),inert:document.getElementById('landing').inert,focus:document.activeElement.id}));
  t(!c.on&&!c.inert&&c.focus=='lChangelog',tag+'Escape closes the dialog, landing is active again, focus returns to Changelog ('+c.focus+')');
  await p.click('#lChangelog');await sleep(250);
  t(await A.ev(()=>document.getElementById('modal').classList.contains('on')),tag+'click opens the changelog dialog');
  await p.click('#mbox .x');await sleep(250);
  c=await A.ev(()=>({on:document.getElementById('modal').classList.contains('on'),focus:document.activeElement.id,land:!!document.querySelector('#landing.on')}));
  t(!c.on&&c.focus=='lChangelog'&&c.land,tag+'close button closes the dialog and returns focus to Changelog, landing still shown');
  const csp=await A.ev(()=>window.__csp||[]);
  t(csp.length==0,tag+'no CSP violations '+csp.join('|'));
  const ov=await A.ev(()=>{const l=document.getElementById('landing');return document.documentElement.scrollWidth>innerWidth+1||l.scrollWidth>l.clientWidth+1});t(!ov,tag+'no horizontal overflow');
  t(errs.length==0,tag+'zero console/page errors '+errs.join('|'));
  await b.close()}
 // workspace dialogs still work after the inert change (study guide modal)
 {const {b,p,errs}=await launch(BASE+'index.html?app=1');const A=api(p);await sleep(300);
  await A.ev(()=>document.getElementById('btnLearn').click());await sleep(300);
  const g=await A.ev(()=>({on:document.getElementById('modal').classList.contains('on'),inert:document.querySelector('header').inert}));
  await p.keyboard.press('Escape');await sleep(200);
  t(g.on&&g.inert&&!await A.ev(()=>document.getElementById('modal').classList.contains('on')),'workspace: Learn dialog opens with header inert and Escape closes it');
  t(errs.length==0,'workspace: zero console/page errors '+errs.join('|'));
  await b.close()}
 srv.close()})();

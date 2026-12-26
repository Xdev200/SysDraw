// W2-7: emoji in the UI are SVG icons plus text. Every ui icon renders, is decorative or titled, every control that holds one has an
// accessible name without emoji, and no visible text on the key screens contains an emoji or symbol glyph (arrows, key caps and the star rating are exempt).
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');const {EM,TYPO}=require('../../audit/tools/w2-emoji.js');
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const EMRE=EM.source,TYPOS=[...TYPO].join('');
 const audit=(p,where,minIcons)=>p.evaluate((src,typo,where)=>{
   const em=new RegExp(src,'gu');const bad=s=>[...(s||'').matchAll(em)].map(m=>m[0].replace(/\uFE0F/,'')).filter(g=>!typo.includes(g));
   const vis=e=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!=='hidden'};
   const out={where,icons:0,broken:[],unlabelled:[],emojiNames:[],emojiText:[],spacing:[]};
   for(const s of document.querySelectorAll('svg.ui')){if(!s.getBoundingClientRect().width&&s.closest('[hidden],.ddm')===null&&!s.closest('#landing[hidden]'))continue;
     if(!vis(s)&&!s.closest('.ddm'))continue;out.icons++;const u=s.querySelector('use');const tgt=u&&document.querySelector(u.getAttribute('href'));
     if(!tgt||tgt.tagName.toLowerCase()!=='symbol')out.broken.push((u&&u.getAttribute('href'))||'no use');
     const hid=s.getAttribute('aria-hidden')==='true',ttl=s.getAttribute('role')==='img'&&s.querySelector('title')&&s.querySelector('title').textContent.trim();
     if(!hid&&!ttl)out.unlabelled.push((u&&u.getAttribute('href'))||'?');
     {const par=s.parentElement.cloneNode(true);par.querySelectorAll('svg').forEach(x=>x.remove());const hasText=par.textContent.trim().length>0,mr=parseFloat(getComputedStyle(s).marginRight);
      if(!s.closest('.stars,.st,.achs')){if(hasText&&mr<1)out.spacing.push('touches text: '+s.parentElement.outerHTML.replace(/<svg.*?<\/svg>/g,'[i]').slice(0,70));if(!hasText&&mr>=1&&s.parentElement.closest('button,[role=button]')===s.parentElement)out.spacing.push('icon-only but offset: '+s.getAttribute('class')+' '+s.querySelector('use').getAttribute('href')+' in '+s.parentElement.tagName+'.'+s.parentElement.className+' < '+s.parentElement.parentElement.tagName+'.'+s.parentElement.parentElement.className+' '+s.parentElement.parentElement.id)}}
     const c=s.closest('button,summary,a,[role=button]');
     if(c){const name=(c.getAttribute('aria-label')||c.innerText||c.textContent||'').replace(/\s+/g,' ').trim()||(c.getAttribute('title')||'');
       if(!name)out.unlabelled.push('control without name: '+c.outerHTML.slice(0,80));if(bad(name).length)out.emojiNames.push(name)}}
   const txt=document.body.innerText;out.emojiText=bad(txt);return out},EMRE,TYPOS,where);
 const check=async(p,where,min)=>{const o=await audit(p,where);t(o.icons>=min,where+': '+o.icons+' ui icons render (want >= '+min+')');
   t(o.broken.length==0,where+': every icon points at a sprite symbol '+JSON.stringify(o.broken.slice(0,3)));
   t(o.unlabelled.length==0,where+': icons are aria-hidden or titled, controls have names '+JSON.stringify(o.unlabelled.slice(0,3)));
   t(o.spacing.length==0,where+': an icon beside text has a gap, a lone icon has none '+JSON.stringify(o.spacing.slice(0,40)));
   t(o.emojiNames.length==0,where+': accessible names have no emoji '+JSON.stringify(o.emojiNames.slice(0,3)));
   t(o.emojiText.length==0,where+': visible text has no emoji '+JSON.stringify(o.emojiText.slice(0,5)))};
 // ---- landing ----
 {const {b,p,errs}=await launch(BASE,{landing:true});await sleep(1500);await check(p,'landing',2);t(errs.length==0,'landing: no page errors '+errs.join('|'));await b.close()}
 // ---- workspace ----
 const {b,p,errs}=await launch();const A=api(p);await p.setViewport({width:1440,height:900});await sleep(300);
 await check(p,'workspace header',16);
 const hint=await A.ev(()=>({label:document.querySelector('#hint').getAttribute('aria-label'),text:document.querySelector('#hint').innerText}));
 t(/^Hint, (unlimited|\d+ left)$/.test(hint.label)&&hint.label.startsWith('Hint'),'hint button name says what the count means: "'+hint.label+'" (visible "'+hint.text.trim()+'")');
 const sprite=await A.ev(()=>({n:document.querySelectorAll('#uisym symbol').length,hidden:document.querySelector('#uisym').getAttribute('aria-hidden')}));
 t(sprite.n>=60&&sprite.hidden=='true','sprite: '+sprite.n+' symbols, aria-hidden');
 await A.ev(()=>document.querySelector('.dd>button').click());await sleep(150);await check(p,'File menu open',26);
 await A.ev(()=>{document.activeElement&&document.activeElement.blur();document.body.click()});
 // simulate toggles the button's icon and label
 await A.ev(()=>{SysDraw.openScenario('b1');build([['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]])});await sleep(200);
 await A.ev(()=>document.querySelector('#sim').click());await sleep(300);
 const sim=await A.ev(()=>({t:document.querySelector('#sim').innerText.trim(),u:document.querySelector('#sim use').getAttribute('href')}));t(sim.t=='Stop'&&sim.u=='#ui-stop','simulate becomes Stop with the stop icon ('+sim.t+' '+sim.u+')');
 await A.ev(()=>document.querySelector('#sim').click());await sleep(200);
 const sim2=await A.ev(()=>({t:document.querySelector('#sim').innerText.trim(),u:document.querySelector('#sim use').getAttribute('href')}));t(sim2.t=='Simulate'&&sim2.u=='#ui-play','and back to Simulate with the play icon');
 await A.ev(()=>document.querySelector('#chk').click());await sleep(500);await check(p,'check results',20);
 const rows=await A.ev(()=>[...document.querySelectorAll('.rule')].map(r=>({sr:!!r.querySelector('.sr'),ic:r.querySelector('svg.ui use')&&r.querySelector('svg.ui use').getAttribute('href')})));
 t(rows.length>=3&&rows.every(r=>r.sr&&/#ui-(checkcircle|xcircle|box)/.test(r.ic)),'result rows: every row has a state word and an icon ('+rows.length+')');
 const stars=await A.ev(()=>document.querySelectorAll('.stars svg.ui').length);t(stars==3,'result shows 3 star icons ('+stars+')');
 await A.ev(()=>{closeModal&&closeModal();});
 await A.ev(()=>toast(ui('medal')+'Achievement unlocked','<b>Test</b>'));await sleep(100);await check(p,'toast',24);
 await A.ev(()=>{document.getElementById('toasts').innerHTML=''});
 // modals and panels
 for(const [name,fn,min] of [['campaign',()=>showCampaign(),20],['profile',()=>showProfile(),22],['learn',()=>showLearn(),20],['pricing',()=>showPricing('test'),20]]){
   await A.ev(fn);await sleep(500);await check(p,name,min);await A.ev(()=>{if(typeof closeModal=='function')closeModal()});await sleep(150)}
 await A.ev(()=>showProfile());await sleep(300);
 const ach=await A.ev(()=>({icons:document.querySelectorAll('.achs .ai svg.ui').length,all:visibleAch().length,sizes:[...document.querySelectorAll('.achs .ai svg.ui')].every(s=>Math.round(s.getBoundingClientRect().width)==28)}));
 t(ach.icons==ach.all&&ach.all>=20&&ach.sizes,'profile: every achievement badge is a 28px icon ('+ach.icons+'/'+ach.all+')');await A.ev(()=>closeModal());
 // reader, both modes
 await A.ev(()=>openReader('load-balancer','standard'));await sleep(700);await check(p,'reader standard',3);
 await A.ev(()=>Reader.setMode('story'));await sleep(700);await check(p,'reader story',3);
 const tabs=await A.ev(()=>[...document.querySelectorAll('#rdTabs button')].map(x=>x.innerText.trim()));
  if(await A.ev(()=>CONFIG.STORIES_UI===false))t(tabs.length==0&&await A.ev(()=>Reader.mode=='standard'&&!document.querySelector('#rdTabs')),'reader mode tabs are hidden while the Story UI is hidden, and asking for Story stays on Standard ('+tabs.join('|')+')');
  else t(tabs.join('|')=='Standard|Hinglish Story','reader tabs read "Standard" and "Hinglish Story" ('+tabs.join('|')+')');
 await A.ev(()=>Reader.close());await sleep(200);
 // coach (onboarding)
 await A.ev(()=>{Onboarding.start()});await sleep(500);await check(p,'coach',2);await A.ev(()=>Onboarding.active&&Onboarding.finish(true));
 // touch layout: Parts and Panel toggles
 await p.setViewport({width:375,height:812});await sleep(400);await check(p,'workspace at 375',10);
 t(errs.length==0,'no page errors '+errs.join('|'));await b.close();srv.close()})().catch(e=>{console.log('FAIL slice49 crashed '+e.stack);process.exit(1)});

// Animated blueprint landing hero (js/landing-scene.js): decorative architecture diagram and design check,
// animated by default, static under prefers-reduced-motion, paused while the landing is hidden or the tab is hidden,
// no horizontal overflow, tokens only, no console errors. Checked at 1440x900 and 375x812, light and dark.
const {launch,sleep}=require('./lib');const {start}=require('./serve');
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const LABELS=['Client','CDN','Load balancer','Service A','Service B','Cache','Queue','Database'];
 for(const [w,h] of [[1440,900],[375,812]])for(const theme of ['light','dark']){
  const tag='Blueprint hero '+w+' '+theme+': ';
  const {b,p,errs}=await launch(BASE,{landing:true});await p.setViewport({width:w,height:h});
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'},{name:'prefers-color-scheme',value:theme}]);
  await p.goto(BASE);await p.evaluate(()=>localStorage.clear());await p.reload();await sleep(500);
  await p.evaluate(()=>document.fonts.ready);
  const s=await p.evaluate(()=>{
   const s=document.getElementById('lScene');if(!s)return null;
   const l=document.getElementById('landing'),hero=s.closest('.lhero'),copy=hero&&hero.querySelector('.lcopy');
   const sb=s.getBoundingClientRect(),cb=copy.getBoundingClientRect();
   const anims=s.getAnimations({subtree:true});
   return{hidden:s.getAttribute('aria-hidden'),focusable:s.querySelectorAll('a,button,input,[tabindex]').length,
    labels:[...s.querySelectorAll('.lbp-nt')].map(e=>e.textContent.trim()),
    nodes:s.querySelectorAll('.lbp-node').length,wires:s.querySelectorAll('.lbp-wire').length,packets:s.querySelectorAll('.lbp-pulse').length,
    check:/DESIGN CHECK/.test((s.querySelector('.lbp-check')||{}).textContent||'')&&/3 \/ 4 PASS/.test(s.textContent),
    running:anims.filter(a=>a.playState==='running').length,names:[...new Set(anims.map(a=>a.animationName))].sort(),
    inView:sb.width>0&&sb.height>0&&sb.left>=-1&&sb.right<=innerWidth+1,
    side:innerWidth>980?sb.left>=cb.right-1:cb.bottom<=sb.top+1,
    overflow:l.scrollWidth>l.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1,
    fits:l.scrollHeight<=l.clientHeight+1,
    hex:[...s.querySelectorAll('*')].some(e=>[...e.attributes].some(a=>/#[0-9a-f]{3,8}\b/i.test(a.value))),
    copy:l.querySelector('h1').textContent.trim()==='Learn system design by building it.'&&
      [...l.querySelectorAll('.lpromise>span')].map(e=>e.textContent.trim()).join('|')==='Free|Open source|Works offline|No ads'};
  });
  t(!!s,tag+'scene is present');
  t(!!s&&s.hidden==='true'&&s.focusable===0,tag+'scene is aria-hidden and has no focusable elements');
  t(!!s&&s.nodes===8&&s.wires===8&&s.packets===1&&LABELS.every(x=>s.labels.includes(x))&&s.labels.every(x=>LABELS.includes(x)),tag+'scene shows Client, CDN, Load balancer, two Services, Cache, Queue and Database wired together ('+(s&&s.labels.join(', '))+')');
  t(!!s&&s.check,tag+'scene includes the design check card');
  t(!!s&&s.running>=16&&['lbpDraw','lbpNode','lbpPulse','lbpCard'].every(n=>s.names.includes(n)),tag+'diagram draws itself, requests travel and the check appears ('+(s&&s.running)+' running: '+(s&&s.names.join(', '))+')');
  t(!!s&&s.inView&&s.side,tag+(w>980?'scene sits to the right of the text':'scene sits below the text')+' and inside the viewport');
  t(!!s&&!s.overflow,tag+'no horizontal overflow');
  if(w>980)t(!!s&&s.fits,tag+'landing fits one screen');
  else{
   const reach=await p.evaluate(()=>{const l=document.getElementById('landing');l.scrollTop=l.scrollHeight;const b=document.getElementById('lScene').getBoundingClientRect().bottom;l.scrollTop=0;return b<=innerHeight+1&&l.scrollTop===0});
   t(reach,tag+'the whole blueprint can be reached by scrolling');
  }
  t(!!s&&!s.hex,tag+'scene markup has no hardcoded colours');
  t(!!s&&s.copy,tag+'hero headline and promise are present');

  const snap=()=>p.evaluate(()=>[...document.querySelectorAll('#lScene .lbp-wire,#lScene .lbp-node')].map(e=>{const c=getComputedStyle(e);return c.strokeDashoffset+','+c.opacity+','+c.transform}).join('|'));
  const a1=await snap();await sleep(700);const a2=await snap();
  t(a1!==a2,tag+'scene moves between frames');

  await p.evaluate(()=>Landing.enter());await sleep(300);
  const hid=await p.evaluate(()=>{const s=document.getElementById('lScene');return{on:Landing.visible,paused:s.classList.contains('is-paused'),running:s.getAnimations({subtree:true}).filter(a=>a.playState==='running').length}});
  t(!hid.on&&hid.paused&&hid.running===0,tag+'animations pause when the landing is left ('+JSON.stringify(hid)+')');
  await p.evaluate(()=>Landing.home());await sleep(300);
  t(await p.evaluate(()=>document.getElementById('lScene').getAnimations({subtree:true}).some(a=>a.playState==='running')),tag+'animations resume when the landing returns');

  const tab=await p.evaluate(()=>{
   Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});
   document.dispatchEvent(new Event('visibilitychange'));
   const s=document.getElementById('lScene'),paused=s.classList.contains('is-paused');
   delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));
   return{paused,resumed:!s.classList.contains('is-paused')};
  });
  t(tab.paused&&tab.resumed,tag+'animations pause while the tab is hidden');

  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'},{name:'prefers-color-scheme',value:theme}]);
  await sleep(300);
  const rm=await p.evaluate(()=>{
   const s=document.getElementById('lScene'),card=getComputedStyle(s.querySelector('.lbp-check'));
   return{n:s.getAnimations({subtree:true}).length,shown:s.getBoundingClientRect().width>0,
    complete:card.opacity==='1'&&[...s.querySelectorAll('.lbp-wire')].every(e=>parseFloat(getComputedStyle(e).strokeDashoffset)===0)};
  });
  const b1=await snap();await sleep(700);const b2=await snap();
  t(rm.n===0&&rm.shown&&rm.complete&&b1===b2,tag+'reduced motion shows the complete diagram and check with no animations ('+rm.n+')');
  t(errs.length===0,tag+'no console/page errors '+errs.join('|'));
  await b.close();
 }
 srv.close()})().catch(e=>{console.log('FAIL slice71 crashed '+e.stack);process.exit(1)});

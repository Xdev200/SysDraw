// 3D animated landing hero (js/landing-scene.js): decorative isometric architecture scene, aria-hidden,
// animated by default, static under prefers-reduced-motion, paused while the landing is hidden or the tab is hidden,
// no horizontal overflow, tokens only, no console errors. Checked at 1440x900 and 375x812, light and dark.
const {launch,sleep}=require('./lib');const {start}=require('./serve');
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const LABELS=['Client','CDN','Load balancer','Service','Cache','Queue','Database'];
 for(const [w,h] of [[1440,900],[375,812]])for(const theme of ['light','dark']){
  const tag='3D hero '+w+' '+theme+': ';
  const {b,p,errs}=await launch(BASE,{landing:true});await p.setViewport({width:w,height:h});
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'},{name:'prefers-color-scheme',value:theme}]);
  await p.goto(BASE);await p.evaluate(()=>localStorage.clear());await p.reload();await sleep(500);
  await p.evaluate(()=>document.fonts.ready);
  const s=await p.evaluate(()=>{
   const s=document.getElementById('lScene');if(!s)return null;
   const l=document.getElementById('landing'),hero=s.closest('.lhero'),copy=hero&&hero.querySelector('.lcopy');
   const sb=s.getBoundingClientRect(),cb=copy.getBoundingClientRect();
   const anims=s.getAnimations({subtree:true});
   const world=s.querySelector('.l3world');
   return{hidden:s.getAttribute('aria-hidden'),focusable:s.querySelectorAll('a,button,input,[tabindex]').length,
    labels:[...s.querySelectorAll('.l3t span')].map(e=>e.textContent.trim()),
    nodes:s.querySelectorAll('.l3n').length,wires:s.querySelectorAll('.l3w').length,packets:s.querySelectorAll('.l3p').length,
    running:anims.filter(a=>a.playState==='running').length,names:[...new Set(anims.map(a=>a.animationName))].sort(),
    tf:getComputedStyle(world).transform,style:getComputedStyle(world).transformStyle,
    inView:sb.width>0&&sb.height>0&&sb.left>=-1&&sb.right<=innerWidth+1,
    side:innerWidth>980?sb.left>=cb.right-1:sb.bottom<=cb.top+1,
    overflow:l.scrollWidth>l.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1,
    fits:l.scrollHeight<=l.clientHeight+1,
    hex:[...s.querySelectorAll('*')].some(e=>[...e.attributes].some(a=>/#[0-9a-f]{3,8}\b/i.test(a.value))),
    copy:l.querySelector('h1').textContent.trim()==='Learn system design by building it.'&&/Free · Open source · Works offline · No ads/.test(l.innerText)};
  });
  t(!!s,tag+'scene is present');
  t(!!s&&s.hidden==='true'&&s.focusable===0,tag+'scene is aria-hidden and has no focusable elements');
  t(!!s&&s.nodes===8&&s.wires===8&&s.packets===8&&LABELS.every(x=>s.labels.includes(x))&&s.labels.every(x=>LABELS.includes(x)),tag+'scene shows Client, CDN, Load balancer, two Services, Cache, Queue and Database wired together ('+(s&&s.labels.join(', '))+')');
  t(!!s&&s.running>=16&&['l3bob','l3float','l3run'].every(n=>s.names.includes(n)),tag+'blocks float, the plane drifts and packets travel ('+(s&&s.running)+' running: '+(s&&s.names.join(', '))+')');
  t(!!s&&s.style==='preserve-3d'&&/^matrix3d/.test(s.tf),tag+'world is a real 3D transform ('+(s&&s.tf.slice(0,40))+')');
  t(!!s&&s.inView&&s.side,tag+(w>980?'scene sits to the right of the text':'scene sits above the text')+' and inside the viewport');
  t(!!s&&!s.overflow,tag+'no horizontal overflow');
  t(!!s&&s.fits,tag+'landing fits one screen');
  t(!!s&&!s.hex,tag+'scene markup has no hardcoded colours');
  t(!!s&&s.copy,tag+'hero copy and promise are unchanged');

  // motion actually happens: packet and block positions change between frames
  const snap=()=>p.evaluate(()=>[...document.querySelectorAll('#lScene .l3p,#lScene .l3n')].map(e=>{const r=e.getBoundingClientRect();return r.left.toFixed(1)+','+r.top.toFixed(1)}).join('|'));
  const a1=await snap();await sleep(700);const a2=await snap();
  t(a1!==a2,tag+'scene moves between frames');

  // paused while the landing is hidden
  await p.evaluate(()=>Landing.enter());await sleep(300);
  const hid=await p.evaluate(()=>{const s=document.getElementById('lScene');return{on:Landing.visible,paused:s.classList.contains('is-paused'),running:s.getAnimations({subtree:true}).filter(a=>a.playState==='running').length}});
  t(!hid.on&&hid.paused&&hid.running===0,tag+'animations pause when the landing is left ('+JSON.stringify(hid)+')');
  await p.evaluate(()=>Landing.home());await sleep(300);
  t(await p.evaluate(()=>document.getElementById('lScene').getAnimations({subtree:true}).some(a=>a.playState==='running')),tag+'animations resume when the landing returns');

  // reduced motion: static 3D pose
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'},{name:'prefers-color-scheme',value:theme}]);
  await sleep(300);
  const rm=await p.evaluate(()=>{const s=document.getElementById('lScene');return{n:s.getAnimations({subtree:true}).length,tf:getComputedStyle(s.querySelector('.l3world')).transform,shown:s.getBoundingClientRect().width>0}});
  const b1=await snap();await sleep(700);const b2=await snap();
  t(rm.n===0&&rm.shown&&/^matrix3d/.test(rm.tf)&&b1===b2,tag+'reduced motion keeps the static 3D pose with no animations ('+rm.n+')');
  t(errs.length===0,tag+'no console/page errors '+errs.join('|'));
  await b.close();
 }
 srv.close()})().catch(e=>{console.log('FAIL slice71 crashed '+e.stack);process.exit(1)});

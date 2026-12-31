// Decorative 3D architecture scene on the landing hero: CSS 3D blocks on a tilted plane, with request
// packets travelling along the wires. No library. The scene is aria-hidden and never takes focus.
// Motion pauses while the tab is hidden or the landing is not shown, and stops for prefers-reduced-motion.
const LandingScene=(()=>{
  // Footprints on the plane (px, before the isometric tilt). h = block height.
  const NODES=[
    {id:'client',label:'Client',x:8,y:168,w:92,d:66,h:26,tone:'client'},
    {id:'cdn',label:'CDN',x:150,y:8,w:84,d:58,h:22,tone:'edge'},
    {id:'lb',label:'Load balancer',x:168,y:164,w:118,d:70,h:30,tone:'lb'},
    {id:'svc1',label:'Service',x:352,y:62,w:96,d:64,h:28,tone:'compute'},
    {id:'svc2',label:'Service',x:352,y:262,w:96,d:64,h:28,tone:'compute'},
    {id:'cache',label:'Cache',x:512,y:6,w:92,d:60,h:24,tone:'cache'},
    {id:'queue',label:'Queue',x:520,y:150,w:92,d:60,h:24,tone:'queue'},
    {id:'db',label:'Database',x:512,y:296,w:100,d:68,h:40,tone:'data'}
  ];
  // [from, to, packet delay in seconds]
  const WIRES=[['client','cdn',1.1],['client','lb',0],['lb','svc1',.6],['lb','svc2',1.4],
    ['svc1','cache',.9],['svc1','queue',2.1],['svc1','db',1.7],['svc2','db',.3]];
  const byId=id=>NODES.find(n=>n.id===id);
  const ctr=n=>({x:n.x+n.w/2,y:n.y+n.d/2});

  function wireHTML([a,b,delay]){
    const p=ctr(byId(a)),q=ctr(byId(b)),dx=q.x-p.x,dy=q.y-p.y;
    const len=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)*180/Math.PI;
    return '<i class="l3w" style="left:'+p.x.toFixed(1)+'px;top:'+p.y.toFixed(1)+'px;width:'+len.toFixed(1)+'px;--len:'+len.toFixed(1)+'px;transform:rotate('+ang.toFixed(2)+'deg)">'
      +'<b class="l3p" style="animation-delay:'+(-delay)+'s"></b></i>';
  }
  function nodeHTML(n,i){
    return '<div class="l3n t-'+n.tone+'" data-node="'+n.id+'" style="left:'+n.x+'px;top:'+n.y+'px;width:'+n.w+'px;height:'+n.d+'px;--h:'+n.h+'px;--i:'+i+'">'
      +'<i class="l3f l3s"></i><i class="l3f l3r"></i><i class="l3f l3t"><span>'+n.label+'</span></i></div>';
  }
  function html(){
    return '<div class="lscene" id="lScene" aria-hidden="true"><div class="lscene-tilt"><div class="lscene-float"><div class="l3world">'
      +'<i class="l3ground"></i>'+WIRES.map(wireHTML).join('')+NODES.map(nodeHTML).join('')
      +'</div></div></div></div>';
  }

  const mq=q=>{try{return window.matchMedia(q)}catch(e){return null}};
  const reduced=()=>{const m=mq('(prefers-reduced-motion: reduce)');return !!(m&&m.matches)};
  const fine=()=>{const m=mq('(hover: hover) and (pointer: fine)');return !!(m&&m.matches)};
  let wired=false,raf=0,tx=0,ty=0,cx=0,cy=0;

  function scene(){return document.getElementById('lScene')}
  function sync(){
    const s=scene();if(!s)return;
    const landing=document.getElementById('landing');
    const on=!!(landing&&landing.classList.contains('on'))&&!document.hidden;
    s.classList.toggle('is-paused',!on);
    s.classList.toggle('is-static',reduced());
    if(!on||reduced()){tx=ty=cx=cy=0;s.style.setProperty('--px','0');s.style.setProperty('--py','0')}
  }
  // Pointer parallax: ease the tilt toward the pointer, transform only, one rAF loop that stops once settled.
  function tick(){
    raf=0;const s=scene();if(!s)return;
    cx+=(tx-cx)*.12;cy+=(ty-cy)*.12;
    s.style.setProperty('--px',cx.toFixed(3));s.style.setProperty('--py',cy.toFixed(3));
    if(Math.abs(tx-cx)>.002||Math.abs(ty-cy)>.002)raf=requestAnimationFrame(tick);
  }
  function aim(x,y){tx=x;ty=y;if(!raf)raf=requestAnimationFrame(tick)}
  function wire(){
    if(wired)return;wired=true;
    const landing=document.getElementById('landing');if(!landing)return;
    document.addEventListener('visibilitychange',sync);
    const rm=mq('(prefers-reduced-motion: reduce)');
    if(rm){if(rm.addEventListener)rm.addEventListener('change',sync);else if(rm.addListener)rm.addListener(sync)}
    landing.addEventListener('pointermove',e=>{
      if(e.pointerType==='touch'||reduced()||!fine()||!landing.classList.contains('on'))return;
      const r=landing.getBoundingClientRect();
      aim(Math.max(-1,Math.min(1,(e.clientX-r.left)/r.width*2-1)),Math.max(-1,Math.min(1,(e.clientY-r.top)/r.height*2-1)));
    });
    landing.addEventListener('pointerleave',()=>aim(0,0));
  }
  function mount(){wire();sync()}
  return{html,mount,sync,get nodes(){return NODES.map(n=>n.label)}};
})();
window.LandingScene=LandingScene;

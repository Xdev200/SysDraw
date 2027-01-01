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

// Alternative landing hero designs for preview via ?hero=metro|blueprint|board.
// Default visit (no ?hero param) renders LandingScene above untouched.
// Removable preview block: CSS/vanilla JS, CSP-safe, offline, token-coloured, reduced-motion static, pauses when hidden.
const LandingHeroes=(()=>{
  const VALID={metro:1,blueprint:1,board:1};
  const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;

  function variant(){
    try{
      const v=(new URLSearchParams(location.search).get('hero')||'').toLowerCase();
      return VALID[v]?v:null;
    }catch(e){return null}
  }

  // ---- Variant A: Metro learning map (zero label overlap, 45-deg transit geometry) ----
  const METRO_BE=[
    {x:84,y:86,t:'Foundations',pos:'top'},
    {x:170,y:86,t:'Networking',pos:'top'},
    {x:256,y:86,t:'Data storage',pos:'top'},
    {x:340,y:86,t:'Scaling',pos:'top'},
    {x:382,y:128,t:'Distributed',pos:'right'},
    {x:420,y:166,t:'Patterns',pos:'left'}
  ];
  const METRO_FE=[
    {x:84,y:330,t:'Browser UI',pos:'bot'},
    {x:170,y:330,t:'Rendering',pos:'bot'},
    {x:256,y:330,t:'State flow',pos:'bot'},
    {x:340,y:330,t:'API & fetch',pos:'bot'},
    {x:382,y:288,t:'Performance',pos:'right'},
    {x:420,y:250,t:'Security',pos:'left'}
  ];
  const METRO_PR=[
    {x:542,y:208,t:'Wire & Sim',pos:'bot'},
    {x:614,y:208,t:'Check & Hints',pos:'top'}
  ];

  function metroStation(s,line,idx){
    const dy=s.pos==='top'?-18:s.pos==='bot'?26:4;
    const dx=s.pos==='right'?15:s.pos==='left'?-15:0;
    const anchor=s.pos==='right'?'start':s.pos==='left'?'end':'middle';
    return '<g class="lm-st lm-st-'+line+'" style="--i:'+idx+'">'
      +'<circle class="lm-halo" cx="'+s.x+'" cy="'+s.y+'" r="13"/>'
      +'<circle class="lm-dot" cx="'+s.x+'" cy="'+s.y+'" r="6.5"/>'
      +'<text class="lm-lbl" x="'+(s.x+dx)+'" y="'+(s.y+dy)+'" text-anchor="'+anchor+'">'+s.t+'</text>'
      +'</g>';
  }

  function metroHTML(){
    const bePath='M 46 86 L 340 86 L 462 208';
    const fePath='M 46 330 L 340 330 L 462 208';
    const prPath='M 462 208 L 656 208';
    return '<div class="lh-stage lh-metro" aria-hidden="true">'
      +'<div class="lm-bar">'
      +'<span class="lm-title">SYSDRAW NETWORK</span>'
      +'<span class="lm-pills">'
      +'<span class="lm-pill lm-p-be"><i></i>B1 Backend</span>'
      +'<span class="lm-pill lm-p-fe"><i></i>F1 Frontend</span>'
      +'<span class="lm-pill lm-p-pr"><i></i>P0 Practice</span>'
      +'</span></div>'
      +'<svg class="lm-svg" viewBox="0 0 696 410" role="presentation" focusable="false">'
      +'<g class="lm-grid">'
      +'<line x1="0" y1="86" x2="696" y2="86"/><line x1="0" y1="208" x2="696" y2="208"/><line x1="0" y1="330" x2="696" y2="330"/>'
      +'<line x1="170" y1="24" x2="170" y2="386"/><line x1="340" y1="24" x2="340" y2="386"/><line x1="462" y1="24" x2="462" y2="386"/>'
      +'</g>'
      +'<g class="lm-badges">'
      +'<rect class="lm-b-be" x="14" y="73" width="32" height="26" rx="4"/><text class="lm-bt" x="30" y="90" text-anchor="middle">B1</text>'
      +'<rect class="lm-b-fe" x="14" y="317" width="32" height="26" rx="4"/><text class="lm-bt" x="30" y="334" text-anchor="middle">F1</text>'
      +'<rect class="lm-b-pr" x="652" y="195" width="32" height="26" rx="4"/><text class="lm-bt lm-bt-dk" x="668" y="212" text-anchor="middle">P0</text>'
      +'</g>'
      +'<path class="lm-track lm-tr-be" d="'+bePath+'"/>'
      +'<path class="lm-track lm-tr-fe" d="'+fePath+'"/>'
      +'<path class="lm-track lm-tr-pr" d="'+prPath+'"/>'
      +'<path class="lm-train lm-tn-be" pathLength="100" d="'+bePath+'"/>'
      +'<path class="lm-train lm-tn-fe" pathLength="100" d="'+fePath+'"/>'
      +'<path class="lm-train lm-tn-pr" pathLength="100" d="'+prPath+'"/>'
      +METRO_BE.map((s,i)=>metroStation(s,'be',i)).join('')
      +METRO_FE.map((s,i)=>metroStation(s,'fe',i)).join('')
      +METRO_PR.map((s,i)=>metroStation(s,'pr',i+6)).join('')
      +'<g class="lm-hub">'
      +'<path class="lm-hub-stem" fill="none" d="M 462 186 L 462 138 L 486 138"/>'
      +'<rect class="lm-hub-tag" x="486" y="125" width="126" height="26" rx="4"/>'
      +'<text class="lm-hub-txt" x="549" y="142" text-anchor="middle">PRACTICE CANVAS</text>'
      +'<circle class="lm-hub-ring" cx="462" cy="208" r="24"/>'
      +'<circle class="lm-hub-out" cx="462" cy="208" r="15"/>'
      +'<circle class="lm-hub-in" cx="462" cy="208" r="7"/>'
      +'</g>'
      +'</svg>'
      +'<div class="lm-foot"><span>215 lessons · 2 tracks</span><span class="lm-sep"></span><span>Interchange: live design check</span></div>'
      +'</div>';
  }

  // ---- Variant B: Live architectural blueprint + check card loop ----
  function bpNode(x,y,w,h,title,sub,tone,idx){
    return '<g class="lbp-node lbp-t-'+tone+'" style="--i:'+idx+'">'
      +'<rect class="lbp-box" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5"/>'
      +'<rect class="lbp-stripe" x="'+x+'" y="'+y+'" width="5" height="'+h+'" rx="2"/>'
      +'<text class="lbp-nt" x="'+(x+14)+'" y="'+(y+22)+'">'+title+'</text>'
      +'<text class="lbp-ns" x="'+(x+14)+'" y="'+(y+38)+'">'+sub+'</text>'
      +'</g>';
  }

  function blueprintHTML(){
    const chk='<svg class="lbp-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5"/></svg>';
    const wrn='<svg class="lbp-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.2v5.6M8 11.8h.01"/></svg>';
    return '<div class="lh-stage lh-blueprint" aria-hidden="true">'
      +'<div class="lbp-bar">'
      +'<span class="lbp-spec">BLUEPRINT // URL SHORTENER · 10K RPS</span>'
      +'<span class="lbp-live"><i></i>AUTO-CHECK</span>'
      +'</div>'
      +'<div class="lbp-canvas">'
      +'<svg class="lbp-svg" viewBox="0 0 640 360" role="presentation" focusable="false">'
      +'<g class="lbp-coords">'
      +'<text x="16" y="20">A1</text><text x="210" y="20">B1</text><text x="410" y="20">C1</text><text x="606" y="20">D1</text>'
      +'</g>'
      +'<path class="lbp-wire" pathLength="100" style="--w:0" d="M 116 146 L 154 146 L 154 74 L 186 74"/>'
      +'<path class="lbp-wire" pathLength="100" style="--w:1" d="M 116 166 L 186 166"/>'
      +'<path class="lbp-wire" pathLength="100" style="--w:2" d="M 308 156 L 344 156 L 344 106 L 372 106"/>'
      +'<path class="lbp-wire" pathLength="100" style="--w:3" d="M 308 176 L 344 176 L 344 218 L 372 218"/>'
      +'<path class="lbp-wire" pathLength="100" style="--w:4" d="M 480 96 L 518 96 L 518 68 L 534 68"/>'
      +'<path class="lbp-wire" pathLength="100" style="--w:5" d="M 480 116 L 518 116 L 518 156 L 534 156"/>'
      +'<path class="lbp-wire" pathLength="100" style="--w:6" d="M 480 218 L 518 218 L 518 248 L 534 248"/>'
      +'<path class="lbp-wire lbp-wire-sub" pathLength="100" style="--w:7" d="M 480 116 L 504 116 L 504 236 L 534 236"/>'
      +'<path class="lbp-pulse" pathLength="100" d="M 116 166 L 186 166 M 308 156 L 344 156 L 344 106 L 372 106 M 480 96 L 518 96 L 518 68 L 534 68"/>'
      +bpNode(24,132,92,50,'Client','Web / App','red',0)
      +bpNode(186,48,108,50,'CDN','Edge assets','teal',1)
      +bpNode(186,140,122,52,'Load balancer','L7 routing','blue',2)
      +bpNode(372,82,108,50,'Service A','Stateless API','orange',3)
      +bpNode(372,194,108,50,'Service B','Stateless API','orange',4)
      +bpNode(534,42,92,50,'Cache','Hot reads','green',5)
      +bpNode(534,132,92,50,'Queue','Async jobs','purple',6)
      +bpNode(534,222,92,50,'Database','Primary SQL','gold',7)
      +'</svg>'
      +'<div class="lbp-check">'
      +'<div class="lbp-ch-hd"><span>DESIGN CHECK</span><span class="lbp-score">3 / 4 PASS</span></div>'
      +'<ul class="lbp-list">'
      +'<li class="lbp-ok">'+chk+'<span>Scale 10k RPS</span></li>'
      +'<li class="lbp-ok">'+chk+'<span>p99 latency &lt; 200 ms</span></li>'
      +'<li class="lbp-ok">'+chk+'<span>No single point of failure</span></li>'
      +'<li class="lbp-warn">'+wrn+'<span>Bottleneck: DB writes <b>Hint: add replica</b></span></li>'
      +'</ul></div>'
      +'</div></div>';
  }

  // ---- Variant C: Split-flap station departure board ----
  const BOARD_ROWS=[
    {plt:'01',id:'b5',title:'URL Shortener',track:'Backend',tk:'be',level:'Beginner',status:'BOARDING',st:'go'},
    {plt:'02',id:'i4',title:'Real-time Chat',track:'Backend',tk:'be',level:'Intermediate',status:'ON TIME',st:'ok'},
    {plt:'03',id:'fb4',title:'Typeahead Search',track:'Frontend',tk:'fe',level:'Beginner',status:'BOARDING',st:'go'},
    {plt:'04',id:'i2',title:'Public API Under Attack',track:'Backend',tk:'be',level:'Intermediate',status:'ON TIME',st:'ok'},
    {plt:'05',id:'fb1',title:'Infinite Scroll Feed',track:'Frontend',tk:'fe',level:'Beginner',status:'ON TIME',st:'ok'},
    {plt:'06',id:'fi4',title:'Real-Time Dashboard',track:'Frontend',tk:'fe',level:'Intermediate',status:'ON TIME',st:'ok'}
  ];

  function boardHTML(){
    const rows=BOARD_ROWS.map((r,i)=>
      '<button type="button" class="lbd-row" data-act="scenario" data-id="'+r.id+'" style="--i:'+i+'">'
      +'<span class="lbd-flap lbd-plt">'+r.plt+'</span>'
      +'<span class="lbd-flap lbd-scn">'+r.title+'</span>'
      +'<span class="lbd-trk lbd-trk-'+r.tk+'">'+r.track+'</span>'
      +'<span class="lbd-lvl">'+r.level+'</span>'
      +'<span class="lbd-flap lbd-st lbd-st-'+r.st+'">'+r.status+'</span>'
      +'</button>'
    ).join('');
    return '<div class="lh-stage lh-board">'
      +'<div class="lbd-bar">'
      +'<span class="lbd-title">DEPARTURES · PRACTICE</span>'
      +'<span class="lbd-live"><i></i><span class="lbd-live-lg">CLICK A ROW TO BUILD</span><span class="lbd-live-sm">TAP TO BUILD</span></span>'
      +'</div>'
      +'<div class="lbd-cols" aria-hidden="true">'
      +'<span>PLT</span><span>PROBLEM</span><span>TRACK</span><span>LEVEL</span><span>STATUS</span>'
      +'</div>'
      +'<div class="lbd-rows">'+rows+'</div>'
      +'</div>';
  }

  function html(v){
    if(v==='metro')return metroHTML();
    if(v==='blueprint')return blueprintHTML();
    if(v==='board')return boardHTML();
    return '';
  }

  let wired=false;
  function sync(){
    const el=document.querySelector('#landing .lh-stage');
    if(!el)return;
    const land=document.getElementById('landing');
    const off=document.hidden||!land||!land.classList.contains('on');
    el.classList.toggle('is-static',reduced());
    el.classList.toggle('is-paused',off);
  }

  function mount(){
    sync();
    if(wired)return;
    wired=true;
    document.addEventListener('visibilitychange',sync);
    if(typeof matchMedia==='function'){
      const mq=matchMedia('(prefers-reduced-motion: reduce)');
      if(mq.addEventListener)mq.addEventListener('change',sync);
    }
  }

  return{variant,html,mount,sync};
})();
window.LandingHeroes=LandingHeroes;

// Decorative landing hero: a URL-shortener blueprint draws itself, then shows a design check.
// No library. The scene is aria-hidden and never takes focus.
// Motion pauses while the tab is hidden or the landing is not shown, and stops for prefers-reduced-motion.
const LandingScene=(()=>{
  const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;

  function bpNode(x,y,w,h,title,sub,tone,idx){
    return '<g class="lbp-node lbp-t-'+tone+'" style="--i:'+idx+'">'
      +'<rect class="lbp-box" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5"/>'
      +'<rect class="lbp-stripe" x="'+x+'" y="'+y+'" width="5" height="'+h+'" rx="2"/>'
      +'<text class="lbp-nt" x="'+(x+14)+'" y="'+(y+22)+'">'+title+'</text>'
      +'<text class="lbp-ns" x="'+(x+14)+'" y="'+(y+38)+'">'+sub+'</text>'
      +'</g>';
  }

  function html(){
    const chk='<svg class="lbp-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5"/></svg>';
    const wrn='<svg class="lbp-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.2v5.6M8 11.8h.01"/></svg>';
    return '<div class="lh-stage lh-blueprint" id="lScene" aria-hidden="true">'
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

  return{html,mount,sync};
})();
window.LandingScene=LandingScene;

// Animated landing page for a normal visit to / (or index.html).
// Skip it with ?app=1, or with the existing #selftest / #show=… test routes.
// Workspace e2e tests use ?app=1 (see tests/e2e/lib.js) so they still boot on the canvas.
const Landing=(()=>{
  const root=()=>document.getElementById('landing');
  const reduced=()=>window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CHIP_IDS=['b5','i4','fb1'];
  const NW=158,NH=58;
  const CHECKS={
    problem:[
      {on:false,label:'One server: one crash takes the site down'},
      {on:false,label:'Slow responses under load'},
      {on:false,label:'No cache layer'},
      {on:false,label:'Scale: a single instance'}
    ],
    fix:[
      {on:true,label:'No single point of failure'},
      {on:true,label:'Fast reads: cache serves hot data'},
      {on:true,label:'Cache layer active'},
      {on:true,label:'Scales out: add servers behind the load balancer'}
    ]
  };
  let state='fix',timer=null,paused=false,built=false,fromStories=false;

  // D8-4: the last view is remembered (ui.view = 'app' | 'home'). A returning user who was last in the app goes straight back to it on reload.
  // First-time visitors, anyone who went Home from the brand, and #learn= deep links still get the landing.
  const lastView=()=>{try{return STORE.get('ui.view')}catch(e){return null}};
  const setView=v=>{try{STORE.set('ui.view',v)}catch(e){}};
  function remembered(){return lastView()==='app'&&!/^#learn=/.test(location.hash||'')}
  function skip(){
    const q=new URLSearchParams(location.search);
    if(q.get('app')==='1')return true;
    if(/^(#show=|#selftest)/.test(location.hash||''))return true;
    return remembered();
  }
  function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}

  function counts(){
    const scenarios=(typeof BACKEND_SCENARIOS!=='undefined'?BACKEND_SCENARIOS.length:typeof SCENARIOS!=='undefined'?SCENARIOS.length:0)
      +(typeof FRONTEND_SCENARIOS!=='undefined'?FRONTEND_SCENARIOS.length:0);
    const components=Object.keys(typeof BACKEND_C!=='undefined'?BACKEND_C:{}).length
      +Object.keys(typeof FRONTEND_C!=='undefined'?FRONTEND_C:{}).length;
    const stories=typeof Stories!=='undefined'?Stories.count():0;
    return {scenarios,components,stories};
  }
  // Same grouping showLearn() uses: backend parts/concepts, frontend modules/topics.
  function guideCounts(track){
    const groups=typeof guideGroups==='function'?guideGroups(track):[];
    return {groups:groups.length,topics:groups.reduce((n,g)=>n+g.ids.length,0)};
  }
  function learnHash(){
    const m=/^#learn=(frontend|backend)$/.exec(location.hash||'');
    return m?m[1]:null;
  }

  function firstStoryId(){
    const d=window.SYSDRAW_STORY_INDEX;if(!d||!d.ids)return null;
    const ok=id=>typeof Concepts!=='undefined'&&Concepts.get(id);
    return d.ids.includes('load-balancer')&&ok('load-balancer')?'load-balancer':d.ids.find(ok)||null;
  }

  function findChip(id){
    if(typeof findS==='function'){const s=findS(id);if(s)return s}
    const all=[].concat(typeof BACKEND_SCENARIOS!=='undefined'?BACKEND_SCENARIOS:[],typeof FRONTEND_SCENARIOS!=='undefined'?FRONTEND_SCENARIOS:[]);
    return all.find(s=>s.id===id)||null;
  }

  // ---- demo canvas ----
  const nodes={
    client:{x:24,y:222,t:'client',label:'Client',cls:'n-shared'},
    cdn:{x:214,y:48,t:'cdn',label:'CDN',cls:'n-fix'},
    lb:{x:214,y:222,t:'lb',label:'Load Balancer',cls:'n-fix'},
    hot:{x:280,y:222,t:'server',label:'App Server',cls:'n-problem'},
    sqlP:{x:536,y:222,t:'sql',label:'Database',cls:'n-problem'},
    srvA:{x:404,y:100,t:'server',label:'API Server',cls:'n-fix'},
    srvB:{x:404,y:300,t:'server',label:'API Server',cls:'n-fix'},
    cache:{x:594,y:36,t:'cache',label:'In-memory Cache',cls:'n-fix'},
    queue:{x:594,y:168,t:'queue',label:'Message Queue / Log',cls:'n-fix'},
    sql:{x:594,y:300,t:'sql',label:'Database',cls:'n-fix'},
    replica:{x:594,y:414,t:'replica',label:'Replica',cls:'n-fix'}
  };
  const edgesProblem=[['client','hot'],['hot','sqlP']];
  const edgesFix=[['client','cdn'],['client','lb'],['lb','srvA'],['lb','srvB'],['srvA','cache'],['srvB','cache'],['srvA','queue'],['srvA','sql'],['srvB','sql'],['sql','replica']];

  function pr(n){return {x:n.x+NW,y:n.y+NH/2}}
  function pl(n){return {x:n.x,y:n.y+NH/2}}
  // Channel for the API Server -> right-column fan-out. The gap between the servers (right edge 562)
  // and the services (left edge 594) is 32px, too narrow for straight diagonals: srvB->cache and
  // srvA->sql ran almost vertically and crossed srvA->queue and each other.
  const FAN_X=578;
  const f=v=>+v.toFixed(2);
  // Elbow from the source's right side into the vertical channel at FAN_X, along it, then into the
  // target's left side, with square corners. Every fan-out edge shares the channel, so they overlap
  // instead of crossing, and branches meet the channel as clean T-junctions.
  function fan(a,b){
    const p=pr(a),q=pl(b),X=FAN_X;
    if(Math.abs(p.y-q.y)<1)return`M${f(p.x)},${f(p.y)}L${f(q.x)},${f(q.y)}`;
    return`M${f(p.x)},${f(p.y)}L${X},${f(p.y)}L${X},${f(q.y)}L${f(q.x)},${f(q.y)}`;
  }
  const FAN=new Set(['srvA-cache','srvB-cache','srvA-queue','srvA-sql','srvB-sql']);
  const idOf=n=>Object.keys(nodes).find(k=>nodes[k]===n);
  function dstr(a,b){
    // Same-column stacks connect bottom → top so the arrow does not hook sideways.
    if(Math.abs(a.x-b.x)<24&&b.y>a.y)return`M${a.x+NW/2},${a.y+NH}L${b.x+NW/2},${b.y}`;
    if(Math.abs(a.x-b.x)<24&&a.y>b.y)return`M${a.x+NW/2},${a.y}L${b.x+NW/2},${b.y+NH}`;
    if(FAN.has(idOf(a)+'-'+idOf(b)))return fan(a,b);
    const p=pr(a),q=pl(b);return`M${p.x},${p.y}L${q.x},${q.y}`}

  function nodeSVG(id,n,delay){
    const ic=(typeof ICON!=='undefined'&&ICON[n.t])?ICON[n.t]():'';
    const badge=id==='hot'?`<g class="lbadge n-problem" transform="translate(96,-12)">
      <rect class="lbadge-bg" x="0" y="0" width="58" height="20" rx="9"/>
      <text class="lbadge-txt" x="29" y="14" text-anchor="middle">SPOF</text></g>`:'';
    // Position lives on the outer <g> (SVG transform). The pop animation uses CSS
    // transform on an inner group so it cannot override the node's placement.
    return`<g class="ln ${n.cls}" data-node="${id}" transform="translate(${n.x},${n.y})">
      <g class="n-enter" style="animation-delay:${delay}s">
      <rect class="ln-bg" width="${NW}" height="${NH}" rx="12"/>
      <svg x="11" y="11" width="36" height="36" viewBox="0 0 24 24" aria-hidden="true">${ic}</svg>
      <text class="ln-label" x="58" y="35">${esc(n.label)}</text>${badge}</g></g>`;
  }

  // Demo labels are one line at x=58. A label wider than its node (Message Queue / Log, since the W3-1 rename)
  // wraps onto two lines at the space nearest its middle, the same split the app canvas uses (nodeText).
  // Measured, not counted, so it follows the real font; re-run once the web font has loaded.
  const LABEL_X=58,LABEL_PAD=8;
  function fitLabels(){
    const cv=document.getElementById('lCanvas');if(!cv||!cv.getClientRects().length)return;
    cv.querySelectorAll('.ln').forEach(g=>{
      const t=g.querySelector('.ln-label'),bg=g.querySelector('.ln-bg');if(!t||!bg)return;
      if(t.dataset.label==null)t.dataset.label=t.textContent;
      const name=t.dataset.label,right=bg.getBBox().x+bg.getBBox().width-LABEL_PAD;
      t.removeAttribute('data-wrapped');t.textContent=name;t.setAttribute('y','35');
      let b;try{b=t.getBBox()}catch(e){return}
      if(!b.width||b.x+b.width<=right)return;
      const sp=[...name.matchAll(/ /g)].map(m=>m.index);if(!sp.length)return;
      const k=sp.reduce((a,c)=>Math.abs(c-name.length/2)<Math.abs(a-name.length/2)?c:a);
      t.textContent='';
      [name.slice(0,k+1),name.slice(k+1)].forEach((part,i)=>{const ts=document.createElementNS('http://www.w3.org/2000/svg','tspan');ts.setAttribute('x',LABEL_X);ts.setAttribute('y',i?42:26);ts.textContent=part;t.append(ts)});
      t.dataset.wrapped='2';
    });
  }
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>fitLabels());
  if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',()=>fitLabels());

  function edgeSVG(a,b,kind,i){
    const d=dstr(nodes[a],nodes[b]);
    return`<path class="ledge e-draw e-${kind}" data-edge="${a}-${b}" pathLength="1" d="${d}" style="animation-delay:${.18+i*.06}s"/>`;
  }

  function pktSVG(a,b,kind,cls,pathId){
    const d=dstr(nodes[a],nodes[b]);
    return`<circle class="lpkt ${kind==='problem'?'warn':''} ${cls} p-${kind}" r="5.5" style="offset-path:path('${d}')" data-pkt="${pathId}"></circle>`;
  }

  function canvasHTML(){
    const order=['client','hot','sqlP','cdn','lb','srvA','srvB','cache','queue','sql','replica'];
    const nodeH=order.map((id,i)=>nodeSVG(id,nodes[id],.05*i)).join('');
    const eH=edgesProblem.map((e,i)=>edgeSVG(e[0],e[1],'problem',i)).join('')
      +edgesFix.map((e,i)=>edgeSVG(e[0],e[1],'fix',i)).join('');
    const packets=[
      pktSVG('client','hot','problem','','c-hot'),
      pktSVG('client','hot','problem','d2','c-hot-2'),
      pktSVG('hot','sqlP','problem','d3','hot-sql'),
      pktSVG('client','lb','fix','','c-lb'),
      pktSVG('client','cdn','fix','d2','c-cdn'),
      pktSVG('lb','srvA','fix','','lb-a'),
      pktSVG('lb','srvB','fix','d2','lb-b'),
      pktSVG('srvA','cache','fix','d3','a-cache'),
      pktSVG('srvA','sql','fix','d2','a-sql'),
      pktSVG('sql','replica','fix','','sql-r')
    ].join('');
    return`<svg id="lCanvas" viewBox="0 0 770 520" role="img" aria-label="Animated system design: a single overloaded server, then a scaled architecture with a load balancer, cache, and replica.">
      <defs>
        <marker id="lar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="var(--line)"/></marker>
      </defs>
      <g id="lEdges">${eH}</g>
      <g id="lPackets">${packets}</g>
      <g id="lNodes">${nodeH}</g>
    </svg>`;
  }

  function checksHTML(){
    return CHECKS[state].map(c=>`<li class="lcheck ${c.on?'on':'off'}"><i>${c.on?ui('check'):'!'}</i><span>${esc(c.label)}</span></li>`).join('');
  }

  function miniPick(){
    return`<svg viewBox="0 0 260 92" aria-hidden="true">
      <rect x="16" y="28" width="68" height="36" rx="10" fill="var(--surface-card)" stroke="var(--line)" stroke-width="2"/>
      <text x="50" y="51" text-anchor="middle" font-size="10" font-weight="800" font-family="IBM Plex Sans,Plex Sans Fallback,sans-serif" fill="var(--text)">URL</text>
      <rect x="96" y="28" width="68" height="36" rx="10" fill="var(--surface-sunk)" stroke="var(--line)" stroke-width="2"/>
      <text x="130" y="51" text-anchor="middle" font-size="10" font-weight="800" font-family="IBM Plex Sans,Plex Sans Fallback,sans-serif" fill="var(--text)">Chat</text>
      <rect x="176" y="28" width="68" height="36" rx="10" fill="var(--surface-card)" stroke="var(--line)" stroke-width="2"/>
      <text x="210" y="51" text-anchor="middle" font-size="10" font-weight="800" font-family="IBM Plex Sans,Plex Sans Fallback,sans-serif" fill="var(--text)">Feed</text>
    </svg>`;
  }
  function miniWire(){
    return`<svg viewBox="0 0 260 92" aria-hidden="true">
      <defs><marker id="m2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="var(--line)"/></marker></defs>
      <rect x="18" y="27" width="70" height="38" rx="10" fill="var(--surface-card)" stroke="var(--line)" stroke-width="2.2"/>
      <text x="53" y="51" text-anchor="middle" font-size="10" font-weight="800" font-family="IBM Plex Sans,Plex Sans Fallback,sans-serif" fill="var(--text)">Client</text>
      <path d="M88,46 L122,46" stroke="var(--line)" stroke-width="2.2" fill="none" marker-end="url(#m2)"/>
      <rect x="128" y="27" width="70" height="38" rx="10" fill="var(--surface-card)" stroke="var(--line)" stroke-width="2.2"/>
      <text x="163" y="51" text-anchor="middle" font-size="10" font-weight="800" font-family="IBM Plex Sans,Plex Sans Fallback,sans-serif" fill="var(--text)">Cache</text>
      <circle cx="104" cy="46" r="4.5" fill="var(--ok-fill)" stroke="var(--line)" stroke-width="1.4"/>
    </svg>`;
  }
  function miniFeedback(){
    return`<svg viewBox="0 0 260 92" aria-hidden="true">
      <rect x="20" y="18" width="220" height="24" rx="8" fill="var(--ok-tint)" stroke="var(--line)" stroke-width="2"/>
      <circle cx="36" cy="30" r="6" fill="var(--ok-fill)" stroke="var(--line)" stroke-width="1.6"/>
      <text x="50" y="34" font-size="11" font-weight="800" font-family="IBM Plex Sans,Plex Sans Fallback,sans-serif" fill="var(--text)">No SPOF</text>
      <rect x="20" y="50" width="220" height="24" rx="8" fill="var(--ok-tint)" stroke="var(--line)" stroke-width="2"/>
      <circle cx="36" cy="62" r="6" fill="var(--ok-fill)" stroke="var(--line)" stroke-width="1.6"/>
      <text x="50" y="66" font-size="11" font-weight="800" font-family="IBM Plex Sans,Plex Sans Fallback,sans-serif" fill="var(--text)">Fast reads from cache</text>
    </svg>`;
  }

  function pageHTML(){
    const {scenarios,components,stories}=counts();
    const chips=CHIP_IDS.map(id=>{
      const s=findChip(id);if(!s)return'';
      const track=s.track==='frontend'||(id||'').startsWith('f')?'Frontend':'Backend';
      return`<button class="lchip" type="button" data-act="scenario" data-id="${esc(s.id)}"><small>${esc(track)}</small>${esc(s.title)}</button>`;
    }).join('');
    return`<header class="lhead">
      <div class="logo"><span class="hex">${ui('logo')}</span> SysDraw</div>
      <div class="lhead-sp"></div>
      <button type="button" class="theme-toggle" data-theme-toggle aria-pressed="false" aria-label="Dark theme" title="Dark theme"><svg class="ui th-moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#ui-moon"/></svg><svg class="ui th-sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#ui-sun"/></svg></button>
      <button class="lskip" type="button" data-act="enter">Open canvas</button>
    </header>
    <div class="lmain">
      <section class="lhero">
        <div class="lcopy">
          <p class="lkicker">System design, hands on</p>
          <h1>Learn system design by building it.</h1>
          <p class="llead">Drag real components onto a canvas, wire them up, and see what breaks. Then fix the design and watch the checks go green.</p>
          <div class="lcta">
            <button class="pri lcta-pri" type="button" data-act="enter">Start Designing</button>
            ${storiesUI()?'<button type="button" data-act="stories">Read Hinglish Stories</button>':''}
          </div>
          <p class="lchips-label">Or jump into a problem</p>
          <div class="lchips" id="lChips">${chips}</div>
        </div>
        <div class="ldemo" id="lDemo">
          <div class="ldemo-card">
            <div class="ldemo-top">
              <span class="ldemo-live"><i></i>Live demo</span>
              <div class="ldemo-toggle" role="tablist" aria-label="Demo state">
                <button type="button" class="ghost" role="tab" data-state="problem" aria-selected="false">Problem: Bottleneck</button>
                <button type="button" class="ghost" role="tab" data-state="fix" aria-selected="true">Wired Fix: Scaled</button>
              </div>
            </div>
            <div class="ldemo-stage">${canvasHTML()}</div>
            <ul class="lchecks" id="lChecks" aria-live="polite">${checksHTML()}</ul>
          </div>
        </div>
      </section>
      <section class="lstats${storiesUI()?'':' lstats-2'}" aria-label="What's in SysDraw">
        <div class="lstat"><b data-stat="scenarios">${scenarios}</b><span>practice problems</span></div>
        <div class="lstat"><b data-stat="components">${components}</b><span>component types</span></div>
        ${storiesUI()?`<div class="lstat"><b data-stat="stories">${stories}</b><span>Hinglish stories</span></div>`:''}
      </section>
      <section class="lhow">
        <h2>How SysDraw works</h2>
        <div class="lsteps">
          <article class="lstep">
            <span class="lstep-num">1</span>
            <h3>Pick a practice problem</h3>
            <div class="lmini">${miniPick()}</div>
            <p>Backend and Frontend system design scenarios, from a URL shortener to a live feed.</p>
          </article>
          <article class="lstep">
            <span class="lstep-num">2</span>
            <h3>Drag, drop &amp; wire components</h3>
            <div class="lmini">${miniWire()}</div>
            <p>Drop a load balancer, a cache, a queue. Connect them the way you would on a whiteboard — only this one talks back.</p>
          </article>
          <article class="lstep">
            <span class="lstep-num">3</span>
            <h3>Get instant architecture feedback</h3>
            <div class="lmini">${miniFeedback()}</div>
            <p>SPOFs, bottlenecks, latency, hints, and a reference design.${storiesUI()?` Plus ${stories} Hinglish stories when you want the why.`:''}</p>
          </article>
        </div>
      </section>
      <section class="lguides" aria-labelledby="lguidesTitle">
        <h2 id="lguidesTitle">Study guides</h2>
        <p class="lguides-lead">Read the concepts first, then try them on the canvas. Pick a track and jump straight into its guide.</p>
        <div class="lguide-grid">${guideCard('backend')}${guideCard('frontend')}</div>
      </section>
    </div>
    ${trustHTML()}`;
  }

  // W4-4 trust block: maker attribution, feedback by email, a changelog dialog, and a local-first privacy note.
  // No ebook link for now (the PDF is not deployed). Changelog entries are user-facing, newest first, no internal ids.
  const FEEDBACK_MAILTO='mailto:xdev200200@gmail.com?subject=SysDraw%20feedback';
  const CHANGELOG=[
    {date:'2026-12-20',label:'20 Dec 2026',items:['Share card: save a 1200 by 630 picture of your design with the scenario title and your stars, from the File menu or the Check result.','Your daily streak now grows on any day you solve a scenario, run a Check or read a story in Story mode.']},
    {date:'2026-12-18',label:'18 Dec 2026',items:['Hinglish stories are linked to every scenario, with a cast intro and Read the story after a Check.','Scenario briefs can switch between Standard and Hinglish.','Hint shows the scenario tips first, then hints for failing checks.','Scenario and component names no longer use third-party product names.']},
    {date:'2026-12-16',label:'16 Dec 2026',items:['The landing demo describes trade-offs in plain words instead of unmeasured numbers.']},
    {date:'2026-12-15',label:'15 Dec 2026',items:['Interface icons replace emoji across the app.','New flat component icons on the palette and canvas.']}
  ];
  function trustHTML(){
    return`<footer class="lfoot">
      <div class="lfoot-top">
        <p class="lfoot-tag">Built for learning, not for sitting through slides.</p>
        <nav class="lfoot-links" aria-label="About SysDraw">
          <span class="lfoot-by">Built by <b>xdev200</b></span>
          <a class="lfoot-link" id="lFeedback" href="${FEEDBACK_MAILTO}">Send feedback<span class="sr"> by email</span></a>
          <button type="button" class="lfoot-link" id="lChangelog" data-act="changelog" aria-haspopup="dialog">Changelog</button>
        </nav>
      </div>
      <p class="lfoot-privacy">Your progress and saved designs stay in this browser. No account is needed, and SysDraw does not send them to a server.</p>
    </footer>`;
  }
  function changelogHTML(){
    return`<h2>What's new</h2><div class="lchg">`+CHANGELOG.map(c=>`<section><h3><time datetime="${c.date}">${c.label}</time></h3><ul>${c.items.map(i=>`<li>${i}</li>`).join('')}</ul></section>`).join('')+`</div>`;
  }
  function openChangelog(){
    if(typeof modal!=='function')return false;
    modal(changelogHTML(),'chg');return true;
  }

  function guideCard(track){
    const fe=track==='frontend',g=guideCounts(track),unitG=fe?'modules':'parts',unitT=fe?'topics':'concepts';
    const art=typeof heroSVG==='function'?heroSVG(track):(typeof motifSVG==='function'?motifSVG(fe?2:5):'');
    const label=fe?'Frontend':'Backend';
    return`<button type="button" class="lguide ${fe?'fe':'be'}" data-act="learn" data-track="${track}" aria-label="Learn ${label} System Design, ${g.groups} ${unitG}, ${g.topics} ${unitT}">
      <div class="lguide-art" aria-hidden="true">${art}</div>
      <span class="lkicker">${label}</span>
      <b>Learn ${label} System Design</b>
      <span class="lguide-meta"><span data-guide-groups="${track}">${g.groups}</span> ${unitG} · <span data-guide-topics="${track}">${g.topics}</span> ${unitT}</span>
      <span class="lguide-go">Open the guide →</span>
    </button>`;
  }

  function setState(next,manual){
    state=next==='problem'?'problem':'fix';
    const el=root();if(!el)return;
    el.dataset.demo=state;
    const checks=document.getElementById('lChecks');
    if(checks)checks.innerHTML=checksHTML();
    el.querySelectorAll('.ldemo-toggle [data-state]').forEach(b=>b.setAttribute('aria-selected',b.dataset.state===state?'true':'false'));
    // retrigger edge/node animations on a manual or auto switch
    const cv=document.getElementById('lCanvas');
    if(cv&&!reduced()){
      const sel=state==='fix'?'.n-fix .n-enter,.e-fix':'.n-problem .n-enter,.e-problem';
      cv.querySelectorAll(sel).forEach(n=>{n.style.animation='none';void n.getBoundingClientRect();n.style.animation=''});
    }
    if(manual){paused=true;armCycle(8000)}
  }

  function armCycle(ms){
    clearTimeout(timer);timer=null;
    if(reduced())return;
    timer=setTimeout(()=>{
      if(!root()||!root().classList.contains('on'))return;
      if(paused){armCycle(4000);return}
      setState(state==='fix'?'problem':'fix',false);
      armCycle(6500);
    },ms);
  }

  function bind(){
    const el=root();if(!el)return;
    el.addEventListener('click',e=>{
      const btn=e.target.closest('[data-act],[data-state]');if(!btn)return;
      if(btn.dataset.state){setState(btn.dataset.state,true);return}
      const act=btn.dataset.act;
      if(act==='enter')enter();
      else if(act==='stories')openStories();
      else if(act==='scenario')enter({scenario:btn.dataset.id});
      else if(act==='learn')openLearn(btn.dataset.track);
      else if(act==='changelog')openChangelog();
    });
    const demo=document.getElementById('lDemo');
    if(demo){
      demo.addEventListener('mouseenter',()=>{paused=true;clearTimeout(timer)});
      demo.addEventListener('mouseleave',()=>{if(!reduced()){paused=false;armCycle(5000)}});
      demo.addEventListener('focusin',()=>{paused=true;clearTimeout(timer)});
      demo.addEventListener('focusout',e=>{if(!demo.contains(e.relatedTarget)&&!reduced()){paused=false;armCycle(5000)}});
    }
  }

  function show(){
    const el=root();if(!el)return;
    if(!built){el.innerHTML=pageHTML();built=true;bind()}
    else{
      const {scenarios,components,stories}=counts();
      const set=(k,v)=>{const n=el.querySelector(`[data-stat="${k}"]`);if(n)n.textContent=v};
      set('scenarios',scenarios);set('components',components);set('stories',stories);
      ['backend','frontend'].forEach(tr=>{const g=guideCounts(tr);
        const a=el.querySelector(`[data-guide-groups="${tr}"]`),b=el.querySelector(`[data-guide-topics="${tr}"]`);
        if(a)a.textContent=g.groups;if(b)b.textContent=g.topics});
    }
    state=reduced()?'fix':'problem';
    el.dataset.demo=state;
    const checks=document.getElementById('lChecks');
    if(checks)checks.innerHTML=checksHTML();
    el.querySelectorAll('.ldemo-toggle [data-state]').forEach(b=>b.setAttribute('aria-selected',b.dataset.state===state?'true':'false'));
    el.hidden=false;el.classList.add('on');
    fitLabels();
    document.body.classList.add('landing-on');
    el.scrollTop=0;
    if(typeof Onboarding!=='undefined'&&Onboarding.active)Onboarding.finish(true),window._pendingTour=true;
    if(!reduced())armCycle(5500);
    else{clearTimeout(timer);timer=null}
  }

  function hide(){
    const el=root();if(!el)return;
    el.classList.remove('on');el.hidden=true;
    document.body.classList.remove('landing-on');
    clearTimeout(timer);timer=null;
  }

  let opened=false;
  function appOpen(from){if(opened||typeof track!='function')return;opened=true;track('app_open',{from})}
  function enter(opts){
    hide();appOpen('landing');setView('app');
    fromStories=false;
    if(opts&&opts.scenario&&typeof openScenario==='function'){
      const ok=openScenario(opts.scenario,{fromLanding:true});
      if(!ok&&typeof toast==='function')toast('Could not open that problem','Try Start Designing for the first scenario.');
    }
    if(window._pendingTour){window._pendingTour=false;if(typeof Onboarding!=='undefined')Onboarding.start()}
    if(typeof draw==='function')draw();
  }

  function openStories(){
    const id=firstStoryId();
    fromStories=true;
    // Keep the landing under the reader so closing it returns here.
    if(!id||typeof Reader==='undefined'||!Reader.show(id,'story')){
      hide();
      if(typeof showLearn==='function')showLearn();
      if(window._pendingTour){window._pendingTour=false}
    }
  }

  function openLearn(track){
    if(track!=='frontend'&&track!=='backend')return false;
    // Keep the landing under the study-guide modal so closing it (✕ or Esc) returns here.
    if(typeof setTrack==='function')setTrack(track,{keepScenario:true});
    if(typeof guideMod!=='undefined')guideMod=null;
    if(typeof showLearn==='function')showLearn();
    const want='#learn='+track;
    if(location.hash!==want){
      try{history.replaceState(null,'',location.pathname+location.search+want)}catch(e){location.hash=want}
    }
    return true;
  }

  function home(){
    if(typeof Reader!=='undefined'&&Reader.open)Reader.close();
    if(typeof closeModal==='function')closeModal();
    if(typeof Onboarding!=='undefined'&&Onboarding.active)Onboarding.finish(true);
    setView('home');show();
  }

  function boot(){
    const brand=document.getElementById('brand');
    if(brand){
      brand.addEventListener('click',()=>home());
      brand.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();home()}});
    }
    addEventListener('hashchange',()=>{
      const tr=learnHash();
      if(!tr||skip())return;
      if(root()&&root().classList.contains('on'))openLearn(tr);
    });
    if(skip()){
      const rem=remembered()&&new URLSearchParams(location.search).get('app')!=='1'&&!/^(#show=|#selftest)/.test(location.hash||'');
      if(new URLSearchParams(location.search).get('app')==='1')setView('app');
      appOpen(rem?'return':'direct');return}
    show();
    track('landing_view');
    const tr=learnHash();
    if(tr)openLearn(tr);
  }

  boot();
  return{show,hide,enter,home,openStories,openLearn,setState,skip,counts,guideCounts,get state(){return state},openChangelog,get visible(){const el=root();return!!(el&&el.classList.contains('on'))}};
})();
window.Landing=Landing;

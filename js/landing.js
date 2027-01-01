// Landing page for a normal visit to / (or index.html).
// Skip it with ?app=1, or with the existing #selftest / #show=… test routes.
// Workspace e2e tests use ?app=1 (see tests/e2e/lib.js) so they still boot on the canvas.
const Landing=(()=>{
  const root=()=>document.getElementById('landing');
  let built=false,fromStories=false;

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

  function lessonCount(){return guideCounts('backend').topics+guideCounts('frontend').topics}

  function trackHTML(track,name,icon){
    const n=guideCounts(track).topics;
    return '<button class="lguide" type="button" data-act="learn" data-track="'+track+'" aria-label="Start learning '+track+', '+n+' lessons">'
      +'<svg class="ltrack-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+icon+'</svg>'
      +'<span class="ltrack-text"><span class="ltrack-name">'+name+'</span><span class="ltrack-count"><span data-track-count="'+track+'">'+n+'</span> lessons</span></span>'
      +'<svg class="ltrack-arrow" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M5 15 15 5M7 5h8v8"/></svg></button>';
  }

  function pageHTML(){
    const repo=typeof CONFIG!=='undefined'&&typeof CONFIG.REPO_URL==='string'?CONFIG.REPO_URL.trim():'';
    const repoHTML=repo.startsWith('https://')?'<a class="lrepo" href="'+esc(repo)+'" target="_blank" rel="noopener noreferrer" aria-label="View source on GitHub (opens in a new tab)" title="View source on GitHub"><svg class="lrepo-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg><span><span class="lrepo-long">View source on&nbsp;</span>GitHub</span></a>':'';
    return`<header class="lhead">
      <div class="logo"><span class="hex">${ui('logo')}</span> SysDraw</div>
      <div class="lhead-sp"></div>
      ${repoHTML}
      <button type="button" class="theme-toggle" data-theme-toggle aria-pressed="false" aria-label="Dark theme" title="Dark theme"><svg class="ui th-moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#ui-moon"/></svg><svg class="ui th-sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#ui-sun"/></svg></button>
    </header>
    <div class="lmain">
      <section class="lhero">
        <div class="lcopy">
          <p class="lkicker"><span class="lkicker-tag"><svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><rect x="2" y="3" width="6" height="5" rx="1"/><rect x="12" y="12" width="6" height="5" rx="1"/><path d="M8 5.5h5a2 2 0 0 1 2 2V12"/></svg>System design practice</span><span class="lkicker-rule" aria-hidden="true"></span><span class="lkicker-end" aria-hidden="true">HLD / LLD</span></p>
          <h1><span class="ltitle-line">Learn system design</span> <span class="ltitle-line">by <span class="lmark">building it.</span></span></h1>
          <p class="llead">Build architectures on a canvas, catch weak spots, and fix them.</p>
          <ol class="lsteps" aria-label="How practising works">
            <li><span class="lstep-n" aria-hidden="true">01</span><span>Pick a problem</span></li>
            <li><span class="lstep-n" aria-hidden="true">02</span><span>Build on the canvas</span></li>
            <li><span class="lstep-n" aria-hidden="true">03</span><span>Get a design check</span></li>
          </ol>
          <div class="lcta">
            <button class="pri lcta-pri" type="button" data-act="enter">Start practising<svg class="lcta-arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button>
            ${storiesUI()?'<button type="button" data-act="stories">Read Hinglish Stories</button>':''}
          </div>
          <div class="llearn" role="group" aria-labelledby="llearnLabel">
            <div class="llearn-head"><span id="llearnLabel">Start learning</span>
            <span class="llearn-rule" aria-hidden="true"></span>
            <span class="llearn-total"><span data-lessons>${lessonCount()}</span> lessons</span></div>
            ${trackHTML('backend','Backend','<rect x="3" y="3" width="18" height="7" rx="1.5"/><rect x="3" y="14" width="18" height="7" rx="1.5"/><path d="M7 6.5h.01M7 17.5h.01M12 6.5h5M12 17.5h5"/>')}
            ${trackHTML('frontend','Frontend','<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 9h18M6.5 6.5h.01M9.5 6.5h.01M10 12l-2 2.5 2 2.5M14 12l2 2.5-2 2.5"/>')}
          </div>
          <p class="lpromise"><span>Free</span> <span>Open source</span> <span>Works offline</span> <span>No ads</span></p>
        </div>
        ${typeof LandingScene!=='undefined'?LandingScene.html():''}
      </section>
    </div>
    ${supportHTML()}`;
  }

  function supportHTML(){
    const url=typeof CONFIG.GURU_DAKSHINA_URL==='string'?CONFIG.GURU_DAKSHINA_URL.trim():'';
    let valid=false;
    try{valid=new URL(url).protocol==='https:'}catch(e){}
    if(!valid)return'<footer class="lfoot"></footer>';
    const placeholder=new URL(url).hostname==='example.invalid';
    return`<footer class="lfoot">
      <div class="lsupport">
        <p>If SysDraw helped you, offer a Guru Dakshina.</p>
        <a class="lguru" id="lGuru" href="${esc(url)}" target="_blank" rel="noopener noreferrer">
          <svg class="lguru-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3c2.2 2.8 3 4.2 3 5.5a3 3 0 0 1-6 0C9 7.2 9.8 5.8 12 3Z"/><path d="M3 13h18c-.8 4.5-4.3 7-9 7s-8.2-2.5-9-7Z"/><path d="M8 20h8"/></svg>
          Guru Dakshina<span class="sr"> (opens in a new tab)</span>
        </a>
      </div>
      ${placeholder?'<p class="lguru-note" role="status">Preview: the support link is not set yet.</p>':''}
    </footer>`;
  }

  function bind(){
    const el=root();if(!el)return;
    el.addEventListener('click',e=>{
      const link=e.target.closest('#lGuru');
      if(link&&new URL(link.href).hostname==='example.invalid'){e.preventDefault();return}
      const btn=e.target.closest('[data-act]');if(!btn)return;
      const act=btn.dataset.act;
      if(act==='enter')enter();
      else if(act==='stories')openStories();
      else if(act==='learn')openLearn(btn.dataset.track);
    });
  }

  function show(){
    const el=root();if(!el)return;
    if(!built){el.innerHTML=pageHTML();built=true;bind()}
    else{
      const n=el.querySelector('[data-lessons]');if(n)n.textContent=lessonCount();
      el.querySelectorAll('[data-track-count]').forEach(c=>{
        const tr=c.dataset.trackCount,count=guideCounts(tr).topics;
        c.textContent=count;c.closest('.lguide').setAttribute('aria-label','Start learning '+tr+', '+count+' lessons');
      });
    }
    el.hidden=false;el.classList.add('on');
    document.body.classList.add('landing-on');
    el.scrollTop=0;
    if(typeof Onboarding!=='undefined'&&Onboarding.active)Onboarding.finish(true),window._pendingTour=true;
    if(typeof LandingScene!=='undefined')LandingScene.mount();
  }

  function hide(){
    const el=root();if(!el)return;
    el.classList.remove('on');el.hidden=true;
    document.body.classList.remove('landing-on');
    if(typeof LandingScene!=='undefined')LandingScene.sync();
  }

  let opened=false;
  function appOpen(from){if(opened||typeof track!='function')return;opened=true;track('app_open',{from})}
  function enter(){
    hide();appOpen('landing');setView('app');
    fromStories=false;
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
  return{show,hide,enter,home,openStories,openLearn,skip,guideCounts,get visible(){const el=root();return!!(el&&el.classList.contains('on'))}};
})();
window.Landing=Landing;

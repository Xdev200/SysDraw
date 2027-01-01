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

  function heroVariant(){return typeof LandingHeroes!=='undefined'?LandingHeroes.variant():null}
  function pageHTML(){
    const hv=heroVariant();
    const repo=typeof CONFIG!=='undefined'&&typeof CONFIG.REPO_URL==='string'?CONFIG.REPO_URL.trim():'';
    const repoHTML=repo.startsWith('https://')?'<a class="lrepo" href="'+esc(repo)+'" target="_blank" rel="noopener noreferrer" aria-label="View source on GitHub (opens in a new tab)" title="View source on GitHub"><svg class="lrepo-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg><span><span class="lrepo-long">View source on&nbsp;</span>GitHub</span></a>':'';
    return`<header class="lhead">
      <div class="logo"><span class="hex">${ui('logo')}</span> SysDraw</div>
      <div class="lhead-sp"></div>
      ${repoHTML}
      <button type="button" class="theme-toggle" data-theme-toggle aria-pressed="false" aria-label="Dark theme" title="Dark theme"><svg class="ui th-moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#ui-moon"/></svg><svg class="ui th-sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#ui-sun"/></svg></button>
    </header>
    <div class="lmain">
      <section class="lhero"${hv?' data-hero="'+hv+'"':''}>
        <div class="lcopy">
          <h1>Learn system design by building it.</h1>
          <p class="llead">Practise system design by building architectures on a canvas and getting feedback. <br>Or read <span data-lessons>${lessonCount()}</span> lessons across the backend and frontend tracks.</p>
          <div class="lcta">
            <button class="pri lcta-pri" type="button" data-act="enter">Start practising</button>
            ${storiesUI()?'<button type="button" data-act="stories">Read Hinglish Stories</button>':''}
          </div>
          <div class="llearn" role="group" aria-labelledby="llearnLabel">
            <span id="llearnLabel">Start learning</span>
            <button class="lguide" type="button" data-act="learn" data-track="backend" aria-label="Start learning backend">Backend</button>
            <button class="lguide" type="button" data-act="learn" data-track="frontend" aria-label="Start learning frontend">Frontend</button>
          </div>
          <p class="lpromise">Free · Open source · Works offline · No ads</p>
        </div>
        ${hv?LandingHeroes.html(hv):(typeof LandingScene!=='undefined'?LandingScene.html():'')}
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
      else if(act==='scenario')enter({scenario:btn.dataset.id});
      else if(act==='learn')openLearn(btn.dataset.track);
    });
  }

  function show(){
    const el=root();if(!el)return;
    if(!built){el.innerHTML=pageHTML();built=true;bind()}
    else{const n=el.querySelector('[data-lessons]');if(n)n.textContent=lessonCount()}
    el.hidden=false;el.classList.add('on');
    document.body.classList.add('landing-on');
    el.scrollTop=0;
    if(typeof Onboarding!=='undefined'&&Onboarding.active)Onboarding.finish(true),window._pendingTour=true;
    if(heroVariant())LandingHeroes.mount();else if(typeof LandingScene!=='undefined')LandingScene.mount();
  }

  function hide(){
    const el=root();if(!el)return;
    el.classList.remove('on');el.hidden=true;
    document.body.classList.remove('landing-on');
    if(heroVariant())LandingHeroes.sync();else if(typeof LandingScene!=='undefined')LandingScene.sync();
  }

  let opened=false;
  function appOpen(from){if(opened||typeof track!='function')return;opened=true;track('app_open',{from})}
  function enter(opts){
    hide();appOpen('landing');setView('app');
    fromStories=false;
    if(opts&&opts.scenario&&typeof openScenario==='function'){
      const ok=openScenario(opts.scenario,{fromLanding:true});
      if(!ok&&typeof toast==='function')toast('Could not open that problem','Try Start practising for the first scenario.');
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
  return{show,hide,enter,home,openStories,openLearn,skip,guideCounts,get visible(){const el=root();return!!(el&&el.classList.contains('on'))}};
})();
window.Landing=Landing;

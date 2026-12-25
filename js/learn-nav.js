// Static /learn/ topic and story pages: Phase overview dots and the Contents scrollspy.
// The sidebars themselves are plain HTML written by scripts/build-pages.js, so the pages work without this script.
// Reads the app's read marks (localStorage 'sysdraw.viewed', written by the study guide and reader) and never writes storage.
(()=>{
  const phase=document.querySelector('.lphase'),toc=document.querySelector('.ltoc');
  if(!phase&&!toc)return;
  // Read marks
  if(phase){
    let seen=new Set();
    try{const a=JSON.parse(localStorage.getItem('sysdraw.viewed')||'[]');if(Array.isArray(a))seen=new Set(a.filter(x=>typeof x==='string'))}catch(e){}
    const items=[...phase.querySelectorAll('[data-topic]')];let done=0;
    items.forEach(li=>{const on=seen.has(li.dataset.topic);li.classList.toggle('done',on);if(on)done++;
      const sr=li.querySelector('.lsr');if(sr)sr.textContent=on?', read':', not read yet'});
    const count=phase.querySelector('.lpcount'),bar=phase.querySelector('progress');
    if(count)count.textContent=done+'/'+items.length;
    if(bar){bar.max=items.length||1;bar.value=done;bar.setAttribute('aria-label',done+' of '+items.length+' topics read')}
    const act=phase.querySelector('[aria-current]');if(act&&phase.scrollHeight>phase.clientHeight)phase.scrollTop=Math.max(0,act.offsetTop-phase.clientHeight/2);
  }
  // Contents scrollspy (window scroll)
  if(toc){
    const links=[...toc.querySelectorAll('a[data-toc]')];
    const targets=links.map(a=>document.getElementById(a.dataset.toc));
    const mark=id=>links.forEach(a=>{const on=a.dataset.toc===id;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
    const spy=()=>{
      const tops=targets.map(el=>el?el.getBoundingClientRect().top:Infinity);
      const d=document.documentElement,atBottom=window.scrollY+window.innerHeight>=d.scrollHeight-4&&d.scrollHeight>window.innerHeight+4;
      const i=ReaderNav.activeIndex(tops,Math.min(120,window.innerHeight*0.25),atBottom);
      if(i>=0&&targets[i])mark(targets[i].id)};
    let tick=false;
    const onScroll=()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{tick=false;spy()})};
    window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll);
    toc.addEventListener('click',e=>{
      const a=e.target.closest&&e.target.closest('a[data-toc]');if(!a||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      const el=document.getElementById(a.dataset.toc);if(!el)return;
      e.preventDefault();
      const top=window.scrollY+el.getBoundingClientRect().top-16;
      window.scrollTo({top:Math.max(0,top),behavior:ReaderNav.reduceMotion()?'auto':'smooth'});
      mark(el.id);
      const box=a.closest('.ldrawer');if(box){const cb=document.getElementById(box.dataset.toggle);if(cb)cb.checked=false}
    });
    spy();
  }
  // Narrow screens: picking a topic or pressing Escape closes an open drawer.
  document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.lchk:checked').forEach(c=>{c.checked=false})});
})();

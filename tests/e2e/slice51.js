// Landing layout in light and dark themes, on desktop and mobile: text and controls stay inside the page,
// sections do not overlap; the blueprint hero scene motion is checked in slice71.
const {launch,sleep}=require('./lib');const {start}=require('./serve');
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 for(const [w,h] of [[1440,900],[375,812]]){
  const {b,p,errs}=await launch(BASE,{landing:true});await p.setViewport({width:w,height:h});await p.goto(BASE);await sleep(300);
  await p.evaluate(()=>document.fonts.ready);
  for(const theme of ['light','dark']){
   await p.evaluate(theme=>{document.documentElement.setAttribute('data-theme',theme);document.getElementById('landing').scrollTop=0},theme);await sleep(150);
   const r=await p.evaluate(()=>{
    const l=document.getElementById('landing');
    const box=e=>{const b=e.getBoundingClientRect();return{l:b.left,r:b.right,t:b.top,b:b.bottom,w:b.width,h:b.height}};
    const controls=[...l.querySelectorAll('button,a')];
    const parts=[...l.querySelectorAll(innerWidth>980?'.lhead,.lcopy>*,.lhero>.lpromise,.lfoot':'.lhead,.lcopy>*,.lhero>.lh-blueprint,.lhero>.lpromise,.lfoot')];
    const outside=[...parts,...controls].filter(e=>{const b=box(e);return b.w<=0||(b.h<=0&&!e.matches('.lfoot:empty'))||b.l<0||b.r>innerWidth+1}).map(e=>e.className||e.tagName);
    const overlaps=[];
    for(let i=1;i<parts.length;i++)if(box(parts[i]).t<box(parts[i-1]).b-1)overlaps.push(i);
    return{outside,overlaps,horizontal:l.scrollWidth>l.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1,
      bg:getComputedStyle(l).backgroundColor,color:getComputedStyle(l).color,
      controls:controls.map(e=>({name:(e.getAttribute('aria-label')||e.textContent).trim(),w:box(e).w,h:box(e).h}))};
   });
   const tag='landing '+w+' '+theme;
   t(r.outside.length===0&&!r.horizontal,tag+': content and controls stay within the viewport width '+r.outside.join(', '));
   t(r.overlaps.length===0,tag+': header, copy and footer do not overlap '+r.overlaps.join(', '));
   t(r.bg===(theme==='dark'?'rgb(22, 24, 28)':'rgb(236, 238, 237)'),tag+': background follows the theme ('+r.bg+')');
   t(r.color===(theme==='dark'?'rgb(238, 241, 243)':'rgb(22, 24, 28)'),tag+': text follows the theme ('+r.color+')');
   t(r.controls.length===5&&r.controls.every(c=>c.w>=44&&c.h>=44),tag+': all five controls are at least 44x44 '+JSON.stringify(r.controls));
  }
  // Let the short colour transitions from the theme switch finish before checking remaining motion.
  await p.evaluate(async()=>{const a=[...document.getElementById('landing').getAnimations({subtree:true})].filter(a=>a instanceof CSSTransition);await Promise.race([Promise.allSettled(a.map(a=>a.finished)),new Promise(r=>setTimeout(r,2000))])});
  t(await p.evaluate(()=>[...document.getElementById('landing').getAnimations({subtree:true})].every(a=>a.effect.target.closest('#lScene'))),'landing '+w+': only the decorative blueprint hero scene animates');
  const before=await p.evaluate(()=>document.documentElement.getAttribute('data-theme'));
  await p.click('#landing [data-theme-toggle]');await sleep(100);
  t(await p.evaluate(()=>document.documentElement.getAttribute('data-theme'))!==before,'landing '+w+': theme toggle switches the theme');
  t(errs.length===0,'landing '+w+': no page errors '+errs.join('|'));await b.close();
 }
 srv.close()})().catch(e=>{console.log('FAIL slice51 crashed '+e.stack);process.exit(1)});

// Default blueprint hero: old preview parameters no longer switch designs; copy, steps and track counts
// render without overflow or overlap on desktop, intermediate and mobile widths, in light and dark.
const {launch,sleep}=require('./lib');const {start}=require('./serve');
(async()=>{
 const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';
 const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const {b,p,errs}=await launch(BASE,{landing:true});
 for(const [url,label] of [[BASE,'default'],[BASE+'?hero=metro','old metro parameter'],[BASE+'?hero=board','old board parameter']]){
  await p.goto(url,{waitUntil:'networkidle0'});
  const r=await p.evaluate(()=>{
   const l=document.getElementById('landing');
   return{ok:l.querySelectorAll('.lh-stage').length===1&&!!l.querySelector('.lh-stage.lh-blueprint')&&
    !l.querySelector('[data-hero],.lh-metro,.lh-board,.lscene')};
  });
  t(r.ok,label+': renders the blueprint hero only');
 }
 await p.goto(BASE,{waitUntil:'networkidle0'});
 await p.evaluate(()=>document.fonts.ready);
 for(const theme of ['light','dark'])for(const [w,h] of [[1440,900],[1280,800],[1024,768],[981,768],[768,1024],[375,812],[320,640]]){
  await p.setViewport({width:w,height:h});
  await p.evaluate(theme=>{document.documentElement.setAttribute('data-theme',theme);document.getElementById('landing').scrollTop=0},theme);
  await sleep(100);
  const r=await p.evaluate(()=>{
   const l=document.getElementById('landing'),copy=l.querySelector('.lcopy'),panel=l.querySelector('.lh-blueprint');
   const cb=copy.getBoundingClientRect(),pb=panel.getBoundingClientRect();
   const live=tr=>guideGroups(tr).reduce((n,g)=>n+g.ids.length,0);
   const tracks=['backend','frontend'].every(tr=>{
    const b=l.querySelector('.lguide[data-track="'+tr+'"]');
    return b&&b.querySelector('[data-track-count]').textContent===String(live(tr))&&b.getAttribute('aria-label').includes(live(tr)+' lessons');
   });
   const items=[...copy.querySelectorAll('h1,.ltitle-line,.lmark,.lkicker,.llead,.lsteps li,.lcta button,.lguide')];
   const promises=[...l.querySelectorAll('.lpromise')],promise=promises[0],pr=promise.getBoundingClientRect();
   const placement=promises.length===1&&!/\bno[ -]?ads\b/i.test(l.textContent)&&
    [...promise.children].map(e=>e.textContent.trim()).join('|')==='Free|Open source|Works offline'&&
    (innerWidth<=980?pr.top>=pb.bottom&&pr.bottom<=l.querySelector('.lhero').getBoundingClientRect().bottom:
     Math.abs(pr.left-cb.left)<=1&&pr.right<=cb.right+1&&pr.top>=cb.bottom&&Math.abs(pr.bottom-pb.bottom)<=1);
   const outside=items.filter(e=>{const r=e.getBoundingClientRect();return r.left<cb.left-1||r.right>cb.right+1}).map(e=>e.className||e.tagName);
   const mark=l.querySelector('.lmark').getBoundingClientRect(),first=document.createRange();
   first.selectNodeContents(l.querySelector('.ltitle-line'));
   const firstBottom=Math.max(...[...first.getClientRects()].map(r=>r.bottom));
   return{
    overflow:l.scrollWidth>l.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1,
    outside,tracks,total:+l.querySelector('[data-lessons]').textContent===live('backend')+live('frontend'),
    steps:[...l.querySelectorAll('.lsteps li')].map(e=>e.lastElementChild.textContent.trim()).join('|'),
    aligned:innerWidth<=980||(Math.abs(cb.top-pb.top)<=1&&Math.abs(pr.bottom-pb.bottom)<=1),
    placement,
    separated:mark.top>=l.querySelector('.ltitle-line').getBoundingClientRect().bottom-4,
    firstBottom
   };
  });
  const tag='blueprint '+theme+' '+w+'x'+h+': ';
  t(!r.overflow&&r.outside.length===0,tag+'no horizontal overflow '+r.outside.join(', '));
  t(r.tracks&&r.total&&r.steps==='Pick a problem|Build on the canvas|Get a design check',tag+'shows practice steps and live lesson counts');
  t(r.aligned&&r.separated,tag+'columns align and headline lines stay separate');
  t(r.placement,tag+'one set of three promise tags appears '+(w<=980?'below the blueprint':'at the bottom of the left column'));
 }
 await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 await p.setViewport({width:1440,height:900});
 await p.goto(BASE,{waitUntil:'networkidle0'});
 await sleep(150);
 const still=await p.evaluate(()=>{
  const l=document.getElementById('landing');
  return l.getAnimations({subtree:true}).length===0&&[...l.querySelectorAll('.lcopy,.lcopy *')].every(e=>{
   const c=getComputedStyle(e);return c.animationName==='none'&&c.transitionDuration.split(',').every(d=>parseFloat(d)===0);
  });
 });
 t(still,'reduced motion: landing has no animations or transitions');
 t(errs.length===0,'blueprint: 0 console/page errors ('+errs.join('; ')+')');
 await b.close();srv.close();
})().catch(e=>{console.log('FAIL slice73 crashed '+e.stack);process.exit(1)});

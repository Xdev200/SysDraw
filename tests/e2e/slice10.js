// Campaign map: tier rows wrap, no horizontal overflow, every card fully visible and clickable, at several widths.
const {launch,sleep}=require('./lib');
(async()=>{const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);const {b,p,errs}=await launch();
 for(const w of [1440,1280,1024,901,900,820,768]){await p.setViewport({width:w,height:900});await sleep(150);
  const lay=await p.evaluate(()=>{const s=document.querySelector('#side').getBoundingClientRect(),wr=document.querySelector('#wrap').getBoundingClientRect(),pl=document.querySelector('#pal').getBoundingClientRect();
   return{order:s.right<=wr.left+1&&wr.right<=pl.left+1,docOver:document.documentElement.scrollWidth>innerWidth+1,canvasW:wr.width,sideW:s.width,palW:pl.width}});
  t((w<=900?lay.canvasW>=w-2:lay.order&&lay.canvasW>120)&&!lay.docOver,`${w}px layout: ${w<=900?'canvas full width (side panel and palette are drawers since W1-4)':`side left (${Math.round(lay.sideW)}), palette right (${Math.round(lay.palW)})`}, canvas ${Math.round(lay.canvasW)}px, no page overflow`);
  await p.evaluate(()=>{document.querySelector('.modal-bg,.mbg')&&0;showCampaign()});await sleep(300);
  const r=await p.evaluate(()=>{const tr=[...document.querySelectorAll('.trk')];const cards=[...document.querySelectorAll('.trk .mn')];
   const over=tr.filter(x=>x.scrollWidth>x.clientWidth+1).length;
   const out=cards.filter(c=>{const a=c.getBoundingClientRect(),q=c.closest('.trk').getBoundingClientRect();return a.left<q.left-1||a.right>q.right+1}).length;
   const md=document.querySelector('.trk').closest('.modal,[class*=modal],#modal')||document.querySelector('.trk').parentElement.parentElement;const docOver=md.getBoundingClientRect().right>innerWidth+1;
   const rows=[...document.querySelectorAll('.tierRow')];const ir=rows.find(x=>/Intermediate/.test(x.querySelector('h3').textContent));const ad=[...ir.querySelectorAll('.mn')].pop();const multi=tr.some(x=>{const ts=new Set([...x.querySelectorAll('.mn')].map(c=>Math.round(c.getBoundingClientRect().top)));return ts.size>1});
   let hit=false;if(ad){ad.scrollIntoView({block:'center'});const a=ad.getBoundingClientRect();const el=document.elementFromPoint(a.left+a.width/2,a.top+a.height/2);hit=!!el&&ad.contains(el)}
   return{over,out,docOver,n:cards.length,hit,multi}});
  t(r.n>=24&&r.over==0&&r.out==0&&!r.docOver,`${w}px: ${r.n} cards, no row overflow, all inside their row and the modal inside the viewport`);
  t(r.hit,`${w}px: the last Intermediate card (8th) is visible and hit-testable without scrolling sideways`);
  if(w<=1280)t(r.multi,`${w}px: long rows wrap onto a second line`);
  await p.keyboard.press('Escape');await sleep(150)}
 t(errs.length==0,'no console errors '+errs.join('|'));await b.close()})();

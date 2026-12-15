// Landing demo label fix: no node label on the landing demo or the app canvas may run outside its node box.
// The landing demo drew every label on one line, so "Message Queue / Log" ran past the node's right edge (and past the SVG edge, which clipped it).
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const PAD=4; // px of node space that must stay clear inside the right edge
 for(const [w,h] of [[1440,900],[375,812]]){
  // ---- landing demo, both states ----
  {const {b,p,errs}=await launch(BASE,{landing:true});await p.setViewport({width:w,height:h});await p.goto(BASE);await sleep(800);
   await p.evaluate(()=>document.fonts.ready);await sleep(300);
   for(const st of ['fix','problem']){
    await p.evaluate(st=>Landing.setState(st),st);await sleep(300);
    const r=await p.evaluate(()=>[...document.querySelectorAll('#lCanvas .ln')].map(g=>{const bg=g.querySelector('.ln-bg').getBBox(),tx=g.querySelector('.ln-label');
      const ps=[...tx.querySelectorAll('tspan')];const els=ps.length?ps:[tx];const bs=els.map(e=>e.getBBox());
      return {id:g.dataset.node,text:tx.textContent,lines:els.length,right:+Math.max(...bs.map(b=>b.x+b.width)).toFixed(1),left:+Math.min(...bs.map(b=>b.x)).toFixed(1),top:+Math.min(...bs.map(b=>b.y)).toFixed(1),bottom:+Math.max(...bs.map(b=>b.y+b.height)).toFixed(1),nw:bg.width,nh:bg.height}}));
    const bad=r.filter(x=>x.right>x.nw-PAD||x.left<0||x.top<0||x.bottom>x.nh);
    t(r.length===11&&bad.length===0,'landing demo '+w+' '+st+': all '+r.length+' node labels stay inside their node ('+bad.length+' overflow) '+bad.map(x=>x.id+':'+x.text).join(', '));
    const q=r.find(x=>x.id==='queue');
    t(q&&q.text==='Message Queue / Log','landing demo '+w+' '+st+': the queue node shows its full name "Message Queue / Log" ('+(q&&JSON.stringify(q.text))+')');
   }
   t(errs.length===0,'landing '+w+': no page errors '+errs.join('|'));await b.close()}
  // ---- app canvas, all 49 types ----
  {const {b,p,errs}=await launch(BASE+'?app=1');await p.setViewport({width:w,height:h});await sleep(500);const A=api(p);
   await p.evaluate(()=>document.fonts.ready);
   let total=0;const bad=[];
   for(const track of ['backend','frontend']){
    await A.ev(tr=>{if(SysDraw.track!==tr)SysDraw.setTrack(tr)},track);await sleep(300);
    await A.ev(()=>{const ks=Object.keys(C);g.nodes=ks.map((k,i)=>({id:i+1,t:k,x:20+(i%4)*210,y:20+Math.floor(i/4)*90}));g.edges=[];nid=ks.length+1;draw()});await sleep(300);
    const r=await p.evaluate(()=>[...document.querySelectorAll('#ng g.node')].map(g=>{const bg=g.querySelector(':scope > rect').getBBox(),tx=g.querySelector(':scope > text');
      const ps=[...tx.querySelectorAll('tspan')];const els=ps.length?ps:[tx];const bs=els.map(e=>e.getBBox());
      return {text:tx.textContent,right:+Math.max(...bs.map(b=>b.x+b.width)).toFixed(1),left:+Math.min(...bs.map(b=>b.x)).toFixed(1),top:+Math.min(...bs.map(b=>b.y)).toFixed(1),bottom:+Math.max(...bs.map(b=>b.y+b.height)).toFixed(1),nw:bg.width,nh:bg.height}}));
    total+=r.length;r.filter(x=>x.right>x.nw-PAD||x.left<0||x.top<0||x.bottom>x.nh).forEach(x=>bad.push(track+':'+x.text));
   }
   t(total===49&&bad.length===0,'app canvas '+w+': all '+total+' component labels stay inside their node ('+bad.length+' overflow) '+bad.join(', '));
   t(errs.length===0,'app '+w+': no page errors '+errs.join('|'));await b.close()}
 }
 srv.close()})().catch(e=>{console.log('FAIL slice50 crashed '+e.stack);process.exit(1)});

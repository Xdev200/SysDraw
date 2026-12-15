// Landing demo arrows: every visible edge starts on its source node's border and ends on its target node's border,
// is drawn along its whole length (no edge stopping in empty space), has an arrowhead at its target, never joins a
// hidden node, and edges do not cross.
// Before the fix, the draw-in animation left stroke-dasharray:160 on the fix edges, so the three edges longer than
// 160px (client->CDN 177, srvA->Database 203, srvB->Redis 266) stopped short of their target. And the straight
// diagonals from the two API Servers to Redis, the queue and the Database crossed twice.
const {launch,sleep}=require('./lib');const {start}=require('./serve');
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const TOL=3; // px from the node border
 const CROSS={problem:0,fix:0}; // crossings in the clean layout
 for(const [w,h] of [[1440,900],[375,812]]){
  const {b,p,errs}=await launch(BASE,{landing:true});await p.setViewport({width:w,height:h});await p.goto(BASE);await sleep(800);
  await p.hover('#lDemo'); // hovering pauses the demo's automatic Problem/Fix cycle
  // visit both states twice, so the later visits are after a switch and its re-triggered draw-in animation
  for(const st of ['problem','fix','problem','fix']){
   await p.evaluate(st=>Landing.setState(st),st);await sleep(2000); // draw-in takes < 1.3s including delays
   const r=await p.evaluate(()=>{
    const cv=document.getElementById('lCanvas');
    const vis=el=>parseFloat(getComputedStyle(el).opacity)>0.05&&getComputedStyle(el).display!=='none';
    const nb={};cv.querySelectorAll('.ln').forEach(g=>{const rc=g.querySelector('.ln-bg'),bb=rc.getBBox(),m=g.transform.baseVal.consolidate().matrix;
      nb[g.dataset.node]={x:bb.x+m.e,y:bb.y+m.f,w:bb.width,h:bb.height,rx:parseFloat(rc.getAttribute('rx'))||0,visible:vis(g)}});
    // signed distance to the rounded-rect outline (0 = on the border)
    const sd=(P,B)=>{const qx=Math.abs(P.x-B.x-B.w/2)-(B.w/2-B.rx),qy=Math.abs(P.y-B.y-B.h/2)-(B.h/2-B.rx);
      return Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-B.rx};
    const all=[...cv.querySelectorAll('#lEdges path')];
    const edges=all.filter(vis).map(e=>{
     const [a,z]=e.dataset.edge.split('-'),L=e.getTotalLength(),s=e.getPointAtLength(0),q=e.getPointAtLength(L),cs=getComputedStyle(e);
     // how much of the path is actually painted: dash lengths are in pathLength units when pathLength is set
     const pl=e.hasAttribute('pathLength')?parseFloat(e.getAttribute('pathLength')):L;
     const da=cs.strokeDasharray,off=Math.abs(parseFloat(cs.strokeDashoffset)||0);
     const dash=(!da||da==='none')?Infinity:parseFloat(da);
     const painted=Math.min(L,dash*L/pl);
     const mk=(/url\(["']?#([^"')]+)/.exec(cs.markerEnd||'')||[])[1],m=mk&&cv.querySelector('marker#'+mk);
     const arrow=!!m&&m.querySelector('path,polygon')&&getComputedStyle(m.querySelector('path,polygon')).fill!=='none';
     // arrowhead tip sits on the end point: refX must be at (or within 1 marker unit of) the tip of the marker shape
     let tipOk=false;if(m){const sh=m.querySelector('path,polygon');const mb=sh.getBBox();tipOk=Math.abs(parseFloat(m.getAttribute('refX'))-(mb.x+mb.width))<=1.5}
     return {id:e.dataset.edge,a,z,startOff:nb[a]?+Math.abs(sd(s,nb[a])).toFixed(2):Infinity,endOff:nb[z]?+Math.abs(sd(q,nb[z])).toFixed(2):Infinity,
       len:+L.toFixed(1),painted:+painted.toFixed(1),off,arrow:!!arrow,tipOk,d:e.getAttribute('d'),srcHidden:!nb[a]||!nb[a].visible,tgtHidden:!nb[z]||!nb[z].visible,el:e}});
    // exact segments from the path data (demo edges only use M and L commands)
    const segs=edges.map(E=>{const n=(E.d.match(/-?[\d.]+/g)||[]).map(Number),P=[];for(let i=0;i+1<n.length;i+=2)P.push([n[i],n[i+1]]);const o=[];for(let i=0;i+1<P.length;i++)o.push([P[i],P[i+1]]);return o});
    const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const cross=[];for(let i=0;i<edges.length;i++)for(let j=i+1;j<edges.length;j++){let f=false;
      for(const [p1,p2] of segs[i])for(const [p3,p4] of segs[j]){if(f)continue;
        const d1=cr(p3,p4,p1),d2=cr(p3,p4,p2),d3=cr(p1,p2,p3),d4=cr(p1,p2,p4);
        if(((d1>0&&d2<0)||(d1<0&&d2>0))&&((d3>0&&d4<0)||(d3<0&&d4>0)))f=true}
      if(f)cross.push(edges[i].id+' x '+edges[j].id)}
    const through=[];edges.forEach((E,i)=>{const L=E.el.getTotalLength(),pts=[];for(let k=0;k<=200;k++){const q=E.el.getPointAtLength(L*k/200);pts.push([q.x,q.y])}for(const [id,B] of Object.entries(nb)){if(!B.visible||id===E.a||id===E.z)continue;
      if(pts.slice(3,-3).some(P=>sd({x:P[0],y:P[1]},B)<-1))through.push(E.id+' through '+id)}});
    edges.forEach(E=>delete E.el);
    return {edges,cross,through}});
   const tag='landing demo '+w+' '+st;
   const E=r.edges,n=st==='fix'?10:2;
   t(E.length===n,tag+': '+n+' visible edges ('+E.length+')');
   const offB=E.filter(e=>e.startOff>TOL||e.endOff>TOL);
   t(E.length>0&&offB.length===0,tag+': every edge starts on its source border and ends on its target border, within '+TOL+'px ('+offB.map(e=>e.id+' start '+e.startOff+' end '+e.endOff).join(', ')+')');
   const part=E.filter(e=>e.painted<e.len-0.5||e.off>0.5);
   t(E.length>0&&part.length===0,tag+': every edge is drawn along its whole length, none stops in empty space ('+part.map(e=>e.id+' '+e.painted+'/'+e.len).join(', ')+')');
   const noArrow=E.filter(e=>!e.arrow||!e.tipOk);
   t(E.length>0&&noArrow.length===0,tag+': every edge has an arrowhead whose tip is at its end on the target ('+noArrow.map(e=>e.id).join(', ')+')');
   const hid=E.filter(e=>e.srcHidden||e.tgtHidden);
   t(hid.length===0,tag+': no visible edge joins a hidden node ('+hid.map(e=>e.id).join(', ')+')');
   t(r.cross.length===CROSS[st],tag+': edge crossings = '+CROSS[st]+' ('+r.cross.length+(r.cross.length?': '+r.cross.join(', '):'')+')');
   t(r.through.length===0,tag+': no edge passes through another node ('+r.through.join(', ')+')');
  }
  t(errs.length===0,'landing '+w+': no page errors '+errs.join('|'));await b.close();
 }
 srv.close()})().catch(e=>{console.log('FAIL slice51 crashed '+e.stack);process.exit(1)});

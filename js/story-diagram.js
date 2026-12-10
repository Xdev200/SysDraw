// Before/after mini-diagram for a Hinglish story (format v3). Same look as the Part III reference diagrams:
// rounded tiles with a hard offset shadow, ink arrows. Used by the web reader (window.storyDiagramSVG)
// and by scripts/build-ebook.js (require). Input: {before:{nodes:[[id,label,kind]],edges:[[from,to]]}, after:{…}}
// kinds: client | edge | compute | data | security | queue | warn
(function(root){
  const FILL={client:['#E9A820','#111'],edge:['#A8431F','#fff'],compute:['#EADFC4','#111'],data:['#94CDA5','#111'],
    security:['#C4562F','#fff'],queue:['#F4ECD8','#111'],warn:['#FBEFD0','#111']};
  const KINDS=Object.keys(FILL);
  const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const NW=74,NH=26,GX=22,GY=10;
  function wrap(label){const w=String(label).split(/\s+/);if(label.length<=13||w.length<2)return[label];
    let best=[label],bd=1e9;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),d=Math.max(a.length,b.length);if(d<bd){bd=d;best=[a,b]}}return best}
  function layout(g){
    const ids=g.nodes.map(n=>n[0]),inc=new Map(ids.map(i=>[i,0])),depth=new Map();
    for(const [a,b] of g.edges)if(inc.has(b))inc.set(b,inc.get(b)+1);
    const q=ids.filter(i=>!inc.get(i));if(!q.length&&ids.length)q.push(ids[0]);q.forEach(i=>depth.set(i,0));
    for(let k=0;k<q.length;k++){const a=q[k];for(const [x,b] of g.edges)if(x===a&&!depth.has(b)){depth.set(b,depth.get(a)+1);q.push(b)}}
    for(const i of ids)if(!depth.has(i))depth.set(i,0);
    const cols=new Map();for(const i of ids){const d=depth.get(i);if(!cols.has(d))cols.set(d,[]);cols.get(d).push(i)}
    const maxRows=Math.max(...[...cols.values()].map(c=>c.length));
    const H=maxRows*NH+(maxRows-1)*GY,pos=new Map();
    for(const [d,c] of cols){const h=c.length*NH+(c.length-1)*GY,y0=(H-h)/2;c.forEach((id,r)=>pos.set(id,{x:d*(NW+GX),y:y0+r*(NH+GY)}))}
    const W=(Math.max(...cols.keys())+1)*(NW+GX)-GX;return{pos,W,H}}
  function edgePt(p,t){const cx=p.x+NW/2,cy=p.y+NH/2,dx=t.x+NW/2-cx,dy=t.y+NH/2-cy;if(!dx&&!dy)return{x:cx,y:cy};
    const s=Math.min(dx?NW/2/Math.abs(dx):1e9,dy?NH/2/Math.abs(dy):1e9);return{x:cx+dx*s,y:cy+dy*s}}
  function panel(g,ox,oy,title,uid){
    const {pos,W,H}=layout(g),kind=new Map(g.nodes.map(n=>[n[0],n]));let s='';
    s+=`<text x="${ox}" y="${oy-8}" font-family="Source Sans Pro, sans-serif" font-size="8" font-weight="700" letter-spacing="1.2" fill="${title==='BEFORE'?'#A8431F':'#24613D'}">${title}</text>`;
    s+=`<g stroke="#111" stroke-width="1.3" fill="none" marker-end="url(#sdarr${uid})">`;
    for(const [a,b] of g.edges){const pa=pos.get(a),pb=pos.get(b);if(!pa||!pb)continue;const p1=edgePt(pa,pb),p2=edgePt(pb,pa);
      s+=`<line x1="${(ox+p1.x).toFixed(1)}" y1="${(oy+p1.y).toFixed(1)}" x2="${(ox+p2.x).toFixed(1)}" y2="${(oy+p2.y).toFixed(1)}"/>`}
    s+='</g>';
    for(const [id,p] of pos){const n=kind.get(id),[fill,ink]=FILL[n[2]]||FILL.compute,x=ox+p.x,y=oy+p.y,lines=wrap(n[1]);
      s+=`<rect x="${x+2}" y="${y+2}" width="${NW}" height="${NH}" rx="9" fill="#111"/><rect x="${x}" y="${y}" width="${NW}" height="${NH}" rx="9" fill="${fill}" stroke="#111" stroke-width="1.4"${n[2]==='warn'?' stroke-dasharray="3 2"':''}/>`;
      lines.forEach((l,i)=>{s+=`<text x="${x+NW/2}" y="${y+NH/2+3-(lines.length-1)*4.5+i*9}" text-anchor="middle" font-family="Source Sans Pro, sans-serif" font-size="${lines.length>1?7:7.6}" font-weight="600" fill="${ink}">${esc(l)}</text>`})}
    return{svg:s,W,H}}
  let seq=0;
  function storyDiagramSVG(d,opts){if(!d||!d.before||!d.after)return'';const uid=(opts&&opts.uid)||('s'+(++seq));
    const pad=8,top=18,a=layout(d.before),b=layout(d.after),gap=34;
    const stacked=a.W+b.W+gap>420;
    const W=stacked?Math.max(a.W,b.W)+pad*2:a.W+b.W+gap+pad*2;
    const H=stacked?a.H+b.H+top*2+pad+14:Math.max(a.H,b.H)+top+pad*2;
    const pA=panel(d.before,pad,top+(stacked?0:(Math.max(a.H,b.H)-a.H)/2),'BEFORE',uid);
    const pB=stacked?panel(d.after,pad,top*2+a.H+14,'AFTER',uid):panel(d.after,pad+a.W+gap,top+(Math.max(a.H,b.H)-b.H)/2,'AFTER',uid);
    const div=stacked?`<line x1="${pad}" y1="${top+a.H+12}" x2="${W-pad}" y2="${top+a.H+12}" stroke="#D9CDB0" stroke-width="1"/>`
      :`<line x1="${pad+a.W+gap/2}" y1="${top-10}" x2="${pad+a.W+gap/2}" y2="${H-pad}" stroke="#D9CDB0" stroke-width="1"/>`;
    return`<svg class="sdiag" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" width="100%" style="max-width:${Math.round(W*1.45)}px" role="img" aria-label="${esc((opts&&opts.label)||'Before and after architecture')}"><defs><marker id="sdarr${uid}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#111"/></marker></defs>${div}${pA.svg}${pB.svg}</svg>`}
  function validateDiagram(d){const e=[];if(!d||!d.before||!d.after)return['diagram needs before and after'];
    for(const k of ['before','after']){const g=d[k];if(!Array.isArray(g.nodes)||g.nodes.length<2||g.nodes.length>7){e.push(`diagram.${k} needs 2-7 nodes`);continue}
      const ids=new Set();for(const n of g.nodes){if(!Array.isArray(n)||n.length!==3||!n[0]||!n[1])e.push(`diagram.${k} node must be [id,label,kind]`);else{if(ids.has(n[0]))e.push(`diagram.${k} duplicate node ${n[0]}`);ids.add(n[0]);if(!KINDS.includes(n[2]))e.push(`diagram.${k} node ${n[0]} kind "${n[2]}" not in ${KINDS.join('|')}`);if(String(n[1]).length>24)e.push(`diagram.${k} label too long: ${n[1]}`)}}
      if(!Array.isArray(g.edges))e.push(`diagram.${k}.edges missing`);else for(const ed of g.edges)if(!Array.isArray(ed)||!ids.has(ed[0])||!ids.has(ed[1]))e.push(`diagram.${k} edge ${JSON.stringify(ed)} uses unknown node`)}
    return e}
  const api={storyDiagramSVG,validateDiagram,KINDS};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else Object.assign(root,api);
})(typeof window!=='undefined'?window:this);

// ---- SysDraw app: canvas editor + scenario UI ----
const TIER_CHIP={Beginner:'chip-ok',Intermediate:'chip-acc',Advanced:'chip-hi',Expert:'chip-acc',Custom:'chip-sunk'};
const $=s=>document.querySelector(s),NS='http://www.w3.org/2000/svg',W=180,H=68;
let g={nodes:[],edges:[]},sel=null,pan={x:0,y:0},nid=1,cur=null,attemptHints=0,revealed=new Set(),tipsShown=0,lastRes=null,tab='brief',inspectT=null,linking=null,kbId=null,inspectId=null,armedBy='ptr';
const errors=[];window.addEventListener('error',e=>errors.push(e.message));
const allScenarios=()=>[...(typeof campaignScenarios==='function'?campaignScenarios():SCENARIOS),...P.custom.filter(x=>!x.track||x.track===(typeof curTrack!=='undefined'?curTrack:'backend'))];
const findS=id=>(typeof allCampaignScenarios==='function'?allCampaignScenarios():SCENARIOS).concat(P.custom).find(s=>s.id==id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// ---------- palette ----------
function renderPalette(){const pal=$('#pal');pal.innerHTML='<div class="dhead"><b>Parts</b><button type="button" class="dclose" aria-label="Close parts">'+ui('close')+'Close</button></div>';
 const cats=(typeof curTrack!=='undefined'&&curTrack==='frontend'&&typeof FRONTEND_CATS!=='undefined')?FRONTEND_CATS:null;
 if(cats){cats.forEach(g=>{const h=document.createElement('div');h.className='pgrp';h.textContent=g.label;pal.append(h);
  g.types.forEach(k=>{if(C[k])pal.append(paletteItem(k))})})}
 else{for(const k in C)pal.append(paletteItem(k))}
 pal.setAttribute('role','group');pal.setAttribute('aria-label','Parts');const f=pal.querySelector('.pi');if(f)f.tabIndex=0}
function paletteItem(k){const d=document.createElement('button');d.type='button';d.className='pi';d.dataset.t=k;d.tabIndex=-1;d.draggable=true;d.innerHTML=`<span class=ic>${iconSVG(k,40)}</span><span>${C[k][1]}</span>`;d.ondragstart=e=>e.dataTransfer.setData('t',k);d.onclick=e=>{if(e.detail===0){addPartKb(k);return}if(narrow()){addPart(k);setDrawer('');return}inspect(k)};d.onfocus=()=>{document.querySelectorAll('#pal .pi').forEach(x=>x.tabIndex=x===d?0:-1)};return d}
renderPalette();
// ---------- drawers (≤900 px, tablet portrait included): the side panel and palette slide over a full-width canvas ----------
const NARROW=matchMedia('(max-width:900px)'),narrow=()=>NARROW.matches;
function setDrawer(d){const b=document.body,was=b.getAttribute('data-drawer');d?b.setAttribute('data-drawer',d):b.removeAttribute('data-drawer');
 $('#btnPanel').setAttribute('aria-expanded',String(d=='side'));$('#btnParts').setAttribute('aria-expanded',String(d=='pal'));
 if(d)setTimeout(()=>{const c=$(d=='side'?'#side .dclose':'#pal .dclose');c&&c.focus({preventScroll:true})},30);
 else if(was){const a=document.activeElement,t=$(was=='side'?'#btnPanel':'#btnParts');if(a&&a!==document.body&&$('#'+was).contains(a)&&t)t.focus({preventScroll:true})}
 if(typeof Onboarding!='undefined'){Onboarding.place();setTimeout(()=>Onboarding.place(),260)}}
NARROW.addEventListener('change',e=>{if(!e.matches)setDrawer('')});
$('#scrim').onclick=()=>setDrawer('');$('#btnPanel').onclick=()=>setDrawer(document.body.getAttribute('data-drawer')=='side'?'':'side');$('#btnParts').onclick=()=>setDrawer(document.body.getAttribute('data-drawer')=='pal'?'':'pal');
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.dclose'))setDrawer('')});
// ---------- canvas ----------
const wrap=$('#wrap'),svg=$('#cv');
function el(n,a){const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);return e}
const N=id=>g.nodes.find(n=>n.id==id);
// tap-to-add (touch has no palette drag): first free cell of a grid in the visible canvas, panned into view if the grid is full
function addPart(t){const w=wrap.clientWidth,h=wrap.clientHeight,gx=W+24,gy=H+24,cols=Math.max(1,Math.floor((w-16)/gx));
 for(let r=0;r<500;r++)for(let c=0;c<cols;c++){const x=16+c*gx-pan.x,y=56+r*gy-pan.y;
  if(!g.nodes.some(n=>Math.abs(n.x-x)<W+8&&Math.abs(n.y-y)<H+8)){const bottom=y+pan.y+H+8;if(bottom>h)pan.y-=bottom-h;return addNode(t,x,y)}}}
function addNode(t,x,y){const n={id:nid++,t,x,y};g.nodes.push(n);bump('placed');draw();touch();return n}
function connect(a,b){if(a==b||g.edges.some(z=>z.a==a&&z.b==b))return false;g.edges.push({a,b});bump('wires');draw();touch();return true}
wrap.ondragover=e=>e.preventDefault();
wrap.ondrop=e=>{e.preventDefault();if(e.dataTransfer.files&&e.dataTransfer.files.length){importFile(e.dataTransfer.files[0]);return}const t=e.dataTransfer.getData('t');if(!C[t])return;const r=svg.getBoundingClientRect();addNode(t,e.clientX-r.left-pan.x-W/2,e.clientY-r.top-pan.y-H/2)};
// long names wrap onto two lines (the node text box is 112px wide); textContent stays the full name
function nodeText(t,name){const sp=[...name.matchAll(/ /g)].map(m=>m.index);if(name.length<=14||!sp.length){t.textContent=name;return}
 const k=sp.reduce((a,b)=>Math.abs(b-name.length/2)<Math.abs(a-name.length/2)?b:a);
 [name.slice(0,k+1),name.slice(k+1)].forEach((part,i)=>{const ts=el('tspan',{x:68,y:i?47:30});ts.textContent=part;t.append(ts)})}
let armed=null,ptr=null; // armed: node id waiting for a second tap (tap port, tap target). ptr: the one active pointer gesture
function draw(){const fa=document.activeElement,fn=fa&&fa.closest&&fa.closest('#ng g.node'),fid=fn?+fn.dataset.id:null,fe=fa&&fa.classList&&fa.classList.contains('ehit')?fa.dataset.a+'>'+fa.dataset.b:null;$('#vp').setAttribute('transform',`translate(${pan.x},${pan.y})`);const eg=$('#eg'),ng=$('#ng');eg.innerHTML='';ng.innerHTML='';
 g.edges.forEach(ed=>{const a=N(ed.a),b=N(ed.b);if(!a||!b)return;const d=ep(a,b),hit=el('path',{class:'ehit',d,'data-a':ed.a,'data-b':ed.b,role:'button',tabindex:-1,'aria-label':edgeAria(ed),'aria-pressed':String(!!(sel&&sel.e==ed))}),p=el('path',{class:'edge'+(sel&&sel.e==ed?' sel':'')+(fbEdge(ed)?' fb':'')+(fbPulse&&fbEdge(ed)?' pulse':''),d});
  hit.onpointerdown=ev=>{if(!ev.isPrimary||ev.button)return;ev.stopPropagation();dropKbFocus();armed=null;sel={e:ed};draw()};hit.onfocus=()=>{kbEdge=ed.a+'>'+ed.b;eg.querySelectorAll('.ehit').forEach(x=>x.setAttribute('tabindex',x===hit?'0':'-1'))};hit.onkeydown=ev=>edgeKey(ev,ed);eg.append(hit,p)});
  syncEdgeTab();
 if(armed&&!N(armed))armed=null;
 if(!armed)armedBy='ptr';const rid=N(kbId)?kbId:(g.nodes[0]&&g.nodes[0].id);
 g.nodes.forEach(n=>{const gr=el('g',{class:'node'+(sel&&sel.n==n?' sel':'')+(armed==n.id?' armed':'')+fbNode(n.id),transform:`translate(${n.x},${n.y})`,'data-id':n.id,tabindex:n.id==rid?0:-1,role:'button','aria-label':nodeAria(n)});gr.onfocus=()=>{kbId=n.id;ng.querySelectorAll('g.node').forEach(x=>x.setAttribute('tabindex',x===gr?'0':'-1'))};gr.onkeydown=e=>nodeKey(e,n);gr.append(el('rect',{width:W,height:H,rx:12}));
  const ic=el('svg',{x:14,y:14,width:40,height:40,viewBox:ICON_VB,'aria-hidden':'true'});ic.innerHTML=(ICON[n.t]||ICON.client)();const t2=el('text',{x:68,y:39});nodeText(t2,cname(n.t));gr.append(ic,t2);
  const ph=el('circle',{class:'porthit',cx:W,cy:H/2,r:14}),pt=el('circle',{class:'port',cx:W,cy:H/2,r:6});ph.onpointerdown=ev=>{if(!ev.isPrimary||ev.button)return;ev.stopPropagation();dropKbFocus();startLink(n,ev)};gr.append(ph,pt);
  gr.onpointerdown=ev=>{if(!ev.isPrimary||ev.button)return;ev.stopPropagation();dropKbFocus();sel={n};drag(n,ev);draw()};ng.append(gr)});
 $('#armNote').hidden=!armed;if(armed)$('#armNote').textContent=armedBy=='key'?`Connecting from ${nodeLabel(N(armed))}: arrow keys choose a part, Enter connects, Escape cancels`:'Tap another part to connect';
 if(fid!=null){const e=nodeEl(fid);if(e)e.focus({preventScroll:true})}
 else if(fe){const e=edgeEl(fe);if(e)e.focus({preventScroll:true})}
 syncDel();syncEmpty();if(typeof Onboarding!='undefined')Onboarding.tick()}
// ---------- W1-8 canvas feedback after Check ----------
// fb: the last Check's rules, while its outlines are shown. View-only state: never saved, never in undo history.
// pick: the row whose button was activated (only that rule's targets are outlined), or null (every failing rule).
let fb=null,fbPulse=false,fbTimer=0;
function fbShown(){if(!fb||!lastRes||lastRes.stale)return null;const s=fb.s;
  if(fb.pick!=null){const r=fb.rs[fb.pick];return r&&!r.ok?ruleTargets(r,g,s):null}
  return failingTargets(fb.rs,g,s)}
function fbNode(id){const t=fbShown();if(!t||!t.nodes.includes(id))return'';return' fb'+(t.need.includes(id)?' need-edge':'')+(fbPulse?' pulse':'')}
function fbEdge(e){const t=fbShown();return !!t&&t.edges.some(z=>z.a==e.a&&z.b==e.b)}
function clearFeedback(){if(!fb)return;fb=null;fbPulse=false;clearTimeout(fbTimer);draw();
  // the ❌ row buttons only make sense while the outlines can be shown; unwrap them without rebuilding the panel
  document.querySelectorAll('#sideBody button.rulego').forEach(b=>{const sp=b.querySelector('.sr:last-child');if(sp&&/Show on canvas/.test(sp.textContent))sp.remove();b.replaceWith(...b.childNodes)});document.querySelectorAll('#sideBody .rule.picked').forEach(r=>r.classList.remove('picked'))}
function focusRule(i){if(!fb||!lastRes||lastRes.stale){announce('Press Check design to see which parts a failing check refers to.');return}
  const r=fb.rs[i];if(!r||r.ok)return;fb.pick=i;const t=ruleTargets(r,g,fb.s);
  const first=t.nodes.map(N).find(Boolean);if(first)reveal(first);
  fbPulse=true;draw();clearTimeout(fbTimer);fbTimer=setTimeout(()=>{fbPulse=false;draw()},1600);
  const closedDrawer=narrow()&&document.body.getAttribute('data-drawer')=='side';if(closedDrawer)setDrawer('');
  document.querySelectorAll('#sideBody .rulego').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.i==i)));document.querySelectorAll('#sideBody .rule').forEach(x=>x.classList.toggle('picked',!!x.querySelector('.rulego[data-i="'+i+'"]')));
  // on phones the Panel drawer closes so the canvas shows: focus goes to the highlighted part (or the Panel button if nothing is highlighted)
  if(closedDrawer){if(first&&nodeEl(first.id))focusNode(first.id);else $('#btnPanel').focus({preventScroll:true})}
  else{const b=document.querySelector('#sideBody .rulego[data-i="'+i+'"]');if(b)b.focus({preventScroll:true})}
  const names=t.nodes.map(N).filter(Boolean).map(nodeLabel),en=t.edges.length;
  let m=`${r.label}: `;
  m+=names.length?`highlighted ${names.join(', ')}`:'nothing on the canvas matches yet';
  if(en)m+=`${names.length?', and ':''}${plural(en,'arrow')}`;
  if(t.missing.length)m+=`. Missing: ${t.missing.join(', ')}`;
  announce(m+'.')}
// ---------- empty canvas + progressive tip (W1-10) ----------
// card: no nodes yet (and the tour is not talking). pill: step 1 until the first arrow, then the pan / Delete tips for 8 s, then gone for good (ui.tipDone).
const TIP_A='Drag a part onto the canvas, then drag from its orange dot to another part to connect them.',TIP_B='Click a part to learn about it. Delete removes the selection (on touch, tap the Delete button). Drag the background to pan.';
let tipSeenA=false,tipTimer=0,tipPrevEdges=0;
const firstPart=()=>curTrack==='frontend'?['browser-client','Browser']:['client','Client'];
function syncEmpty(){const card=$('#emptyState'),tip=$('#tip');if(!card||!tip)return;
 const show=!g.nodes.length&&!(typeof Onboarding!='undefined'&&Onboarding.active);card.hidden=!show;
 if(show){const [t,n]=firstPart();$('#esText').textContent='Your canvas is empty. Drag a part from the palette, or start with one click.';$('#esAdd').textContent='Add '+n;$('#esAdd').dataset.t=t}
 const done=STORE.get('ui.tipDone')=='1',e=g.edges.length;let txt='';
 if(!done&&!show){
  if(!e){txt=TIP_A;tipSeenA=true;clearTimeout(tipTimer);tipTimer=0}
  else if(!tipSeenA)STORE.set('ui.tipDone','1');
  else{txt=TIP_B;if(!tipTimer&&!tipPrevEdges)tipTimer=setTimeout(()=>{STORE.set('ui.tipDone','1');tipTimer=0;tip.hidden=true},8000)}}
 tipPrevEdges=e;tip.textContent=txt;tip.hidden=!txt}
function addFirstPart(){const wr=$('#wrap').getBoundingClientRect();return addNode($('#esAdd').dataset.t,Math.round(Math.max(40,wr.width*.2)-pan.x),Math.round(wr.height/2-H/2)-pan.y)}
const ctr=n=>({x:n.x+W/2,y:n.y+H/2});
// ---------- keyboard canvas (W5-1): focusable parts, arrow-key moves, connect mode, announcements ----------
// announce(): one visually hidden role=status region (#sr) for everything the pointer shows visually
function announce(m){const e=$('#sr');if(!e)return;e.textContent='';setTimeout(()=>{e.textContent=m},30)}
const nodeEl=id=>document.querySelector('#ng g.node[data-id="'+id+'"]');
function dropKbFocus(){const a=document.activeElement;if(a&&a.closest&&a.closest('#ng,#eg'))a.blur()}
// Week 1 carry-over: arrows are keyboard-focusable too. One Tab stop for all arrows (roving tabindex), placed before the parts.
// ←/→ move between arrows, ↓/↑ go to the arrow's target/source part, Enter selects the arrow (Delete removes it), Escape leaves.
let kbEdge=null;
const edgeKeyOf=e=>e.a+'>'+e.b;
const edgeEl=k=>[...document.querySelectorAll('#eg .ehit')].find(x=>x.dataset.a+'>'+x.dataset.b==k)||null;
function edgeAria(e){const a=N(e.a),b=N(e.b);return'Connection '+(a?nodeLabel(a):'?')+' to '+(b?nodeLabel(b):'?')}
function syncEdgeTab(){const hs=[...document.querySelectorAll('#eg .ehit')];if(!hs.length){kbEdge=null;return}
  if(!hs.some(x=>x.dataset.a+'>'+x.dataset.b==kbEdge))kbEdge=hs[0].dataset.a+'>'+hs[0].dataset.b;hs.forEach(x=>x.setAttribute('tabindex',x.dataset.a+'>'+x.dataset.b==kbEdge?'0':'-1'))}
function focusEdge(k){const e=edgeEl(k);if(!e)return;kbEdge=k;e.focus({preventScroll:true})}
function edgeKey(ev,ed){if(ev.ctrlKey||ev.metaKey||ev.altKey)return;const k=ev.key,stop=()=>{ev.preventDefault();ev.stopPropagation()};
  const hs=[...document.querySelectorAll('#eg .ehit')],i=hs.findIndex(x=>x.dataset.a==ed.a&&x.dataset.b==ed.b),A=N(ed.a),B=N(ed.b),lab=A&&B?nodeLabel(A)+' to '+nodeLabel(B):'';
  if(k=='ArrowRight'||k=='ArrowLeft'||k=='ArrowDown'||k=='ArrowUp'){stop();
    if(k=='ArrowRight'||k=='ArrowLeft'){const n=hs[(i+(k=='ArrowRight'?1:-1)+hs.length)%hs.length];if(n){focusEdge(n.dataset.a+'>'+n.dataset.b);announce(n.getAttribute('aria-label')+'.')}return}
    const t=k=='ArrowDown'?B:A;if(t){focusNode(t.id);announce(nodeAria(t)+'.')}return}
  if(k=='Enter'||k==' '){stop();sel={e:ed};draw();focusEdge(edgeKeyOf(ed));announce('Selected connection '+lab+'. Delete removes it.');return}
  if(k=='Delete'||k=='Backspace'){stop();g.edges=g.edges.filter(z=>z!=ed);if(sel&&sel.e==ed)sel=null;draw();renderSide();touch();
    const hs2=[...document.querySelectorAll('#eg .ehit')];if(hs2.length){const n=hs2[Math.min(i,hs2.length-1)];focusEdge(n.dataset.a+'>'+n.dataset.b);announce('Connection removed: '+lab+'. Focus is on '+n.getAttribute('aria-label')+'.')}
    else{const f=g.nodes[0];if(f)focusNode(f.id);announce('Connection removed: '+lab+'. No connections left.')}return}
  if(k=='Escape'){stop();sel=null;draw();focusEdge(edgeKeyOf(ed))}}

function nodeLabel(n){const same=g.nodes.filter(m=>m.t==n.t);return cname(n.t)+(same.length>1?' '+(same.indexOf(n)+1):'')}
function nodeAria(n){const o=g.edges.filter(e=>e.a==n.id).length,i=g.edges.filter(e=>e.b==n.id).length;return`${nodeLabel(n)}, ${o} outgoing, ${i} incoming connections`+(armed==n.id?', connecting from here':'')}
// nearest part in an arrow direction: distance along the arrow plus twice the sideways offset
function neighbor(id,dir){const a=N(id);if(!a)return null;let best=null,bs=1e9;
 for(const m of g.nodes){if(m===a)continue;const dx=m.x-a.x,dy=m.y-a.y,h=dir=='L'||dir=='R',along=dir=='R'?dx:dir=='L'?-dx:dir=='D'?dy:-dy,across=Math.abs(h?dy:dx);if(along<=0)continue;const sc=along+2*across;if(sc<bs){bs=sc;best=m}}
 return best?best.id:null}
function reveal(n){const w=wrap.clientWidth,h=wrap.clientHeight,sx=n.x+pan.x,sy=n.y+pan.y;let ch=false;
 if(sx<16){pan.x+=16-sx;ch=true}else if(sx+W>w-16){pan.x-=sx+W-(w-16);ch=true}
 if(sy<56){pan.y+=56-sy;ch=true}else if(sy+H>h-16){pan.y-=sy+H-(h-16);ch=true}
 if(ch)draw()}
function focusNode(id){const n=N(id);if(!n)return;kbId=id;reveal(n);const e=nodeEl(id);if(e)e.focus({preventScroll:true})}
const freeAt=(x,y)=>!g.nodes.some(n=>Math.abs(n.x-x)<W+8&&Math.abs(n.y-y)<H+8);
const inView=(x,y)=>x+pan.x>=16&&x+W+pan.x<=wrap.clientWidth-16&&y+pan.y>=56&&y+H+pan.y<=wrap.clientHeight-16;
// Enter on a palette part: beside the focused part (right, below, left, above), else the canvas centre; the grid is the fallback
function addPartKb(t){const a=N(kbId),cand=a?[[a.x+W+48,a.y],[a.x,a.y+H+40],[a.x-W-48,a.y],[a.x,a.y-H-40]]:[[wrap.clientWidth/2-W/2-pan.x,wrap.clientHeight/2-H/2-pan.y]];let at=null;
 for(const [x,y] of cand){const p={x:Math.round(x),y:Math.round(y)};if(freeAt(p.x,p.y)&&inView(p.x,p.y)){at=p;break}}
 const n=at?addNode(t,at.x,at.y):addPart(t);if(narrow())setDrawer('');focusNode(n.id);announce(`${nodeLabel(n)} added. ${plural(g.nodes.length,'part')} on the canvas.`);return n}
function nodeKey(e,n){if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key,dir={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D'}[k],stop=()=>{e.preventDefault();e.stopPropagation()};
 if(dir){stop();if(e.shiftKey){n.x+=dir=='R'?10:dir=='L'?-10:0;n.y+=dir=='D'?10:dir=='U'?-10:0;reveal(n);draw();touch();return}const t=neighbor(n.id,dir);if(t!=null)focusNode(t);return}
 if(k=='Tab'&&armed&&armedBy=='key'){stop();const o=[...g.nodes].sort((a,b)=>a.x-b.x||a.y-b.y),i=o.indexOf(n);focusNode(o[(i+(e.shiftKey?-1:1)+o.length)%o.length].id);return}
 if(k=='Enter'||k==' '){stop();const a=armed&&N(armed);
  if(a&&a!==n){const ok=connect(a.id,n.id);armed=null;draw();focusNode(n.id);announce(ok?`Connected ${nodeLabel(a)} to ${nodeLabel(n)}.`:`${nodeLabel(a)} is already connected to ${nodeLabel(n)}.`);return}
  if(a){cancelLink();draw();announce('Connect mode cancelled.');return}
  sel={n};inspect(n.t,n.id);draw();announce(`${nodeAria(n)}. Details are in the Inspect tab.`);return}
 if(k=='c'||k=='C'){stop();if(armed==n.id){cancelLink();draw();announce('Connect mode cancelled.');return}armed=n.id;armedBy='key';draw();announce(`Connecting from ${nodeLabel(n)}. Arrow keys choose a part, Enter connects, Escape cancels.`);return}
 if(k=='Delete'||k=='Backspace'){stop();let near=null,bd=1e18;for(const m of g.nodes){if(m===n)continue;const d=(m.x-n.x)**2+(m.y-n.y)**2;if(d<bd){bd=d;near=m}}
  const lab=nodeLabel(n);g.edges=g.edges.filter(z=>z.a!=n.id&&z.b!=n.id);g.nodes=g.nodes.filter(m=>m!==n);sel=null;if(armed==n.id)armed=null;if(inspectId==n.id)inspectId=null;kbId=near?near.id:null;
  draw();renderSide();touch();
  if(near){focusNode(near.id);announce(`${lab} removed. Focus is on ${nodeLabel(near)}.`)}else{const b=$('#esAdd');(b&&!b.closest('[hidden]')?b:$('#pal .pi[tabindex="0"]')).focus();announce(`${lab} removed. The canvas is empty.`)}return}
 if(k=='Escape'&&armed){stop();cancelLink();draw();announce('Connect mode cancelled.')}}
$('#pal').addEventListener('keydown',e=>{const t=e.target;if(!t.classList||!t.classList.contains('pi'))return;const it=[...document.querySelectorAll('#pal .pi')];let i=it.indexOf(t);const k=e.key;
 if(k=='ArrowDown'||k=='ArrowRight')i++;else if(k=='ArrowUp'||k=='ArrowLeft')i--;else if(k=='Home')i=0;else if(k=='End')i=it.length-1;else return;
 e.preventDefault();it[Math.max(0,Math.min(it.length-1,i))].focus()});
function edgePt(n,to){const c=ctr(n),dx=to.x-c.x,dy=to.y-c.y,s=Math.min(Math.abs((W/2+4)/(dx||1e-9)),Math.abs((H/2+4)/(dy||1e-9)));return{x:c.x+dx*s,y:c.y+dy*s}}
function ep(a,b){const p=edgePt(a,ctr(b)),q=edgePt(b,ctr(a));return`M${p.x},${p.y}L${q.x},${q.y}`}
// One interaction model for mouse, touch and pen. Pointer capture sits on #cv (draw() rebuilds the nodes, so they cannot hold it).
function endGesture(){if(ptr){ptr.stop();ptr=null}}
function gesture(ev,move,end){endGesture();const id=ev.pointerId;try{svg.setPointerCapture(id)}catch(e){}
 const done=(e,cancelled)=>{endGesture();try{svg.releasePointerCapture(id)}catch(_){}end(e,cancelled)};
 const mv=e=>{if(e.pointerId!==id)return;if(e.pointerType=='mouse'&&!e.buttons){done(e,false);return}move(e)},up=e=>{if(e.pointerId===id)done(e,false)},cn=e=>{if(e.pointerId===id)done(e,true)};
 addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',cn);
 ptr={stop(){removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',cn)}}}
const slopOf=ev=>ev.pointerType=='mouse'?3:10;
function drag(n,ev){const sx=ev.clientX-n.x,sy=ev.clientY-n.y,x0=ev.clientX,y0=ev.clientY,slop=slopOf(ev);let moved=false;
 gesture(ev,e=>{if(Math.abs(e.clientX-x0)+Math.abs(e.clientY-y0)>slop)moved=true;if(moved){n.x=e.clientX-sx;n.y=e.clientY-sy;draw()}},
  (e,cancelled)=>{if(moved){touch();return}if(cancelled)return;
   if(armed&&armed!==n.id){connect(armed,n.id);armed=null;draw();return}
   armed=null;inspect(n.t,n.id);draw()})}
function startLink(n,ev){const r=svg.getBoundingClientRect(),tmp=el('path',{class:'edge pending'}),c=ctr(n),x0=ev.clientX,y0=ev.clientY,slop=ev.pointerType=='mouse'?6:12;let moved=false;linking=n;
 gesture(ev,e=>{if(!moved&&Math.hypot(e.clientX-x0,e.clientY-y0)<=slop)return;if(!moved){moved=true;armed=null;$('#eg').append(tmp)}tmp.setAttribute('d',`M${c.x},${c.y}L${e.clientX-r.left-pan.x},${e.clientY-r.top-pan.y}`)},
  (e,cancelled)=>{linking=null;tmp.remove();if(cancelled){draw();return}
   if(!moved){if(armed&&armed!==n.id){connect(armed,n.id);armed=null}else{armed=armed==n.id?null:n.id;armedBy='ptr';if(armed)announce('Tap another part to connect')}draw();return}
   const x=e.clientX-r.left-pan.x,y=e.clientY-r.top-pan.y,t=g.nodes.find(m=>x>=m.x&&x<=m.x+W&&y>=m.y&&y<=m.y+H);if(t&&t!=n)connect(n.id,t.id);draw()})}
svg.onpointerdown=ev=>{if(!ev.isPrimary||ev.button)return;dropKbFocus();sel=null;armed=null;const sx=ev.clientX-pan.x,sy=ev.clientY-pan.y;wrap.classList.add('panning');
 gesture(ev,e=>{pan.x=e.clientX-sx;pan.y=e.clientY-sy;draw()},()=>wrap.classList.remove('panning'));draw()};
function cancelLink(){endGesture();linking=null;armed=null;wrap.classList.remove('panning')}
onkeydown=e=>{if(typeof Reader!='undefined'&&Reader.open){Reader.key(e);return}if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)){if(e.key=='Escape'&&$('#modal')&&$('#modal').classList.contains('on')){e.preventDefault();closeModal()}return}
 if(e.key=='Escape'&&document.body.hasAttribute('data-drawer')&&!$('#modal').classList.contains('on')){setDrawer('');return}
 if(e.key=='Escape'){if(armed&&armedBy=='key')announce('Connect mode cancelled.');if(linking||armed)cancelLink();closeModal();sel=null;draw();return}
 if($('#modal').classList.contains('on'))return;
 if((e.ctrlKey||e.metaKey)&&!e.altKey){const k=e.key.toLowerCase();if(e.key=='Enter'){e.preventDefault();doCheck();return}if(k=='z'){e.preventDefault();e.shiftKey?Hist.redo():Hist.undo();return}if(k=='y'&&!e.metaKey){e.preventDefault();Hist.redo();return}}
 if((e.key=='Delete'||e.key=='Backspace')&&sel&&!(e.target.closest&&e.target.closest('button,a,summary'))){e.preventDefault();deleteSelection()}};
// replaceGraph: the user replaced the canvas (Clear, Reset, Load, Import). setGraph: the app swapped it (open scenario, test hook).
function replaceGraph(x){setGraph(x,true);touch()}
function setGraph(x,keepHist){fb=null;fbPulse=false;armed=null;kbId=null;const hadI=inspectId!=null;inspectId=null;g=JSON.parse(JSON.stringify(x||{nodes:[],edges:[]}));nid=Math.max(0,...g.nodes.map(n=>n.id))+1;sel=null;pan={x:0,y:0};if(!keepHist)Hist.reset();draw();if(hadI&&tab=='inspect'&&!inspectC)renderSide()}
// ---------- side panel ----------
function setTab(t){tab=t;document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t==t));renderSide()}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>setTab(b.dataset.t));
function inspect(t,id){inspectT=t;inspectId=id==null?null:id;inspectC=null;setTab('inspect')}
let inspectC=null;function showConcept(id){if(!Concepts.get(id))return;inspectC=id;if(typeof Viewed!=='undefined')Viewed.add(id);setTab('inspect');const sb=$('#sideBody');if(sb)sb.scrollTop=0}
function linksHTML(ls){ls=safeLinks(ls);return ls.length?`<h3>Further reading</h3><ul class=req>${ls.map(l=>`<li><a href="${esc(l.url)}" target=_blank rel="noopener noreferrer">${esc(l.label)}</a></li>`).join('')}</ul>`:''}
function affiliateHTML(ctx){const A=(CONFIG.AFFILIATES||[]).map((a,i)=>({...a,i})).filter(a=>a&&a.name&&typeof a.url=='string'&&/^https:\/\//i.test(a.url));if(!A.length)return'';
 return`<div class=aff data-ctx="${ctx}"><div class=affh>Recommended resources <span class="chip chip-ink">Affiliate link</span></div>${A.map(a=>`<a class=affi href="${esc(a.url)}" target=_blank rel="sponsored noopener noreferrer" data-act="affiliate" data-i="${a.i}" data-ctx="${esc(ctx)}"><b>${esc(a.name)}</b>${a.blurb?`<span>${esc(a.blurb)}</span>`:''}<em class="chip chip-ink">Affiliate link</em></a>`).join('')}<div class=affnote>Affiliate links: SysDraw may earn a commission if you buy through them, at no extra cost to you.</div></div>`}
// the Learn card starts collapsed and keeps the user's last choice
function setLearnOpen(on){const v=on?'1':'0';if(STORE.get('ui.learnOpen')!==v)STORE.set('ui.learnOpen',v)}
function learnHTML(s){const L=s.learn||{},cs=(L.concepts||[]).map(id=>Concepts.get(id)).filter(Boolean),links=linksHTML(L.links),aff=affiliateHTML('learn');if(!cs.length&&!links&&!aff)return'';
 return`<details class=learn${STORE.get('ui.learnOpen')=='1'?' open':''} data-toggle="learnOpen"><summary>${ui('books')}Read first (optional) · <span class=mut>${cs.length?cs.length+' concept'+(cs.length>1?'s':''):''}</span></summary>${cs.map(c=>`<div class=lcard role=button tabindex=0 data-keys=clickOnKey data-act="openTopic" data-id="${esc(c.id)}"><b>${esc(c.title)}</b><span>${esc(c.summary)}</span></div>`).join('')}${links}${aff}</details>`}
const chip=(t,no)=>`<span class="chip${no?' chip-no':''}">${iconSVG(t,22)}${cname(t)}</span>`;
// Inspect → Connections: the same list serves keyboard, screen-reader and touch users (no drag needed to add or remove an arrow)
function connsHTML(){const n=N(inspectId);if(!n)return'';const outs=g.edges.filter(e=>e.a==n.id),ins=g.edges.filter(e=>e.b==n.id);
 const row=(e,o)=>{const m=N(o?e.b:e.a);if(!m)return'';const lab=nodeLabel(m),txt=o?`${nodeLabel(n)} to ${lab}`:`${lab} to ${nodeLabel(n)}`;return`<li><span>${o?'Sends to':'Receives from'} <b>${esc(lab)}</b></span><button type=button class=cx data-a="${e.a}" data-b="${e.b}" aria-label="Remove connection ${esc(txt)}">${ui('close')}</button></li>`};
 const opts=g.nodes.filter(m=>m!==n&&!outs.some(e=>e.b==m.id));
 return`<h3 id=cnH tabindex=-1>Connections of ${esc(nodeLabel(n))}</h3>`+(outs.length||ins.length?`<ul class=conns aria-labelledby=cnH>${outs.map(e=>row(e,1)).join('')}${ins.map(e=>row(e,0)).join('')}</ul>`:'<p class=mut>No connections yet.</p>')
  +(opts.length?`<div class=addconn><label for=acSel>Add connection to</label><select id=acSel>${opts.map(m=>`<option value="${m.id}">${esc(nodeLabel(m))}</option>`).join('')}</select><button type=button id=acBtn>Add connection</button></div>`:'')}
$('#sideBody').addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.cx,#acBtn');if(!t)return;
 if(t.id=='acBtn'){const n=N(inspectId),m=N(+$('#acSel').value);if(!n||!m)return;const ok=connect(n.id,m.id);announce(ok?`Connected ${nodeLabel(n)} to ${nodeLabel(m)}.`:`${nodeLabel(n)} is already connected to ${nodeLabel(m)}.`);const s=$('#acSel');(s||$('#cnH')).focus();return}
 const a=+t.dataset.a,b=+t.dataset.b,A=N(a),B=N(b);g.edges=g.edges.filter(z=>!(z.a==a&&z.b==b));if(sel&&sel.e&&sel.e.a==a&&sel.e.b==b)sel=null;draw();touch();renderSide();
 if(A&&B)announce(`Connection removed: ${nodeLabel(A)} to ${nodeLabel(B)}.`);($('#sideBody .cx')||$('#acSel')||$('#cnH')).focus()});
// Remove the selected part (and its arrows) or the selected arrow. Shared by the Delete key and the touch-reachable Delete button (#delSel, Inspect #insDel).
function deleteSelection(){if(!sel||!(sel.n||sel.e))return false;let msg;
 if(sel.n){const n=sel.n,lab=nodeLabel(n);g.edges=g.edges.filter(z=>z.a!=n.id&&z.b!=n.id);g.nodes=g.nodes.filter(m=>m!=n);msg=`${lab} removed.`}
 else{const A=N(sel.e.a),B=N(sel.e.b);g.edges=g.edges.filter(z=>z!=sel.e);msg=A&&B?`Connection removed: ${nodeLabel(A)} to ${nodeLabel(B)}.`:'Connection removed.'}
 sel=null;draw();renderSide();touch();announce(msg);return true}
function syncDel(){const d=$('#delSel');if(!d)return;const has=!!(sel&&(sel.n||sel.e));d.hidden=!has;if(!has)return;
 d.innerHTML=ui('trash')+'Delete';d.setAttribute('aria-label',sel.n?`Delete ${nodeLabel(sel.n)}`:'Delete the selected arrow')}
$('#delSel').addEventListener('click',deleteSelection);
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#insDel'))deleteSelection()});
function renderSide(){const b=$('#sideBody');b.classList.toggle('paper',tab=='inspect');
 if(tab=='inspect'){if(inspectC){b.innerHTML=(inspectT?`<p><button data-act="inspectBack">← ${esc(C[inspectT][1])}</button></p>`:'')+conceptCard(Concepts.get(inspectC));return}
  if(!inspectT){b.innerHTML='<p class=mut>Click any component (on the canvas or in the palette) to learn about it.</p>';return}const c=C[inspectT];
  const cc=Concepts.forComponent(inspectT),del=sel&&sel.n&&sel.n.t==inspectT?'<p><button type=button id=insDel class="dng" aria-label="Delete '+esc(nodeLabel(sel.n))+'">'+ui('trash')+'Delete this part</button></p><p class=mut>On a keyboard you can also press Delete. Undo brings it back.</p>':'';
  b.innerHTML=`<div style="text-align:center">${iconSVG(inspectT,64)}</div><h2>${c[1]}</h2><p>${c[2]}</p>`+del+(cc?conceptCard(cc):`<h3>When to use</h3><p>${c[3]}</p><h3>Trade-offs</h3><p>${c[4]}</p>`)+connsHTML();return}
 if(!cur){b.innerHTML=`<h2>Free build</h2><p>Free build: no scenario and no XP. Check design runs 4 basic checks (entry, database, monitoring, everything wired).</p><button class=pri data-act="showCampaign">${ui('map')}Open the campaign</button> <button data-act="startDaily">${ui('calendar')}Daily challenge</button>${hintsHTML()}${resultHTML()}${lastRes?shareRowHTML(null):''}`;return}
 const s=cur,isD=dailyScenario()&&dailyScenario().id==s.id;
 b.innerHTML=`<div><span class="chip ${TIER_CHIP[s.tier]}">${s.tier}</span>${s.type=='incident'?'<span class="chip chip-ink">'+ui('siren')+'Incident</span>':''}${isD?'<span class="chip chip-sunk">'+ui('calendar')+'Today\'s daily · +75 XP bonus</span>':''}</div>
 <h2>${esc(s.title)}</h2>${castIntroHTML(s)}${briefHTML(s)}
 <h3>Requirements</h3>${checklistHTML(s)}${tipsHTML()}${learnHTML(s)}
 ${s.stats&&Object.keys(s.stats).length?`<h3>Targets</h3><div class=stats>${Object.entries(s.stats).map(([k,v])=>`<div class=stat><small>${k.replace('ReadWrite','Read : Write')}</small><b>${esc(v)}</b></div>`).join('')}</div>`:''}
 ${(s.required||[]).length?`<h3>Must use</h3><div class=chips>${s.required.map(t=>chip(t)).join('')}</div>`:''}
 ${(s.forbidden||[]).length?`<h3>Forbidden</h3><div class=chips>${s.forbidden.map(([t])=>chip(t,1)).join('')}</div>`:''}
 ${(s.reqs||[]).length?`<details class=notes><summary>What the client asked for <span class=mut>${s.reqs.length}</span></summary><ul class=req>${s.reqs.map(r=>`<li>${esc(r)}</li>`).join('')}</ul></details>`:''}
 <p class=mut style="margin-top:12px">Reward: up to <b>${Math.round((s.custom?80:TIER_XP[s.tier])*1.25)+30} XP</b> · Best: ${starStr((P.best[s.id]||{}).stars||0)}</p>${resultTail()}`}
function soonToast(t){toast(ui('barrier')+'Coming soon',t+' scenarios are on the way.')}
const starStr=n=>[1,2,3].map(i=>`<span class="${i<=n?'':'off'}">${ui(i<=n?'starfill':'star')}</span>`).join('');
// microcopy #2/#3: say what the number means and what to do next
function scoreLine(r){const n=r.rs.length,ok=r.rs.filter(x=>x.ok).length,cap=r.capped?` Capped at ${r.stars}★ until “${esc(r.capped)}” passes.`:'';
 if(ok==n)return`All ${plural(n,'check')} pass.`;
 if(r.stars>0)return`${ok} of ${n} checks pass. Fix the rest for 3★.${cap}`;
 const need=Math.max(1,Math.ceil(.6*n)-ok);
 return r.capped?`${ok} of ${n} checks pass.${cap}`:`Pass ${plural(need,'more check')} to earn your first star.`}
// microcopy #4/#5: partial credit is named as partial
function checkToast(r){const f=r.rs.filter(x=>!x.ok).length,xp=r.award.total?`+${r.award.total} XP`:r.stars==3?'No new XP. You already hold the top score here.':'No new XP. Beat your best score to earn more.';
 return r.stars==3?[ui('trophy')+'Perfect design!',`${starStr(3)} ${xp}`]:[`${r.stars}★ earned`,`${plural(f,'check')} still failing. ${xp}`]}
// One row per graded rule, in grading order. Before the first Check every row is ☐; after it ✅ / ❌.
// W1-8: after a Check, a failing row's label is a button that shows the row's parts on the canvas
const ruleRow=(x,i,state)=>{const show=state=='fail'&&!!fb,lab=`<span class=sr>${state=='ok'?'Passing: ':state=='fail'?'Failing: ':'Not checked yet: '}</span>${esc(x.label)}`;
 return`<div class="rule${state=='fail'?' f':state=='todo'?' todo':''}${show&&fb.pick==i?' picked':''}"><span aria-hidden="true">${ui(state=='ok'?'checkcircle':state=='fail'?'xcircle':'box')}</span><div>${show?`<button type=button class="ghost rulego" data-act="focusRule" data-i="${i}" aria-pressed="${fb.pick==i}">${lab}<span class=sr>. Show on canvas</span></button>`:lab}${state=='fail'?(revealed.has(x.label)?`<div class=h>${ui('bulb')}${esc(x.hint)}</div>`:`<div><button data-act="revealHint" data-i="${i}">${ui('bulb')}Reveal hint</button></div>`):state=='todo'&&revealed.has(x.label)?`<div class=h>${ui('bulb')}${esc(x.hint)}</div>`:''}</div></div>`};
function checklistHTML(s){const r=lastRes;
 if(!r){const live=grade(s,g).rs;return`<div class=checklist>${live.map((x,i)=>ruleRow(x,i,'todo')).join('')}</div><p class=mut id=chkNote>${plural(live.length,'check')} grade your design. Press <b>Check design</b> to see which pass.</p>`}
 return`<div class=res><div class=stars>${starStr(r.stars)}</div><div class=score>${scoreLine(r)}</div>${xpLine(r)}<p class="mut stale" id=stale${r.stale?'':' hidden'}>Edited since your last Check. Press <b>Check design</b> to refresh.</p></div>${shareRowHTML(s)}<div class=checklist>${r.rs.map((x,i)=>ruleRow(x,i,x.ok?'ok':'fail')).join('')}</div>`}
const xpLine=r=>r.award&&r.award.total?`<div class=xpgain>+${r.award.gained} XP${r.award.bonus?` · +${r.award.bonus} daily bonus`:''}${r.noHints&&r.stars?' · '+ui('brain')+'no-hint bonus':''}</div>`:'';
// W3-3 story bridge: each scenario names a story (storyId) and carries a one-line cast intro.
// Stories stay lazy: the link checks the small eager index (Stories.has) and the reader loads data/stories.js when it opens.
function storyFor(s){if(!s||s.custom)return null;
 if(s.storyId&&Stories.has(s.storyId))return s.storyId;
 for(const id of (s.learn&&s.learn.concepts)||[])if(Stories.has(id))return id;
 return null}
const castIntroHTML=s=>s.castIntro?`<p class=castintro>${esc(s.castIntro)}</p>`:'';
function storyLinkHTML(s){if(!storiesUI())return'';const id=lastRes&&storyFor(s);if(!id)return'';const c=Concepts.get(id);
 return`<p class=storylink><button type=button id=readStory data-story="${esc(id)}" data-act="readStory" data-id="${esc(id)}">${ui('cup')}<span>Read the story <span aria-hidden=true>→</span></span>${c?'<small>'+esc(c.title)+'</small>':''}</button></p>`}
// W4-3 share card: after a Check, next to "Read the story" when that link is shown
function shareRowHTML(s){if(!lastRes)return'';const st=s?storyLinkHTML(s):'';const b=`<button type=button id=shareRes data-act="shareCard">${ui('download')}Share card</button>`;
 return st?st.replace('</p>',b+'</p>'):`<p class=storylink>${b}</p>`}
function readScenarioStory(id){if(!Concepts.get(id))return;Reader.fromScenario=true;openReader(id,'story')}
// below the list: model answer, next scenario, affiliate slot
function resultTail(){const r=lastRes;if(!r)return'';let h='';
 if(cur&&r.stars>0){const canModel=isPro()||cur.custom||CONFIG.FREE.modelAnswerTiers.includes(cur.tier);
  h+=`<h3>Model answer</h3>`+(canModel?`<div class=model>${esc(cur.model||'—')}</div>`:`<div class=locked>${ui('lock')}Model answers for ${cur.tier} scenarios are a Pro feature.<br><button class=pri style="margin-top:8px" data-act="showPricing">Unlock with Pro</button></div>`);
  const nx=nextScenario();if(nx)h+=`<p><button class=pri data-act="openScenario" data-id="${esc(nx.id)}">Next: ${esc(nx.title)} →</button></p>`}
 if(cur)h+=affiliateHTML('results');return h}
// free build has no checklist, so it keeps the Review block
function resultHTML(){if(!lastRes)return'';const r=lastRes;
 return`<h3>Review</h3><div class=res><div class=stars>${starStr(r.stars)}</div><div class=score>${scoreLine(r)}</div>${xpLine(r)}<p class="mut stale" id=stale${r.stale?'':' hidden'}>Edited since your last Check. Press <b>Check design</b> to refresh.</p>${r.rs.map((x,i)=>ruleRow(x,i,x.ok?'ok':'fail')).join('')}</div>`}
function nextScenario(){const list=typeof campaignScenarios==='function'?campaignScenarios():SCENARIOS;const i=list.indexOf(cur);return i>=0?list.slice(i+1).find(playable):null}
// ---------- scenario flow ----------
function lockWhy(s){const list=scenarioList(s.track||'backend'),i=list.indexOf(s),prev=list[i-1];
 if(!prev)return 'Solve the previous scenario to unlock this one.';
 return prev.tier!=s.tier?`Solve 60% of the ${prev.tier} scenarios first.`:`Solve “${esc(prev.title)}” first.`}
function openScenario(id,opts){const s=findS(id);if(!s)return false;
 if(s.track&&typeof setTrack==='function'&&s.track!==curTrack)setTrack(s.track,{keepScenario:true});
 if(!s.custom&&!isLive(s)){soonToast(s.tier);return false}
 if(proLocked(s)){showPricing(`"${s.title}" is a Pro scenario`);return false}
 if(!(opts&&opts.fromLanding)&&!playable(s)){toast(ui('lock')+'Locked',lockWhy(s));return false}
 flushAutosave();cur=s;attemptHints=0;revealed=new Set();tipsShown=0;lastRes=null;closeModal();track('scenario_start',{id:s.id,tier:s.tier,type:s.type});
 setGraph(storedGraph('draft.'+s.id)||storedGraph('design.'+s.id)||s.start);
 $('#banner').style.display=s.type=='incident'?'block':'none';$('#banner').innerHTML=s.type=='incident'?ui('siren')+'Incident: fix the existing (broken) design':'';
 if(!s.custom)STORE.set('ui.lastScenario',s.id); // D8-5: re-entering the app reopens this one (additive key, no schema change)
 updateHeader();setTab('brief');if(narrow()&&!(opts&&opts.quiet))setDrawer('side');return true}
function freeBuild(){flushAutosave();cur=null;lastRes=null;tipsShown=0;revealed=new Set();attemptHints=0;const d=storedGraph('draft.free');if(d)setGraph(d);$('#banner').style.display='none';updateHeader();setTab('brief')}
function startDaily(){const d=dailyScenario();if(d)openScenario(d.id)}
// the Check result goes to screen readers as one sentence plus the first failing checks
function announceCheck(r){const d=document.createElement('div');d.innerHTML=scoreLine(r);const fails=r.rs.filter(x=>!x.ok).map(x=>x.label);
 announce(`Check result: ${r.stars} of 3 stars. ${d.textContent}`+(fails.length?` Not yet: ${fails.slice(0,3).join('; ')}${fails.length>3?`; and ${fails.length-3} more`:''}.`:''))}
function doCheck(){const s=cur||{rules:['entry','db','mon','conn'],required:[],forbidden:[]};const r=grade(s,g);r.noHints=attemptHints==0;
 touchStreak('check');// W4-5: every Check run counts, also in free build and with 0 stars
 trackOnce('firstCheck','first_check',{id:cur?cur.id:null,stars:r.stars});
 if(cur){r.award=award(cur,r,r.noHints);if(r.stars>0){track('scenario_complete',{id:cur.id,tier:cur.tier,stars:r.stars,pct:r.pct,xp:r.award.total,noHints:r.noHints});if(r.stars==3)confetti(220);toast(...checkToast(r))}}
 lastRes=r;fb={rs:r.rs,s,pick:null};fbPulse=false;draw();announceCheck(r);updateHeader();setTab('brief');if(narrow()){setDrawer('side');const sb=$('#sideBody'),rs=$('#sideBody .res');if(rs)sb.scrollTop+=rs.getBoundingClientRect().top-sb.getBoundingClientRect().top-6}Onboarding.onCheck();return r}
function revealHint(label){if(revealed.has(label))return;if(!spendHint()){showPricing(`You've used today's ${CONFIG.FREE.hintsPerDay} free hints`);return}attemptHints++;revealed.add(label);updateHeader();renderSide()}
function hintBtn(){const s=cur||{rules:['entry','db','mon','conn'],required:[],forbidden:[]};const r=grade(s,g);const fail=r.rs.filter(x=>!x.ok);
 if(!fail.length){toast(ui('check')+'All checks pass','Press Check design to collect your stars.');return}
 // W3-5: the scenario's tips come first, one per click, then the failing checks' hints
 const tips=scenarioTips();if(tipsShown<tips.length){const k=tipsShown++;toast(ui('bulb')+'Tip '+(k+1)+' of '+tips.length,esc(tips[k]));updateHeader();setTab('brief');return}
 const x=fail.find(x=>!revealed.has(x.label));if(!x){toast(ui('bulb')+'All hints revealed','Every failing check already shows its hint in the Scenario tab.');setTab('brief');return}
 if(!spendHint()){showPricing(`You've used today's ${CONFIG.FREE.hintsPerDay} free hints`);return}attemptHints++;revealed.add(x.label);
 toast(ui('bulb')+'Hint',esc(x.hint));updateHeader();setTab('brief')}
// W3-5 progressive hints: tips[] (until now only in the ebook) are the first Hint steps. They are free: no hint spent, no-hint bonus kept.
const scenarioTips=()=>cur&&Array.isArray(cur.tips)?cur.tips.filter(t=>typeof t==='string'&&t.trim()):[];
function tipsHTML(){const tips=scenarioTips(),n=Math.min(tipsShown,tips.length);if(!n)return'';
 return '<h3>Tips</h3><div class=tips>'+tips.slice(0,n).map((t,i)=>'<div class="tip"><span aria-hidden="true">'+ui('bulb')+'</span><div><span class=sr>Tip '+(i+1)+' of '+tips.length+': </span>'+esc(t)+'</div></div>').join('')+'</div>'}
// W3-6: optional Hinglish brief. The Standard/Hinglish choice is remembered in ui.briefLang; no brief_hi means no switch and the Standard brief.
const briefLang=()=>STORE.get('ui.briefLang')==='hi'?'hi':'standard';
const hasBriefHi=s=>!!(s&&typeof s.brief_hi==='string'&&s.brief_hi.trim());
function briefHTML(s){const hi=hasBriefHi(s),show=hi&&briefLang()==='hi',sel=show?'hi':'standard';
 const btn=(k,label)=>`<button type=button data-lang="${k}" aria-pressed="${sel===k}" class="ghost${sel===k?' on':''}" data-act="briefLang">${label}</button>`;
 const sw=hi?`<div class="briefsw rdtabs" role=group aria-label="Brief language">${btn('standard','Standard')}${btn('hi','Hinglish')}</div>`:'';
 return sw+`<div class=brief${show?' lang=hi-Latn':''}>${esc(show?s.brief_hi:s.brief)}</div>`}
function setBriefLang(k){if(k!=='standard'&&k!=='hi')return;STORE.set('ui.briefLang',k);renderSide();
 const b=document.querySelector('.briefsw [data-lang="'+k+'"]');if(b)b.focus({preventScroll:true})}
function hintsHTML(){const s=cur||{rules:['entry','db','mon','conn'],required:[],forbidden:[]};const rs=scenarioRules(s).filter(x=>revealed.has(x.label));if(!rs.length||lastRes)return'';
 return`<h3>Hints</h3>`+rs.map(x=>`<div class="rule f"><span>${ui('bulb')}</span><div>${esc(x.label)}<div class=h>${esc(x.hint)}</div></div></div>`).join('')}
// W4-5: the streak counts a solve, a Check run or a story read on the local day
const STREAK_NOTE='Your streak grows on any day you solve a scenario, run a Check or read a story in Story mode.';
const streakLabel=()=>currentStreak()+' day streak. '+STREAK_NOTE;
// ---------- header ----------
function updateHeader(){const L=levelOf(P.xp);$('#lvlRing').style.setProperty('--p',(L.pct*100)+'%');$('#lvlNum').textContent=L.i+1;$('#lvlTitle').textContent=L.title;
 $('#xpTxt').textContent=`${P.xp} XP`+(L.next?` / ${L.next}`:'');$('#xpFill').style.width=(L.pct*100)+'%';$('#streak').innerHTML=ui('flame')+currentStreak();$('#streak').title=streakLabel();
 $('#scTitle').innerHTML=cur?`<b>${esc(cur.title)}</b> · ${cur.tier}`:'Free build';
 const hl=hintsLeft();$('#hintLeft').textContent=hl==Infinity?'':hl;$('#hint').setAttribute('aria-label',hl==Infinity?'Hint, unlimited':'Hint, '+hl+' left');
 document.querySelectorAll('[data-pro]').forEach(b=>b.querySelector('.lk')&&(b.querySelector('.lk').innerHTML=isPro()?'':ui('lock',null,'Pro feature')))}
// ---------- simulate ----------
let simT=null;function toggleSim(){if(simT){clearInterval(simT);simT=null;$('#dg').innerHTML='';$('#sim').innerHTML=ui('play')+'Simulate';return}$('#sim').innerHTML=ui('stop')+'Stop';bump('sims');
 simT=setInterval(()=>{const st=g.nodes.filter(n=>CLI.includes(n.t));(st.length?st:g.nodes.slice(0,1)).forEach(s=>hop(s,0))},700)}
function hop(n,d){if(d>12)return;const out=g.edges.filter(e=>e.a==n.id);if(!out.length)return;const e=out[Math.random()*out.length|0],b=N(e.b);if(!b)return;const p=edgePt(n,ctr(b)),q=edgePt(b,ctr(n)),dot=el('circle',{class:'dot',r:5});$('#dg').append(dot);let t=0;
 (function f(){t+=.04;if(t>=1||!simT){dot.remove();if(simT)hop(b,d+1);return}dot.setAttribute('cx',p.x+(q.x-p.x)*t);dot.setAttribute('cy',p.y+(q.y-p.y)*t);requestAnimationFrame(f)})()}
// ---------- undo / redo ----------
// u = JSON snapshots of {nodes,edges}, last = current state; r = undone states. A new edit clears r. setGraph() starts a fresh history;
// replaceGraph() (Clear, Reset, Load, Import) pushes, so those are undoable too. Pan and selection are not history.
const MOD=/Mac|iPhone|iPad/.test(navigator.platform||'')?'⌘':'Ctrl+';
const Hist={u:[],r:[],cap:100,
 snap(){return JSON.stringify({nodes:g.nodes,edges:g.edges})},
 reset(){this.u=[this.snap()];this.r=[];this.ui()},
 push(){const s=this.snap();if(s===this.u[this.u.length-1])return;this.u.push(s);if(this.u.length>this.cap+1)this.u.shift();this.r=[];this.ui()},
 undo(){if(this.u.length<2)return false;this.r.push(this.u.pop());this.apply(this.u[this.u.length-1]);return true},
 redo(){if(!this.r.length)return false;const s=this.r.pop();this.u.push(s);this.apply(s);return true},
 apply(s){const x=JSON.parse(s);g={nodes:x.nodes,edges:x.edges};nid=Math.max(nid,Math.max(0,...g.nodes.map(n=>n.id))+1);sel=null;draw();touch();this.ui()},
 ui(){const u=$('#undo'),r=$('#redo');if(!u)return;u.disabled=this.u.length<2;r.disabled=!this.r.length;
  u.setAttribute('aria-label',`Undo${u.disabled?' (nothing to undo)':''}, ${MOD}Z`);r.setAttribute('aria-label',`Redo${r.disabled?' (nothing to redo)':''}, ${MOD}Shift+Z`);u.title=`Undo (${MOD}Z)`;r.title=`Redo (${MOD}Shift+Z)`}};
$('#undo').onclick=()=>Hist.undo();$('#redo').onclick=()=>Hist.redo();
// ---------- confirm dialog (Clear, Reset) ----------
function askConfirm(o,onOk){modal(`<h1 id=cfT>${esc(o.title)}</h1><p>${o.body}</p><div class=cfrow><button id=cfCancel>Cancel</button><button id=cfOk class=pri>${esc(o.ok)}</button></div>`,'confirm');
 const m=$('#mbox');m.setAttribute('role','alertdialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-labelledby','cfT');
 $('#cfOk').onclick=()=>{closeModal();onOk()};$('#cfCancel').onclick=closeModal;$('#cfCancel').focus()}
const plural=(n,w)=>`${n} ${w}${n==1?'':'s'}`;
function clearCanvas(){if(!g.nodes.length&&!g.edges.length)return;
 askConfirm({title:'Clear the canvas?',body:`This removes ${plural(g.nodes.length,'component')} and ${plural(g.edges.length,'connection')}. You can undo it with ${MOD}Z. A design you saved with File → Save is not touched.`,ok:'Clear canvas'},()=>replaceGraph())}
// ---------- autosave ----------
// Every structural edit calls touch(); the canvas is written to draft.<scenario> 400 ms later (slot captured now, so a quick
// scenario switch still saves to the right place). Explicit 💾 Save (design.<id>) is separate and untouched.
const AUTOSAVE_MS=400;let asTimer=null,asKey=null;
const draftKey=()=>'draft.'+(cur?cur.id:'free');
const setAsv=(t,ic)=>{const e=$('#asv');if(e)e.innerHTML=(ic?ui(ic):'')+t};
function touch(){clearFeedback();Hist.push();if(lastRes&&!lastRes.stale){lastRes.stale=true;const e=document.getElementById('stale');if(e)e.hidden=false}asKey=draftKey();clearTimeout(asTimer);asTimer=setTimeout(flushAutosave,AUTOSAVE_MS);setAsv('Saving…');if(tab=='inspect'&&inspectId!=null&&!inspectC)renderSide()}
function flushAutosave(){clearTimeout(asTimer);asTimer=null;if(!asKey)return;const k=asKey;asKey=null;
 {const ok=STORE.set(k,JSON.stringify({v:1,at:new Date().toISOString(),graph:{nodes:g.nodes,edges:g.edges}}));setAsv(ok?'Draft saved':'Not saved',ok?'check':'warning')}}
function dropDraft(){clearTimeout(asTimer);asTimer=null;asKey=null;STORE.del(draftKey());setAsv('')}
addEventListener('pagehide',flushAutosave);addEventListener('beforeunload',flushAutosave);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden')flushAutosave();else updateHeader()});// back on the tab: redraw the header, so a streak that lapsed overnight shows 0
addEventListener('pageshow',()=>updateHeader());
// ---------- save / export ----------
const slot=()=>'design.'+(cur?cur.id:'free');
function saveDesign(){if(STORE.set(slot(),JSON.stringify(g)))toast(ui('save')+'Saved','Saved in this browser only. Use Export JSON to keep a copy.');else toast(ui('warning')+'Not saved','This browser blocked or filled its storage. Use File → Export JSON to keep a copy.')}
function loadDesign(){const s=storedGraph(slot());if(s){replaceGraph(s);toast(ui('folder')+'Loaded','Restored your saved design.')}else toast('Nothing saved','No saved design for this scenario yet.')}
function resetDesign(){const base=cur&&cur.start?{nodes:cur.start.nodes,edges:cur.start.edges}:{nodes:[],edges:[]},dirty=Hist.snap()!==JSON.stringify(base),saved=STORE.get(slot())!=null;
 const go=()=>{const old=STORE.get(slot());if(old!=null)STORE.set('backup.reset.'+slot(),old);STORE.del(slot());setGraph(base,true);Hist.push();dropDraft();lastRes=null;revealed=new Set();attemptHints=0;tipsShown=0;renderSide()};
 if(!dirty&&!saved){go();return}
 askConfirm({title:'Reset this scenario?',body:`The canvas goes back to ${cur&&cur.start?'the starting design':'empty'}, discarding your ${plural(g.nodes.length,'component')}${saved?' and your saved copy of this scenario':''}. You can undo the canvas change with ${MOD}Z.`,ok:'Reset scenario'},go)}
function download(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click()}
// ---------- Week 1 carry-over: recover backups ----------
// Lists the copies the app keeps on its own: backup.reset.<slot> (the saved design a Reset replaced), corrupt.<key>.<n>
// (payloads that could not be read and were quarantined) and backup.<v>.<key> (copies taken before a storage migration).
// Read-only listing: nothing here deletes a backup. Restore asks first, copies what it replaces to backup.before-restore.<key>.<n>,
// and writes through the normal stored formats, so saved-design compatibility is unchanged.
const backupSid=t=>{const m=t.match(/^(?:design|draft)\.(.+)$/);return m&&m[1]};
function backupList(){return STORE.keys().filter(k=>/^(backup\.reset\.|corrupt\.|backup\.\d+\.|backup\.before-restore\.)/.test(k)).sort().map(k=>{
  const raw=STORE.get(k);let kind,target,at=null,body=raw;
  if(k.startsWith('corrupt.')){kind='Unreadable data';target=k.slice(8).replace(/\.\d+$/,'');try{const q=JSON.parse(raw);if(q&&typeof q.raw=='string'){body=q.raw;at=q.at||null}}catch(e){}}
  else if(k.startsWith('backup.reset.')){kind='Replaced by Reset';target=k.slice(13)}
  else if(k.startsWith('backup.before-restore.')){kind='Replaced by a restore';target=k.slice(22).replace(/\.\d+$/,'')}
  else{kind='Before an update';target=k.replace(/^backup\.\d+\./,'')}
  let parsed=null;try{parsed=JSON.parse(body)}catch(e){}
  if(!at&&parsed&&typeof parsed.at=='string')at=parsed.at;
  const graph=parsed?cleanGraph(isObj(parsed)&&!('nodes' in parsed)&&isObj(parsed.graph)?parsed.graph:parsed):undefined;
  const isDesign=/^(design|draft)\./.test(target)&&(!backupSid(target)||!!findS(backupSid(target))||backupSid(target)=='free'),isProfile=target==PKEY;
  let what=target;const m=target.match(/^(design|draft)\.(.+)$/);
  if(m){const s=m[2]=='free'?null:findS(m[2]);what=(m[1]=='draft'?'Autosaved draft':'Saved design')+(m[2]=='free'?' of Free build':s?' of “'+s.title+'”':' of '+m[2])}
  else if(isProfile)what='Profile (XP, stars, streak, badges)';
  return{k,kind,target,what,at,body,graph:graph?pureGraph(graph):null,canRestore:!!parsed&&((isDesign&&!!graph)||(isProfile&&isObj(parsed)))}})}
function backupWhen(at){if(!at)return'';const d=new Date(at);return isNaN(d)?'':' · '+d.toLocaleString()}
function showBackups(){const L=backupList();
  modal(`<h1 id=bkT>${ui('folder')}Recover backups</h1><p class=mut>SysDraw keeps copies of saved designs that Reset replaced, data it could not read, and data from before an update. Nothing here is deleted automatically. Download a copy to keep it as a file, or restore it.</p>`+
  (L.length?`<ul class=bklist>${L.map((b,i)=>`<li class=bkrow><div><b>${esc(b.what)}</b><div class=mut>${esc(b.kind)}${esc(backupWhen(b.at))}${b.graph?` · ${plural(b.graph.nodes.length,'part')}, ${plural(b.graph.edges.length,'connection')}`:''}</div></div><div class=bkact><button type=button data-act="backupDownload" data-i="${i}" aria-label="Download ${esc(b.what)}">${ui('download')}Download</button>${b.canRestore?`<button type=button data-act="backupRestore" data-i="${i}" aria-label="Restore ${esc(b.what)}">Restore…</button>`:'<span class=mut>Cannot be restored: download it to inspect</span>'}</div></li>`).join('')}</ul>`:'<p>No backups on this browser yet.</p>'),'backups');
  const m=$('#mbox');m.setAttribute('aria-labelledby','bkT')}
function backupFileName(b){return 'sysdraw-backup-'+b.k.replace(/[^a-z0-9.-]+/gi,'-')+'.json'}
function keepBeforeRestore(target){const cur=STORE.get(target);if(cur==null)return;for(let n=0;n<20;n++){const k='backup.before-restore.'+target+'.'+n;if(STORE.get(k)==null){STORE.set(k,cur);return}}}
function restoreBackup(i){const b=backupList()[i];if(!b||!b.canRestore)return;
  askConfirm({title:'Restore this backup?',body:`${esc(b.what)} will be replaced by this backup. What is there now is kept as another backup first, and no backup is deleted.`,ok:'Restore backup'},()=>{
    keepBeforeRestore(b.target);
    if(b.target==PKEY){STORE.set(PKEY,b.body);location.reload();return}
    STORE.set(b.target,b.body);const m=b.target.match(/^(design|draft)\.(.+)$/),sid=m[2]=='free'?null:m[2];
    if((sid||null)==(cur?cur.id:null)){flushAutosave();replaceGraph(b.graph)}
    closeModal();toast(ui('folder')+'Backup restored',esc(b.what)+(sid&&sid!=(cur?cur.id:null)?' Open that scenario to see it.':''))})}
function downloadBackup(i){const b=backupList()[i];if(!b)return;download(backupFileName(b),new Blob([b.body],{type:'application/json'}))}
// ---------- import (counterpart of exportJSON) ----------
const IMPORT_LIMITS={bytes:1e6,nodes:300,edges:1000,coord:1e5};
function validateDesign(o){const E=[],warn=[];
 if(!o||typeof o!='object'||Array.isArray(o))return{ok:false,errors:['The file must contain a JSON object like {"nodes":[…],"edges":[…]}.'],warnings:warn};
 if(!Array.isArray(o.nodes))E.push('"nodes" must be an array.');if(o.edges!==undefined&&!Array.isArray(o.edges))E.push('"edges" must be an array.');
 if(E.length)return{ok:false,errors:E,warnings:warn};const edges0=o.edges||[];
 if(o.nodes.length>IMPORT_LIMITS.nodes)E.push(`Too many components (${o.nodes.length}; max ${IMPORT_LIMITS.nodes}).`);
 if(edges0.length>IMPORT_LIMITS.edges)E.push(`Too many connections (${edges0.length}; max ${IMPORT_LIMITS.edges}).`);
 if(E.length)return{ok:false,errors:E,warnings:warn};
 const ids=new Set(),nodes=[],edges=[],seen=new Set(),okc=v=>typeof v=='number'&&Number.isFinite(v)&&Math.abs(v)<=IMPORT_LIMITS.coord;
 o.nodes.forEach((n,i)=>{if(!n||typeof n!='object'){E.push(`nodes[${i}] is not an object.`);return}
  if(!Number.isInteger(n.id)||n.id<0)E.push(`nodes[${i}].id must be a non-negative integer.`);else if(ids.has(n.id))E.push(`Duplicate node id ${n.id}.`);
  if(typeof n.t!='string'||!Object.prototype.hasOwnProperty.call(C,n.t))E.push(`nodes[${i}].t ${JSON.stringify(n.t)} is not a known component (${Object.keys(C).join(', ')}).`);
  if(!okc(n.x)||!okc(n.y))E.push(`nodes[${i}] needs numeric x and y within ±${IMPORT_LIMITS.coord}.`);
  ids.add(n.id);nodes.push({id:n.id,t:n.t,x:Math.round(n.x),y:Math.round(n.y)})});
 edges0.forEach((e,i)=>{if(!e||typeof e!='object'){E.push(`edges[${i}] is not an object.`);return}
  if(!ids.has(e.a)||!ids.has(e.b)){E.push(`edges[${i}] references a missing node (${e.a} → ${e.b}).`);return}
  if(e.a===e.b){warn.push(`Dropped self-connection on node ${e.a}.`);return}const k=e.a+'>'+e.b;if(seen.has(k)){warn.push(`Dropped duplicate connection ${k}.`);return}seen.add(k);edges.push({a:e.a,b:e.b})});
 if(o.scenario!=null&&typeof o.scenario!='string')warn.push('Ignored non-string "scenario" field.');
 return{ok:!E.length,errors:E.slice(0,8).concat(E.length>8?[`…and ${E.length-8} more problems.`]:[]),warnings:warn,graph:{nodes,edges},scenario:typeof o.scenario=='string'?o.scenario:null}}
function fitView(){if(!g.nodes.length)return;const r=svg.getBoundingClientRect(),x0=Math.min(...g.nodes.map(n=>n.x)),y0=Math.min(...g.nodes.map(n=>n.y));
 const x1=Math.max(...g.nodes.map(n=>n.x))+W,y1=Math.max(...g.nodes.map(n=>n.y))+H;pan={x:Math.round((r.width-(x1-x0))/2-x0),y:Math.round(Math.max(30,(r.height-(y1-y0))/2)-y0)};
 if(x1-x0>r.width)pan.x=40-x0;draw()}
function importText(text,name='file'){let o;if(text.length>IMPORT_LIMITS.bytes){importError(['File is larger than 1 MB.']);return false}
 try{o=JSON.parse(text)}catch(e){importError([`${name} is not valid JSON: ${e.message}`]);return false}
 const v=validateDesign(o);if(!v.ok){importError(v.errors);return false}
 if(g.nodes.length&&!confirm(`Replace the ${g.nodes.length} components on the canvas with ${v.graph.nodes.length} from ${name}?`))return false;
 replaceGraph(v.graph);fitView();lastRes=null;renderSide();const from=v.scenario&&findS(v.scenario);
 toast(ui('upload')+'Imported',`${v.graph.nodes.length} components, ${v.graph.edges.length} connections${from&&from!=cur?` (exported from “${esc(from.title)}”)`:''}.${v.warnings.length?'<br>'+v.warnings.map(esc).join('<br>'):''}`);return true}
function importError(errs){modal(`<h1>${ui('upload')}Couldn't import that design</h1><p class=mut>Nothing on your canvas was changed.</p><ul class="req importErr">${errs.map(e=>`<li>${esc(e)}</li>`).join('')}</ul><p class=mut style="font-size:12px">Expected shape: <code>{"nodes":[{"id":1,"t":"server","x":100,"y":80}],"edges":[{"a":1,"b":2}]}</code>, as produced by Export JSON.</p>`)}
function importFile(f){if(!f)return;if(f.size>IMPORT_LIMITS.bytes){importError(['File is larger than 1 MB.']);return}f.text().then(t=>importText(t,f.name))}
$('#impFile').onchange=e=>{importFile(e.target.files[0]);e.target.value=''};
function exportJSON(){download('sysdraw-design.json',new Blob([JSON.stringify({scenario:cur&&cur.id,...g},null,2)],{type:'application/json'}))}
function exportPNG(){if(!isPro()){showPricing('Export PNG');return}if(!g.nodes.length)return;
 const xs=g.nodes.map(n=>n.x),ys=g.nodes.map(n=>n.y),x0=Math.min(...xs)-30,y0=Math.min(...ys)-30,w=Math.max(...xs)+W+30-x0,h=Math.max(...ys)+H+30-y0;
 const cl=svg.cloneNode(true);cl.querySelector('#dg').innerHTML='';cl.querySelector('#vp').removeAttribute('transform');cl.setAttribute('viewBox',`${x0} ${y0} ${w} ${h}`);cl.setAttribute('width',w*2);cl.setAttribute('height',h*2);cl.setAttribute('xmlns',NS);
 const st=document.createElementNS(NS,'style');st.textContent='.node>rect{fill:#fff;stroke:#111;stroke-width:2.5}.node text{fill:#111;font:700 13px system-ui,sans-serif}.port,.ehit{display:none}.edge{stroke:#111;stroke-width:2.5;fill:none;marker-end:url(#ar)}#ar path{fill:#111}';
 cl.prepend(st);
 // icons are currentColor with the colour set by CSS, which a standalone SVG does not have: inline the resolved category colour (W2-6)
 const light=typeof SysDrawTheme!=='undefined'&&SysDrawTheme.withLightTokens?SysDrawTheme.withLightTokens:f=>f(); // icon colours from the light tokens, even in dark theme
 light(()=>{const probe=document.createElementNS(NS,'g');svg.append(probe);cl.querySelectorAll('.ico').forEach(e=>{probe.setAttribute('class',e.getAttribute('class'));e.setAttribute('color',getComputedStyle(probe).color)});probe.remove()});
 cl.querySelector('defs').insertAdjacentHTML('beforeend',$('#gdefs').innerHTML);cl.insertAdjacentHTML('afterbegin',`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#FFFDF7"/>`);
 const img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=w*2;c.height=h*2;c.getContext('2d').drawImage(img,0,0);c.toBlob(b=>download('sysdraw-design.png',b))};
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(cl))}
// ---------- modals ----------
function showKbHelp(){const r=(k,d)=>`<tr><th scope=row>${k}</th><td>${d}</td></tr>`,K=t=>`<kbd>${t}</kbd>`;
 modal(`<h1 id=kbT>Keyboard help</h1><p>Everything on the canvas works without a mouse. Press ${K('Tab')} to move between the Parts list, the canvas and the panels.</p>
 <h2>Parts list</h2><table class=kbt>${r(K('↑')+' '+K('↓')+' '+K('Home')+' '+K('End'),'Move between parts')}${r(K('Enter'),'Add the part next to the focused part (or in the middle) and focus it')}</table>
 <h2>Canvas</h2><table class=kbt>${r(K('←')+' '+K('↑')+' '+K('↓')+' '+K('→'),'Focus the nearest part in that direction')}${r(K('Shift')+'+arrows','Move the focused part 10 px')}${r(K('Enter'),'Open the part in the Inspect tab')}${r(K('C'),'Connect mode: arrows or '+K('Tab')+' pick the target, '+K('Enter')+' connects, '+K('Esc')+' cancels')}${r(K('Delete'),'Remove the focused part and its arrows')}${r(K(MOD+'Enter'),'Check design')}${r(K(MOD+'Z')+' / '+K(MOD+'Shift+Z'),'Undo / redo')}</table>
 <h2>Arrows</h2><p>Open a part in Inspect. Its Connections list has <b>Add connection</b> and a Remove button on every arrow.</p>${typeof CONFIG!=='undefined'&&typeof CONFIG.REPO_URL==='string'&&CONFIG.REPO_URL.startsWith('https://')?`<p><a href="${CONFIG.REPO_URL.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}" target="_blank" rel="noopener noreferrer" aria-label="View source on GitHub (opens in a new tab)">View source on GitHub</a></p>`:''}`,'kbhelp')}
// ---------- dialogs (W5-2): role=dialog, a name, focus moves in, the app behind is inert (the focus trap), focus returns to the opener ----------
let modalOpener=null;
const setInert=on=>document.querySelectorAll('header,main,#landing').forEach(e=>{e.inert=on});
function restoreFocus(o){if(!o)return;if(!document.contains(o)){const n=nodeEl(kbId);if(n)n.focus({preventScroll:true});return}
 const t=o.closest&&o.closest('.ddm')?document.querySelector('.dd>button'):o;t.focus({preventScroll:true})}
function modal(html,cls){const m=$('#mbox'),was=$('#modal').classList.contains('on');if(!was){const a=document.activeElement;modalOpener=a&&a!==document.body?a:null}
 m.className='mbox'+(cls?' '+cls:'');m.innerHTML=`<button type=button class=x aria-label="Close dialog" data-act="closeModal">${ui('close')}</button>`+html;
 const h=m.querySelector('h1,h2');m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
 if(h){h.id=h.id||'mT';h.tabIndex=-1;m.setAttribute('aria-labelledby',h.id);m.removeAttribute('aria-label')}else{m.removeAttribute('aria-labelledby');m.setAttribute('aria-label','Dialog')}
 $('#modal').classList.add('on');setInert(true);m.scrollTop=0;(h||m.querySelector('.x')).focus({preventScroll:true})}
function closeModal(){const was=$('#modal').classList.contains('on');$('#modal').classList.remove('on');const m=$('#mbox');['role','aria-modal','aria-labelledby','aria-label'].forEach(a=>m.removeAttribute(a));
 if(typeof Reader!='undefined'&&Reader.open)return;setInert(false);if(was){const o=modalOpener;modalOpener=null;restoreFocus(o)}}
$('#modal').onmousedown=e=>{if(e.target.id=='modal')closeModal()};


function trackStars(){return liveScenarios().reduce((a,s)=>a+((P.best[s.id]||{}).stars||0),0)}
function campaignIcon(s){const t=(s.required&&s.required[0])||(typeof curTrack!=='undefined'&&curTrack==='frontend'?'browser-client':'server');return iconSVG(s.type=='incident'?(ICON['error-tracking']?'error-tracking':'mon'):t,34)}
function showCampaign(){const d=dailyScenario();const list=typeof campaignScenarios==='function'?campaignScenarios():SCENARIOS;let h=`<h1>${ui('map')}Campaign</h1><p class=mut>${trackStars()} / ${liveScenarios().length*3} stars · Solve a scenario to unlock the next one. Today's daily challenge (+75 XP) has an orange outline.</p>`;
 TIERS.forEach(t=>{const ss=list.filter(s=>s.tier==t),done=ss.filter(s=>(P.best[s.id]||{}).stars>0).length;
  if(!tierLive(t)){h+=`<div class="tierRow soonRow"><h3><span class="chip ${TIER_CHIP[t]}">${t}</span> <span class="chip chip-sunk">${ui('barrier')}Coming soon</span> <span class=mut>${ss.length} scenarios in the works</span></h3><div class=trk>`+ss.map((s,i)=>(i?'<div class=conn></div>':'')+`<div class="mn soon" role=button tabindex=0 data-keys=clickOnKey data-act="soonToast" data-tier="${esc(t)}"><span class=lk>${ui('barrier',null,'Coming soon')}</span><div>${campaignIcon(s)}</div><div class=ti>${s.type=='incident'?ui('siren'):''}${esc(s.title)}</div><div class="mut" style="font-size:11.5px">Coming soon</div></div>`).join('')+`</div></div>`;return}
  h+=`<div class=tierRow><h3><span class="chip ${TIER_CHIP[t]}">${t}</span> <span class=mut>${done}/${ss.length} solved · ${TIER_XP[t]} XP each</span></h3><div class=trk>`+ss.map((s,i)=>{const b=P.best[s.id]||{},pl=proLocked(s),pu=progressUnlocked(s);
   return(i?`<div class="conn${(P.best[ss[i-1].id]||{}).stars?' on':''}"></div>`:'')+`<div class="mn${pl?' pro':''}${!pu||pl?' lock':''}${b.stars?' done':''}${d&&d.id==s.id?' daily':''}" role=button tabindex=0 data-keys=clickOnKey data-act="openScenario" data-id="${esc(s.id)}"><span class=lk>${pl?ui('gem',null,'Pro scenario'):!pu?ui('lock',null,'Locked'):b.stars?ui('checkcircle',null,'Solved'):''}</span>
   <div>${campaignIcon(s)}</div><div class=ti>${s.type=='incident'?ui('siren'):''}${esc(s.title)}</div><div class=st>${starStr(b.stars||0)}</div></div>`}).join('')+`</div></div>`});
 const customs=P.custom.filter(x=>!x.track||x.track===(typeof curTrack!=='undefined'?curTrack:'backend'));
 h+=`<div class=tierRow><h3><span class="chip chip-sunk">Custom</span> <span class=mut>Your own scenarios ${isPro()?'':'(Pro)'}</span></h3><div class=trk>`+customs.map(s=>`<div class="mn${(P.best[s.id]||{}).stars?' done':''}" role=button tabindex=0 data-keys=clickOnKey data-act="openScenario" data-id="${esc(s.id)}"><div>${iconSVG('micro',34)}</div><div class=ti>${esc(s.title)}</div><div class=st>${starStr((P.best[s.id]||{}).stars||0)}</div></div><div class=conn></div>`).join('')+`<div class=mn role=button tabindex=0 data-keys=clickOnKey data-act="showCustom"><div style="font-size:30px">${ui('plus',30)}</div><div class=ti>Create scenario ${isPro()?'':ui('gem',null,'Pro feature')}</div></div></div></div>`;
 h+=`<p><button data-act="freeBuildClose">${ui('flask')}Free build sandbox</button></p>`;
 modal(h)}
// Pro is off: empty stub kept for the call sites, the #show=pricing route and test hooks.
function showPricing(){}
// Tier chip markers (W2 Day 3 fix-up 8.2): ○ and ✔ are in none of the self-hosted subsets, so they are drawn, not typed. The state is also text (.sr in the chip).
const TIER_OFF='<svg class=tk viewBox="0 0 14 14" aria-hidden="true" focusable="false"><circle cx="7" cy="7" r="5.6"/></svg>',TIER_ON='<svg class="tk y" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><circle cx="7" cy="7" r="6.4"/><path d="M4.2 7.3l2 2 3.7-4"/></svg>';
function showProfile(){const L=levelOf(P.xp);
 modal(`<h1>${ui('user')}Your profile</h1><p class=mut>${CONFIG.PRO_ENABLED?(P.pro?ui('gem')+'Pro member · ':'Free plan · '):''}Level ${L.i+1}: <b style="color:var(--txt)">${L.title}</b></p>
 <div class=bigxp><i style="width:${L.pct*100}%"></i></div><div class=mut style="font-size:12px">${P.xp} XP${L.next?` · ${L.next-P.xp} XP to ${LEVELS[L.i+1][1]}`:' · max level!'}</div>
 <div class=chips style="margin-top:10px">${LEVELS.map((l,i)=>`<span class="chip${i<=L.i?' chip-ok':''}">${i<=L.i?TIER_ON:TIER_OFF}<span class=sr>${i<=L.i?'Reached:':'Not reached yet:'} </span>${l[1]} <span class=mut>${l[0]}</span></span>`).join('')}</div>
 <div class=pgrid><div class=pstat><b>${P.solves}</b>Scenarios solved</div><div class=pstat><b>${ui('star')}${totalStars()}</b>Stars</div><div class=pstat><b>${ui('flame')}${currentStreak()}</b>Day streak (best ${P.bestStreak})</div><div class=pstat><b>${visibleAch().filter(a=>P.ach[a[0]]).length}/${visibleAch().length}</b>Badges</div>
 <div class=pstat><b>${P.placed}</b>Components placed</div><div class=pstat><b>${P.wires}</b>Connections</div><div class=pstat><b>${P.totalHints}</b>Hints used</div><div class=pstat><b>${P.sims}</b>Simulations</div></div>
 <p class=mut id=streakNote style="font-size:12px;margin:-4px 0 0">${STREAK_NOTE}</p>
 <h3>Achievements</h3><div class=achs>${visibleAch().map(([id,ic,n,d])=>`<div class="ach${P.ach[id]?'':' off'}"><div class=ai>${ui(ic,28)}</div><b>${n}</b><div class=mut>${d}</div></div>`).join('')}</div>
 <p style="margin-top:14px"><button data-act="resetProgress">Reset progress</button></p>`)}
function showCustom(){if(!isPro()){showPricing('Custom scenarios');return}
 const ck=n=>`<div class=ckgrid>${Object.keys(C).map(k=>`<label style="margin:0;color:var(--txt)"><input type=checkbox name=${n} value=${k}> ${cname(k)}</label>`).join('')}</div>`;
 modal(`<h1>${ui('pencil')}Create a custom scenario</h1><p class=mut>Great for bootcamps, interview prep or teaching your team.</p><div class=form>
 <label>Title</label><input id=cTitle placeholder="e.g. Design a food-delivery app"><label>Narrative brief</label><textarea id=cBrief rows=3></textarea>
 <label>Requirements (one per line)</label><textarea id=cReqs rows=3></textarea><label>Must use</label>${ck('req')}<label>Forbidden</label>${ck('forb')}
 <label>Model answer (shown after solving)</label><textarea id=cModel rows=2></textarea></div><p><button class=pri data-act="saveCustom">Save scenario</button></p>`)}
function saveCustom(){const v=n=>[...document.querySelectorAll(`input[name=${n}]:checked`)].map(i=>i.value),title=$('#cTitle').value.trim();if(!title){alert('Title required');return}
 const s={id:'c'+Date.now(),custom:true,track:typeof curTrack!=='undefined'?curTrack:'backend',tier:'Custom',type:'build',title,brief:$('#cBrief').value,reqs:$('#cReqs').value.split('\n').filter(Boolean),required:v('req'),forbidden:v('forb').map(t=>[t,'']),rules:curTrack==='frontend'?['fEntry','conn']:['entry','conn'],stats:{},model:$('#cModel').value};
 P.custom.push(s);saveP();checkAch();openScenario(s.id)}
// W5-10: delegated actions replace inline on*="..." attributes, so the CSP can use script-src 'self'.
// Markup carries data-act (click), data-input (input), data-keys (keydown) or data-toggle (details toggle); arguments ride in data-* attributes.
// Only names listed here run; an unknown name is ignored. Lambdas resolve the globals at event time.
const ACTIONS={
 openTopic:el=>openTopic(el.dataset.id),
 guideAll:()=>{guideMod=null;showLearn()},
 guideOpen:el=>{guideMod=el.dataset.id;showLearn()},
 showConcept:el=>showConcept(el.dataset.id),
 backToGuide:el=>backToGuide(el.dataset.id),
 openReader:el=>openReader(el.dataset.id),
 tourSkip:()=>Onboarding.finish(true),
 tourNext:()=>Onboarding.next(),
 readerMode:el=>Reader.setMode(el.dataset.mode),
 readerGo:el=>Reader.go(el.dataset.id),
 readerBack:()=>Reader.back(),
 readerClose:()=>Reader.close(),
 readerAnswer:el=>Reader.answer(+el.dataset.i),
 readerReveal:()=>Reader.reveal(),
 readerPick:(el,e)=>{if(e&&e.preventDefault)e.preventDefault();Reader.pick(el.dataset.id)},
 readerPhase:(el,e)=>{if(e&&e.preventDefault)e.preventDefault();Reader.phase()},
 readerPanel:el=>Reader.panel(el.dataset.panel),
 readerToc:(el,e)=>{if(e&&e.preventDefault)e.preventDefault();Reader.jump(el.dataset.toc)},
 affiliate:el=>{const a=(CONFIG.AFFILIATES||[])[+el.dataset.i];if(a)track('affiliate_click',{name:a.name,context:el.dataset.ctx})},
 inspectBack:()=>{inspectC=null;renderSide()},
 showCampaign:()=>showCampaign(),
 startDaily:()=>startDaily(),
 revealHint:el=>{const x=lastRes&&lastRes.rs[+el.dataset.i];if(x)revealHint(x.label)},
 readStory:el=>readScenarioStory(el.dataset.id),
 shareCard:()=>SysDrawShare.shareCard(),
 focusRule:el=>focusRule(+el.dataset.i),
 showPricing:()=>showPricing(),
 openScenario:el=>openScenario(el.dataset.id),
 briefLang:el=>setBriefLang(el.dataset.lang),
 closeModal:()=>closeModal(),
 soonToast:el=>soonToast(el.dataset.tier),
 showCustom:()=>showCustom(),
 freeBuildClose:()=>{freeBuild();closeModal()},
 resetProgress:()=>{if(confirm('Delete all XP, stars, streak and badges on this browser? Saved designs stay. This can\'t be undone.')){STORE.del(PKEY);location.reload()}},
 saveCustom:()=>saveCustom(),
 showBackups:()=>showBackups(),
 backupDownload:el=>downloadBackup(+el.dataset.i),
 backupRestore:el=>restoreBackup(+el.dataset.i)};
const INPUTS={learnSearch:()=>showLearn()};
const KEYS={clickOnEnter:(el,e)=>{if(e.key==='Enter')el.click()},
 // divs that act as buttons (campaign cards, Read first cards): Enter or Space activates them
 clickOnKey:(el,e)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}}};
const TOGGLES={learnOpen:el=>setLearnOpen(el.open)};
const actEl=(e,sel)=>e.target&&e.target.closest?e.target.closest(sel):null;
// Lesson topic links ([topic](id) in js/lessons.js): a plain click in the app opens that topic in the Standard reader,
// so the reader stays open. Modified clicks, and ids the app does not know, follow the normal /learn/<id>/ link.
document.addEventListener('click',e=>{const a=actEl(e,'a.lstopic');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const id=a.dataset.topic;if(!id||typeof Concepts==='undefined'||!Concepts.get(id)||typeof Reader==='undefined')return;
 e.preventDefault();Reader.show(id,'standard')});
document.addEventListener('click',e=>{const el=actEl(e,'[data-act]');if(!el||!Object.hasOwn(ACTIONS,el.dataset.act))return;
ACTIONS[el.dataset.act](el,e)});
// capture phase, so a dispatched (non-bubbling) input event still reaches the field's handler, as the old oninput attribute did
document.addEventListener('input',e=>{const el=e.target;if(el&&el.dataset&&Object.hasOwn(INPUTS,el.dataset.input||''))INPUTS[el.dataset.input](el,e)},true);
document.addEventListener('keydown',e=>{const el=actEl(e,'[data-keys]');if(el&&Object.hasOwn(KEYS,el.dataset.keys))KEYS[el.dataset.keys](el,e)});
// toggle does not bubble, so listen in the capture phase
document.addEventListener('toggle',e=>{const el=e.target;if(el&&el.dataset&&Object.hasOwn(TOGGLES,el.dataset.toggle||''))TOGGLES[el.dataset.toggle](el,e)},true);
// ---------- wiring ----------
$('#esAdd').onclick=e=>{const n=addFirstPart();if(e.detail===0&&n)focusNode(n.id)};$('#chk').onclick=doCheck;$('#hint').onclick=hintBtn;$('#sim').onclick=toggleSim;$('#btnMap').onclick=showCampaign;$('#btnDaily').onclick=startDaily;$('#btnLearn').onclick=showLearn;$('#chip').onclick=showProfile;$('#chip').onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();showProfile()}};
 document.querySelectorAll('#trackSw [data-track]').forEach(b=>b.onclick=()=>setTrack(b.dataset.track));
$('#kbh').onclick=showKbHelp;$('#sv').onclick=saveDesign;$('#ld').onclick=loadDesign;$('#exj').onclick=exportJSON;$('#imj').onclick=()=>$('#impFile').click();$('#exp').onclick=exportPNG;$('#share').onclick=()=>SysDrawShare.shareCard();$('#rst').onclick=resetDesign;$('#clr').onclick=clearCanvas;$('#cust').onclick=showCustom;$('#tour').onclick=()=>{Onboarding.start(true)};
document.querySelectorAll('.dd>button').forEach(b=>b.onclick=e=>{e.stopPropagation();const d=b.parentNode,was=d.classList.contains('open');document.querySelectorAll('.dd').forEach(x=>x.classList.remove('open'));if(!was)d.classList.add('open');placeMenu(d)});document.addEventListener('click',()=>document.querySelectorAll('.dd').forEach(d=>d.classList.remove('open')));
addEventListener('resize',()=>document.querySelectorAll('.dd.open').forEach(placeMenu));
// W: the header wraps on phones and tablets, so a right-aligned menu can fall off the left edge. Nudge it fully on screen and cap its height.
function placeMenu(d){const m=d.querySelector('.ddm');if(!m)return;m.style.cssText='';if(!d.classList.contains('open'))return;const pad=8,vw=document.documentElement.clientWidth,r=m.getBoundingClientRect();let dx=0;if(r.left<pad)dx=pad-r.left;else if(r.right>vw-pad)dx=vw-pad-r.right;
 if(dx){m.style.right='auto';m.style.left=(m.offsetLeft+dx)+'px'}const r2=m.getBoundingClientRect(),room=innerHeight-r2.top-pad;if(r2.height>room){m.style.maxHeight=Math.max(120,room)+'px';m.style.overflowY='auto'}}
// ---------- boot ----------
window.SysDraw={get graph(){return g},get pan(){return pan},get profile(){return P},get track(){return curTrack},setTrack,openScenario,addNode,connect,check:doCheck,validateDesign,importText,activateLicense,errors,showLearn,showCampaign};
applyTrack();updateHeader();
if(P.lastDay&&dayDiff(P.lastDay,today())==1&&STORE.get('ui.d2')!=today()){STORE.set('ui.d2',today());track('day2_return',{streak:P.streak})}
const H0=location.hash;
if(H0=='#selftest')runSelfTest();
else if(H0.startsWith('#show=')){document.body.classList.add('nofx');const w=H0.slice(6);if(['demo','campaign','pricing','profile'].includes(w))seedDemo();if(w=='campaign')showCampaign();if(w=='pricing')showPricing('Advanced & Expert scenarios');if(w=='profile')showProfile();if(w=='frontend'||w=='learn'){setTrack('frontend',{keepScenario:true});if(w=='learn')showLearn();else{openScenario('fb1',{quiet:true});if(FRONTEND_SOLUTIONS&&FRONTEND_SOLUTIONS.fb1){const sol=FRONTEND_SOLUTIONS.fb1;build(sol.nodes,sol.edges)}}}}
else if(!P.solves&&!STORE.get('seen')){STORE.set('seen',1);openScenario('b1',{quiet:true});const skipLand=new URLSearchParams(location.search).get('app')==='1'||/^(#show=|#selftest)/.test(location.hash||'');if(skipLand)Onboarding.start();else window._pendingTour=true}
else{const list=typeof campaignScenarios==='function'?campaignScenarios():SCENARIOS;const first=list[0]&&list[0].id||'b1',last=STORE.get('ui.lastScenario');
 if(!(last&&list.some(s=>s.id==last&&playable(s))&&openScenario(last,{quiet:true})))openScenario(Object.keys(P.best).length?(list.find(s=>playable(s)&&!(P.best[s.id]||{}).stars)||list[0]).id:first,{quiet:true})}
// --- dev hooks (screenshots / smoke test) ---
function build(spec,edges){setGraph({nodes:spec.map(([t,x,y],i)=>({id:i+1,t,x,y})),edges:edges.map(([a,b])=>({a,b}))})}
function seedDemo(){STORE.clear();P=defProfile();
 const sol={b1:[[['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]]],
  b2:[[['client',30,190],['lb',240,190],['server',460,100],['server',460,280],['sql',690,190]],[[1,2],[2,3],[2,4],[3,5],[4,5]]],
  b3:[[['client',30,200],['lb',240,200],['server',460,110],['server',460,290],['cache',700,60],['sql',700,250]],[[1,2],[2,3],[2,4],[3,5],[4,5],[3,6],[4,6]]]};
 for(const id of ['b1','b2','b3']){openScenario(id);build(...sol[id]);doCheck()}
 openScenario('b4');build([['client',30,200],['dns',30,50],['cdn',250,60],['lb',250,220],['server',470,140],['server',470,300],['s3',700,60],['sql',700,260]],[[1,2],[1,3],[1,4],[4,5],[4,6],[3,7],[5,8],[6,8],[5,7],[6,7]]);
 toggleSim();doCheck();document.getElementById('toasts').innerHTML=''}
function runSelfTest(){const out=[],ok=(c,m)=>out.push((c?'PASS ':'FAIL ')+m);
 STORE.clear();P=defProfile();
 ok(!openScenario('b2'),'b2 locked until b1 solved');ok(!openScenario('i3'),'Pro scenario i3 blocked for free user');closeModal();
 ok(openScenario('b1'),'open scenario b1');build([['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]]);ok(doCheck().stars==3,'b1 solved with 3 stars');
 ok(openScenario('b2'),'b2 unlocked after solving b1');
 const c=addNode('client',30,190),lb=addNode('lb',240,190),s1=addNode('server',460,100),s2=addNode('server',460,280),db=addNode('sql',690,190);
 let r=doCheck();ok(r.stars<3,'incomplete design not 3 stars (got '+r.stars+')');
 [[c,lb],[lb,s1],[lb,s2],[s1,db],[s2,db]].forEach(([a,b])=>connect(a.id,b.id));
 r=doCheck();ok(r.stars==3,'complete design gets 3 stars ('+r.pct+'%)');ok(P.xp>0,'XP awarded: '+P.xp);ok(r.award.gained==Math.round(100*1.25)+30,'XP = base + perfect + no-hint bonus ('+r.award.gained+')');
 const again=doCheck();ok(again.award.gained==0,'replay does not farm XP');ok(!!P.ach.first&&!!P.ach.three&&!!P.ach.nohint,'achievements unlocked: '+Object.keys(P.ach).join(','));
 ok(P.streak==1,'streak started');ok(JSON.parse(STORE.get(PKEY)).xp==P.xp&&STORE.ns=='sysdraw-test.','profile persisted under test namespace');
 ok(!progressUnlocked(findS('i1')),'Intermediate locked until 60% of Beginner solved');['b3','b4','b5'].forEach(id=>P.best[id]={stars:1,xp:10});
 ok(openScenario('i1'),'i1 (free incident) opens');ok(g.nodes.length==6,'incident i1 loads broken start design');ok(grade(cur,g).rs.find(x=>x.label.includes('synchronous')).ok===false,'incident flags sync worker');
 ok(typeof licChecksum=='undefined'&&typeof validLicenseFormat=='undefined'&&typeof deactivatePro=='undefined'&&!CONFIG.PRICING&&!CONFIG.PAYMENT&&!CONFIG.LICENSE,'no pricing, checkout or license code');
 Promise.resolve().then(()=>{ok(!CONFIG.PRO_ENABLED,'PRO_ENABLED is false');ok(!document.querySelector('#goPro')&&!document.querySelector('#proTag'),'Go Pro button and Pro tag removed');showPricing('x');ok(!$('#modal').classList.contains('on'),'pricing modal suppressed');ok(hintsLeft()==Infinity,'hints unlimited when Pro disabled');ok(SCENARIOS.length>=15,'scenario count '+SCENARIOS.length);
  SCENARIOS.forEach(s=>scenarioRules(s).forEach(x=>{if(!x||!x.test)ok(false,'bad rule in '+s.id)}));
  ok(STORE.getJSON('st.none',x=>x,'fb')==='fb','storage: missing key → fallback');STORE.set('st.bad','{x');ok(STORE.getJSON('st.bad',x=>x,7)===7&&!!STORE.get('corrupt.st.bad.0'),'storage: corrupt JSON → fallback, raw text quarantined');
  ok(migrateStorage().to==SCHEMA_VERSION&&STORE.get('schema')==String(SCHEMA_VERSION),'storage: legacy (unversioned) data migrates to schema '+SCHEMA_VERSION);
  {const n=g.nodes.length;addNode('cache',5,5);ok(Hist.undo()&&g.nodes.length==n,'undo removes the node just added');ok(Hist.redo()&&g.nodes.length==n+1,'redo puts it back')}
  {const mk=(oks,stars,capped)=>({rs:oks.map(o=>({ok:o,label:'x'})),stars,capped});
   ok(scoreLine(mk([1,1,1],3,null))=='All 3 checks pass.','score line: 3★ says all checks pass');
   ok(/^2 of 3 checks pass\. Fix the rest for 3★\.$/.test(scoreLine(mk([1,1,0],1,null))),'score line: partial credit is called partial');
   ok(/^Pass 2 more checks to earn your first star\.$/.test(scoreLine(mk([1,0,0,0,0],0,null))),'score line: 0★ names the next target');
   document.getElementById('toasts').innerHTML='';for(let i=0;i<5;i++)toast('t'+i,'x');ok(document.querySelectorAll('#toasts .toast').length==2,'toast cap: 2 on screen');document.getElementById('toasts').innerHTML='';
   ok(scenarioRules(findS('b1')).every(r=>grade(findS('b1'),g).rs.some(x=>x.label==r.label)),'checklist rows are the graded rules');
   ok(!RL.replica.test({nodes:[{id:1,t:'server'},{id:2,t:'replica'}],edges:[{a:1,b:2}]})&&RL.replica.test({nodes:[{id:1,t:'sql'},{id:2,t:'replica'}],edges:[{a:1,b:2}]}),'replica check needs DB → Replica')}
  {const dd=new Date(),loc=`${dd.getFullYear()}-${String(dd.getMonth()+1).padStart(2,'0')}-${String(dd.getDate()).padStart(2,'0')}`;ok(today()==loc,'daily/streak use the local date ('+loc+')');
   const dsc=dailyScenario();ok(!dsc||playable(dsc),'daily is a playable scenario');ok(dailyScenario().id==dsc.id,'daily is stable within a day')}
  {setGraph();const a=addNode('server',30,30),b=addNode('server',300,30),c=addNode('sql',300,200);ok(nodeLabel(a)=='Web/App Server 1'&&nodeLabel(c)=='SQL DB','keyboard: repeated part types get numbered names');
   ok(neighbor(a.id,'R')==b.id&&neighbor(b.id,'D')==c.id&&neighbor(a.id,'L')==null,'keyboard: arrows pick the nearest part in that direction');
   const n=g.nodes.length;kbId=a.id;const d=addPartKb('cache');ok(g.nodes.length==n+1&&g.nodes.filter(m=>Math.abs(m.x-d.x)<W&&Math.abs(m.y-d.y)<H).length==1,'keyboard: Enter-add places a part without overlap');
   inspectId=a.id;ok(/Connections of Web\/App Server 1/.test(connsHTML())&&/<select id=acSel>/.test(connsHTML()),'inspect: Connections list and Add connection are built for the inspected part');inspectId=null;kbId=null;showKbHelp();ok($('#mbox').getAttribute('role')=='dialog'&&$('#mbox').getAttribute('aria-labelledby')=='kbT'&&document.querySelector('main').inert,'dialog: role, name and inert background');closeModal();ok(!document.querySelector('main').inert&&!$('#mbox').getAttribute('role'),'dialog: closing restores the app');setGraph()}
  {setGraph();const wasActive=Onboarding.active;Onboarding.active=false;syncEmpty();ok(!$('#emptyState').hidden&&$('#esAdd').textContent.startsWith('Add '),'empty canvas shows the empty-state card');addFirstPart();ok($('#emptyState').hidden&&g.nodes.length==1,'adding the first part hides the card');Onboarding.active=wasActive}
  {setDrawer('pal');ok(document.body.getAttribute('data-drawer')=='pal'&&$('#btnParts').getAttribute('aria-expanded')=='true','drawer: setDrawer opens the parts drawer');setDrawer('');ok(!document.body.hasAttribute('data-drawer'),'drawer: setDrawer("") closes it');
   setGraph();const a=addPart('client'),c=addPart('server');ok(Math.abs(a.x-c.x)>=W||Math.abs(a.y-c.y)>=H,'addPart: two tap-added parts do not overlap')}
  ok(Object.values(BACKEND_C).concat(Object.values(FRONTEND_C)).every(v=>v[0]==='')&&ACH.every(a=>UI[a[1]]),'no component tuple carries an emoji and every achievement icon resolves');
  {const ks=[...Object.keys(BACKEND_C),...Object.keys(FRONTEND_C)];ok(ks.length==49&&ks.every(k=>ICON[k]&&/^<g class="ico k-/.test(ICON[k]())&&!/Gradient|url\(#blur\)/.test(iconSVG(k,24))),'every component type renders a flat icon ('+ks.length+')')}
  ok(errors.length==0,'no JS errors '+errors.join('|'));const pre=document.createElement('pre');pre.id='selftest';pre.textContent=out.join('\n');document.body.append(pre);document.title=out.some(l=>l.startsWith('FAIL'))?'SELFTEST FAIL':'SELFTEST PASS'})}

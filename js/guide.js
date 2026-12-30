// Study guide: the 📚 Learn modal (module/category tiles, topic lists, search) and the reading-panel concept card.
// Loaded before app.js; uses its globals ($, esc, Concepts, modal, closeModal, STORE, curTrack) at call time only.
const BACKEND_GROUPS=[['foundations','Foundations'],['networking','Networking'],['data-storage','Data storage'],['scaling-reliability','Scaling & reliability'],['distributed-systems','Distributed systems'],['architecture-patterns','Architecture patterns']];
let guideMod=null; // id of the module/category open in the Learn modal (null = tile overview)

// Viewed topics, for per-module progress. Stored under the active STORE namespace.
const Viewed={_s:null,
  set(){if(!this._s)this._s=new Set(STORE.getJSON('viewed',a=>Array.isArray(a)?a.filter(x=>typeof x=='string'):undefined,[]));return this._s},
  has(id){return this.set().has(id)},
  add(id){const s=this.set();if(s.has(id))return;s.add(id);STORE.set('viewed',JSON.stringify([...s]))}};

// Groups for a track: frontend = the 10 modules in roadmap order; backend = concepts grouped by category, in data order.
function guideGroups(track){
  if(track==='frontend')return Concepts.frontendModules().map((m,i)=>({id:m.id,badge:'Week '+(m.week||i+1),title:m.title,summary:m.summary||'',ids:(m.topicIds||[]).filter(id=>Concepts.get(id))}));
  const all=Object.values(Concepts.byId).filter(c=>!c.id.startsWith('fsd-'));
  const known=BACKEND_GROUPS.map(g=>g[0]),out=BACKEND_GROUPS.map(([id,title],i)=>({id,title,badge:'Part '+(i+1),ids:all.filter(c=>c.category===id).map(c=>c.id)}));
  const rest=all.filter(c=>!known.includes(c.category));if(rest.length)out.push({id:'other',title:'More concepts',badge:'Extra',ids:rest.map(c=>c.id)});
  return out.filter(g=>g.ids.length).map(g=>({...g,summary:g.ids.slice(0,4).map(id=>Concepts.get(id).title).join(' · ')+(g.ids.length>4?' …':'')}));
}
function groupOf(id){const tr=String(id).startsWith('fsd-')?'frontend':'backend';const g=guideGroups(tr).find(g=>g.ids.includes(id));return g?{...g,track:tr}:null}

// Original flat-geometric motifs (inline SVG, thick ink outlines).
const INK='var(--line)';
function motifSVG(i){const k=i%6,s='stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"';
  const M=[
   // arch door + stairs
   `<rect x="22" y="18" width="56" height="52" rx="4" fill="var(--highlight)" ${s}/><path d="M38 70V44a12 12 0 0 1 24 0v26z" fill="var(--accent)" ${s}/><circle cx="50" cy="46" r="4" fill="var(--surface-card)" ${s}/><path d="M6 70h16v-6h-8v-6H6z" fill="var(--accent)" ${s}/>`,
   // grid tile facade
   `<rect x="16" y="16" width="68" height="54" rx="6" fill="var(--highlight)" ${s}/><path d="M16 34h68M16 52h68M33 16v54M50 16v54M67 16v54" stroke="var(--accent)" stroke-width="2"/><rect x="16" y="16" width="68" height="54" rx="6" fill="none" ${s}/>`,
   // wavy window
   `<rect x="18" y="16" width="64" height="54" rx="14" fill="var(--accent)" ${s}/><path d="M28 62c8-10 0-22 10-34M44 64c8-12 0-24 12-38M62 62c6-10 0-18 8-30" fill="none" stroke="var(--text-on-accent)" stroke-width="2.5" stroke-linecap="round"/>`,
   // striped tower + arches
   `<rect x="26" y="14" width="48" height="56" fill="var(--surface-card)" ${s}/><path d="M34 14v56M42 14v56M50 14v56M58 14v56M66 14v56" stroke="var(--accent)" stroke-width="4"/><path d="M34 40v-6a6 6 0 0 1 12 0v6zM54 40v-6a6 6 0 0 1 12 0v6z" fill="var(--accent-fill)" ${s}/><rect x="26" y="14" width="48" height="56" fill="none" ${s}/>`,
   // mint arch + porthole
   `<path d="M22 70V36a28 28 0 0 1 56 0v34z" fill="var(--ok-fill)" ${s}/><circle cx="50" cy="40" r="9" fill="var(--accent)" ${s}/><path d="M36 70V58h28v12" fill="var(--accent-fill)" ${s}/>`,
   // server stack (backend flavour)
   `<rect x="20" y="16" width="60" height="16" rx="4" fill="var(--surface-card)" ${s}/><rect x="20" y="36" width="60" height="16" rx="4" fill="var(--highlight)" ${s}/><rect x="20" y="56" width="60" height="14" rx="4" fill="var(--accent)" ${s}/><circle cx="32" cy="24" r="3" fill="var(--ok-fill)"/><circle cx="32" cy="44" r="3" fill="var(--ok-fill)"/>`];
  return`<svg viewBox="0 0 100 76" aria-hidden="true">${M[k]}</svg>`}
function sparkSVG(x,y,c,r=9){const a=+(r*.28).toFixed(2),P=[[0,-r],[a,-a],[r,0],[a,a],[0,r],[-a,a],[-r,0],[-a,-a]];return`<g transform="translate(${x},${y})"><path d="M${P.map(p=>p.join(' ')).join(' L')}z" fill="${c}" stroke="${INK}" stroke-width="1.5"/></g>`}
function heroSVG(track){const s='stroke="'+INK+'" stroke-width="3.5" stroke-linejoin="round"';
  const fe=track==='frontend';
  return`<svg class="gart" viewBox="0 0 260 150" aria-hidden="true">
   <path d="M20 150V46a30 30 0 0 1 30-30h160a30 30 0 0 1 30 30v104z" fill="var(--surface-sunk)"/>
   <circle cx="214" cy="38" r="12" fill="none" stroke="${INK}" stroke-width="2.5"/><path d="M168 30q4-4 8 0q4-4 8 0" fill="none" stroke="${INK}" stroke-width="2"/>
   <path d="M150 22l2 26M138 24l14 24M164 26l-12 22" stroke="${INK}" stroke-width="1.5"/>${sparkSVG(150,20,'var(--ok-fill)',10)}${sparkSVG(132,26,'var(--accent)',6)}${sparkSVG(168,26,'var(--accent)',6)}
   <rect x="78" y="62" width="104" height="72" fill="${fe?'var(--surface-card)':'var(--highlight)'}" ${s}/>
   ${fe?'<path d="M78 80h104M96 80v54M114 80v54M132 80v54M150 80v54M168 80v54M78 98h104M78 116h104" stroke="var(--surface)" stroke-width="2"/><rect x="78" y="62" width="104" height="18" fill="var(--accent)" '+s+'/><circle cx="90" cy="71" r="3" fill="var(--surface-card)"/><circle cx="100" cy="71" r="3" fill="var(--surface-card)"/><circle cx="110" cy="71" r="3" fill="var(--surface-card)"/>'
       :'<path d="M78 80h104M78 98h104M78 116h104M96 62v72M114 62v72M132 62v72M150 62v72M168 62v72" stroke="var(--accent-fill)" stroke-width="2"/><path d="M70 62l18-14h84l18 14z" fill="var(--accent)" '+s+'/>'}
   <rect x="78" y="62" width="104" height="72" fill="none" ${s}/>
   <rect x="108" y="96" width="44" height="38" rx="12" fill="var(--accent)" ${s}/><path d="M116 128c6-8 0-16 8-24M132 130c6-8 0-18 10-26" fill="none" stroke="var(--text-on-accent)" stroke-width="2"/>
   <path d="M44 134V100a14 14 0 0 1 28 0v34z" fill="var(--ok-fill)" ${s}/><path d="M52 134v-22a6 6 0 0 1 12 0v22z" fill="var(--accent-fill)" ${s}/>
   <path d="M20 134h36v-8h-12v-8H20z" fill="var(--accent)" ${s}/>
   <rect x="182" y="88" width="34" height="46" fill="var(--surface-card)" ${s}/><path d="M190 88v46M198 88v46M206 88v46" stroke="var(--accent)" stroke-width="3"/><path d="M190 108v-6a6 6 0 0 1 12 0v6z" fill="var(--accent-fill)" ${s}/><rect x="182" y="88" width="34" height="46" fill="none" ${s}/>
   <path d="M12 136h236" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cx="232" cy="134" r="8" fill="${INK}"/><circle cx="244" cy="136" r="6" fill="${INK}"/>
  </svg>`}

function topicRow(c,n){const v=Viewed.has(c.id);
  return`<div class="lcard grow${v?' seen':''}" role="button" tabindex="0" data-act="openTopic" data-id="${esc(c.id)}" data-keys="clickOnEnter"><i class=gnum>${n==null?'':n}</i><div class=gtx><b>${esc(c.title)}</b><span>${esc(c.summary)}</span></div><em class=gtick title="${v?'Read':'Not read yet'}">${v?ui('check'):''}</em></div>`}

function showLearn(){
  const fe=typeof curTrack!=='undefined'&&curTrack==='frontend',track=fe?'frontend':'backend';
  const q=($('#learnQ')&&$('#learnQ').value||'').trim().toLowerCase();
  const groups=guideGroups(track),total=groups.reduce((n,g)=>n+g.ids.length,0),read=groups.reduce((n,g)=>n+g.ids.filter(id=>Viewed.has(id)).length,0);
  let open=groups.find(g=>g.id===guideMod)||null;if(!open)guideMod=null;
  let h=`<div class=ghero><div class=ghtx><div class=gkick>${fe?'Frontend':'Backend'} track · Study guide</div><h1>${ui('books')}Learn ${fe?'Frontend':'Backend'} System Design</h1>
   <p>${groups.length} ${fe?'modules in roadmap order':'parts, grouped by topic'} · ${total} ${fe?'topics':'concepts'} · <b>${read}</b> read</p>
   <div class="gbar big"><i style="width:${total?Math.round(read/total*100):0}%"></i></div></div>${heroSVG(track)}</div>`;
  h+=`<div class=gsearch><input id=learnQ type=search autocomplete=off placeholder="Search ${fe?'topics':'concepts'}…" aria-label="Search the study guide" value="${esc(q)}" data-input="learnSearch"></div>`;
  const match=c=>(c.title+' '+(c.rawTitle||'')+' '+c.summary+' '+(c.rawSummary||'')+' '+c.id+' '+c.category).toLowerCase().includes(q);
  if(q){ // search results, grouped
    let any=0;groups.forEach(g=>{const hit=g.ids.map(id=>Concepts.get(id)).filter(match),gm=(g.title+' '+g.summary).toLowerCase().includes(q);
      const list=hit.length?hit:gm?g.ids.map(id=>Concepts.get(id)):[];if(!list.length)return;any++;
      h+=`<section class=gres><h3><span class="chip chip-caps chip-ink chip-lead">${esc(g.badge)}</span>${esc(g.title)} <small>${list.length} match${list.length==1?'':'es'}</small></h3>${list.map(c=>topicRow(c,g.ids.indexOf(c.id)+1)).join('')}</section>`});
    if(!any)h+=`<p class="gempty">No ${fe?'topics':'concepts'} match “${esc(q)}”.</p>`;
  }else if(open){ // one module, expanded to its topic list
    const i=groups.indexOf(open),r=open.ids.filter(id=>Viewed.has(id)).length;
    h+=`<div class=gmod><button class=gback data-act="guideAll">← All ${fe?'modules':'parts'}</button><div class=gmodh>
      <div class=gmodt><span class="chip chip-caps chip-ink chip-lead">${esc(open.badge)}</span><h2>${esc(open.title)}</h2><p>${esc(open.summary)}</p><div class=gmeta>${open.ids.length} ${fe?'topics':'concepts'} · ${r} read<div class=gbar><i style="width:${Math.round(r/open.ids.length*100)}%"></i></div></div></div>
      <div class="gtart m${i%6}">${motifSVG(fe?i:i==2?5:i==5?2:i)}</div></div>
      <div class=glist>${open.ids.map((id,n)=>topicRow(Concepts.get(id),n+1)).join('')}</div>
      <div class=gpager>${i>0?`<button data-act="guideOpen" data-id="${esc(groups[i-1].id)}">← ${esc(groups[i-1].title)}</button>`:'<span></span>'}${i<groups.length-1?`<button data-act="guideOpen" data-id="${esc(groups[i+1].id)}">${esc(groups[i+1].title)} →</button>`:''}</div></div>`;
  }else{ // tile overview
    h+=`<div class=gtiles>${groups.map((g,i)=>{const r=g.ids.filter(id=>Viewed.has(id)).length,pct=Math.round(r/g.ids.length*100);
      return`<button class="gtile m${i%6}" data-g="${esc(g.id)}" data-act="guideOpen" data-id="${esc(g.id)}"><div class=gtart>${motifSVG(!fe&&i==2?5:!fe&&i==5?2:i)}</div><div class=gtb>
       <span class="chip chip-caps chip-ink chip-lead">${esc(g.badge)}</span><b class=gtt>${esc(g.title)}</b><span class=gts>${esc(g.summary)}</span>
       <span class=gmeta>${g.ids.length} ${fe?'topics':'concepts'} · ${r?r+' read':'not started'}${pct==100?' '+ui('check',null,'complete'):''}<span class=gbar><i style="width:${pct}%"></i></span></span></div></button>`}).join('')}</div>`;
  }
  modal(h,'guide');
  const inp=$('#learnQ');if(inp){inp.focus();const n=inp.value.length;inp.setSelectionRange(n,n)}
}
// Reopen the guide on the concept's own module/category.
function backToGuide(id){const g=groupOf(id);if(g&&typeof setTrack==='function'&&g.track!==curTrack)setTrack(g.track,{keepScenario:true});guideMod=g?g.id:null;if($('#learnQ'))$('#learnQ').value='';showLearn()}

function conceptCard(c,full=true){if(!c)return'';const li=a=>a.map(x=>`<li>${esc(x)}</li>`).join('');
 const g=groupOf(c.id),i=g?g.ids.indexOf(c.id):-1,prev=i>0?Concepts.get(g.ids[i-1]):null,next=g&&i<g.ids.length-1?Concepts.get(g.ids[i+1]):null;
 const rel=c.related.filter(r=>Concepts.get(r)&&r!==c.id);
 const pager=g?`<nav class=cpager aria-label="Topic navigation">${prev?`<button class=cprev data-act="showConcept" data-id="${esc(prev.id)}"><small>← Previous</small><b>${esc(prev.title)}</b></button>`:'<span></span>'}${next?`<button class=cnext data-act="showConcept" data-id="${esc(next.id)}"><small>Next →</small><b>${esc(next.title)}</b></button>`:''}</nav>`:'';
 return`<article class=concept>${g?`<div class=cnav><button class=gback data-act="backToGuide" data-id="${esc(c.id)}">← Back to guide</button><button class=gfull data-act="openReader" data-id="${esc(c.id)}" title="Open full screen">${ui('expand')}Full screen${Stories.has(c.id)&&storiesUI()?' · '+ui('cup',null,'Hinglish story available'):''}</button><span class=cpos>${i+1} / ${g.ids.length}</span></div>`:''}
 <div class=chead><div class=ckicker>${ui('book')}Concept${g?` · <span class="chip">${esc(g.badge)} · ${esc(g.title)}</span>`:c.category?` · <span class="chip">${esc(c.category.replace(/-/g,' '))}</span>`:''}</div><div class=ctitle2>${esc(c.title)}</div></div>${hasLesson(c.id)?lessonHTML(c.id):`<p class=clead>${esc(c.summary)}</p>`}
 ${full?`${hasLesson(c.id)?'':`${c.whenToUse?`<h3>When to use</h3><p>${esc(c.whenToUse)}</p>`:''}${c.pros.length?`<h3>Pros</h3><ul class="pc pro">${li(c.pros)}</ul>`:''}${c.cons.length?`<h3>Cons</h3><ul class="pc con">${li(c.cons)}</ul>`:''}${c.other.length?`<h3>Trade-offs</h3><ul class=pc>${li(c.other)}</ul>`:''}`}
 ${rel.length?`<h3>Related</h3><div class=chips>${rel.map(r=>`<button class=rel data-act="showConcept" data-id="${esc(r)}">${esc(Concepts.get(r).title)}</button>`).join('')}</div>`:''}
 ${linksHTML(c.links)}${pager}`:''}</article>`}

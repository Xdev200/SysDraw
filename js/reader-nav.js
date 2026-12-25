// Reader sidebars: shared helpers for the in-app reader (js/reader.js) and the static /learn/ pages (js/learn-nav.js).
// - Contents: collects the section headings of the reading area (h2, h3, and in the app the Hinglish story beats, which are
//   labelled chips rather than headings), gives each a stable unique id, and builds the nested Contents list.
// - Scrollspy: which section is current for a scroll position.
// Pure DOM helpers; no storage access.
const ReaderNav=(()=>{
  const SEL='h2, h3, .rdhook, .rdbeat, #rdPause';
  const slug=t=>String(t).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60)||'section';
  const hidden=el=>{for(let n=el;n;n=n.parentElement)if(n.hidden)return true;return false};
  const labelOf=el=>{
    if(/^H[23]$/.test(el.tagName))return el.textContent.trim();
    const chip=el.querySelector('.chip');return (chip?chip.textContent:'').trim()};
  // Sections in document order. A story beat that already holds a heading is skipped (the heading stands for it).
  function sections(root){
    const out=[];
    root.querySelectorAll(SEL).forEach(el=>{
      if(hidden(el))return;
      if(!/^H[23]$/.test(el.tagName)&&el.querySelector('h2, h3'))return;
      const label=labelOf(el);if(!label)return;
      out.push({el,label,level:el.tagName==='H3'?3:2})});
    return out}
  // Stable ids: keep an existing id; otherwise "sec-<slug>", with -2, -3 … for repeats.
  function assignIds(list,doc){
    const used=new Set();
    doc.querySelectorAll('[id]').forEach(e=>{if(!list.some(s=>s.el===e))used.add(e.id)});
    list.forEach(s=>{
      if(s.el.id&&!used.has(s.el.id)){used.add(s.el.id);return}
      const base='sec-'+slug(s.label);let id=base,n=2;while(used.has(id))id=base+'-'+(n++);
      s.el.id=id;used.add(id)});
    return list}
  // Nesting: an h3 under an earlier h2 is a child; everything else is top level.
  function tree(list){
    const top=[];let seenH2=false;
    list.forEach(s=>{
      const item={id:s.el.id,label:s.label,children:[]};
      if(s.level===3&&seenH2&&top.length)top[top.length-1].children.push(item);
      else{top.push(item);if(s.level===2)seenH2=true}});
    return top}
  // act: data-act name for the app's delegated click handler (the /learn/ pages pass none and use their own listener).
  function tocHTML(top,esc,act){
    const li=it=>'<li><a href="#'+encodeURIComponent(it.id)+'" data-toc="'+esc(it.id)+'"'+(act?' data-act="'+act+'"':'')+'>'+esc(it.label)+'</a>'+(it.children.length?'<ol>'+it.children.map(li).join('')+'</ol>':'')+'</li>';
    return top.map(li).join('')}
  // Current section: the last one whose top is at or above the line near the top of the scroll area.
  // At the very bottom the last section wins (short trailing sections never reach the line).
  function activeIndex(tops,line,atBottom){
    if(!tops.length)return -1;
    if(atBottom)return tops.length-1;
    let i=0;for(let k=0;k<tops.length;k++)if(tops[k]<=line)i=k;
    return i}
  const reduceMotion=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  return {slug,sections,assignIds,tree,tocHTML,activeIndex,reduceMotion,hidden};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ReaderNav;

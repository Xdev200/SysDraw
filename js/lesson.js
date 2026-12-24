// Renders a rewritten concept lesson (js/lessons.js) as HTML. Used by the study-guide card (guide.js) and the
// full-screen Standard reader (reader.js). Concepts without a lesson keep the original card.
// Markdown subset: # title (skipped: the page already shows the concept title), ## section, paragraphs,
// "- " lists, "1. " lists, "| a | b |" tables, **bold**, [topic](concept-id) links. All text is escaped.
function lessonSource(id){const L=window.SYSDRAW_LESSONS;return L&&typeof L[id]==='string'?L[id]:''}
function hasLesson(id){return !!lessonSource(id)}
// Inline: escape, **bold**, and topic links written as [Topic name](concept-id). A link opens that topic's /learn/ page;
// in the app a plain click opens the topic in the Standard reader instead (see js/app.js). Only slug ids become links.
function lessonInline(t){return esc(t).replace(/\[([^\]\n]+)\]\(([a-z0-9-]+)\)/g,'<a class=lstopic href="/learn/$2/" data-topic="$2">$1</a>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')}
function lessonHTML(id){
  const src=lessonSource(id);if(!src)return'';
  const lines=src.split('\n'),out=[];let i=0;
  const cells=l=>l.trim().replace(/^\|/,'').replace(/\|$/,'').split('|').map(x=>x.trim());
  while(i<lines.length){
    const l=lines[i],t=l.trim();
    if(!t){i++;continue}
    if(/^# /.test(t)){i++;continue}
    if(/^## /.test(t)){out.push(`<h2 class=lsh>${lessonInline(t.slice(3))}</h2>`);i++;continue}
    if(t.startsWith('|')){
      const rows=[];while(i<lines.length&&lines[i].trim().startsWith('|')){rows.push(cells(lines[i]));i++}
      const body=rows.filter(r=>!r.every(c=>/^:?-+:?$/.test(c)));
      const [head,...rest]=body;
      out.push(`<div class=lstable tabindex=0><table><thead><tr>${head.map(c=>`<th scope=col>${lessonInline(c)}</th>`).join('')}</tr></thead><tbody>${rest.map(r=>`<tr>${r.map(c=>`<td>${lessonInline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue}
    if(/^- /.test(t)){const it=[];while(i<lines.length&&/^- /.test(lines[i].trim())){it.push(lines[i].trim().slice(2));i++}out.push(`<ul class=lsl>${it.map(x=>`<li>${lessonInline(x)}</li>`).join('')}</ul>`);continue}
    if(/^\d+\. /.test(t)){const it=[];while(i<lines.length&&/^\d+\. /.test(lines[i].trim())){it.push(lines[i].trim().replace(/^\d+\.\s/,''));i++}out.push(`<ol class=lsl>${it.map(x=>`<li>${lessonInline(x)}</li>`).join('')}</ol>`);continue}
    const p=[];while(i<lines.length&&lines[i].trim()&&!/^(#|\||- |\d+\. )/.test(lines[i].trim())){p.push(lines[i].trim());i++}
    out.push(`<p>${p.map(lessonInline).join('<br>')}</p>`)}
  return `<div class=lesson>${out.join('\n')}</div>`}

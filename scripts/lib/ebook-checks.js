// Layout checks on a rendered interior PDF (pdftotext per page):
//  - orphans: a page whose last content line is a heading, kicker/section tag, badge, or section label
//  - nearEmpty: a page with fewer than MIN_WORDS words (except intentional pages passed in `allow`)
//  - toc: printed TOC numbers vs the page where each heading actually is
'use strict';
const {execFileSync}=require('child_process');
const MIN_WORDS=15;
const norm=s=>String(s).toLowerCase().replace(/[\u2010-\u2015-]/g,'').replace(/[^a-z0-9]+/g,'');
function pageTexts(pdf,layout=true){
  const txt=execFileSync('pdftotext',[...(layout?['-layout']:[]),'-enc','UTF-8',pdf,'-'],{encoding:'utf8',maxBuffer:200*1024*1024});
  const pages=txt.split('\f');if(pages.length&&!pages[pages.length-1].trim())pages.pop();
  return pages.map(p=>p.split('\n').map(l=>l.replace(/\s+$/,'')).filter(l=>l.trim()));
}
function contentLines(lines){
  return lines.filter(l=>!/^\s*SysDraw\s{2,}The System Design Learning Guide\s*$/.test(l)&&!/^\s*xdev200\s{2,}\d+\s*$/.test(l)).map(l=>l.trim());
}
const LABELS=['When to use','Trade-offs','Related','Kya seekha?','Quick check','Requirements','Hints','Reference design','Functional requirements','Non-functional requirements','A strong answer includes','Pause: what would you do?','Scoreboard','Try it in JavaScript','Mini-analogy','Beginner','Intermediate','Advanced','Expert'];
const TAGWORDS=/^(HINGLISH STORY|BEGINNER|INTERMEDIATE|ADVANCED|EXPERT|INCIDENT|STRETCH|INTERVIEW PROMPT|PREFACE|CONTENTS|APPENDIX|PART [IV]+|SYMPTOM|MEASURE|CAUSE|ANALOGY \/ IDEA|QUICK CHECK ANSWERS|FIX|TRADE-OFF|PAUSE: WHAT WOULD YOU DO\?|☕ MINI-ANALOGY|MINI-ANALOGY|BEFORE|AFTER|[A-Z ]+ ANGLE)(\s+(INCIDENT|STRETCH))*$/;
function isTag(line){
  // kicker / badge lines are set in caps: "FOUNDATIONS · BACKEND", "BEGINNER", "HINGLISH STORY", "INTERMEDIATE  INCIDENT"
  const t=line.trim().replace(/\s+/g,' ');if(t.length>80||t!==t.toUpperCase()||!/[A-Z]/.test(t))return false;
  const squeezed=t.replace(/(\S) (?=\S( |$))/g,'$1'); // letter-spaced caps from pdftotext: "D ATA -STO R A G E"
  return /·/.test(t)||TAGWORDS.test(t)||TAGWORDS.test(squeezed);
}
function scan(pdf,{headings=[],allowNearEmpty=[]}={}){
  const H=new Set(headings.map(norm).filter(Boolean)),L=new Set(LABELS.map(norm));
  const pages=pageTexts(pdf),orphans=[],nearEmpty=[],storySplits=[];
  pages.forEach((lines,i)=>{
    const c=contentLines(lines),folio=i+1;
    const words=c.join(' ').split(/\s+/).filter(w=>/[A-Za-z0-9]/.test(w)).length;
    if(words<MIN_WORDS&&!allowNearEmpty.includes(folio))nearEmpty.push({folio,words,text:c.join(' / ').slice(0,80)});
    // A story's title, frame and hook must stay on the page with its first beat (Symptom).
    const sq=l=>l.replace(/\s+/g,' ').replace(/(\S) (?=\S( |$))/g,'$1');
    const at=c.map(sq).lastIndexOf('HINGLISHSTORY');
    if(at>=0&&!c.slice(at).some(l=>/^SYMPTOM$/.test(sq(l))))storySplits.push({folio,text:(c[at+1]||'').slice(0,60)});
    if(!c.length||i===pages.length-1)return;
    const last=c[c.length-1],prev=c.length>1?c[c.length-2]:'';
    // An orphaned heading sits under its kicker/tag line ("FOUNDATIONS · BACKEND", "HINGLISH STORY"), so a title
    // only counts when the line above it is a tag; a wrapped "Related" list that happens to end in a title does not.
    const sentence=/[.!:;,)]$/.test(last);
    const titleOrphan=!sentence&&isTag(prev)&&(H.has(norm(last))||(c.length>2&&H.has(norm(prev+' '+last))));
    if(isTag(last)||L.has(norm(last))||titleOrphan)orphans.push({folio,last:(titleOrphan?prev+' / ':'')+last.slice(0,70)});
  });
  return {pages:pages.length,orphans,nearEmpty,storySplits};
}
// TOC: rows on the TOC pages end in a 3-digit page number; returns them in order.
function tocNumbers(pdf,tocFolios){
  const pages=pageTexts(pdf),nums=[];
  for(const f of tocFolios)for(const l of contentLines(pages[f-1]||[])){const m=/\s(\d{3})$/.exec(l);if(m)nums.push(Number(m[1]))}
  return nums;
}
// Does `title` appear on page `folio`? (normalized, so line wraps and hyphenation do not matter)
function titleOnPage(pages,folio,title){const p=pages[folio-1];if(!p)return false;return norm(contentLines(p).join(' ')).includes(norm(title))}
module.exports={scan,tocNumbers,titleOnPage,pageTexts,contentLines,norm,MIN_WORDS};
// Blank space at the bottom of each page, as a fraction of the text block, from pdftotext word boxes. Pages right
// before a forced page break (`starts`: folios where a part, chapter, answer key or appendix begins) are expected
// to end early and are left out of `big`.
function gaps(pdf,{starts=[],top=52,bottom=599,threshold=0.3}={}){
  const xml=execFileSync('pdftotext',['-bbox',pdf,'-'],{encoding:'utf8',maxBuffer:400*1024*1024});
  const all=xml.split('<page ').slice(1).map((p,i)=>{let last=top;for(const m of p.matchAll(/yMin="([\d.]+)" xMax="[\d.]+" yMax="([\d.]+)"/g)){const y0=+m[1],y1=+m[2];if(y0>top-8&&y1<bottom+4&&y1>last)last=y1}return {folio:i+1,gap:Math.max(0,Math.min(1,(bottom-last)/(bottom-top)))}});
  const S=new Set(starts);
  const big=all.filter(p=>p.gap>threshold&&p.folio<all.length&&!S.has(p.folio+1));
  return {all,big};
}
module.exports.gaps=gaps;
// Thin pages: fewer than `min` lines of running prose (6+ words), e.g. a page holding only a diagram's labels.
function thinPages(pdf,{min=3,allow=[]}={}){
  return pageTexts(pdf).map((lines,i)=>({folio:i+1,prose:contentLines(lines).filter(l=>l.split(/\s+/).filter(w=>/[A-Za-z]{2}/.test(w)).length>=6).length}))
    .filter(p=>p.prose<min&&!allow.includes(p.folio));
}
module.exports.thinPages=thinPages;

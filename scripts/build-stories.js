// Validates data/stories.json against the concept data and STORY-GUIDE.md rules (format v3, scripts/lib/story-lint.js), computes word counts and
// readMinutes (200 wpm), shuffles quick-check options deterministically (scripts/lib/quiz.js), and writes
// data/stories.js (window global, works on file://). Run: node scripts/build-stories.js
'use strict';
const fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'..');
const {shuffleChecks,distribution,lengthBias,LENGTH_BIAS_MAX}=require('./lib/quiz');
global.window={};require(path.join(root,'data/concepts.js'));require(path.join(root,'data/frontend-concepts.js'));
const ids=new Set([...window.SYSDRAW_CONCEPTS.concepts,...window.SYSDRAW_FRONTEND_CONCEPTS.concepts].map(c=>String(c.id)));
const src=JSON.parse(fs.readFileSync(path.join(root,'data/stories.json'),'utf8'));
const words=s=>String(s||'').replace(/\*\*/g,'').split(/\s+/).filter(Boolean).length;
const BANNED=/\b(shubham|codersoni|code_baithak|zomato|swiggy|flipkart|amazon|paytm|google|netflix|irctc|whatsapp|instagram|youtube|twitter)\b/i;
// One spelling per word (STORY-GUIDE.md §3, spelling list). Left: banned variant, right: the spelling we use.
const SPELLING=[[/\bmehn(ga|gi|ge)\b/i,'mehenga / mehengi / mehenge'],[/\bsambhaal/i,'sambhal…'],[/\bdhoond(?!h)/i,'dhoondh…'],[/\bdhundh?(?!l)/i,'dhoondh…']];
// Duplicate topics (data/topic-overlap.json) share the canonical topic's story; don't write a second one.
const overlap=JSON.parse(fs.readFileSync(path.join(root,'data/topic-overlap.json'),'utf8')).overlaps;
const dupOf=Object.fromEntries(overlap.map(o=>[o.dup,o.canonical]));
const errs=[],out={};
const {validateDiagram}=require(path.join(root,'js/story-diagram.js'));
const {lint,BEATS}=require('./lib/story-lint');
const titleOf=Object.fromEntries([...window.SYSDRAW_CONCEPTS.concepts,...window.SYSDRAW_FRONTEND_CONCEPTS.concepts].map(c=>[String(c.id),c.title]));
const str=x=>typeof x==='string'&&x.trim().length>0;
for(const s of src.stories){const e=m=>errs.push(`${s.id}: ${m}`);
  if(!ids.has(s.id))e('unknown concept id');if(out[s.id])e('duplicate');
  if(dupOf[s.id])e(`is a duplicate of ${dupOf[s.id]} (data/topic-overlap.json): its story tab shows that topic's story, so do not write a separate one`);
  for(const k of ['title','hook','takeaway','limits'])if(!str(s[k]))e('missing '+k);
  if(s.format!==3)e('stories must use format v3 ("format": 3: frame.problem only; beats symptom, measure, cause, analogy, fix, tradeoff; Pause after MEASURE); see STORY-GUIDE.md §2');
  if(s.paras)e('v3 stories use beats, not paras');
  const f=s.frame||{};if(!str(f.problem))e('frame needs problem');else if(words(f.problem)>20)e('frame.problem > 20 words');
  const B=s.beats||{};for(const k of BEATS)if(!str(B[k]))e('missing beats.'+k);
  for(const m of lint(s,{conceptTitle:titleOf[s.id]}))e(m);
  const body=words(s.hook)+BEATS.reduce((n,k)=>n+words(B[k]),0);
  if(!str(s.pause)||words(s.pause)>30||!/\?\s*$/.test(s.pause))e('pause must be one question, <= 30 words, ending in ?');
  const sb=s.scoreboard;if(!Array.isArray(sb)||sb.length<2||sb.length>4||sb.some(r=>!Array.isArray(r)||r.length!==3||r.some(x=>!str(x))||r[1]===r[2]))e('scoreboard must be 2-4 rows of [metric, before, after] with before != after');
  for(const m of validateDiagram(s.diagram))e(m);
  const c=s.check||{};
  if(!Array.isArray(c.whyNot)||c.whyNot.length!==(c.options||[]).length||(c.options||[]).some((_,i)=>i===c.answer?c.whyNot[i]!=='':!str(c.whyNot[i])||words(c.whyNot[i])>25))e('check.whyNot needs one entry per option: "" for the right one, a one-line reason (<= 25 words) for each wrong one');
  if(body<250||body>400)e(`hook+beats = ${body} words (want 250-400)`);
  if(words(s.hook)>55)e('hook > 55 words');if(words(s.takeaway)>25)e('takeaway > 25 words');
  if(!Array.isArray(s.kyaSeekha)||s.kyaSeekha.length<3||s.kyaSeekha.length>5||s.kyaSeekha.some(r=>!Array.isArray(r)||r.length!=3||r.some(x=>!x)))e('kyaSeekha must be 3-5 rows of [story, term, meaning]');
  if(!c.q||!Array.isArray(c.options)||c.options.length!==3||!(Number.isInteger(c.answer)&&c.answer>=0&&c.answer<c.options.length)||!c.why)e('bad check (need q, exactly 3 options, answer index, why)');
  if(/\b(option|vikalp)\s+[ABC]\b|\(\s*[ABC]\s*\)/i.test([c.q,c.why,...(c.whyNot||[])].join(' ')))e('do not refer to options by letter; the build reorders them');
  const t=s.teaser||{};if(!t.text||!ids.has(t.next))e('teaser needs text and a real next id');if(t.text&&words(t.text)>35)e('teaser > 35 words');
  const all=JSON.stringify(s);if(BANNED.test(all))e('contains a brand or third-party name: '+all.match(BANNED)[0]);if(/[\u0900-\u097F]/.test(all))e('Devanagari found; use Roman script');
  for(const [re,want] of SPELLING){const m=all.match(re);if(m)e(`spelling "${m[0]}": use ${want}`)}
  const extra=words(f.problem)+words(s.pause)+(c.whyNot||[]).reduce((n,x)=>n+words(x),0);
  const total=body+extra+words(s.takeaway)+words(s.limits)+(s.kyaSeekha||[]).flat().reduce((n,x)=>n+words(x),0)+words(c.q)+(c.options||[]).reduce((n,x)=>n+words(x),0)+words(c.why);
  out[s.id]={...s,words:body,readMinutes:Math.max(1,Math.ceil(total/200))};
  console.log(`${s.id.padEnd(14)} v${s.format} ${String(body).padStart(3)} words · ${out[s.id].readMinutes} min · next → ${t.next}`)}
// Mini-analogies: every topic without a story (and not a duplicate) needs one.
const miniPath=path.join(root,'data/mini-analogies.json');
const miniSrc=fs.existsSync(miniPath)?JSON.parse(fs.readFileSync(miniPath,'utf8')).mini:{};
const mini={};
for(const [id,lines] of Object.entries(miniSrc)){const e=m=>errs.push(`mini ${id}: ${m}`);
  if(!ids.has(id))e('unknown concept id');if(dupOf[id])e('duplicate topics use the canonical story; no mini-analogy');
  if(!Array.isArray(lines)||lines.length!==3||lines.some(l=>!str(l)||words(l)>30))e('needs exactly 3 lines, each <= 30 words');
  const all=JSON.stringify(lines);if(BANNED.test(all))e('brand or third-party name: '+all.match(BANNED)[0]);if(/[\u0900-\u097F]/.test(all))e('Devanagari found');
  for(const [re,want] of SPELLING){const m=all.match(re);if(m)e(`spelling "${m[0]}": use ${want}`)}
  if(!out[id])mini[id]=lines}
const missingMini=[...ids].filter(id=>!out[id]&&!dupOf[id]&&!miniSrc[id]);
if(missingMini.length)errs.push(`topics with neither a story nor a mini-analogy (${missingMini.length}): ${missingMini.slice(0,8).join(', ')}`);
// Quick check: deterministic order, answer spread across A/B/C.
const shuffled=shuffleChecks(src.stories.filter(s=>out[s.id]&&s.check&&Array.isArray(s.check.options)));
for(const [id,v] of shuffled)out[id].check={...out[id].check,options:v.options,answer:v.answer,...(v.whyNot?{whyNot:v.whyNot}:{})};
const dist=distribution(shuffled),n=shuffled.size,letters=['A','B','C'];
for(const L of letters){const k=dist[L]||0,exp=n/3;if(n>=6&&Math.abs(k-exp)>Math.max(1,exp*0.15))errs.push(`answer distribution unbalanced: ${JSON.stringify(dist)}`)}
console.log(`\nquick-check answers: ${letters.map(L=>`${L}=${dist[L]||0}`).join(' ')}`);
{const lb=lengthBias(src.stories.filter(s=>out[s.id]&&s.check).map(s=>s.check));
 console.log(`quick-check length cue: right option longest ${lb.longest}/${lb.n}, middle ${lb.middle}, shortest ${lb.shortest}`);
 if(lb.longestShare>LENGTH_BIAS_MAX)errs.push(`the right option is the longest in ${lb.longest} of ${lb.n} quick checks (max ${Math.round(LENGTH_BIAS_MAX*100)}%): trim it or give the wrong options plausible detail`);
 if(lb.shortestShare>LENGTH_BIAS_MAX)errs.push(`the right option is the shortest in ${lb.shortest} of ${lb.n} quick checks (max ${Math.round(LENGTH_BIAS_MAX*100)}%)`)}
if(errs.length){console.error('\n'+[...new Set(errs)].join('\n'));process.exit(1)}
// Snippets: data/snippets.json -> data/snippets.js (window.SYSDRAW_SNIPPETS), the same code the ebook prints. tests/snippets.test.js and build-ebook.js run them in node:vm.
{const sp=path.join(root,'data/snippets.json'),sn=fs.existsSync(sp)?JSON.parse(fs.readFileSync(sp,'utf8')).snippets:{},pub={};
 for(const [id,x] of Object.entries(sn)){if(!ids.has(id)){console.error(`snippet ${id}: unknown concept id`);process.exit(1)}pub[id]={title:x.title,code:x.code,note:x.note}}
 fs.writeFileSync(path.join(root,'data/snippets.js'),`// Generated by scripts/build-stories.js from data/snippets.json. Do not edit by hand.\nwindow.SYSDRAW_SNIPPETS=${JSON.stringify({version:1,snippets:pub})};\n`)}
fs.writeFileSync(path.join(root,'data/stories.js'),`// Generated by scripts/build-stories.js from data/stories.json. Do not edit by hand.\nwindow.SYSDRAW_STORIES=${JSON.stringify({version:src.version,count:Object.keys(out).length,stories:out,mini})};\n`);
fs.writeFileSync(path.join(root,'data/story-index.js'),`// Generated by scripts/build-stories.js. A few KB that stay eager (landing count, ☕ marks); the story text itself loads from data/stories.js on first reader open.\nwindow.SYSDRAW_STORY_INDEX=${JSON.stringify({version:src.version,count:Object.keys(out).length,ids:Object.keys(out)})};\n`);
console.log(`wrote data/stories.js (${Object.keys(out).length} stories, all v3; ${Object.keys(mini).length} mini-analogies)`);

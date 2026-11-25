// Story format v3 heuristics (STORY-GUIDE.md §2). Used by scripts/build-stories.js.
// The point of v3: the reader must reach the Pause without being told the answer, CAUSE holds the real technical
// root cause (not the analogy), and SYMPTOM and MEASURE each add new information.
'use strict';
const BEATS=['symptom','measure','cause','analogy','fix','tradeoff'];
const BUDGET={symptom:[20,150],measure:[20,150],cause:[20,80],analogy:[20,150],fix:[20,150],tradeoff:[20,150]};
const plain=s=>String(s||'').replace(/\*\*/g,'').replace(/`/g,'');
const toks=s=>plain(s).toLowerCase().replace(/[^a-z0-9%.,\s-]/g,' ').split(/\s+/).map(w=>w.replace(/^[.,-]+|[.,-]+$/g,'')).filter(Boolean);
// Words that carry no information on their own; n-grams made only of these do not count as overlap.
const STOP=new Set('hai the tha thi ho hota hoti hote ka ki ke ko se mein me pe par aur ya bhi toh to ek do yeh woh ye wo jo kya kyun nahi na hi sab is us un in on of the a an and or to in is was for with it at by be se tak abhi ab phir jab har koi kuch apne apni apna unka uski uska kar karo karta karti karte kiya liya diya gaya gayi raha rahi rahe sirf bas'.split(' '));
const ngrams=(t,n)=>{const out=new Set();for(let i=0;i+n<=t.length;i++){const g=t.slice(i,i+n);if(g.some(w=>!STOP.has(w)))out.add(g.join(' '))}return out};
// Numbers that carry a measurement: 120ms, 4 s, 2.5, 1,200, 8x. 0 and 1 are ignored, and so are labels such as p99,
// HTTP/2 and 4G (a digit glued to letters or a slash is a name, not a measurement).
const nums=s=>new Set((plain(s).match(/(?<![A-Za-z/.])\d[\d,]*(?:\.\d+)?(?!G\b)/g)||[]).map(x=>x.replace(/,/g,'')).filter(x=>!/^[01]$/.test(x)));
const bold=s=>[...String(s||'').matchAll(/\*\*(.+?)\*\*/g)].map(m=>m[1].trim());
const ANALOGY_WORDS=/\b(bablu|raju|tapri|chai|kettle|patila|dabbawala|kirana|counter pe|yeh hai)\b/i;
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const has=(text,term)=>new RegExp(`(^|[^a-z0-9])${esc(term.toLowerCase())}(?=$|[^a-z0-9])`).test(plain(text).toLowerCase());
// Terms that name a mechanism; generic nouns that a symptom must be able to mention are allowed.
const GENERIC=new Set(['server','servers','database','db','api','cpu','memory','ram','latency','request','requests','user','users','browser','client','network','page','app','frontend','backend','cache miss','error','errors','timeout','p99','p95','dom','javascript','html','css','query','queries','log','logs','traffic','disk','thread','threads','bug','deploy','release','load','throughput','bandwidth','packet','packets','url','json','http','tcp','ip','sql','service','services','node','nodes','table','row','rows','column','event','events','message','messages','state','data','storage','file','files','image','images','screen','click','input','form','list','component','components','bundle','script','scripts','font','fonts','video','test','tests','metric','metrics','dashboard','alert','alerts','graph','trace','traces','write','writes','read','reads','order','orders','payment','payments','login','session','password','token','key','keys','response','responses','status','code','job','jobs','region','zone','version','schema','field','fields','record','records','index']);
// Pause and Problem checks. Hinglish function words of 4+ letters do not count as shared content.
const FUNC=new Set('liye saath itna itni itne kaise kahan kaun kaunsa kitna kitni hain hoga hogi honge wahi wahan yahan baar baad pehle abhi kyunki isliye lekin sakta sakte sakti karoge karogi karein karna karte karti karta raha rahe rahi jaata jaati jaate wala wali wale apne apni apna unhe uske iske jaise waise sabse zyada bahut agar nahi dono kyun bina aisa aise usse isse tarah taaki jitna utna baaki chahiye chahte'.split(' '));
const contentWords=x=>new Set(toks(x).filter(w=>w.length>=4&&!STOP.has(w)&&!FUNC.has(w)));
const longWords=x=>new Set([...contentWords(x)].filter(w=>w.length>=5&&!/\d/.test(w)));
const grams3=t=>{const o=new Set();for(let i=0;i+3<=t.length;i++){const g=t.slice(i,i+3);if(g.filter(w=>!STOP.has(w)&&!FUNC.has(w)).length>=2)o.add(g.join(' '))}return o};
// "X karoge ya Y", "X karoge, ya pehle Y?": a future-tense verb (…oge/…ogi/…enge) followed by "ya".
const EITHER_OR=/\b[a-z]+(?:oge|ogi|enge|engi)\b[^?.]{0,40}?,?\s+ya\b/;
const PAUSE_FIX_MAX=2, PROBLEM_HOOK_MAX=2, PROBLEM_HOOK_PAIRS=1, PROBLEM_HOOK_SHARE=0.6;
// Adjacent word pairs, function words included: "phir bhi", "kyun nahi" echo the hook's closing question.
const grams2=t=>{const o=new Set();for(let i=0;i+2<=t.length;i++)o.add(t[i]+' '+t[i+1]);return o};
// Share of the Problem's words (3+ letters, light stemming) that also appear in the hook.
const stem=w=>w.replace(/(ing|es|s|ed)$/,'');
const shareOf=(a,b)=>{const A=new Set(toks(a).filter(w=>w.length>=3).map(stem)),Bs=new Set(toks(b).filter(w=>w.length>=3).map(stem));return A.size?[...A].filter(w=>Bs.has(w)).length/A.size:0};
function fixTerms(s,conceptTitle){
  // Bold terms the FIX introduces, plus the topic's own name: if either shows up before the Pause, the reader
  // has been handed the answer. (Analogy terms such as LCP in a Web Vitals story may already be the measurement.)
  const terms=new Set(bold((s.beats||{}).fix).map(t=>t.toLowerCase()));
  if(conceptTitle){const t=String(conceptTitle).toLowerCase();terms.add(t.replace(/\s*\(.*?\)\s*/g,' ').trim());
    for(const m of t.matchAll(/\(([^)]+)\)/g))if(m[1].length>3)terms.add(m[1].trim())}
  return [...terms].filter(t=>t.length>2&&!GENERIC.has(t));
}
function lint(s,{conceptTitle}={}){
  const errs=[],e=m=>errs.push(m),B=s.beats||{},w=x=>plain(x).split(/\s+/).filter(Boolean).length;
  const keys=Object.keys(B);
  if(keys.join()!==BEATS.join())e(`beats must be exactly ${BEATS.join(' → ')} in that order (got ${keys.join(', ')})`);
  for(const k of BEATS){if(typeof B[k]!=='string'||!B[k].trim())continue;const n=w(B[k]),[lo,hi]=BUDGET[k];if(n<lo||n>hi)e(`beats.${k} = ${n} words (want ${lo}-${hi})`)}
  const f=s.frame||{};if('idea' in f)e('frame.idea is gone in v3: the top frame shows only the Problem (an Idea line gives the fix away)');
  const pre={title:s.title,'frame.problem':f.problem,hook:s.hook,symptom:B.symptom,measure:B.measure,pause:s.pause};
  for(const t of fixTerms(s,conceptTitle))for(const [k,v] of Object.entries(pre))if(v&&has(v,t))e(`${k} names "${t}" before the Pause (a fix term from the analogy/fix beats or the topic title)`);
  const fixG=ngrams(toks(B.fix),4);
  for(const [k,v] of Object.entries(pre)){const g=[...ngrams(toks(v),4)].filter(x=>fixG.has(x)&&!/\d/.test(x));if(g.length)e(`${k} repeats the Fix before the Pause: "${g[0]}"`)}
  if(B.cause&&ANALOGY_WORDS.test(B.cause))e(`beats.cause holds the analogy ("${B.cause.match(ANALOGY_WORDS)[0]}"); CAUSE is the technical root cause, the analogy goes in beats.analogy`);
  if(B.analogy&&!/naina di/i.test(B.analogy))e('beats.analogy needs Naina di naming the concept');
  if(B.analogy&&!bold(B.analogy).length)e('beats.analogy needs the concept term in **bold**');
  const sn=nums(B.symptom),shared=[...nums(B.measure)].filter(x=>sn.has(x));
  if(shared.length)e(`symptom and measure repeat the same number(s) ${shared.join(', ')}: each beat adds new information`);
  const a=ngrams(toks(B.symptom),3),b=ngrams(toks(B.measure),3),inter=[...a].filter(x=>b.has(x)).length,j=inter/Math.max(1,new Set([...a,...b]).size);
  if(j>0.12)e(`symptom and measure overlap too much (3-gram Jaccard ${j.toFixed(2)} > 0.12)`);
  // The Pause is an open question. An either/or ("rewrite karoge, ya pehle dekhoge…?") hands over the answer as one
  // of two options, and a Pause that shares many long words with the Fix is the Fix in disguise.
  if(s.pause&&EITHER_OR.test(plain(s.pause)))e(`pause is an either/or question ("${plain(s.pause).match(EITHER_OR)[0].trim()}…"): ask an open question instead`);
  const pf=[...longWords(s.pause)].filter(x=>longWords(B.fix).has(x));
  if(pf.length>PAUSE_FIX_MAX)e(`pause shares ${pf.length} long words with the Fix (${pf.join(', ')}; max ${PAUSE_FIX_MAX}): ask without echoing the Fix`);
  // The Problem line frames the story; the hook tells it. They must not say the same thing twice.
  const ph=[...contentWords(f.problem)].filter(x=>contentWords(s.hook).has(x));
  const p3=[...grams3(toks(f.problem))].filter(x=>grams3(toks(s.hook)).has(x));
  const p2=[...grams2(toks(f.problem))].filter(x=>grams2(toks(s.hook)).has(x));
  const share=shareOf(f.problem,s.hook);
  if(p2.length>PROBLEM_HOOK_PAIRS)e(`frame.problem echoes the hook's wording (${p2.length} shared word pairs: ${p2.map(x=>'"'+x+'"').join(', ')}; max ${PROBLEM_HOOK_PAIRS}): ask the general question in new words`);
  if(share>=PROBLEM_HOOK_SHARE)e(`frame.problem reuses ${Math.round(share*100)}% of its words from the hook (max ${Math.round(PROBLEM_HOOK_SHARE*100)-1}%): ask the general question in new words`);
  if(ph.length>PROBLEM_HOOK_MAX||p3.length)e(`frame.problem repeats the hook (${[...ph,...p3.map(x=>'"'+x+'"')].join(', ')}): make the Problem the general question, the hook the scene`);
  return errs;
}
module.exports={lint,BEATS,BUDGET,fixTerms,nums,EITHER_OR,longWords,PAUSE_FIX_MAX,PROBLEM_HOOK_MAX,PROBLEM_HOOK_PAIRS,PROBLEM_HOOK_SHARE};

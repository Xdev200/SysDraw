// Deterministic quick-check option order, shared by build-stories.js (app) and build-ebook.js (PDF).
// The authored answer index in data/stories.json is the source of truth; we move the right option to a
// target slot so answers spread evenly across A/B/C. Slots are assigned by rank of a hash of the story id,
// so the result is the same on every build for the same set of stories (no Math.random).
'use strict';
function fnv1a(s){let h=0x811c9dc5;for(const ch of String(s)){h^=ch.codePointAt(0);h=Math.imul(h,0x01000193)>>>0}return h}
// stories: [{id, check:{options, answer, why, whyNot?}}] -> Map(id -> {options, answer, whyNot})
function shuffleChecks(stories){
  const byN=new Map();
  for(const s of stories){const n=(s.check&&s.check.options||[]).length;if(n<2)continue;if(!byN.has(n))byN.set(n,[]);byN.get(n).push(s)}
  const out=new Map();
  for(const [n,list] of byN){
    const ranked=[...list].sort((a,b)=>fnv1a(a.id)-fnv1a(b.id)||(a.id<b.id?-1:1));
    ranked.forEach((s,rank)=>{
      const c=s.check,target=rank%n;
      const wrong=c.options.map((_,i)=>i).filter(i=>i!==c.answer);
      // rotate the wrong options by a second hash so their order also varies
      const rot=(fnv1a(s.id+'#w')%wrong.length);const w=wrong.slice(rot).concat(wrong.slice(0,rot));
      const order=[];let wi=0;for(let p=0;p<n;p++)order.push(p===target?c.answer:w[wi++]);
      out.set(s.id,{order,options:order.map(i=>c.options[i]),answer:target,
        whyNot:Array.isArray(c.whyNot)?order.map(i=>c.whyNot[i]||''):undefined});
    });
  }
  return out;
}
function distribution(map){const d={};for(const v of map.values()){const L='ABCDEFG'[v.answer];d[L]=(d[L]||0)+1}return d}
module.exports={fnv1a,shuffleChecks,distribution};

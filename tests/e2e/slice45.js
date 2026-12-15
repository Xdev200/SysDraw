// W2 Day 3 fix-up 8.2: the profile tier chips draw their reached / not-reached markers (inline SVG) instead of typing ○ (U+25CB) and
// ✔ (U+2714), which are in none of the self-hosted font subsets. The state stays readable as text (.sr), and nothing overflows at 375.
const {launch,api,sleep}=require('./lib');const fs=require('fs');const path=require('path');
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 await sleep(600);await A.ev(()=>{Onboarding.active&&Onboarding.finish(true)});
 for(const [w,h] of [[1440,900],[375,812]]){await p.setViewport({width:w,height:h});
  const lv=await A.ev(()=>{P.xp=1500;showProfile();const chips=[...document.querySelectorAll('#mbox .chips .chip')];const box=document.querySelector('#mbox');
   return{n:chips.length,on:chips.filter(c=>c.classList.contains('chip-ok')).length,txt:chips.map(c=>c.textContent),svg:chips.map(c=>c.querySelectorAll('svg[aria-hidden=true]').length),
    sr:chips.map(c=>(c.querySelector('.sr')||{}).textContent),y:chips.filter(c=>c.querySelector('svg.tk.y')).length,
    sz:chips.map(c=>{const r=c.querySelector('svg').getBoundingClientRect();return[Math.round(r.width),Math.round(r.height)]}),
    over:chips.some(c=>c.getBoundingClientRect().right>box.getBoundingClientRect().right-1||c.getBoundingClientRect().left<box.getBoundingClientRect().left),glyph:chips.some(c=>/[\u25CB\u2714]/.test(c.innerHTML))}});
  t(lv.n==5&&lv.on==3,w+'px: 5 tier chips, 3 reached at 1500 XP (Senior Engineer)');
  t(!lv.glyph,w+'px: no ○ (U+25CB) or ✔ (U+2714) left in the chips');
  t(lv.svg.every(x=>x==1)&&lv.y==3&&lv.sz.every(s=>s[0]==14&&s[1]==14),w+'px: one 14 px aria-hidden SVG per chip, a check mark on the 3 reached ones');
  t(lv.sr.slice(0,3).every(x=>x=='Reached: ')&&lv.sr.slice(3).every(x=>x=='Not reached yet: '),w+'px: the state is also text for screen readers '+JSON.stringify(lv.sr));
  t(lv.txt[0].startsWith('Reached: Intern')&&lv.txt[4].startsWith('Not reached yet: Principal Architect'),w+'px: chip text reads naturally ('+lv.txt[0]+' | '+lv.txt[4]+')');
  t(!lv.over,w+'px: every tier chip stays inside the profile dialog (the stat grid below it overflows at 375 on the Day 2 tip as well: not part of this change)');
  await A.ev(()=>closeModal())}
 const css=fs.readFileSync(path.resolve(__dirname,'../../css/app.css'),'utf8');
 t(!/\.chip[^{}]*\{[^}]*content:\s*['"]\u25CB/.test(css),'no ○ is supplied through CSS content either');
 t(errs.length==0,'no console/page errors '+errs.join(' | '));await b.close()})();

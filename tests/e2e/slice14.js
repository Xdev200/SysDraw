// Ebook review fixes in the app: quick-check letters, balanced answers, frontend cards (When to use, Pro/Con,
// curated related), duplicate topics (angle box + link to the canonical card).
const {launch,api,sleep}=require('./lib');
(async()=>{const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const {b,p,errs}=await launch();const A=api(p);await p.evaluate(()=>Stories.load());
 // Hinglish Story UI is hidden for now (CONFIG.STORIES_UI=false). This slice checks the story renderer itself, so it turns the Story UI back on in this page only.
 await p.evaluate(()=>{CONFIG.STORIES_UI=true});
 const dist=await A.ev(()=>{const d={A:0,B:0,C:0};for(const s of Object.values(SYSDRAW_STORIES.stories))d['ABC'[s.check.answer]]++;return d});
 const n=dist.A+dist.B+dist.C,exp=n/3;
 t(Object.values(dist).every(k=>Math.abs(k-exp)<=Math.max(1,exp*0.15)),'quick-check answers are spread across A/B/C '+JSON.stringify(dist));
 await A.ev(()=>{STORE.set('readMode','story');openReader('load-balancer')});await sleep(150);
 const lab=await A.ev(()=>[...document.querySelectorAll('.rdopt')].map(b=>b.innerText.trim().slice(0,2)));
 t(JSON.stringify(lab)==='["A.","B.","C."]','reader options are labelled A. B. C. '+JSON.stringify(lab));
 const ans=await A.ev(()=>Stories.get('load-balancer').check.answer);const wrong=(ans+1)%3;
 await A.ev(i=>document.querySelectorAll('.rdopt')[i].click(),wrong);await sleep(80);
 const why=await A.ev(()=>document.querySelector('#rdWhy').innerText);
 const rightLabel=await A.ev(a=>document.querySelectorAll('.rdopt')[a].innerText.trim().slice(0,1),ans);
 t(why.includes('sahi jawab '+'ABC'[ans]+' hai')&&rightLabel==='ABC'[ans],'wrong pick names the right letter, matching the option label: '+why.slice(0,60));
 const fe=await A.ev(()=>Object.values(Concepts.byId).filter(c=>c.id.startsWith('fsd-')));
 t(fe.length===150&&fe.every(c=>c.whenToUse&&c.pros.length&&c.cons.length),'all 150 frontend cards have When to use plus labelled Pro and Con');
 t(fe.every(c=>c.related.length>=2&&c.related.length<=5&&!c.related.includes(c.id)),'frontend related lists are curated (2-5, never self)');
 t(await A.ev(()=>Object.values(Concepts.byId).every(c=>c.related.length<=5&&c.related.every(r=>Concepts.get(r)))),'every related id resolves and lists are at most 5');
 await A.ev(()=>{STORE.set('readMode','standard');openReader('fsd-08-08')});await sleep(120);
 t(await A.ev(()=>!!document.querySelector('.rdangle')&&/Frontend angle/i.test(document.querySelector('.rdangle').innerText)&&/Load Balancer/.test(document.querySelector('.rdangle button').innerText)),'duplicate topic shows its angle box and a link to the canonical card');
 await A.ev(()=>document.querySelector('.rdangle button').click());await sleep(120);
 t(await A.ev(()=>Reader.id==='load-balancer'&&/Load Balancing/.test(document.querySelector('.rdalso').innerText)),'canonical card opens and links back to the angle card');
 t(errs.length==0,'no console/page errors '+errs.join('|'));
 await b.close()})().catch(e=>{console.error('CRASH',e);process.exitCode=1});

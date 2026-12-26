// Story format v3 in the reader: Problem-only frame, labelled beats, Pause after Measure that hides Cause onward until revealed,
// scoreboard, before/after SVG diagram, why-not lines, mini-analogies for topics without a story, JS snippets.
const {launch,api,sleep}=require('./lib');
(async()=>{const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const {b,p,errs}=await launch();const A=api(p);await p.evaluate(()=>Stories.load());
 // Hinglish Story UI is hidden for now (CONFIG.STORIES_UI=false). This slice checks the story renderer itself, so it turns the Story UI back on in this page only.
 await p.evaluate(()=>{CONFIG.STORIES_UI=true});
 const v3=await A.ev(()=>Object.values(SYSDRAW_STORIES.stories).filter(s=>s.format===3).map(s=>s.id));
 t(v3.length>=10,'v3 stories present: '+v3.length+' of '+await A.ev(()=>Stories.count()));
 const id=v3.includes('load-balancer')?'load-balancer':v3[0];
 await A.ev(id=>{STORE.set('readMode','story');openReader(id)},id);await sleep(150);
 const r=await A.ev(()=>({frame:(document.querySelector('.rdframe')||{}).innerText||'',labels:[...document.querySelectorAll('.rdbeat .chip')].map(e=>e.innerText.trim().toLowerCase()),
   fixHidden:document.querySelector('#rdFix').hidden,fixVisible:!!document.querySelector('#rdFix').offsetParent,pause:(document.querySelector('.rdpause')||{}).innerText||'',
   score:document.querySelectorAll('.rdscore tbody tr').length,svg:document.querySelectorAll('.rddiag svg').length,nodes:document.querySelectorAll('.rddiag svg rect').length,
   label:(document.querySelector('.rddiag svg')||{getAttribute:()=>''}).getAttribute('aria-label')||''}));
 t(/Problem:/.test(r.frame)&&!/Idea:/.test(r.frame),'frame line shows only the Problem (no Idea)');
 t(JSON.stringify(r.labels)==='["symptom","measure","cause","analogy / idea","fix","trade-off"]','beats labelled Symptom, Measure, Cause, Analogy / Idea, Fix, Trade-off in order '+JSON.stringify(r.labels));
 t(r.fixHidden&&!r.fixVisible&&/pause/i.test(r.pause)&&/\?/.test(r.pause)&&/fix dikhao/i.test(r.pause),'Pause box asks a question and hides Cause onward');
 await p.click('#rdReveal');await sleep(120);
 t(await A.ev(()=>!document.querySelector('#rdFix').hidden&&!!document.querySelector('#rdFix').offsetParent&&document.querySelector('#rdReveal').disabled),'"Fix dikhao" reveals Cause, Analogy, Fix and Trade-off');
 const sb=await A.ev(id=>Stories.get(id).scoreboard,id);
 t(r.score===sb.length&&r.score>=2&&await A.ev(()=>[...document.querySelectorAll('.rdscore tbody tr')].every(tr=>tr.cells[1].innerText!==tr.cells[2].innerText)),'scoreboard table shows '+r.score+' before/after rows');
 t(r.svg===1&&r.nodes>=4&&/before and after/i.test(r.label),'before/after diagram renders as SVG ('+r.nodes+' boxes)');
 const ans=await A.ev(id=>Stories.get(id).check.answer,id);const wrong=(ans+1)%3;
 await A.ev(i=>document.querySelectorAll('.rdopt')[i].click(),wrong);await sleep(80);
 const wn=await A.ev(()=>[...document.querySelectorAll('.rdwhynot span')].map(e=>e.innerText));
 t(wn.length===2&&wn.every(x=>/^[ABC] kyun nahi:/.test(x)),'answering shows a why-not line for both wrong options '+JSON.stringify(wn.map(x=>x.slice(0,14))));
 t(await A.ev(()=>Object.values(SYSDRAW_STORIES.stories).filter(s=>s.format===3).every(s=>s.check.whyNot.length===3&&s.check.whyNot[s.check.answer]===''&&s.check.whyNot.filter(Boolean).length===2)),'every v3 story keeps whyNot aligned with the shuffled options');
 // Mini-analogy for a topic without a story.
 const mini=await A.ev(()=>Object.keys(SYSDRAW_STORIES.mini||{}));
 const noStory=await A.ev(()=>Object.keys(Concepts.byId).filter(id=>!Stories.get(id)));
 t(noStory.every(id=>mini.includes(id)),'every topic without a story has a mini-analogy ('+noStory.length+' without a story, '+mini.length+' minis)');
 // When every topic has a story, hide one (restored below) so the mini-analogy view is still exercised.
 const miniId=noStory[0]||await A.ev(()=>(()=>{const d=SYSDRAW_STORIES;let id=Object.keys(Concepts.byId).find(x=>!Stories.get(x));if(!id){id='fsd-10-15';window.__heldStory=d.stories[id];delete d.stories[id];d.mini=d.mini||{};d.mini[id]=['Test scene line.','**Test** concept line.','Test catch line.'];window.__heldMini=id}return id})());
 await A.ev(id=>{STORE.set('readMode','story');openReader(id);Reader.setMode('story')},miniId);await sleep(120);
 const m=await A.ev(()=>({lines:document.querySelectorAll('.rdmini p[class^=rdml]').length,soon:/Full story coming soon/.test((document.querySelector('.rdmini')||{}).innerText||''),old:!!document.querySelector('.rdsoon')}));
 t(m.lines===3&&m.soon&&!m.old,'mini-analogy: 3 lines plus "Full story coming soon" '+JSON.stringify(m));
 await A.ev(()=>{if(window.__heldMini){const d=SYSDRAW_STORIES,id=window.__heldMini;d.stories[id]=window.__heldStory;delete d.mini[id];window.__heldMini=null}});
 // JS snippet in the Standard view.
 await A.ev(()=>{Reader.close();openReader('fsd-05-07','standard')});await sleep(120);
 t(await A.ev(()=>{const e=document.querySelector('.rdsnip pre code');return !!e&&/function debounce/.test(e.textContent)&&e.textContent===window.SYSDRAW_SNIPPETS.snippets['fsd-05-07'].code&&e.textContent.split('\n').every(l=>l.length<=60)}),'Standard view shows the runnable debounce snippet, same code as the ebook, within 60 columns');
 t(await A.ev(()=>{const s=window.SYSDRAW_SNIPPETS.snippets;return Object.keys(s).length===15&&['fsd-06-08','fsd-04-10','fsd-07-14','fsd-05-06'].every(id=>s[id])}),'app ships all 15 snippets, including JWT verify, optimistic rollback, cache-first and virtual list');
 await A.ev(()=>{Reader.close();openReader('fsd-06-08','standard')});for(let i=0;i<20&&!(await A.ev(()=>/subtle\.importKey/.test((document.querySelector('.rdsnip pre')||{}).textContent||'')));i++)await sleep(100);
 t(await A.ev(()=>{const e=document.querySelector('.rdsnip pre code');const pre=e&&e.parentElement;return !!e&&/subtle\.importKey/.test(e.textContent)&&pre.scrollWidth<=pre.clientWidth+1}),'JWT snippet (60 columns) shows in the reader without horizontal scroll');
 await p.setViewport({width:390,height:844});await sleep(120);
 t(await A.ev(()=>{const pre=document.querySelector('.rdsnip pre');return !!pre&&pre.scrollWidth<=pre.clientWidth+1&&parseFloat(getComputedStyle(pre).fontSize)>=7.5}),'JWT snippet fits a 390px phone without horizontal scroll');
 await p.setViewport({width:1440,height:900});await sleep(80);
 await p.setViewport({width:768,height:900});await A.ev(id=>{STORE.set('readMode','story');openReader(id)},id);await sleep(150);await p.click('#rdReveal');await sleep(80);
 t(await A.ev(()=>{const b=document.querySelector('#readerBody');return b.scrollWidth<=b.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1}),'no horizontal scroll for a v3 story at 768px');
 t(!errs.length,'no console/page errors '+errs.join('|'));
 await b.close()})().catch(e=>{console.log('FAIL crashed '+e.message);process.exit(1)});

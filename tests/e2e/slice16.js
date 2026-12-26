// Story format v3 reading order, for every story: Problem (no Idea) → hook → Symptom → Measure → Pause, and only after
// "Fix dikhao": Cause → Analogy / Idea → Fix → Trade-off → scoreboard. Nothing past the Pause is visible before the click,
// and the topic's own name does not appear in the visible text above the Pause.
const {launch,api,sleep}=require('./lib');
(async()=>{const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const {b,p,errs}=await launch();const A=api(p);await p.evaluate(()=>Stories.load());
 // Hinglish Story UI is hidden for now (CONFIG.STORIES_UI=false). This slice checks the story renderer itself, so it turns the Story UI back on in this page only.
 await p.evaluate(()=>{CONFIG.STORIES_UI=true});
 const ids=await A.ev(()=>Object.keys(SYSDRAW_STORIES.stories));
 t(ids.length===await A.ev(()=>Object.values(SYSDRAW_STORIES.stories).filter(s=>s.format===3).length),'all '+ids.length+' stories are format v3');
 const bad={order:[],hidden:[],frame:[],leak:[],reveal:[]};
 for(const id of ids){
  await A.ev(id=>{STORE.set('readMode','story');openReader(id)},id);
  const r=await A.ev(()=>{const col=document.querySelector('#readerBody'),pause=document.querySelector('#rdPause'),fix=document.querySelector('#rdFix');
    const seq=[...col.querySelectorAll('.rdframe,.rdhook,.rdbeat,#rdPause,.rdscore')].map(e=>e.id==='rdPause'?'pause':e.classList.contains('rdframe')?'frame':e.classList.contains('rdhook')?'hook':e.classList.contains('rdscore')?'score':[...e.classList].find(c=>c.startsWith('b-')).slice(2));
    const visibleAbove=[...col.querySelectorAll('.rdframe,.rdhook,.rdbeat,#rdPause')].filter(e=>e.offsetParent&&(pause.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_PRECEDING||e===pause)).map(e=>e.innerText).join(' ');
    const shownAfter=[...col.querySelectorAll('*')].filter(e=>(pause.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_FOLLOWING)&&!pause.contains(e)&&!e.closest('.rdpager')&&e.offsetParent&&(e.innerText||'').trim()).length;
    return {seq,hiddenOk:!shownAfter&&fix.hidden&&!fix.offsetParent&&[...fix.querySelectorAll('.rdbeat,.rdmap,.rdtake,#rdCheck')].every(e=>!e.offsetParent),frame:document.querySelector('.rdframe').innerText,visibleAbove}});
  if(r.seq.join()!=='frame,hook,symptom,measure,pause,cause,analogy,fix,tradeoff,score')bad.order.push(id+':'+r.seq.join('>'));
  if(!r.hiddenOk)bad.hidden.push(id);
  if(!/^Problem:/.test(r.frame.trim())||/Idea:/.test(r.frame))bad.frame.push(id);
  const title=await A.ev(id=>Concepts.get(id).title.replace(/\s*\(.*?\)\s*/g,' ').trim().toLowerCase(),id);
  if(r.visibleAbove.toLowerCase().includes(title))bad.leak.push(id+' ('+title+')');
  await A.ev(()=>document.querySelector('#rdReveal').click());
  const after=await A.ev(()=>[...document.querySelectorAll('#rdFix .rdbeat')].filter(e=>e.offsetParent).map(e=>e.querySelector('.chip').innerText.trim().toLowerCase()));
  if(after.join()!=='cause,analogy / idea,fix,trade-off')bad.reveal.push(id+':'+after.join('>'))}
 t(!bad.order.length,'DOM order is Problem, hook, Symptom, Measure, Pause, Cause, Analogy, Fix, Trade-off, scoreboard in every story '+bad.order.slice(0,3).join(' | '));
 t(!bad.hidden.length,'Cause onward (incl. Kya seekha, takeaway, quick check) is hidden until "Fix dikhao" in every story '+bad.hidden.slice(0,5).join(','));
 t(!bad.frame.length,'top frame shows only the Problem in every story '+bad.frame.slice(0,5).join(','));
 t(!bad.leak.length,'topic name never visible above the Pause '+bad.leak.slice(0,5).join(', '));
 t(!bad.reveal.length,'"Fix dikhao" reveals Cause → Analogy / Idea → Fix → Trade-off in every story '+bad.reveal.slice(0,3).join(' | '));
 // Screenshot: the Pause sits above the (still hidden) Cause.
 await p.setViewport({width:1100,height:1500});await A.ev(()=>{STORE.set('readMode','story');openReader('scalability')});await sleep(200);
 const y=await A.ev(()=>{const b=document.querySelector('#readerBody'),m=document.querySelector('.b-measure');b.scrollTop=m.offsetTop-40;return b.scrollTop});
 await A.ev(()=>{const b=document.querySelector('#rdReveal');b.scrollIntoView({block:'center'})});await sleep(150);
 if(process.env.SHOT){await A.ev(()=>document.querySelector('#rdPause').scrollIntoView({block:'center'}));await sleep(150);await p.screenshot({path:process.env.SHOT+'-before.png'});await A.ev(()=>document.querySelector('#rdReveal').click());await sleep(250);
   await A.ev(()=>document.querySelector('#rdPause').scrollIntoView({block:'start'}));await sleep(150);await p.screenshot({path:process.env.SHOT+'-after.png'})}
 // Beat labels: six distinct colours (Cause and Measure used to share blue).
 await A.ev(()=>{STORE.set('readMode','story');openReader('scalability')});await sleep(150);await A.ev(()=>document.querySelector('#rdReveal').click());
 const cols=await A.ev(()=>[...document.querySelectorAll('.rdbeat .chip')].map(e=>getComputedStyle(e).backgroundColor));
 t(cols.length===6&&new Set(cols).size===6,'beat labels use six distinct colours '+cols.join(' '));
 t(!errs.length,'no console/page errors '+errs.join('|'));
 await b.close()})().catch(e=>{console.log('FAIL crashed '+e.message);process.exit(1)});

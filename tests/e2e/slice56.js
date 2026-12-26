// W3-3 story bridge: cast intro in the scenario brief, "Read the story" after Check, the link opens the reader
// in story mode on the scenario's story, and stories stay lazy. Backend and frontend, 1440 and 375.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');
const fs=require('fs'),path=require('path');
const MAP=Object.fromEntries([...fs.readFileSync(path.join(__dirname,'../../js/scenarios.js'),'utf8').matchAll(/id:'([a-z]+\d+)',storyId:'([^']+)'/g),
  ...fs.readFileSync(path.join(__dirname,'../../js/frontend-scenarios.js'),'utf8').matchAll(/F\('([a-z]+\d+)',\{storyId:'([^']+)'/g)].map(m=>[m[1],m[2]]));
const CAST=/Kulhad Labs|Kulhad Feed|\bRiya\b|Naina di|Bablu bhaiya|\bRaju\b/;
const EMOJI=/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u25A0-\u25FF]\uFE0F?/u;
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 t(Object.keys(MAP).length===39,'scenario files declare a storyId for 39 scenarios ('+Object.keys(MAP).length+')');
 for(const [w,h] of [[1440,900],[375,812]]){
  const tag=w+' ';
  const {b,p}=await launch();const A=api(p);await p.setViewport({width:w,height:h});
  const reqs=[];p.on('request',r=>reqs.push(r.url()));const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(BASE+'?app=1');await sleep(900);
  await A.ev(()=>{localStorage.clear()});await p.reload();await sleep(700);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});
  // Hinglish Story UI is hidden for now (CONFIG.STORIES_UI=false). This slice checks story behaviour itself, so it turns the Story UI back on in this page only.
  await p.evaluate(()=>{CONFIG.STORIES_UI=true});
  const storiesReq=()=>reqs.filter(u=>/\/data\/stories\.js/.test(u)).length;
  t(storiesReq()===0,tag+'?app=1 boot does not request data/stories.js ('+storiesReq()+')');
  const panel=async()=>{if(w===375){await A.ev(()=>setDrawer('side'));await sleep(350)}};
  const open=async id=>{await A.ev(id=>{const s=findS(id);if(s.track&&s.track!==curTrack)setTrack(s.track,{keepScenario:true});cur=s;lastRes=null;revealed=new Set();setGraph(s.start);updateHeader();setTab('brief')},id);await sleep(120);await panel()};

  // ---- cast intro on every scenario; Requirements stays above 600 px at 1440x900 ----
  const ids=await A.ev(()=>[...BACKEND_SCENARIOS,...FRONTEND_SCENARIOS].map(s=>s.id));
  const bad=[],tops=[];
  for(const id of ids){await open(id);
   const r=await A.ev(()=>{const sb=document.querySelector('#sideBody'),ci=sb.querySelector('.castintro'),h2=sb.querySelector('h2'),br=sb.querySelector('.brief');
    const h3=[...sb.querySelectorAll('h3')].find(h=>/^Requirements/.test(h.textContent));
    if(!ci)return{missing:true,top:Math.round(h3.getBoundingClientRect().top+sb.scrollTop)};
    const rg=document.createRange();rg.selectNodeContents(ci);const tw=rg.getBoundingClientRect();
    return{text:ci.textContent.trim(),intro:!!(cur&&cur.castIntro===ci.textContent.trim()),between:!!(h2.compareDocumentPosition(ci)&Node.DOCUMENT_POSITION_FOLLOWING)&&!!(ci.compareDocumentPosition(br)&Node.DOCUMENT_POSITION_FOLLOWING),
     spill:tw.right>ci.getBoundingClientRect().right+1||ci.scrollWidth>ci.clientWidth+1,visible:ci.getBoundingClientRect().height>0,top:Math.round(h3.getBoundingClientRect().top+sb.scrollTop),link:!!sb.querySelector('#readStory')}});
   tops.push(id+':'+r.top);
   if(r.missing)bad.push(id+' no intro');else{if(!r.intro)bad.push(id+' text differs');if(!r.between)bad.push(id+' not between title and brief');if(r.spill)bad.push(id+' spills');if(!r.visible)bad.push(id+' hidden');if(!CAST.test(r.text))bad.push(id+' no cast');if(EMOJI.test(r.text))bad.push(id+' emoji');if(r.link)bad.push(id+' story link before Check')}
  }
  t(bad.length===0,tag+'all 39 scenarios show their cast intro between the title and the brief, unclipped, with the cast and no emoji, and no story link before Check'+(bad.length?' — '+bad.join('; '):''));
  const maxTop=Math.max(...tops.map(x=>+x.split(':')[1]));
  if(w===1440)t(maxTop<600,tag+'Requirements heading top stays < 600 px on all 39 (max '+maxTop+')');
  console.log('INFO '+tag+'Requirements tops '+tops.join(' '));
  t(storiesReq()===0,tag+'opening scenarios and reading briefs requests no story text ('+storiesReq()+')');

  // ---- Read the story after Check, backend and frontend ----
  for(const [id,kind] of [['b3','backend'],['e1','backend expert, no learn block'],['fi3','frontend'],['fb5','frontend duplicate concept']]){
   await open(id);
   await A.ev(()=>{doCheck();document.querySelector('#toasts').innerHTML=''});await sleep(200);await panel();
   const r=await A.ev(()=>{const sb=document.querySelector('#sideBody'),btn=sb.querySelector('#readStory'),res=sb.querySelector('.res'),list=sb.querySelector('.checklist');
    if(!btn)return{missing:true};
    const q=btn.getBoundingClientRect();
    return{text:btn.textContent.replace(/\s+/g,' ').trim(),story:btn.dataset.story,afterRes:!!(res&&res.compareDocumentPosition(btn)&Node.DOCUMENT_POSITION_FOLLOWING),beforeList:!!(list&&btn.compareDocumentPosition(list)&Node.DOCUMENT_POSITION_FOLLOWING),
     spill:btn.scrollWidth>btn.clientWidth+1||q.right>sb.getBoundingClientRect().right+1,name:btn.innerText.replace(/\s+/g,' ').trim()}});
   const want=MAP[id];
   t(!r.missing&&/^Read the story/.test(r.text),tag+id+' ('+kind+'): "Read the story" appears after Check'+(r.missing?' — missing':' ('+r.text+')'));
   if(r.missing)continue;
   t(r.story===want,tag+id+': the link targets the mapped story '+want+' ('+r.story+')');
   t(r.afterRes&&r.beforeList,tag+id+': the link sits under the Check result and above the checklist');
   t(!r.spill,tag+id+': the link is not clipped');
   const before=storiesReq();
   await p.evaluate(()=>document.querySelector('#readStory').click());await sleep(1600);
   const rd=await A.ev(()=>({open:Reader.open,id:Reader.id,mode:Reader.mode,story:!!document.querySelector('#reader .rdstory, #reader .rdhook'),back:(document.querySelector('#reader .rdback')||{}).textContent,loaded:!!window.SYSDRAW_STORIES}));
   t(rd.open&&rd.mode==='story'&&rd.id===want&&rd.story,tag+id+': clicking it opens the reader in story mode on '+want+' '+JSON.stringify(rd));
   t(rd.loaded&&storiesReq()===before+(before?0:1),tag+id+': stories.js loads only when the reader opens ('+before+' → '+storiesReq()+')');
   t(/Back to scenario/.test(rd.back||''),tag+id+': the reader offers "Back to scenario" ('+rd.back+')');
   await p.evaluate(()=>document.querySelector('#reader .rdback').click());await sleep(400);
   const back=await A.ev(()=>({open:Reader.open,modal:document.querySelector('#modal').classList.contains('on'),cur:cur&&cur.id,res:!!document.querySelector('#sideBody .res')}));
   t(!back.open&&!back.modal&&back.cur===id&&back.res,tag+id+': Back to scenario closes the reader and returns to the same scenario with its result '+JSON.stringify(back));
  }
  // free build and custom scenarios get no story link
  await A.ev(()=>{freeBuild();doCheck()});await sleep(200);
  t(await A.ev(()=>!document.querySelector('#readStory')&&!document.querySelector('.castintro')),tag+'free build shows no cast intro and no story link');
  // a reader opened from the guide still goes back to the guide
  await A.ev(()=>{showLearn()});await sleep(300);await A.ev(()=>openTopic('caching'));await sleep(800);
  t(await A.ev(()=>Reader.open&&/Back to guide/.test(document.querySelector('#reader .rdback').textContent)),tag+'a reader opened from the guide still says "Back to guide"');
  t(errs.length===0,tag+'no page errors '+errs.join(' | '));
  await b.close();
 }
 srv.close()})();

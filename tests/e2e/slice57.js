// W3-5 + W3-6: the Hint button shows the scenario's tips (tip 1, tip 2, tip 3) before the failing check's hint, and the
// progression resets on scenario switch and on Reset. Hinglish reader blocks carry lang="hi-Latn"; the Standard/Hinglish
// switch beside the brief toggles brief / brief_hi (hi-Latn on Hinglish), persists across reload and scenario switches,
// hides when a scenario has no brief_hi, and keeps the Requirements heading above 600 px at 1440x900. 1440 and 375.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');
const fs=require('fs'),path=require('path');
const AXE=[process.env.AXE_CORE,'/workspace/w2d4-tools/node_modules/axe-core/axe.min.js'].filter(Boolean).find(f=>fs.existsSync(f));
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 for(const [w,h] of [[1440,900],[375,812]]){
  const tag=w+' ';
  const {b,p,errs}=await launch();const A=api(p);await p.setViewport({width:w,height:h});
  await A.ev(()=>{localStorage.clear()});await p.reload();await sleep(700);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});
  // Hinglish Story UI is hidden for now (CONFIG.STORIES_UI=false). This slice checks story behaviour itself, so it turns the Story UI back on in this page only.
  await p.evaluate(()=>{CONFIG.STORIES_UI=true});
  // set cur directly so campaign locks do not block later scenarios (as slice56 does)
  const open=async id=>{await A.ev(id=>{const s=findS(id);if(s.track&&s.track!==curTrack)setTrack(s.track,{keepScenario:true});cur=s;lastRes=null;revealed=new Set();attemptHints=0;if(typeof tipsShown!=='undefined')tipsShown=0;setGraph(s.start);updateHeader();setTab('brief');document.querySelector('#toasts').innerHTML=''},id);await sleep(120)};
  const panel=async()=>{if(w===375){await A.ev(()=>setDrawer('side'));await sleep(300)}};
  const hint=async()=>{await A.ev(()=>{document.querySelector('#toasts').innerHTML='';hintBtn()});await sleep(60);
   return A.ev(()=>{const ts=[...document.querySelectorAll('#toasts .toast')];const x=ts[ts.length-1];return x?{title:x.querySelector('.tt').textContent.trim(),body:x.textContent.slice(x.querySelector('.tt').textContent.length).trim()}:{title:'',body:''}})};
  const tips=id=>A.ev(id=>findS(id).tips,id);

  // ---- W3-5: tip order, then the failing check's hint ----
  for(const id of ['b3','fi3']){
   await open(id);const T=await tips(id);
   const seq=[];for(let k=0;k<T.length;k++)seq.push(await hint());
   seq.forEach((x,k)=>t(x.title==='Tip '+(k+1)+' of '+T.length&&x.body===T[k],tag+id+' Hint '+(k+1)+' shows tip '+(k+1)+' of '+T.length+': '+JSON.stringify(x)));
   const listed=await A.ev(()=>[...document.querySelectorAll('#sideBody .tips .tip')].map(e=>e.textContent.replace(/^Tip \d+ of \d+: /,'').trim()));
   t(JSON.stringify(listed)===JSON.stringify(T),tag+id+' the Scenario panel lists the '+T.length+' tips in order ('+listed.length+')');
   const st=await A.ev(()=>({revealed:revealed.size,attempt:attemptHints}));
   t(st.revealed===0&&st.attempt===0,tag+id+' tips reveal no check hint and do not count as hints used '+JSON.stringify(st));
   const nx=await hint();
   const firstFail=await A.ev(()=>{const r=grade(cur,g).rs.find(x=>!x.ok);return r?r.hint:null});
   t(nx.title==='Hint'&&nx.body===firstFail&&await A.ev(()=>revealed.size)===1,tag+id+' Hint '+(T.length+1)+' shows the failing check\'s hint: '+JSON.stringify(nx));
   // scenario switch resets the tip progression
   await open(id==='b3'?'b4':'fb1');
   const sw=await hint();
   t(sw.title==='Tip 1 of 3',tag+id+' after switching scenario, Hint starts again at tip 1: '+JSON.stringify(sw));
  }
  // Reset scenario resets tips and revealed hints
  await open('b2');await hint();await hint();await hint();await hint();
  const pre=await A.ev(()=>({tips:document.querySelectorAll('#sideBody .tips .tip').length,revealed:revealed.size}));
  await A.ev(()=>{resetDesign()});await sleep(100);
  if(await A.ev(()=>!!document.querySelector('#modal.on #cfOk'))){await A.ev(()=>document.querySelector('#cfOk').click());await sleep(100)}
  const post=await A.ev(()=>({tips:document.querySelectorAll('#sideBody .tips .tip').length,revealed:revealed.size}));
  const again=await hint();
  t(pre.tips===3&&pre.revealed===1&&post.tips===0&&post.revealed===0&&again.title==='Tip 1 of 3',tag+'b2 Reset scenario clears tips and revealed hints, next Hint is tip 1 '+JSON.stringify({pre,post,again}));
  // free build has no tips: Hint goes straight to a check hint
  await A.ev(()=>{freeBuild();setGraph({nodes:[],edges:[]})});
  const fb=await hint();
  t(fb.title!==''&&!/^Tip/.test(fb.title),tag+'free build (no tips) skips straight to check hints: '+JSON.stringify(fb));

  // ---- W3-6: lang on Hinglish reader blocks ----
  await A.ev(()=>{openReader('caching','story')});await sleep(1600);
  const st=await A.ev(()=>{const a=document.querySelector('#reader article');return a?{cls:a.className,lang:a.getAttribute('lang')}:null});
  t(st&&/story/.test(st.cls)&&st.lang==='hi-Latn',tag+'reader story mode: article lang="hi-Latn" '+JSON.stringify(st));
  await A.ev(()=>{Reader.setMode('standard')});await sleep(400);
  const sd=await A.ev(()=>{const a=document.querySelector('#reader article'),n=document.querySelector('#reader .rdnudge');return{lang:a.getAttribute('lang'),nudge:n?n.getAttribute('lang'):'missing',hiInside:[...a.querySelectorAll('[lang="hi-Latn"]')].map(e=>e.className)}});
  t(sd.lang===null,tag+'reader Standard mode: article is not marked Hinglish '+JSON.stringify(sd.lang));
  t(sd.nudge==='hi-Latn'||sd.nudge==='missing',tag+'reader Standard mode: the Hinglish nudge is lang="hi-Latn" ('+sd.nudge+')');
  await A.ev(()=>{Reader.close()});await sleep(200);

  // ---- W3-6: Standard/Hinglish switch beside the brief ----
  await A.ev(()=>{STORE.del('ui.briefLang')});
  const briefState=()=>A.ev(()=>{const sb=document.querySelector('#sideBody'),br=sb.querySelector('.brief'),sw=sb.querySelector('.briefsw');
   const pressed=sw?[...sw.querySelectorAll('button')].filter(x=>x.getAttribute('aria-pressed')==='true').map(x=>x.dataset.lang):[];
   const h3=[...sb.querySelectorAll('h3')].find(h=>/^Requirements/.test(h.textContent));
   return{text:br?br.textContent.trim():null,lang:br?br.getAttribute('lang'):null,sw:!!sw,group:sw?sw.getAttribute('role')+'|'+(sw.getAttribute('aria-label')||''):null,
    labels:sw?[...sw.querySelectorAll('button')].map(x=>x.textContent.trim()):[],pressed,stored:STORE.get('ui.briefLang'),
    beforeBrief:!!(sw&&br&&(sw.compareDocumentPosition(br)&Node.DOCUMENT_POSITION_FOLLOWING)),top:h3?Math.round(h3.getBoundingClientRect().top+sb.scrollTop):null,
    en:cur.brief,hi:cur.brief_hi||null}});
  await open('b3');await panel();let s=await briefState();
  t(s.sw&&s.labels.join('|')==='Standard|Hinglish'&&s.group==='group|Brief language'&&s.beforeBrief,tag+'b3 shows a Standard/Hinglish switch just before the brief '+JSON.stringify({labels:s.labels,group:s.group}));
  t(s.text===s.en&&s.lang===null&&s.pressed.join()==='standard',tag+'b3 default is the Standard brief, not marked Hinglish, Standard pressed');
  const clickLang=async k=>{await A.ev(k=>{const x=document.querySelector('.briefsw [data-lang="'+k+'"]');if(x)x.click()},k);await sleep(120)};
  await clickLang('hi');s=await briefState();
  t(!!s.hi&&s.text===s.hi&&s.lang==='hi-Latn'&&s.pressed.join()==='hi'&&s.stored==='hi',tag+'b3 Hinglish shows brief_hi with lang="hi-Latn" and stores the choice '+JSON.stringify({lang:s.lang,stored:s.stored,pressed:s.pressed}));
  t(await A.ev(()=>document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.lang==='hi'),tag+'b3 focus stays on the Hinglish button after switching');
  await open('fi3');s=await briefState();
  t(s.text===s.hi&&s.lang==='hi-Latn',tag+'fi3 (another track) keeps Hinglish after a scenario switch');
  await p.reload();await sleep(800);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});
  // Hinglish Story UI is hidden for now (CONFIG.STORIES_UI=false). This slice checks story behaviour itself, so it turns the Story UI back on in this page only.
  await p.evaluate(()=>{CONFIG.STORIES_UI=true});
  await open('b3');s=await briefState();
  t(s.text===s.hi&&s.lang==='hi-Latn'&&s.pressed.join()==='hi',tag+'b3 Hinglish choice survives a reload '+JSON.stringify({lang:s.lang,stored:s.stored}));
  await clickLang('standard');s=await briefState();
  t(s.text===s.en&&s.lang===null&&s.pressed.join()==='standard'&&s.stored==='standard',tag+'b3 Standard brings back the English brief without lang');
  await p.reload();await sleep(800);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});
  // Hinglish Story UI is hidden for now (CONFIG.STORIES_UI=false). This slice checks story behaviour itself, so it turns the Story UI back on in this page only.
  await p.evaluate(()=>{CONFIG.STORIES_UI=true});
  await open('b3');s=await briefState();
  t(s.text===s.en&&s.stored==='standard',tag+'b3 Standard choice survives a reload');

  // missing brief_hi hides the switch and shows the Standard brief
  await clickLang('hi').catch(()=>{});
  await A.ev(()=>{STORE.set('ui.briefLang','hi')});
  const cu=await A.ev(()=>{const c={id:'cw3d6',custom:true,track:curTrack,tier:'Custom',type:'build',title:'My scenario',brief:'A custom brief written by the learner.',reqs:[],required:[],forbidden:[],rules:['entry','conn'],stats:{},model:''};
   P.custom.push(c);cur=c;lastRes=null;setGraph({nodes:[],edges:[]});updateHeader();setTab('brief');
   const sb=document.querySelector('#sideBody');return{sw:!!sb.querySelector('.briefsw'),text:sb.querySelector('.brief')&&sb.querySelector('.brief').textContent,lang:sb.querySelector('.brief')&&sb.querySelector('.brief').getAttribute('lang')}});
  t(!cu.sw&&cu.text==='A custom brief written by the learner.'&&cu.lang===null,tag+'custom scenario without brief_hi: switch hidden, Standard brief shown '+JSON.stringify(cu));

  // Requirements heading stays above 600 px at 1440x900, with the switch and the Hinglish brief
  for(const lang of ['standard','hi']){
   await A.ev(l=>STORE.set('ui.briefLang',l),lang);
   const ids=await A.ev(()=>[...BACKEND_SCENARIOS,...FRONTEND_SCENARIOS].map(s=>s.id));
   const tops=[],nosw=[];
   for(const id of ids){await open(id);const x=await briefState();tops.push([id,x.top]);if(!x.sw)nosw.push(id)}
   const max=tops.reduce((m,x)=>x[1]>m[1]?x:m,['',0]);
   t(nosw.length===0,tag+lang+' all 39 scenarios show the switch'+(nosw.length?' -- missing: '+nosw.join(','):''));
   if(w===1440)t(max[1]<600,tag+lang+' Requirements heading top < 600 px on all 39 (max '+max[1]+' px, '+max[0]+')');
   else console.log('INFO '+tag+lang+' Requirements heading top max '+max[1]+' px ('+max[0]+')');
  }
  if(AXE){
   await A.ev(()=>{STORE.set('ui.briefLang','hi')});await open('b3');await hint();
   if(w===375){await A.ev(()=>setDrawer('side'));await sleep(300)}
   await p.addScriptTag({path:AXE});
   const v=await A.ev(async()=>{const r=await axe.run(document,{runOnly:{type:'rule',values:['color-contrast','html-has-lang','valid-lang','aria-valid-attr-value','button-name','aria-allowed-attr']}});return r.violations.map(x=>x.id+':'+x.nodes.length)});
   t(v.length===0,tag+'axe (contrast, lang, aria) on the Hinglish brief with a tip shown: '+JSON.stringify(v));
  } else console.log('SKIP '+tag+'axe-core not found');
  t(errs.length===0,tag+'no page errors '+errs.join(' | '));
  await b.close();
 }
 srv.close()})().catch(e=>{console.log('FAIL crashed '+e.stack);process.exit(1)});

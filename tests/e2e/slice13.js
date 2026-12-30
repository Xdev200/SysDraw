// Full-screen reader: Standard | Hinglish Story switch, preference, pilot stories, fallback, keyboard, prev/next, 768px.
// Hinglish Story UI hidden for now (CONFIG.STORIES_UI=false): the switch checks now assert the tabs and story are hidden and the reader opens Standard.
const {launch,api,sleep}=require('./lib');
const PILOTS=['load-balancer','caching','cdn','sharding','message-queue','fsd-01-01','fsd-02-01','fsd-05-07','fsd-04-07','fsd-07-14'];
(async()=>{const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const {b,p,errs}=await launch();const A=api(p);await p.evaluate(()=>Stories.load());
 t(await A.ev(P=>Stories.count()>=10&&P.every(id=>Stories.get(id)&&Concepts.get(id)),PILOTS),'pilot stories load on file:// and map to real concepts');
 t(await A.ev(()=>Object.keys(SYSDRAW_STORIES.stories).every(id=>{const s=Stories.get(id);return Concepts.get(id)&&s.words>=250&&s.words<=400&&s.kyaSeekha.length>=3&&s.check.options[s.check.answer]&&Concepts.get(s.teaser.next)})),'every story maps to a real concept with 250-400 words, a mapping, a valid check and a real teaser target');
 t(await A.ev(P=>P.every(id=>{const s=Stories.get(id);return s.words>=250&&s.words<=400&&s.kyaSeekha.length>=3&&s.check.options[s.check.answer]&&Concepts.get(s.teaser.next)}),PILOTS),'every pilot has 250-400 words, a mapping, a valid quick check and a real teaser target');
 await A.ev(()=>{setTrack('backend',{keepScenario:true});guideMod='networking';showLearn()});await sleep(150);
 await A.ev(()=>[...document.querySelectorAll('#mbox .glist .lcard')].find(e=>/Load Balancer/.test(e.innerText)).click());await sleep(200);
 const r1=await A.ev(()=>({on:document.querySelector('#reader.on')!=null,modal:document.querySelector('#modal').classList.contains('on'),mode:Reader.mode,tabs:!!document.querySelector('#rdTabs'),std:!!document.querySelector('#readerBody .clead, #readerBody .lesson'),story:!!document.querySelector('#readerBody .rdstory, #readerBody .rdhook'),hook:!!document.querySelector('.rdhook'),map:document.querySelectorAll('.rdmap .rdmr').length,side:document.querySelector('#sideBody .ctitle2')&&document.querySelector('#sideBody .ctitle2').innerText}));
 t(r1.on&&!r1.modal&&r1.mode=='standard'&&!r1.tabs&&r1.std&&!r1.story&&r1.side=='Load Balancer','clicking a topic opens the full-screen reader on Standard with no Story tab (Story UI hidden), side panel in sync '+JSON.stringify(r1));
 t(await A.ev(()=>!!document.querySelector('#rdBar')&&!document.querySelector('.rdmeta')&&!document.querySelector('.rdteaser')&&!document.querySelector('.rdnudge')),'Standard shows the progress bar and no story read time, teaser or story nudge');
 await A.ev(()=>{const b=document.querySelector('#readerBody');b.scrollTop=b.scrollHeight;b.dispatchEvent(new Event('scroll'))});await sleep(80);
 t(await A.ev(()=>parseInt(document.querySelector('#rdBar').style.width)>=95),'progress bar fills as you scroll to the end');
 t(await A.ev(()=>!document.querySelector('#readerBody .rdopt')&&!document.querySelector('#readerBody #rdCheck')),'no story quick check in the Standard reader while the Story UI is hidden');
 t(await A.ev(()=>Reader.mode=='standard'&&!!document.querySelector('#readerBody .clead, #readerBody .lesson')&&!document.querySelector('[data-act=readerMode]')),'the reader shows the definition and offers no mode switch');
 await p.keyboard.press('Escape');await sleep(80);t(await A.ev(()=>!Reader.open&&!document.querySelector('#reader.on')),'Esc closes the reader');
 await p.reload();await sleep(600);await A.ev(()=>openReader('caching'));await sleep(100);
 t(await A.ev(()=>Reader.mode=='standard'&&!document.querySelector('#rdTabs')),'saved Standard preference survives a reload, still no Story tab');
 await A.ev(()=>STORE.set('readMode','story'));await p.keyboard.press('Escape');await A.ev(()=>openReader('cdn'));await sleep(100);
 t(await A.ev(()=>Reader.mode=='standard'&&!document.querySelector('.rdhook')&&!!document.querySelector('#readerBody .clead, #readerBody .lesson')&&STORE.get('readMode')=='story'),'a saved Story preference is kept but ignored: the next pilot opens Standard');
 await A.ev(()=>Reader.go('sharding'));await sleep(120);t(await A.ev(()=>Reader.id=='sharding'&&Reader.mode=='standard'&&!document.querySelector('.rdteaser')),'moving to the next topic (Sharding) stays on Standard, with no story teaser');
 // The fallback topic fsd-10-15 now shows its approved lesson instead of the .clead definition, so both are accepted.
 // All 200 topics have stories now; if none is missing, hide one story for this check (restored below) so the no-story path stays tested.
 const noStory=await A.ev(()=>(()=>{const d=SYSDRAW_STORIES;let id=Object.keys(Concepts.byId).find(x=>!Stories.get(x));if(!id){id='fsd-10-15';window.__heldStory=d.stories[id];delete d.stories[id];d.mini=d.mini||{};d.mini[id]=['Test scene line.','**Test** concept line.','Test catch line.'];window.__heldMini=id}return id})());await A.ev(id=>openReader(id),noStory);await sleep(100);
 t(await A.ev(()=>Reader.mode=='standard'&&!!document.querySelector('#readerBody .clead, #readerBody .lesson')&&!document.querySelector('#rdTabs')),'topic without a story opens Standard, with no Story tab');
 await A.ev(()=>Reader.show(Reader.id,'story'));await sleep(100);t(await A.ev(()=>Reader.mode=='standard'&&!document.querySelector('.rdmini')&&!document.querySelector('.rdsoon')&&!!document.querySelector('#readerBody .clead, #readerBody .lesson')),'asking for story mode on a topic without a story still shows the definition, not the mini-analogy');
 await A.ev(()=>{if(window.__heldMini){const d=SYSDRAW_STORIES,id=window.__heldMini;d.stories[id]=window.__heldStory;delete d.mini[id];window.__heldMini=null}});
 await A.ev(()=>openReader('fsd-05-07'));await sleep(80);const before=await A.ev(()=>document.querySelector('.rdpos').innerText);
 await p.keyboard.press('ArrowRight');await sleep(100);const after=await A.ev(()=>document.querySelector('.rdpos').innerText);
 await p.keyboard.press('ArrowLeft');await sleep(100);
 t(before=='7 / 15'&&after=='8 / 15'&&await A.ev(()=>Reader.id=='fsd-05-07'),'Arrow keys move to next/previous topic in the module '+before+' then '+after);
 await A.ev(()=>{const b=document.querySelector('#readerBody');b.scrollTop=b.scrollHeight});await p.click('.rdnext');await sleep(100);t(await A.ev(()=>document.querySelector('.rdpos').innerText=='8 / 15'),'Next button moves within the module');
 await p.click('.rdback');await sleep(150);t(await A.ev(()=>!Reader.open&&document.querySelector('#modal').classList.contains('on')&&/API Design/.test(document.querySelector('.gmodh').innerText)),'Back to guide closes the reader and opens the topic module');
 await A.ev(()=>closeModal());
 await A.ev(()=>showConcept('caching'));await sleep(80);await p.click('#sideBody .gfull');await sleep(100);t(await A.ev(()=>Reader.open&&Reader.id=='caching'),'reading panel "Full screen" button opens the reader');
 t(await A.ev(()=>{const n=SysDraw.graph.nodes.length;sel={n:SysDraw.graph.nodes[0]};dispatchEvent(new KeyboardEvent('keydown',{key:'Delete',bubbles:true}));return SysDraw.graph.nodes.length==n}),'keys inside the reader never edit the canvas');
 for(const id of ['fsd-04-07','load-balancer']){await p.setViewport({width:768,height:900});await A.ev(id=>{STORE.set('readMode','story');openReader(id)},id);await sleep(150);
  t(await A.ev(()=>{const b=document.querySelector('#readerBody');return b.scrollWidth<=b.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1&&document.querySelector('.rdcol').getBoundingClientRect().right<=innerWidth}),'no horizontal scroll in the reader at 768px ('+id+')')}
 t(errs.length==0,'no console/page errors '+errs.join('|'));
 await b.close()})().catch(e=>{console.error('CRASH',e);process.exitCode=1});

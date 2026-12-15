// Study guide: tile layout on both tracks, backend grouped by category, module drill-down, reading-panel prev/next + back to guide, viewed progress.
const {launch,api,sleep}=require('./lib');
(async()=>{const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const {b,p,errs}=await launch();const A=api(p);
 await A.ev(()=>{setTrack('frontend',{keepScenario:true});showLearn()});await sleep(200);
 const fe=await A.ev(()=>({tiles:document.querySelectorAll('#mbox.guide .gtile').length,hero:!!document.querySelector('#mbox .ghero svg'),sticky:getComputedStyle(document.querySelector('.gsearch')).position,first:document.querySelector('.gtile .chip').textContent}));
 t(fe.tiles==10&&fe.hero&&fe.sticky=='sticky'&&fe.first=='Week 1','frontend Learn shows 10 module tiles, hero art and a sticky search '+JSON.stringify(fe));
 await p.click('.gtile[data-g="07-browser-ui-architecture"]');await sleep(150);
 t(await A.ev(()=>document.querySelectorAll('#mbox .glist .lcard').length==15&&/Browser & UI Architecture/.test(document.querySelector('.gmodh').innerText)),'clicking a tile expands it to its 15-topic list');
 await p.click('#mbox .glist .lcard:nth-child(2)');await sleep(200);t(await A.ev(()=>Reader.open&&document.querySelector('#reader').classList.contains('on')),'topic opens the full-screen reader');await p.keyboard.press('Escape');await sleep(80);
 const c1=await A.ev(()=>({tab,t:document.querySelector('#sideBody .ctitle2').innerText,pos:document.querySelector('#sideBody .cpos').innerText,paper:document.querySelector('#sideBody').classList.contains('paper'),chip:document.querySelector('#sideBody .ckicker .chip').innerText,open:document.querySelector('#modal').classList.contains('on')}));
 t(c1.tab=='inspect'&&c1.pos=='2 / 15'&&c1.paper&&/Week 1/.test(c1.chip)&&!c1.open,'topic row opens the reading-panel card with module chip and position '+JSON.stringify(c1));
 await p.click('#sideBody .cnext');await sleep(120);const c2=await A.ev(()=>[document.querySelector('#sideBody .ctitle2').innerText,document.querySelector('#sideBody .cpos').innerText]);
 t(c2[0]!=c1.t&&c2[1]=='3 / 15','Next goes to topic 3 of the module: '+c2.join(' '));
 await p.click('#sideBody .cprev');await sleep(120);t(await A.ev(()=>document.querySelector('#sideBody .ctitle2').innerText)==c1.t,'Previous returns to topic 2');
 await A.ev(()=>{const id=Concepts.frontendModules()[0].topicIds[0];showConcept(id)});await sleep(80);t(await A.ev(()=>!document.querySelector('#sideBody .cprev')&&!!document.querySelector('#sideBody .cnext')),'first topic has Next but no Previous');
 await p.click('#sideBody .cnav .gback');await sleep(150);
 const back=await A.ev(()=>({on:document.querySelector('#modal').classList.contains('on'),mod:document.querySelector('.gmodh')&&document.querySelector('.gmodh').innerText,seen:document.querySelectorAll('#mbox .lcard.seen').length}));
 t(back.on&&/Browser & UI Architecture/.test(back.mod)&&back.seen>=3,'Back to guide reopens the same module with viewed topics ticked '+back.seen);
 t(await A.ev(()=>JSON.parse(STORE.get('viewed')).includes('fsd-07-02')&&STORE.ns=='sysdraw.'),'viewed topics persist in localStorage under the app namespace');
 await p.click('.gmod>.gback');await sleep(120);t(await A.ev(()=>/3 read/.test(document.querySelector('.gtile').innerText)),'tile shows module progress (3 read)');
 // backend: grouped by category
 await A.ev(()=>{closeModal();setTrack('backend',{keepScenario:true});guideMod=null;showLearn()});await sleep(200);
 const be=await A.ev(()=>{const tiles=[...document.querySelectorAll('#mbox .gtile')];return{n:tiles.length,ids:tiles.map(x=>x.dataset.g),sum:guideGroups('backend').reduce((n,g)=>n+g.ids.length,0),ok:guideGroups('backend').every(g=>g.ids.every(id=>Concepts.get(id).category===g.id))}});
 t(be.n==6&&be.sum==65&&be.ok&&be.ids[0]=='foundations','backend Learn groups all 65 concepts into 6 category tiles '+be.ids.join(','));
 await p.click('.gtile[data-g="data-storage"]');await sleep(150);await p.click('#mbox .glist .lcard');await sleep(200);await p.keyboard.press('Escape');await sleep(80);
 t(await A.ev(()=>/Data storage/.test(document.querySelector('#sideBody .ckicker .chip').innerText)&&!!document.querySelector('#sideBody .cnext')),'backend concept card shows its category chip and Next');
 await A.ev(()=>showLearn());await A.ev(()=>{const i=document.querySelector('#learnQ');i.value='shard';i.dispatchEvent(new Event('input'))});await sleep(150);
 t(await A.ev(()=>[...document.querySelectorAll('#mbox .gres .lcard b')].some(e=>/Shard/i.test(e.textContent))&&document.activeElement.id=='learnQ'),'backend search finds sharding and keeps focus in the search box');
 for(const w of [1024,768]){await p.setViewport({width:w,height:800});await sleep(150);
  t(await A.ev(()=>{const m=document.querySelector('#mbox').getBoundingClientRect();return m.right<=innerWidth&&document.querySelector('#mbox').scrollWidth<=document.querySelector('#mbox').clientWidth+1}),'Learn modal fits without horizontal scroll at '+w+'px')}
 t(errs.length==0,'no console/page errors '+errs.join('|'));
 await b.close()})().catch(e=>{console.error('CRASH',e);process.exitCode=1});

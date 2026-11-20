// LIVE_TIERS: non-live tiers are 'Coming soon'; badge visibility follows live content.
const {launch,api,sleep}=require('./lib');
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 await p.keyboard.press('Escape');
 const cfg=await A.ev(()=>({live:CONFIG.LIVE_TIERS,nLive:liveScenarios().length,nSoon:SCENARIOS.filter(s=>!isLive(s)).length,soonIds:SCENARIOS.filter(s=>!isLive(s)).map(s=>s.id)}));
 t(cfg.nSoon>0,'some tiers not live: '+JSON.stringify(cfg));
 await A.click('#btnMap');
 const info=await A.ev(()=>({soon:document.querySelectorAll('#mbox .mn.soon').length,txt:document.querySelector('#mbox').innerText}));
 t(info.soon==cfg.nSoon,`${cfg.nSoon} non-live cards marked Coming soon (${info.soon})`);t(info.txt.includes(`0 / ${cfg.nLive*3} stars`),`star total counts only the ${cfg.nLive} live scenarios`);
 const soon=await p.$('#mbox .mn.soon');await soon.click();await sleep(100);t(await A.ev(()=>!cur||isLive(cur))&&/Coming soon/.test(await A.ev(()=>document.querySelector('#toasts').innerText)),'clicking a Coming-soon card only toasts');
 t(await A.ev(ids=>ids.every(id=>!openScenario(id)&&!playable(findS(id))),cfg.soonIds),'non-live scenarios not openable via API either');
 await p.keyboard.press('Escape');await A.click('#chip');
 const prof=await A.ev(()=>({n:document.querySelectorAll('#mbox .ach').length,vis:visibleAch().length,txt:document.querySelector('#mbox').innerText,hidden:ACH.filter(a=>!visibleAch().includes(a)).map(a=>a[2])}));
 t(prof.n==prof.vis&&prof.hidden.every(h=>!prof.txt.includes(h)),`profile shows ${prof.n} badges; hidden: ${prof.hidden.join(', ')}`);
 // every visible tier/theme badge refers only to live scenarios; thresholds reachable
 const r=await A.ev(()=>{const L=liveScenarios(),per=s=>Math.round(TIER_XP[s.tier])+Math.round(TIER_XP[s.tier]*.25)+30;
  return{xp:L.reduce((a,s)=>a+per(s),0),stars:L.length*3,inc:L.filter(s=>s.type=='incident').length,tiers:visibleAch().filter(a=>['beg','int','adv','exp'].includes(a[0])).every(a=>tierLive({beg:'Beginner',int:'Intermediate',adv:'Advanced',exp:'Expert'}[a[0]])),
   themes:visibleAch().filter(a=>['auth','search'].includes(a[0])).every(a=>themeLive(a[0]))}});
 t(r.xp>=5000&&r.stars>=30&&r.inc>=1&&r.tiers&&r.themes,'badge/level thresholds reachable with live content '+JSON.stringify(r));
 t(errs.length==0,'no errors '+errs.join('|'));await b.close()})();

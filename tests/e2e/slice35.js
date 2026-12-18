// W4-1: daily and streak use the local date (rollover at local midnight, not 05:30 IST); the daily pool is unlocked, unsolved, not the open scenario.
// Time is mocked in the page (a fixed-now Date) and the timezone is emulated through CDP.
const {launch,api,sleep}=require('./lib');
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 await p.evaluateOnNewDocument(()=>{const R=Date;window.__now=R.parse('2026-12-05T18:20:00Z');class F extends R{constructor(...a){if(a.length)super(...a);else super(window.__now)}static now(){return window.__now}}window.Date=F});
 const at=iso=>A.ev(i=>{window.__now=Date.parse(i)},iso);
 const boot=async tz=>{await p.emulateTimezone(tz);await p.goto(require('./lib').APP);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(400);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true);document.body.classList.add('nofx')})};
 const solve=(id,sp)=>A.ev(([id,sp])=>{openScenario(id,{quiet:true});build(...sp);return doCheck().stars},[id,null]);
 const B1=[[['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]]],B2=[[['client',30,190],['lb',240,190],['server',460,100],['server',460,280],['sql',690,190]],[[1,2],[2,3],[2,4],[3,5],[4,5]]];
 const run=(id,sp)=>A.ev(([id,sp])=>{openScenario(id,{quiet:true});build(...sp);return doCheck().stars},[id,sp]);
 // ---- rollover at local midnight ----
 await boot('Asia/Calcutta');
 await at('2026-12-05T18:29:00Z');t(await A.ev(()=>today())=='2026-12-05','23:59 IST on 5 Dec is still 2026-12-05');
 await at('2026-12-05T18:31:00Z');t(await A.ev(()=>today())=='2026-12-06','00:01 IST on 6 Dec is 2026-12-06 (was 5 Dec until 05:30 IST)');
 await at('2026-12-05T19:30:00Z');t(await A.ev(()=>today())=='2026-12-06','01:00 IST rolls the day');
 await at('2026-12-06T18:29:00Z');t(await A.ev(()=>today())=='2026-12-06','23:59 IST on 6 Dec is still 2026-12-06');
 // ---- streak across local midnight ----
 await at('2026-12-05T18:20:00Z');t(await run('b1',B1)==3,'b1 solved at 23:50 IST');
 t(await A.ev(()=>P.streak)==1&&await A.ev(()=>P.lastDay)=='2026-12-05','streak 1, lastDay = the local date');
 await at('2026-12-05T18:40:00Z');t(await run('b2',B2)==3,'b2 solved at 00:10 IST the next local day');
 t(await A.ev(()=>P.streak)==2&&await A.ev(()=>P.lastDay)=='2026-12-06','streak is 2 after the local midnight (UTC days would have kept it at 1)');
 await at('2026-12-05T20:10:00Z');await run('b3',[[['client',30,200],['lb',240,200],['server',460,110],['server',460,290],['cache',700,60],['sql',700,250]],[[1,2],[2,3],[2,4],[3,5],[4,5],[3,6],[4,6]]]);t(await A.ev(()=>P.streak)==2,'a second solve on the same local day does not add a streak day');
 await at('2026-12-08T10:00:00Z');await run('b4',[[['client',30,200],['dns',30,50],['cdn',250,60],['lb',250,220],['server',470,140],['server',470,300],['s3',700,60],['sql',700,260]],[[1,2],[1,3],[1,4],[4,5],[4,6],[3,7],[5,8],[6,8],[5,7],[6,7]]]);t(await A.ev(()=>P.streak)==1,'a missed local day still resets the streak (gap of 2 days)');
 // ---- older builds stored UTC dates: a date "in the future" must not reset a streak ----
 await boot('America/New_York');await at('2026-12-06T01:00:00Z'); // 20:00 on 5 Dec in New York
 t(await A.ev(()=>today())=='2026-12-05','New York at 01:00Z is the previous local day');
 await A.ev(()=>{P.lastDay='2026-12-06';P.streak=4;P.bestStreak=4;saveP()});await run('b1',B1);
 t(await A.ev(()=>P.streak)==4,'a legacy lastDay one day ahead of the local date keeps the streak (4) instead of resetting it');
 // ---- daily pool ----
 await boot('Asia/Calcutta');await at('2026-12-06T04:00:00Z');
 t(await A.ev(()=>dailyScenario().id)=='b1','a brand-new user: b1 is the only playable scenario, so the daily is b1');
 await run('b1',B1);
 const d1=await A.ev(()=>dailyScenario().id);t(d1!='b1'&&await A.ev(id=>playable(findS(id)),d1),'after b1 is solved and b2 unlocks the daily is not b1 (it is '+d1+')');
 t(await A.ev(()=>!(P.best[dailyScenario().id]||{}).stars),'the daily is unsolved');
 await A.ev(()=>openScenario('b1',{quiet:true}));await sleep(100);t(!/Today's daily · \+75 XP bonus/.test(await A.ev(()=>document.querySelector('#sideBody').textContent)),'b1 no longer wears the Daily badge');
 await A.ev(id=>openScenario(id,{quiet:true}),d1);await sleep(100);t(/Today's daily · \+75 XP bonus/.test(await A.ev(()=>document.querySelector('#sideBody').textContent)),'the daily scenario shows the "Today\'s daily · +75 XP bonus" badge');
 t(await A.ev(()=>dailyScenario().id)==d1,'opening the daily does not change it (stable while it is the open scenario)');
 await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(300);await at('2026-12-06T04:00:00Z');t(await A.ev(()=>dailyScenario().id)==d1,'the day’s pick survives a reload');
 await at('2026-12-06T04:00:00Z');const xp0=await A.ev(()=>P.xp);await run(d1,B2);t(await A.ev(()=>P.dailyDone)==await A.ev(()=>today())&&await A.ev(()=>P.xp)-xp0>=75,'solving the daily gives the +75 XP bonus and records dailyDone (local date)');
 t(await A.ev(()=>dailyScenario().id)==d1,'the daily stays the same after it is solved (until local midnight)');
 await at('2026-12-06T19:00:00Z'); // 00:30 IST on the 7th
 t(await A.ev(()=>JSON.parse(STORE.get('daily')).d!=today())&&await A.ev(()=>{dailyScenario();return JSON.parse(STORE.get('daily')).d==today()}),'at local midnight the daily is picked again for the new day');
 await A.ev(()=>{P.dailyDone='';saveP()});
 t(errs.length==0,'no console/page errors '+errs.join('|'));
 await b.close()})();

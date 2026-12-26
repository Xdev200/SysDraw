// Week 4 Day 5 · W4-5 streak activity, at 1440x900 and 375x812, with a mocked clock in IST:
// Hinglish Story UI is hidden for now (CONFIG.STORIES_UI=false). This slice checks story behaviour itself, so it turns the Story UI back on in this page only.
// a Check run, a story read and a solve each start or extend the daily streak in the header and in storage;
// mixed activity on one day counts once; a missed day resets; an existing stored streak carries on;
// profile note explains what counts; no horizontal overflow; no console/page errors.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const B1=[[['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]]];
 for(const [w,h] of [[1440,900],[375,812]]){const tag=w+' ';
  const {b,p,errs}=await launch(BASE+'index.html?app=1');const A=api(p);await p.setViewport({width:w,height:h});
  await p.evaluateOnNewDocument(()=>{const R=Date;window.__now=R.parse('2026-12-10T06:30:00Z');class F extends R{constructor(...a){if(a.length)super(...a);else super(window.__now)}static now(){return window.__now}}window.Date=F});
  const boot=async(seed)=>{await p.emulateTimezone('Asia/Calcutta');await p.goto(BASE+'index.html?app=1');await p.evaluate(s=>{localStorage.clear();if(s)localStorage.setItem('sysdraw.profile.v1',JSON.stringify(s))},seed||null);await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(400);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true);document.body.classList.add('nofx')});await p.evaluate(()=>{CONFIG.STORIES_UI=true})};
  const at=iso=>A.ev(i=>{window.__now=Date.parse(i)},iso);
  const ui=()=>A.ev(()=>({hdr:document.getElementById('streak').textContent.trim(),title:document.getElementById('streak').title,streak:P.streak,lastDay:P.lastDay,
   stored:(()=>{try{const s=JSON.parse(localStorage.getItem('sysdraw.profile.v1'));return s?{streak:s.streak,lastDay:s.lastDay}:null}catch(e){return null}})()}));
  const ov=()=>A.ev(()=>document.documentElement.scrollWidth>innerWidth+1);

  // ---- Check run (0 stars) starts the streak ----
  await boot();await at('2026-12-10T06:30:00Z');
  t((await ui()).hdr=='0',tag+'new profile shows streak 0 in the header');
  await A.ev(()=>{openScenario('b1',{quiet:true});setGraph({nodes:[],edges:[]})});
  await p.click('#chk');await sleep(300);
  let s=await ui();
  t(s.streak==1&&s.lastDay=='2026-12-10'&&s.stored&&s.stored.streak==1&&s.stored.lastDay=='2026-12-10',tag+'a Check run with 0 stars starts the streak (stored '+JSON.stringify(s.stored)+')');
  t(s.hdr=='1',tag+'header streak shows 1 after the Check ('+s.hdr+')');

  // ---- story read next day extends it; same-day Check does not add again ----
  await at('2026-12-11T06:30:00Z');
  await A.ev(()=>{openReader('caching','story')});await p.waitForFunction(()=>Reader.open&&document.querySelector('#reader.on'),{timeout:8000}).catch(()=>{});await sleep(500);
  s=await ui();
  t(await A.ev(()=>Reader.open&&Reader.mode=='story'),tag+'story opened in the reader');
  t(s.streak==2&&s.lastDay=='2026-12-11'&&s.stored.streak==2,tag+'reading a story on the next day extends the streak to 2');
  t(s.hdr=='2',tag+'header streak shows 2 after the story read ('+s.hdr+')');
  await A.ev(()=>Reader.close());await sleep(200);
  await p.click('#chk');await sleep(300);
  s=await ui();t(s.streak==2,tag+'a Check on the same day as the story read does not add a day ('+s.streak+')');

  // ---- solve on the third day extends it ----
  await at('2026-12-12T06:30:00Z');
  const stars=await A.ev(sp=>{openScenario('b1',{quiet:true});build(...sp);return doCheck().stars},B1);await sleep(200);
  s=await ui();
  t(stars==3,tag+'b1 solved with 3 stars');
  t(s.streak==3&&s.lastDay=='2026-12-12'&&s.stored.streak==3,tag+'a solve on the third day extends the streak to 3');
  t(s.hdr=='3',tag+'header streak shows 3 after the solve ('+s.hdr+')');
  t(/solve a scenario/.test(s.title)&&/run a Check/.test(s.title)&&/read a story in Story mode/.test(s.title),tag+'header streak title says what counts ("'+s.title+'")');

  // ---- missed day resets ----
  await at('2026-12-14T06:30:00Z');await p.click('#chk');await sleep(300);
  s=await ui();t(s.streak==1&&s.lastDay=='2026-12-14',tag+'after a missed day a Check starts the streak again at 1 ('+s.streak+')');

  // ---- profile note ----
  await A.ev(()=>document.getElementById('chip').click());await sleep(300);
  const pn=await A.ev(()=>{const n=document.getElementById('streakNote');if(!n)return null;const r=n.getBoundingClientRect(),cs=getComputedStyle(n);
   return{text:n.textContent,vis:r.width>0&&r.height>0&&r.left>=0&&r.right<=innerWidth+1,color:cs.color,cls:n.className}});
  t(!!pn&&pn.vis&&/solve a scenario/.test(pn.text)&&/run a Check/.test(pn.text)&&/read a story in Story mode/.test(pn.text),tag+'profile explains the streak: "'+(pn&&pn.text)+'"');
  t(!await ov(),tag+'profile no horizontal overflow');
  await p.keyboard.press('Escape');await sleep(200);

  // ---- existing stored streak carries on through a story read ----
  await boot({xp:640,best:{b1:{stars:3,xp:155}},streak:4,bestStreak:6,lastDay:'2026-12-14',solves:4});
  await at('2026-12-15T06:30:00Z');
  s=await ui();t(s.streak==4&&s.hdr=='4',tag+'existing stored streak 4 loads unchanged');
  await A.ev(()=>{openReader('caching','story')});await p.waitForFunction(()=>Reader.open&&document.querySelector('#reader.on'),{timeout:8000}).catch(()=>{});await sleep(500);
  s=await ui();t(s.streak==5&&s.stored.streak==5&&s.hdr=='5'&&await A.ev(()=>P.bestStreak)==6,tag+'a story read the next day extends the existing streak 4 to 5 (best stays 6)');
  await A.ev(()=>Reader.close());await sleep(200);
  t(!await ov(),tag+'no horizontal overflow');
  t(errs.length==0,tag+'zero console/page errors '+errs.join('|'));
  await b.close()}
 srv.close()})();

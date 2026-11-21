// ---- Gamification, profile, achievements, monetization runtime ----
const today=()=>new Date().toISOString().slice(0,10);
const dayDiff=(a,b)=>Math.round((new Date(b)-new Date(a))/864e5);
const LEVELS=[[0,'Intern'],[400,'Junior Engineer'],[1200,'Senior Engineer'],[2800,'Staff Engineer'],[5000,'Principal Architect']];
// Storage namespaces: real progress lives under 'sysdraw.'; test-only hash routes (#show=…, #selftest)
// use 'sysdraw-test.' so seeding/wiping there can never touch a real profile.
const TEST_MODE=/^#(show=|selftest)/.test(location.hash);
const STORE={ns:TEST_MODE?'sysdraw-test.':'sysdraw.',
  get(k){return localStorage.getItem(this.ns+k)},set(k,v){localStorage.setItem(this.ns+k,v)},del(k){localStorage.removeItem(this.ns+k)},
  clear(){Object.keys(localStorage).filter(k=>k.startsWith(this.ns)).forEach(k=>localStorage.removeItem(k))}};
// switching between test and real routes without a reload would keep the wrong namespace
addEventListener('hashchange',()=>{const t=/^#(show=|selftest)/.test(location.hash);if(t||t!=TEST_MODE)location.reload()});
const PKEY='profile.v1';
const defProfile=()=>({xp:0,best:{},ach:{},streak:0,bestStreak:0,lastDay:'',hintDay:'',hintsToday:0,totalHints:0,placed:0,wires:0,sims:0,solves:0,pro:false,plan:'',license:'',dailyDone:'',custom:[]});
let P=Object.assign(defProfile(),JSON.parse(STORE.get(PKEY)||'{}'));
const saveP=()=>STORE.set(PKEY,JSON.stringify(P));
function levelOf(xp){let i=0;LEVELS.forEach((l,j)=>{if(xp>=l[0])i=j});const nx=LEVELS[i+1];return{i,title:LEVELS[i][1],cur:LEVELS[i][0],next:nx?nx[0]:null,pct:nx?(xp-LEVELS[i][0])/(nx[0]-LEVELS[i][0]):1}}
const totalStars=()=>Object.values(P.best).reduce((a,b)=>a+(b.stars||0),0);
const scenarioList=tr=>((tr==='frontend'?FRONTEND_SCENARIOS:BACKEND_SCENARIOS)||SCENARIOS);
const solvedIn=(t,tr)=>scenarioList(tr||(typeof curTrack!=='undefined'?curTrack:'backend')).filter(s=>s.tier==t).every(s=>(P.best[s.id]||{}).stars>0);
const ACH=[
 ['first','🚀','Hello World','Solve your first scenario',()=>P.solves>=1],
 ['three','⭐','Perfectionist','Earn 3 stars on a scenario',()=>Object.values(P.best).some(b=>b.stars==3)],
 ['nohint','🧠','No Training Wheels','Solve a scenario without hints',p=>p&&p.noHints&&p.stars>0],
 ['fire','🧯','Firefighter','Resolve an incident scenario',p=>p&&p.s.type=='incident'&&p.stars>0],
 ['beg','🎓','Graduate','Solve every Beginner scenario',()=>solvedIn('Beginner','backend'),()=>tierLive('Beginner')],
 ['int','🛠️','Practitioner','Solve every Intermediate scenario',()=>solvedIn('Intermediate','backend'),()=>tierLive('Intermediate')],
 ['adv','🏗️','Builder of Systems','Solve every Advanced scenario',()=>solvedIn('Advanced','backend'),()=>tierLive('Advanced')],
 ['exp','👑','Grand Architect','Solve every Expert scenario',()=>solvedIn('Expert','backend'),()=>tierLive('Expert')],
 ['auth','🔐','Gatekeeper','Solve every Auth scenario',()=>themeSolved('auth'),()=>themeLive('auth')],
 ['search','🔎','Search Party','Solve every Search scenario',()=>themeSolved('search'),()=>themeLive('search')],
 ['fbeg','🎓','Frontend Graduate','Solve every Frontend Beginner scenario',()=>solvedIn('Beginner','frontend'),()=>tierLive('Beginner')&&typeof FRONTEND_SCENARIOS!=='undefined'],
 ['fint','🖼️','Interface Practitioner','Solve every Frontend Intermediate scenario',()=>solvedIn('Intermediate','frontend'),()=>tierLive('Intermediate')&&typeof FRONTEND_SCENARIOS!=='undefined'],
 ['fadv','🎭','Interface Architect','Solve every Frontend Advanced scenario',()=>solvedIn('Advanced','frontend'),()=>tierLive('Advanced')&&typeof FRONTEND_SCENARIOS!=='undefined'],
 ['flive','📡','Live Wire','Solve every Frontend realtime scenario',()=>themeSolved('realtime'),()=>themeLive('realtime')],
 ['fmedia','🎬','Showtime','Solve every Frontend media scenario',()=>themeSolved('media'),()=>themeLive('media')],
 ['streak3','🔥','On Fire','3-day streak',()=>P.streak>=3],
 ['streak7','🌋','Unstoppable','7-day streak',()=>P.streak>=7],
 ['daily','📅','Daily Driver','Complete a daily challenge',()=>!!P.dailyDone],
 ['placer','🧱','Lego Master','Place 50 components',()=>P.placed>=50],
 ['wirer','🔌','Wire Wizard','Draw 50 connections',()=>P.wires>=50],
 ['sim','🌊','Traffic Controller','Run the simulator 5 times',()=>P.sims>=5],
 ['senior','🎖️','Promotion!','Reach Senior Engineer',()=>P.xp>=1200],
 ['stars30','🌟','Star Collector','Collect 30 stars',()=>totalStars()>=30],
 ['pro','💎','Supporter','Unlock SysDraw Pro',()=>CONFIG.PRO_ENABLED&&P.pro,()=>CONFIG.PRO_ENABLED],
 ['creator','✏️','Scenario Author','Create a custom scenario',()=>P.custom.length>0,()=>isPro()]
];
// a badge is shown/unlockable only if its 6th element (visibility) passes: keeps every visible badge reachable with live content
const tierLive=t=>CONFIG.LIVE_TIERS.includes(t);
const themeOf=th=>(typeof allCampaignScenarios==='function'?allCampaignScenarios():SCENARIOS).filter(s=>s.theme==th);
const themeLive=th=>themeOf(th).length>0&&themeOf(th).every(s=>tierLive(s.tier));
const themeSolved=th=>themeLive(th)&&themeOf(th).every(s=>(P.best[s.id]||{}).stars>0);
const visibleAch=()=>ACH.filter(a=>!a[5]||a[5]());
function checkAch(ctx){visibleAch().forEach(([id,ic,name,desc,f])=>{if(!P.ach[id]&&f(ctx)){P.ach[id]=today();saveP();toast(`${ic} Achievement unlocked`,`<b>${name}</b><br>${desc}`,'ach')}})}
function bump(k,n=1){P[k]+=n;saveP();checkAch()}
// --- access control ---
const isFreeScenario=s=>s.custom||CONFIG.FREE.tiers.includes(s.tier)||CONFIG.FREE.extraScenarioIds.includes(s.id);
const isPro=()=>!CONFIG.PRO_ENABLED||P.pro;
const proLocked=s=>!isPro()&&!isFreeScenario(s);
function progressUnlocked(s){const list=s.custom?[]:scenarioList(s.track||'backend');const i=list.indexOf(s);if(i<=0)return true;
  // a scenario unlocks when the previous one is solved, or the first of a tier when 60% of the previous tier is solved
  const prev=list[i-1];if((P.best[prev.id]||{}).stars>0)return true;
  if(prev.tier!=s.tier){const pt=list.filter(x=>x.tier==prev.tier);return pt.filter(x=>(P.best[x.id]||{}).stars>0).length/pt.length>=.6}return false}
const isLive=s=>!!s.custom||tierLive(s.tier);
const liveScenarios=()=>(typeof campaignScenarios==='function'?campaignScenarios():SCENARIOS).filter(isLive);
const playable=s=>s.custom||(isLive(s)&&progressUnlocked(s)&&!proLocked(s));
function dailyScenario(){const pool=(typeof campaignScenarios==='function'?campaignScenarios():SCENARIOS).filter(playable);const d=today();let h=0;for(const c of d)h=(h*31+c.charCodeAt(0))>>>0;return pool[h%pool.length]}
function hintsLeft(){if(isPro())return Infinity;if(P.hintDay!=today()){P.hintDay=today();P.hintsToday=0;saveP()}return Math.max(0,CONFIG.FREE.hintsPerDay-P.hintsToday)}
function spendHint(){if(isPro()){P.totalHints++;saveP();return true}if(hintsLeft()<=0)return false;P.hintsToday++;P.totalHints++;saveP();return true}
// --- awarding ---
function award(s,res,noHints){const prev=P.best[s.id]||{stars:0,xp:0},base=s.custom?80:TIER_XP[s.tier];
  let xp=Math.round(base*res.stars/3)+(res.stars==3?Math.round(base*.25):0)+(noHints&&res.stars>0?30:0);
  const gained=Math.max(0,xp-prev.xp);let bonus=0,isDaily=false;
  if(res.stars>0){if(!prev.stars)P.solves++;
    const d=today();if(P.lastDay!=d){P.streak=P.lastDay&&dayDiff(P.lastDay,d)==1?P.streak+1:1;P.lastDay=d;P.bestStreak=Math.max(P.bestStreak,P.streak)}
    const ds=dailyScenario();if(ds&&ds.id==s.id&&P.dailyDone!=d){bonus=75;P.dailyDone=d;isDaily=true}}
  const lvBefore=levelOf(P.xp).i;
  P.best[s.id]={stars:Math.max(prev.stars,res.stars),xp:Math.max(prev.xp,xp)};P.xp+=gained+bonus;saveP();
  const lvAfter=levelOf(P.xp);if(lvAfter.i>lvBefore)setTimeout(()=>{toast('🎉 Level up!',`You are now a <b>${lvAfter.title}</b>`,'lvl');confetti(220)},900);
  checkAch({s,stars:res.stars,noHints});return{gained,bonus,isDaily,total:gained+bonus}}
// --- license (PLACEHOLDER validation — see MONETIZATION.md) ---
function licChecksum(body){let h=7;for(const c of body)h=(h*131+c.charCodeAt(0))%1679616;return h.toString(36).toUpperCase().padStart(4,'0')}
function validLicenseFormat(k){k=(k||'').trim().toUpperCase();const m=k.match(new RegExp('^'+CONFIG.LICENSE.prefix+'-([A-Z0-9]{4})-([A-Z0-9]{4})-([A-Z0-9]{4})$'));return!!m&&licChecksum(m[1]+m[2])==m[3]}
async function activateLicense(k){if(!CONFIG.PRO_ENABLED)return false;k=(k||'').trim().toUpperCase();
  if(CONFIG.LICENSE.verifyUrl){try{const r=await fetch(CONFIG.LICENSE.verifyUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:k})});const j=await r.json();if(!j.valid)return false;P.plan=j.plan||'pro'}catch(e){return false}}
  else if(!validLicenseFormat(k))return false;
  P.pro=true;P.license=k;P.plan=P.plan||'pro';saveP();checkAch();return true}
function deactivatePro(){P.pro=false;P.license='';P.plan='';saveP()}
// --- toasts & confetti ---
function toast(title,body,kind=''){const t=document.createElement('div');t.className='toast '+kind;t.innerHTML=`<div class=tt>${title}</div><div>${body}</div>`;const box=document.getElementById('toasts');box.append(t);while(box.children.length>4)box.firstChild.remove();setTimeout(()=>t.classList.add('out'),3800);setTimeout(()=>t.remove(),4400)}
function confetti(n=160){if(document.body.classList.contains('nofx'))return;const cv=document.getElementById('confetti'),x=cv.getContext('2d');cv.width=innerWidth;cv.height=innerHeight;cv.style.display='block';
  const cols=['#2343D8','#44D98A','#E9A08A','#D9663E','#F1DBB5','#111111'],ps=[...Array(n)].map(()=>({x:innerWidth/2+(Math.random()-.5)*200,y:innerHeight*.35,vx:(Math.random()-.5)*16,vy:-Math.random()*14-4,r:Math.random()*6+3,c:cols[Math.random()*6|0],a:Math.random()*6,va:(Math.random()-.5)*.3}));let f=0;
  (function step(){x.clearRect(0,0,cv.width,cv.height);ps.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.35;p.vx*=.99;p.a+=p.va;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r,-p.r/2,p.r*2,p.r);x.restore()});
    if(++f<150)requestAnimationFrame(step);else{x.clearRect(0,0,cv.width,cv.height);cv.style.display='none'}})()}

// W4-5 streak activity (Week 4 Day 5): a solve, a Check run or a story read counts as the day's streak activity.
// Runs the real js/game.js in a vm with a stubbed browser and a fixed clock, plus source checks on the call sites and copy.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const R=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const GAME=R('js/game.js'),APP=R('js/app.js'),READER=R('js/reader.js');

// local noon on the given local day, so the test does not depend on the machine timezone
const noon=d=>{const [y,m,dd]=d.split('-').map(Number);return new Date(y,m-1,dd,12).getTime()};
function boot(store={},now='2026-12-10'){
  const mem=new Map(Object.entries(store));
  const localStorage={getItem:k=>mem.has(k)?mem.get(k):null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k),key:i=>[...mem.keys()][i],get length(){return mem.size}};
  const clock={now:noon(now)};
  class D extends Date{constructor(...a){if(a.length)super(...a);else super(clock.now)}static now(){return clock.now}}
  const el=()=>({className:'',innerHTML:'',style:{},classList:{add(){},contains:()=>true},remove(){},append(){},firstChild:null,children:[]});
  const ctx={document:{createElement:el,getElementById:el,body:{classList:{contains:()=>true}}},ui:()=>'',localStorage,location:{hash:''},addEventListener(){},Date:D,console,setTimeout,CONFIG:{PRO_ENABLED:false,LIVE_TIERS:[],FREE:{tiers:[],extraScenarioIds:[],hintsPerDay:3},LICENSE:{prefix:'SYSD'}}};
  vm.createContext(ctx);
  vm.runInContext(R('js/scenarios.js')+'\n'+GAME+'\n;globalThis.__x={get P(){return P},set P(v){P=v},touchStreak,award,today,checkAch,defProfile,STORE,PKEY};',ctx);
  const X=ctx.__x;
  return{X,mem,day:d=>{clock.now=noon(d)},st:()=>({streak:X.P.streak,lastDay:X.P.lastDay,best:X.P.bestStreak}),saved:()=>JSON.parse(mem.get('sysdraw.profile.v1')||'null')};
}
const plain=x=>JSON.parse(JSON.stringify(x));

for(const src of ['solve','check','story']){
  test(src+' starts a streak on a new profile and stores the local day',()=>{
    const b=boot();assert.equal(b.X.touchStreak(src),true);
    assert.deepEqual(b.st(),{streak:1,lastDay:'2026-12-10',best:1});
    assert.equal(b.saved().streak,1);assert.equal(b.saved().lastDay,'2026-12-10');
  });
  test(src+' on the next day extends an existing streak',()=>{
    const b=boot({'sysdraw.profile.v1':JSON.stringify({streak:3,bestStreak:5,lastDay:'2026-12-09'})});
    b.X.touchStreak(src);assert.deepEqual(b.st(),{streak:4,lastDay:'2026-12-10',best:5});
  });
}
test('same-day activity across mixed sources counts once',()=>{
  const b=boot();
  b.X.touchStreak('check');b.X.touchStreak('story');b.X.touchStreak('solve');b.X.touchStreak('check');
  assert.deepEqual(b.st(),{streak:1,lastDay:'2026-12-10',best:1});
});
test('consecutive days extend across different sources: check, story, solve',()=>{
  const b=boot();
  b.X.touchStreak('check');assert.equal(b.st().streak,1);
  b.day('2026-12-11');b.X.touchStreak('story');assert.equal(b.st().streak,2);
  b.day('2026-12-12');b.X.touchStreak('solve');assert.deepEqual(b.st(),{streak:3,lastDay:'2026-12-12',best:3});
});
test('a missed day resets the streak to 1',()=>{
  const b=boot();
  b.X.touchStreak('story');b.day('2026-12-11');b.X.touchStreak('check');assert.equal(b.st().streak,2);
  b.day('2026-12-13');b.X.touchStreak('check');assert.deepEqual(b.st(),{streak:1,lastDay:'2026-12-13',best:2});
});
test('existing stored progress keeps its streak and best streak',()=>{
  const old={xp:640,best:{b1:{stars:3,xp:155}},ach:{first:'2026-12-08'},streak:4,bestStreak:6,lastDay:'2026-12-09',solves:4,dailyDone:'2026-12-09'};
  const b=boot({'sysdraw.profile.v1':JSON.stringify(old)});
  assert.deepEqual(b.st(),{streak:4,lastDay:'2026-12-09',best:6},'loading changes nothing');
  b.X.touchStreak('story');
  assert.deepEqual(b.st(),{streak:5,lastDay:'2026-12-10',best:6});
  const s=b.saved();assert.equal(s.xp,640);assert.deepEqual(plain(s.best),old.best);assert.equal(s.dailyDone,'2026-12-09');assert.equal(s.solves,4);
  assert.deepEqual(Object.keys(s).sort(),Object.keys(b.X.defProfile()).sort(),'no new profile fields');
});
test('a legacy UTC lastDay one day ahead keeps the streak (W4-1 rule)',()=>{
  const b=boot({'sysdraw.profile.v1':JSON.stringify({streak:4,bestStreak:4,lastDay:'2026-12-11'})});
  b.X.touchStreak('check');assert.deepEqual(b.st(),{streak:4,lastDay:'2026-12-10',best:4});
});
test('unknown sources change nothing',()=>{
  const b=boot();
  for(const s of ['hint','sim','open','place',undefined,'Solve'])assert.equal(b.X.touchStreak(s),false,String(s));
  assert.deepEqual(b.st(),{streak:0,lastDay:'',best:0});assert.equal(b.saved(),null);
});
test('award() moves the streak only on a solve (stars > 0) and leaves XP, solves and daily rules alone',()=>{
  const b=boot();const s={id:'b1',tier:'Beginner'};
  b.X.award(s,{stars:0},true);assert.deepEqual(b.st(),{streak:0,lastDay:'',best:0});
  b.X.award(s,{stars:2},true);assert.deepEqual(b.st(),{streak:1,lastDay:'2026-12-10',best:1});
  assert.equal(b.X.P.solves,1);assert.ok(b.X.P.xp>0);
  b.day('2026-12-11');b.X.touchStreak('check');assert.equal(b.st().streak,2);
  b.X.award(s,{stars:3},true);assert.equal(b.st().streak,2,'solve on a day already counted by a Check does not add again');
});
test('a streak reached through Checks or stories unlocks the streak badges',()=>{
  const b=boot();b.X.touchStreak('check');
  b.day('2026-12-11');b.X.touchStreak('story');b.day('2026-12-12');b.X.touchStreak('check');
  assert.ok(b.X.P.ach.streak3,'streak3 unlocked');
});
test('call sites: Check runs and reader opens record activity; award uses touchStreak',()=>{
  assert.match(APP,/function doCheck\(\)\{[^\n]*\n\s*touchStreak\('check'\)/);
  assert.match(READER,/touchStreak\('story'\)/);
  assert.match(GAME,/if\(res\.stars>0\)\{[\s\S]*?touchStreak\('solve'\)/);
  assert.equal((GAME.match(/P\.streak=gap===1/g)||[]).length,1,'one streak step');
});
test('streak copy says solves, Checks and story reads count; no emoji',()=>{
  const m=/const STREAK_NOTE='([^']+)'/.exec(APP);assert.ok(m);
  assert.match(m[1],/solve a scenario/);assert.match(m[1],/run a Check/);assert.match(m[1],/read a story in Story mode/);
  assert.doesNotMatch(m[1],/\p{Extended_Pictographic}/u);
  assert.ok(APP.includes('id=streakNote'));assert.ok(APP.includes("$('#streak').title=streakLabel()"));
});

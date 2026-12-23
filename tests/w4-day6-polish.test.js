// Week 4 Day 6 polish: the displayed streak after a missed day (currentStreak), word-boundary ellipsis on share card
// titles, and the changelog line about the streak. Runs the real js/game.js in a vm with a stubbed browser and fixed clock.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const R=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const GAME=R('js/game.js'),APP=R('js/app.js'),LAND=R('js/landing.js');

const noon=d=>{const [y,m,dd]=d.split('-').map(Number);return new Date(y,m-1,dd,12).getTime()};
function boot(store={},now='2026-12-10'){
  const mem=new Map(Object.entries(store));
  const localStorage={getItem:k=>mem.has(k)?mem.get(k):null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k),key:i=>[...mem.keys()][i],get length(){return mem.size}};
  const clock={now:noon(now)};
  class D extends Date{constructor(...a){if(a.length)super(...a);else super(clock.now)}static now(){return clock.now}}
  const el=()=>({className:'',innerHTML:'',style:{},classList:{add(){},contains:()=>true},remove(){},append(){},firstChild:null,children:[]});
  const ctx={document:{createElement:el,getElementById:el,body:{classList:{contains:()=>true}}},ui:()=>'',localStorage,location:{hash:''},addEventListener(){},Date:D,console,setTimeout,CONFIG:{PRO_ENABLED:false,LIVE_TIERS:[],FREE:{tiers:[],extraScenarioIds:[],hintsPerDay:3},LICENSE:{prefix:'SYSD'}}};
  vm.createContext(ctx);
  vm.runInContext(R('js/scenarios.js')+'\n'+GAME+'\n;globalThis.__x={get P(){return P},touchStreak,currentStreak,defProfile};',ctx);
  const X=ctx.__x;
  return{X,mem,day:d=>{clock.now=noon(d)},st:()=>({streak:X.P.streak,lastDay:X.P.lastDay,best:X.P.bestStreak}),raw:()=>mem.get('sysdraw.profile.v1')||null};
}
const seed=(o)=>JSON.stringify(Object.assign({xp:300,streak:5,bestStreak:8,lastDay:'2026-12-10'},o));
const plain=x=>JSON.parse(JSON.stringify(x));

// ---- stale streak display ----
test('currentStreak shows the stored streak when the last activity was today',()=>{
  const b=boot({'sysdraw.profile.v1':seed({})},'2026-12-10');assert.equal(b.X.currentStreak(),5);
});
test('currentStreak shows the stored streak when the last activity was yesterday',()=>{
  const b=boot({'sysdraw.profile.v1':seed({})},'2026-12-11');assert.equal(b.X.currentStreak(),5);
});
test('currentStreak shows 0 when the last activity was 2 or more days ago',()=>{
  for(const now of ['2026-12-12','2026-12-13','2027-01-20']){const b=boot({'sysdraw.profile.v1':seed({})},now);assert.equal(b.X.currentStreak(),0,now)}
});
test('a missed day keeps bestStreak and does not write storage on load',()=>{
  const s=seed({});const b=boot({'sysdraw.profile.v1':s},'2026-12-15');
  assert.equal(b.X.currentStreak(),0);assert.equal(b.X.P.bestStreak,8);assert.equal(b.X.P.streak,5,'stored streak untouched');
  assert.equal(b.raw(),s,'storage byte-identical after load');
});
test('the next activity after a missed day starts the streak again at 1 and keeps the best',()=>{
  const b=boot({'sysdraw.profile.v1':seed({})},'2026-12-15');
  assert.equal(b.X.currentStreak(),0);
  b.X.touchStreak('check');assert.deepEqual(b.st(),{streak:1,lastDay:'2026-12-15',best:8});assert.equal(b.X.currentStreak(),1);
  b.day('2026-12-16');b.X.touchStreak('story');assert.deepEqual(b.st(),{streak:2,lastDay:'2026-12-16',best:8});assert.equal(b.X.currentStreak(),2);
});
test('yesterday: next activity extends the streak',()=>{
  const b=boot({'sysdraw.profile.v1':seed({})},'2026-12-11');b.X.touchStreak('solve');
  assert.deepEqual(b.st(),{streak:6,lastDay:'2026-12-11',best:8});assert.equal(b.X.currentStreak(),6);
});
test('a legacy UTC lastDay one day ahead keeps the streak on display',()=>{
  const b=boot({'sysdraw.profile.v1':seed({lastDay:'2026-12-11'})},'2026-12-10');assert.equal(b.X.currentStreak(),5);
});
test('new profile, missing lastDay and an unparseable lastDay fall back to the stored streak',()=>{
  assert.equal(boot().X.currentStreak(),0);
  assert.equal(boot({'sysdraw.profile.v1':seed({lastDay:''})},'2026-12-20').X.currentStreak(),5);
  assert.equal(boot({'sysdraw.profile.v1':seed({lastDay:'not-a-date'})},'2026-12-20').X.currentStreak(),5);
});
test('month and year boundaries use calendar days',()=>{
  assert.equal(boot({'sysdraw.profile.v1':seed({lastDay:'2026-12-31'})},'2027-01-01').X.currentStreak(),5);
  assert.equal(boot({'sysdraw.profile.v1':seed({lastDay:'2026-12-31'})},'2027-01-02').X.currentStreak(),0);
});
test('display sites use currentStreak; header redraws when the tab is shown again; no new profile fields',()=>{
  assert.ok(APP.includes("$('#streak').innerHTML=ui('flame')+currentStreak()"));
  assert.ok(APP.includes("const streakLabel=()=>currentStreak()+' day streak. '"));
  assert.ok(APP.includes("<b>${ui('flame')}${currentStreak()}</b>Day streak (best ${P.bestStreak})"));
  assert.match(APP,/visibilitychange[^\n]*else updateHeader\(\)/);
  const cs=GAME.slice(GAME.indexOf('function currentStreak'),GAME.indexOf('// --- awarding ---'));
  assert.doesNotMatch(cs,/saveP|STORE\.set/);
  const b=boot();assert.ok(!('currentStreak' in b.X.defProfile()));
});

// ---- share card word-boundary ellipsis ----
const ctx={window:{},location:{host:'localhost'}};
vm.createContext(ctx);vm.runInContext(R('js/share.js'),ctx);const S=ctx.window.SysDrawShare;
const m36=s=>s.length*36*0.5,m32=s=>s.length*32*0.5;
const wordsOf=t=>S.cleanTitle(t).split(' ');
function wholeWords(line,title){const w=line.replace(/\u2026$/,'').split(' ').filter(Boolean),all=wordsOf(title);return w.every(x=>all.includes(x))}

test('a truncated share card title ends on a whole word when a space is available',()=>{
  const cases=[
    ['Build a rate limiter for the Kulhad Labs chai ordering API that protects the kitchen from bursts',()=>m32,700,2,32],
    ['Build a rate limiter for the Kulhad Labs chai ordering API that protects the kitchen from bursts',()=>m36,300,3,36],
    ['Design the feed ranking service for a short video app with personalised recommendations and caching',()=>m32,700,2,32],
  ];
  for(const [t,ma,w,n,size] of cases){const f=plain(S.fitTitle(ma,t,w,n,size,size));
    assert.equal(f.truncated,true,t);const last=f.lines[f.lines.length-1];
    assert.ok(last.endsWith('\u2026'),last);assert.ok(wholeWords(last,t),'mid-word cut: '+last);
    for(const l of f.lines)assert.ok(ma(size)(l)<=w,l)}
});
test('ellipsise drops a partial trailing word but keeps a partial word that has no earlier space',()=>{
  const mono=s=>s.length*10;
  assert.equal(S.ellipsise(mono,'chai ordering API that protects the kitchen','300'),'chai ordering API that\u2026');
  assert.equal(S.ellipsise(mono,'Supercalifragilisticexpialidocious','150'),'Supercalifragi\u2026');
  assert.equal(S.ellipsise(mono,'one two three','1000'),'one two three\u2026');
});
test('ellipsised lines still fit maxWidth and drop trailing punctuation before the ellipsis',()=>{
  const mono=s=>s.length*10;
  for(const w of [60,90,120,150,200]){const e=S.ellipsise(mono,'Build a rate limiter for the Kulhad Labs, chai',w);assert.ok(mono(e)<=w,w+' '+e);assert.match(e,/[^\s,;:.\-]\u2026$/)}
});

// ---- changelog ----
test('changelog 20 Dec 2026 mentions the streak activity; no internal ids or emoji',()=>{
  const chg=(LAND.match(/const CHANGELOG=\[[\s\S]*?\n  \];/)||[''])[0];
  assert.match(chg,/date:'2026-12-20'[^\n]*streak now grows on any day you solve a scenario, run a Check or read a story in Story mode/);
  assert.doesNotMatch(chg,/W4-\d|\p{Extended_Pictographic}/u);
  assert.ok(LAND.includes('mailto:xdev200200@gmail.com?subject=SysDraw%20feedback'));
});

test('profile stats grid uses 2 columns on narrow phones',()=>{
  assert.match(R('css/app.css'),/@media \(max-width:480px\)\{\.pgrid\{grid-template-columns:repeat\(2,1fr\)\}\}/);
});

// W5-11 (Week 5 Day 2): dead Pro code is gone from the shipped files, Pro stays off and inert,
// and a saved profile.v1 that carries pro, plan and license round-trips without losing them.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const R=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const SHIPPED=['index.html','css/app.css','js/config.js','js/game.js','js/app.js'];
const app=R('js/app.js'),game=R('js/game.js'),cfg=R('js/config.js');

test('W5-11: no pricing, checkout or license code in the shipped files',()=>{
  const banned=[
    [/\bPRICING\b|\bPRO_FEATURES\b|\bPAYMENT\b|\bCURRENCY\b|CONFIG\.LICENSE\b/,'Pro config block'],
    [/\blicChecksum\b|\bvalidLicenseFormat\b|\bdeactivatePro\b|\bapplyLicense\b|function checkout\b|\bcheckout\(/,'license or checkout function'],
    [/licMsg|licIn\b|redirectParam|\?license=/,'license UI or checkout return'],
    [/\bgoPro\b|\bproTag\b/,'hidden Go Pro button or Pro tag'],
    [/Upgrade to SysDraw Pro|Already purchased|Deactivate on this device/,'pricing modal copy'],
    [/\.plans\b|\.plan\b|\.price\b|\.cmp\b|\.lic\b|class=plans|class=cmp|class=lic/,'pricing CSS or markup'],
  ];
  for(const f of SHIPPED){let s=R(f);
    // the two selftest lines that assert the Pro internals and buttons are gone name them; they are checks, not code
    if(f==='js/app.js')s=s.split('\n').filter(l=>!l.includes("'no pricing, checkout or license code'")&&!l.includes("'Go Pro button and Pro tag removed'")).join('\n');
    for(const [re,what] of banned){const m=s.match(re);assert.ok(!m,f+' still has '+what+': '+(m&&m[0]))}}
});
test('W5-11: the custom-scenario form keeps its input styles after the pricing CSS removal',()=>{
  assert.match(R('css/app.css'),/^\.form input,\.form textarea\{flex:1;width:100%;/m)});
test('W5-11: showPricing is an empty stub and activateLicense is a stub',()=>{
  assert.match(app,/^function showPricing\(\)\{\}$/m);
  assert.match(game,/^async function activateLicense\(_k\)\{return false\}$/m);
  assert.match(app,/activateLicense,errors/,'SysDraw export keeps activateLicense')});
test('W5-11: profile key, schema version and pro/plan/license defaults are unchanged',()=>{
  assert.match(game,/const PKEY='profile\.v1';/);assert.match(game,/let SCHEMA_VERSION=1/);
  const line=game.split('\n').find(l=>l.startsWith('const defProfile='));
  for(const k of ['pro:false',"plan:''","license:''"])assert.ok(line.includes(k),k)});

// Run the real config, scenarios and game in a vm with a stubbed browser.
function boot(store={}){
  const mem=new Map(Object.entries(store));
  const localStorage={getItem:k=>mem.has(k)?mem.get(k):null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k),key:i=>[...mem.keys()][i],get length(){return mem.size}};
  const el=()=>({className:'',innerHTML:'',style:{},classList:{add(){},contains:()=>true},remove(){},append(){},firstChild:null,children:[]});
  const ctx={document:{createElement:el,getElementById:el,body:{classList:{contains:()=>true}}},ui:()=>'',localStorage,location:{hash:'',search:''},addEventListener(){},console,setTimeout};
  vm.createContext(ctx);
  vm.runInContext(cfg+'\n'+R('js/scenarios.js')+'\n'+game+'\n;globalThis.__x={get P(){return P},saveP,defProfile,isPro,proLocked,activateLicense,PKEY,CONFIG};',ctx);
  return{X:ctx.__x,mem};
}
test('W5-11: Pro stays off: PRO_ENABLED false, isPro() true for everyone, nothing proLocked, activateLicense false',async()=>{
  const {X}=boot();
  assert.strictEqual(X.CONFIG.PRO_ENABLED,false);
  assert.strictEqual(X.isPro(),true);
  assert.strictEqual(X.proLocked({id:'a9',tier:'Advanced'}),false);
  assert.strictEqual(await X.activateLicense('ANY-KEY'),false);
});
test('W5-11: showPricing() is a safe no-op (returns undefined, touches nothing)',()=>{
  const src=app.match(/^function showPricing\(\)\{\}$/m)[0];
  const ctx={};vm.createContext(ctx);vm.runInContext(src+';globalThis.r=showPricing("Model answers")',ctx);
  assert.strictEqual(ctx.r,undefined)});
test('W5-11: a saved profile.v1 with pro, plan and license round-trips without data loss',()=>{
  const saved={xp:385,best:{b1:{stars:3,xp:155}},ach:{first:1},streak:4,bestStreak:6,lastDay:'2026-12-01',hintDay:'',hintsToday:0,totalHints:2,placed:9,wires:7,sims:1,solves:3,
    pro:true,plan:'yearly',license:'SAVED-KEY-1',dailyDone:'',custom:[{id:'c1',title:'Mine'}],futureKey:{a:1}};
  const raw=JSON.stringify(saved);
  const {X,mem}=boot({'sysdraw.profile.v1':raw});
  assert.strictEqual(X.PKEY,'profile.v1');
  for(const k of Object.keys(saved))assert.deepStrictEqual(JSON.parse(JSON.stringify(X.P[k])),saved[k],'loaded '+k);
  assert.strictEqual(mem.get('sysdraw.profile.v1'),raw,'boot does not rewrite the stored profile');
  X.saveP();
  const after=JSON.parse(mem.get('sysdraw.profile.v1'));
  assert.deepStrictEqual(after,saved,'after the next save every field, including pro/plan/license and unknown keys, is kept');
});
test('W5-11: a fresh profile still writes pro:false, plan:"" and license:""',()=>{
  const {X,mem}=boot();X.saveP();const p=JSON.parse(mem.get('sysdraw.profile.v1'));
  assert.deepStrictEqual([p.pro,p.plan,p.license],[false,'','']);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(X.defProfile())).pro,false)});

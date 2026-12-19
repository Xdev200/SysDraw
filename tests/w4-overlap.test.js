// Week 4 Day 1 regression guard for Week 4 roadmap items already shipped in Week 1:
// W4-1 local date for daily and streak, W4-2 funnel analytics, W4-3 (part) OG/Twitter meta + og.png, W4-6 Pro stays off.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const R=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const game=R('js/game.js'),an=R('js/analytics.js'),cfg=R('js/config.js'),html=R('index.html');

test('W4-1 today() is the local calendar date, not UTC',()=>{
 const m=/const today=\(\)=>\{([^}]*)\}/.exec(game);assert.ok(m,'today() found');
 assert.match(m[1],/getFullYear\(\)/);assert.match(m[1],/getMonth\(\)/);assert.match(m[1],/getDate\(\)/);
 assert.doesNotMatch(m[1],/toISOString|getUTC/,'today() must not use UTC')});
test('W4-1 streak keeps a legacy UTC date (negative gap) and resets only after a real missed day',()=>{
 assert.match(game,/P\.streak=gap===1\?P\.streak\+1:\(gap!==null&&gap<0\?Math\.max\(1,P\.streak\):1\)/)});
test('W4-1 daily pool is playable, unsolved and not the open scenario, stored per local day',()=>{
 assert.match(game,/pool=all\.filter\(playable\)/);
 assert.match(game,/strict=pool\.filter\(x=>!solved\(x\)&&!\(c&&x\.id===c\.id\)\)/);
 assert.match(game,/STORE\.set\('daily'/)});
test('W4-2 the six funnel events are wired',()=>{
 const src=['js/app.js','js/game.js','js/landing.js'].map(R).join('\n');
 for(const e of ['landing_view','app_open','first_node','first_connection','first_check','first_pass','day2_return'])assert.ok(src.includes("'"+e+"'"),e+' is tracked');
 assert.match(an,/SYSDRAW_TRACK_LOG/)});
test('W4-2 analytics sends nothing by default and only to a same-origin path',()=>{
 assert.match(cfg,/ANALYTICS:\{handler:null,endpoint:null\}/);
 assert.match(an,/ep\[0\]!='\/'/,'absolute endpoints refused')});
test('W4-3 (part) OG and Twitter meta and og.png exist',()=>{
 for(const k of ['og:title','og:image','twitter:card','twitter:image'])assert.ok(html.includes('"'+k+'"'),k);
 const b=fs.readFileSync(path.join(__dirname,'..','og.png'));assert.strictEqual(b.readUInt32BE(16),1200);assert.strictEqual(b.readUInt32BE(20),630)});
test('W4-6 Pro stays off',()=>{assert.match(cfg,/PRO_ENABLED:false/)});
test('W4-1 profile keeps its daily/streak fields (no schema change)',()=>{
 const line=game.split('\n').find(l=>l.startsWith('const defProfile='));assert.ok(line);
 for(const k of ['streak:0','bestStreak:0',"lastDay:''","dailyDone:''"])assert.ok(line.includes(k),k)});

// Remaining Weeks 1-5 fixes C: tone pass on the 39 Hinglish briefs. The learner is addressed with "aap" and the matching
// "hain" form (not "ho"); past feminine forms use "thi" (not "thin"); no brief repeats "design" in "design ko ... design karo".
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const ctx={window:{}};vm.createContext(ctx);
vm.runInContext(rd('js/components.js')+';'+rd('js/frontend-components.js')+';'+rd('js/scenarios.js')+';'+rd('js/frontend-scenarios.js')+';this.ALL=[...BACKEND_SCENARIOS,...FRONTEND_SCENARIOS]',ctx);
const ALL=ctx.ALL;
test('39 briefs present',()=>assert.equal(ALL.filter(s=>s.brief_hi).length,39));
for(const s of ALL)test(s.id+': brief_hi uses a consistent register',()=>{
  const h=s.brief_hi;
  assert.ok(!/\b(rahe|rahe|chalate|karte|engineer|bana|kar|hain ki aap) ho\b|\b(engineer|founder) ho\b/.test(h),s.id+' addresses the learner with "ho" instead of "hain"');
  assert.ok(!/\bthin\b/.test(h),s.id+' uses "thin" instead of "thi"');
  assert.ok(!/design ko[^.]*design karo/.test(h),s.id+' repeats design');
  assert.ok(!/\bakela instance\b/.test(h),s.id+' agreement: akela instance');
});

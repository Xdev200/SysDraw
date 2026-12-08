const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await b.newPage();
await p.goto('http://localhost:8765/?app=1');await p.waitForTimeout(800);
const d=await p.evaluate(()=>{const all=allCampaignScenarios();return{n:all.length,TIERS,TIER_XP,live:CONFIG.LIVE_TIERS,
 sc:all.map(s=>({id:s.id,track:s.track||'backend',tier:s.tier,type:s.type,theme:s.theme,title:s.title,brief:s.brief,reqs:s.reqs,required:s.required,forbidden:s.forbidden,rules:(s.rules||[]).map(r=>typeof r=='string'?r:'(fn)'),ruleLabels:scenarioRules(s).map(r=>r.label),stats:s.stats,model:s.model,tips:s.tips,learn:s.learn,start:!!s.start,pro:!!s.pro})),
 concepts:Concepts.count(),comps:{be:Object.keys(BACKEND_C).length,fe:Object.keys(FRONTEND_C).length}}});
require('fs').writeFileSync('scenarios.json',JSON.stringify(d,null,1));
console.log(d.n,JSON.stringify(d.TIERS),JSON.stringify(d.TIER_XP),d.live,d.concepts,d.comps);
const t={};d.sc.forEach(s=>{const k=s.track+'/'+s.tier+'/'+s.type;t[k]=(t[k]||0)+1});console.log(t);
d.sc.forEach(s=>console.log(s.id,s.track,s.tier,s.type,'|',s.title,'| rules',s.ruleLabels.length,'| reqs',(s.reqs||[]).length));
await b.close()})();

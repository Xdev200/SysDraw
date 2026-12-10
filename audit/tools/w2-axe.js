// W2-2a: axe color-contrast on every Pass 1 screen (18 × 3 widths) plus extra states.
// usage: NODE_PATH=/workspace/audit-tools/node_modules node audit/tools/w2-axe.js <outdir> <port>
// Output: <outdir>/axe-contrast.json (per screen: violations with selector, fg, bg, ratio; incomplete count) and a console summary.
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
const {SCREENS}=require('./w2-shots.js');
const OUT=path.resolve(process.argv[2]||'.');fs.mkdirSync(OUT,{recursive:true});const BASE=`http://localhost:${process.argv[3]||'8790'}/`;
const axeSrc=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');const sl=ms=>new Promise(r=>setTimeout(r,ms));
const app=async(p,keepTour)=>{await p.goto(BASE+'?app=1');await sl(700);if(!keepTour)await p.evaluate(()=>Onboarding.active&&Onboarding.finish(true))};
const B1=p=>p.evaluate(()=>{SysDraw.openScenario('b1');build([['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]])});
// extra states Pass 1 did not capture
const EXTRA={
 'x-landing-problem':async p=>{await p.goto(BASE);await sl(1200);await p.evaluate(()=>Landing.setState('problem'));await sl(500)},
 'x-frontend-app':async p=>{await app(p);await p.evaluate(()=>{setTrack('frontend',{keepScenario:true});openScenario('fb1',{quiet:true})});await sl(400)},
 'x-frontend-check':async p=>{await app(p);await p.evaluate(()=>{setTrack('frontend',{keepScenario:true});openScenario('fb1',{quiet:true});doCheck()});await sl(500)},
 'x-incident':async p=>{await app(p);await p.evaluate(()=>{seedDemo();openScenario('i1',{fromLanding:true})});await sl(400)},
 'x-concept-modal':async p=>{await app(p);await p.evaluate(()=>{showLearn()});await sl(300);await p.evaluate(()=>showConcept('load-balancer'));await sl(400)},
 'x-reader-story':async p=>{await app(p);await p.evaluate(()=>openTopic('caching'));await sl(1500)},
 'x-clear-confirm':async p=>{await app(p);await B1(p);await p.evaluate(()=>clearCanvas());await sl(300)},
 'x-kb-help':async p=>{await app(p);await p.evaluate(()=>showKbHelp());await sl(300)},
 'x-custom':async p=>{await app(p);await p.evaluate(()=>showCustom());await sl(300)},
 'x-campaign-seeded':async p=>{await app(p);await p.evaluate(()=>{seedDemo();showCampaign()});await sl(400)},
 'x-profile-seeded':async p=>{await app(p);await p.evaluate(()=>{seedDemo();showProfile()});await sl(400)},
 'x-check-fail-hints':async p=>{await app(p);await p.evaluate(()=>{SysDraw.openScenario('b1');build([['client',40,180]],[]);doCheck()});await sl(500)},
 'x-learn-first-open':async p=>{await app(p);await p.evaluate(()=>{SysDraw.openScenario('b1');document.querySelectorAll('details').forEach(d=>d.open=true)});await sl(300)},
 'x-toast':async p=>{await app(p);await p.evaluate(()=>{toast('Saved','Design saved in this browser.')});await sl(300)},
};
const WIDTHS=[[1440,900],[768,1024],[375,812]];
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const rows={};let total=0,inc=0;const lines=[];
const ALL={...SCREENS,...EXTRA};
for(const [name,fn] of Object.entries(ALL))for(const [w,h] of WIDTHS){const key=`${name}-${w}`;
 const ctx=await b.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'});const p=await ctx.newPage();
 try{await fn(p);await sl(350);await p.addScriptTag({content:axeSrc});
  const r=await p.evaluate(async()=>{const res=await axe.run(document,{runOnly:{type:'rule',values:['color-contrast']},resultTypes:['violations','incomplete']});
   const f=n=>{const d=(n.any[0]||{}).data||{};return{target:n.target.join(' '),fg:d.fgColor,bg:d.bgColor,ratio:d.contrastRatio,size:d.fontSize,weight:d.fontWeight,html:n.html.slice(0,110)}};
   return{v:(res.violations[0]?res.violations[0].nodes:[]).map(f),inc:(res.incomplete[0]?res.incomplete[0].nodes:[]).map(f)}});
  rows[key]={violations:r.v,incomplete:r.inc};total+=r.v.length;inc+=r.inc.length;if(r.v.length)lines.push(`${key}: ${r.v.length}`)}
 catch(e){rows[key]={error:e.message.split('\n')[0]};lines.push(`${key}: ERROR ${e.message.split('\n')[0]}`)}
 await ctx.close()}
fs.writeFileSync(path.join(OUT,'axe-contrast.json'),JSON.stringify({total,incomplete:inc,screens:Object.keys(rows).length,rows},null,1));
console.log(lines.join('\n'));console.log(`TOTAL color-contrast violations ${total}, incomplete ${inc}, screens ${Object.keys(rows).length}`);await b.close()})();

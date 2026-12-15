const {chromium}=require('playwright-core');const fs=require('fs');
// Pass 2 W2-1: same 72 screens as Pass 1 shots.js, but the output folder and port are arguments (audit/screens is Pass 1 evidence and stays untouched).
// usage: NODE_PATH=/workspace/audit-tools/node_modules node audit/tools/w2-shots.js <outdir> <port>
const path=require('path');const OUT=path.resolve(process.argv[2]||'.')+'/';if(require.main===module)fs.mkdirSync(OUT,{recursive:true});const BASE=`http://localhost:${process.argv[3]||'8790'}/`;
// STABLE=1: emulate prefers-reduced-motion (no confetti, no animation) so screens are deterministic; the default mode matches Pass 1 but 06-check-pass (confetti) and a few timers are noisy.
const STABLE=process.env.STABLE==='1';
const VPS=[[375,812],[768,1024],[1024,768],[1440,900]];
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const B1=async p=>p.evaluate(()=>{SysDraw.openScenario('b1');build([['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]])});
const app=async(p,keepTour)=>{await p.goto(BASE+'?app=1');await sl(700);if(!keepTour)await p.evaluate(()=>Onboarding.active&&Onboarding.finish(true))};
const SCREENS={
 '01-first-load-landing':async p=>{await p.goto(BASE);await sl(1500)},
 '02-first-load-app-tour':async p=>{await app(p,true)},
 '03-empty-canvas':async p=>{await app(p);await p.evaluate(()=>{SysDraw.openScenario('b1');setGraph()})},
 '04-mid-build':async p=>{await app(p);await p.evaluate(()=>{SysDraw.openScenario('b1');build([['client',40,180],['server',300,180]],[[1,2]]);sel={n:SysDraw.graph.nodes[1]};draw()})},
 '05-check-fail':async p=>{await app(p);await p.evaluate(()=>{SysDraw.openScenario('b1');build([['client',40,180],['server',300,180]],[[1,2]])});await p.click('#chk').catch(()=>p.evaluate(()=>doCheck()));await sl(600)},
 '06-check-pass':async p=>{await app(p);await B1(p);await p.click('#chk').catch(()=>p.evaluate(()=>doCheck()));await sl(900)},
 '07-simulate':async p=>{await app(p);await B1(p);await p.evaluate(()=>toggleSim());await sl(1200)},
 '08-learn-backend':async p=>{await app(p);await p.evaluate(()=>showLearn());await sl(400)},
 '09-learn-frontend':async p=>{await p.goto(BASE+'#learn=frontend');await sl(1200)},
 '10-campaign':async p=>{await app(p);await p.evaluate(()=>showCampaign());await sl(400)},
 '11-daily':async p=>{await app(p);await p.evaluate(()=>startDaily());await sl(400)},
 '12-pro-screen-attempt':async p=>{await app(p);await p.evaluate(()=>{showPricing('test')});await sl(400)},
 '13-profile':async p=>{await app(p);await p.evaluate(()=>showProfile());await sl(400)},
 '14-learn-first-affiliate':async p=>{await app(p);await p.evaluate(()=>{SysDraw.openScenario('b1');document.querySelector('.aff')&&document.querySelector('.aff').scrollIntoView()});await sl(300)},
 '15-story-reader':async p=>{await app(p);await p.evaluate(()=>openTopic('load-balancer'));await sl(600)},
 '16-inspect':async p=>{await app(p);await p.evaluate(()=>inspect('lb'));await sl(300)},
 '17-file-menu':async p=>{await app(p);await p.evaluate(()=>document.querySelector('.dd').classList.add('open'))},
 '18-check-pass-results-scrolled':async p=>{await app(p);await B1(p);await p.evaluate(()=>{document.body.classList.add('nofx');doCheck();const r=document.querySelector('.res');r&&r.scrollIntoView()});await sl(500)},
};
if(require.main===module)(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});const log=[];
for(const [name,fn] of Object.entries(SCREENS))for(const [w,h] of VPS){const ctx=await b.newContext({viewport:{width:w,height:h},reducedMotion:STABLE?'reduce':'no-preference'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 try{await fn(p);await p.screenshot({path:`${OUT}${name}-${w}.png`});log.push(`${name}-${w} ok ${errs.join('|')}`)}catch(e){log.push(`${name}-${w} FAIL ${e.message.split('\n')[0]}`)}await ctx.close()}
fs.writeFileSync(OUT+'shots.log',log.join('\n'));console.log(log.join('\n'));await b.close()})();
module.exports={SCREENS,VPS};

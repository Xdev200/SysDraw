// W2-2a: axe color-contrast on every Pass 1 screen (18 × 3 widths) plus extra states.
// usage: NODE_PATH=/workspace/audit-tools/node_modules node audit/tools/w2-axe.js <outdir> <port>
// SHOTS=<dir> also saves one PNG per state (the 96 states), for w2-pixdiff.py.
// Output: <outdir>/axe-contrast.json (per screen: violations with selector, fg, bg, ratio; incomplete count) and a console summary.
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
const {SCREENS}=require('./w2-shots.js');
const OUT=path.resolve(process.argv[2]||'.');if(require.main===module)fs.mkdirSync(OUT,{recursive:true});const BASE=`http://localhost:${process.argv[3]||'8790'}/`;
const axeSrc=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');const sl=ms=>new Promise(r=>setTimeout(r,ms));
const app=async(p,keepTour)=>{await p.goto(BASE+'?app=1');await sl(700);if(!keepTour)await p.evaluate(()=>Onboarding.active&&Onboarding.finish(true))};
const B1=p=>p.evaluate(()=>{SysDraw.openScenario('b1');build([['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]])});
// extra states Pass 1 did not capture
const EXTRA={
 'x-landing-problem':async p=>{await p.goto(BASE);await sl(1200);await p.evaluate(()=>Landing.setState('problem'));await sl(1500)},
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

// Second estimate for nodes axe cannot decide ("incomplete": text over images, gradients, overlaps).
// Effective background = stacked background-colors up the ancestor chain (images and gradients ignored, noted), opacity applied to the text colour.
const ESTIMATE=function(sel){
  const el=document.querySelector(sel);if(!el)return null;
  const parse=c=>{const m=c.match(/rgba?\(([^)]+)\)/);if(!m)return[0,0,0,0];const p=m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);return[p[0],p[1],p[2],p.length>3?p[3]:1]};
  const over=(top,bot)=>{const a=top[3];return[top[0]*a+bot[0]*(1-a),top[1]*a+bot[1]*(1-a),top[2]*a+bot[2]*(1-a),1]};
  const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
  const ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  let layers=[],op=1,img=false,n=el;
  while(n&&n.nodeType===1){const cs=getComputedStyle(n);op*=parseFloat(cs.opacity);const bg=parse(cs.backgroundColor);if(bg[3]>0)layers.push(bg);if(cs.backgroundImage!=='none')img=true;if(bg[3]===1)break;n=n.parentElement}
  let bg=[255,255,255,1];for(let i=layers.length-1;i>=0;i--)bg=over(layers[i],bg);
  const cs=getComputedStyle(el);let fg=parse(cs.color);fg=over([fg[0],fg[1],fg[2],fg[3]*op],bg);
  const px=parseFloat(cs.fontSize),bold=parseInt(cs.fontWeight)>=700,large=px>=24||(px>=18.66&&bold);
  const r=ratio(fg,bg);return{ratio:+r.toFixed(2),need:large?3:4.5,img,opacity:+op.toFixed(2),text:(el.textContent||'').trim().slice(0,30)}
};
const WIDTHS=[[1440,900],[768,1024],[375,812]];
const ALL={...SCREENS,...EXTRA};module.exports={ALL,EXTRA,WIDTHS};
if(require.main===module)(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});const rows={};let total=0,inc=0,lowTotal=0;const lines=[];
for(const [name,fn] of Object.entries(ALL))for(const [w,h] of WIDTHS){const key=`${name}-${w}`;
 const ctx=await b.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'});const p=await ctx.newPage();
 try{await fn(p);await sl(1000);if(process.env.SHOTS){fs.mkdirSync(process.env.SHOTS,{recursive:true});await p.screenshot({path:path.join(process.env.SHOTS,key+'.png')})}await p.addScriptTag({content:axeSrc});
  const r=await p.evaluate(async()=>{const res=await axe.run(document,{runOnly:{type:'rule',values:['color-contrast']},resultTypes:['violations','incomplete']});
   const f=n=>{const d=(n.any[0]||{}).data||{};return{target:n.target.join(' '),fg:d.fgColor,bg:d.bgColor,ratio:d.contrastRatio,size:d.fontSize,weight:d.fontWeight,html:n.html.slice(0,110)}};
   return{v:(res.violations[0]?res.violations[0].nodes:[]).map(f),inc:(res.incomplete[0]?res.incomplete[0].nodes:[]).map(f)}});
  const low=[];for(const v of r.inc){const e=await p.evaluate(`(${ESTIMATE.toString()})(${JSON.stringify(v.target)})`);if(e&&e.ratio<e.need&&e.text)low.push({target:v.target,...e})}
  rows[key]={violations:r.v,incomplete:r.inc.length,lowEstimate:low};lowTotal+=low.length;total+=r.v.length;inc+=r.inc.length;if(low.length)lines.push(`${key}: ${low.length} low estimates (axe incomplete)`);if(r.v.length)lines.push(`${key}: ${r.v.length}`)}
 catch(e){rows[key]={error:e.message.split('\n')[0]};lines.push(`${key}: ERROR ${e.message.split('\n')[0]}`)}
 await ctx.close()}
fs.writeFileSync(path.join(OUT,'axe-contrast.json'),JSON.stringify({total,incomplete:inc,lowEstimate:lowTotal,screens:Object.keys(rows).length,rows},null,1));
console.log(lines.join('\n'));console.log(`TOTAL color-contrast violations ${total}, incomplete ${inc} (of which estimated below threshold: ${lowTotal}), screens ${Object.keys(rows).length}`);await b.close();process.exit(total+lowTotal>0?1:0)})();

const {chromium}=require('playwright-core');const fs=require('fs');const path=require('path');
// W2-7: before/after compare shots of the surfaces that carried emoji. usage: node w2-emojishots.js <outdir> <port> <label>
const OUT=path.resolve(process.argv[2]);const PORT=process.argv[3];const L=process.argv[4];fs.mkdirSync(OUT,{recursive:true});const sl=ms=>new Promise(r=>setTimeout(r,ms));
const BUILD=[['client',40,180],['server',300,180],['sql',560,180]],WIRE=[[1,2],[2,3]];
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,reducedMotion:'reduce'});
 const go=async(url)=>{await p.goto('http://localhost:'+PORT+url);await sl(900);await p.evaluate(()=>{if(window.Onboarding&&Onboarding.active)Onboarding.finish(true)});await sl(200)};
 const shot=async(n,clip)=>{await p.screenshot({path:OUT+'/'+L+'-'+n+'.png',clip})};
 const ev=(f,a)=>p.evaluate(f,a);
 await go('/');await shot('landing');
 await go('/?app=1');await ev(()=>{SysDraw.openScenario('b1');build([['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]])});await sl(300);
 await shot('header',{x:0,y:0,width:1440,height:70});
 await ev(()=>document.querySelector('.dd>button').click());await sl(200);await shot('file-menu',{x:900,y:0,width:540,height:420});
 await ev(()=>{document.activeElement&&document.activeElement.blur();document.body.click()});
 await ev(()=>document.querySelector('#chk').click());await sl(600);await shot('check-results');await ev(()=>closeModal());
 await ev(()=>toast((typeof ui=='function'?ui('medal'):'🏅 ')+'Achievement unlocked','<b>Senior</b>'));await sl(300);await shot('toast',{x:900,y:0,width:540,height:300});
 await ev(()=>{document.getElementById('toasts').innerHTML=''});
 for(const [n,f] of [['campaign',()=>showCampaign()],['profile',()=>showProfile()],['learn',()=>showLearn()]]){await ev(f);await sl(500);await shot(n);await ev(()=>closeModal());await sl(150)}
 await ev(()=>openReader('load-balancer','standard'));await sl(700);await shot('reader-tabs',{x:0,y:0,width:1440,height:300});await ev(()=>Reader.close());await sl(200);
 await ev(()=>{Onboarding.start()});await sl(500);await shot('coach');
 await b.close();console.log('ok')})().catch(e=>{console.error(e);process.exit(1)});

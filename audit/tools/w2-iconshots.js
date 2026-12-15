const {chromium}=require('playwright-core');const fs=require('fs');const path=require('path');
// W2-6: palette + canvas screenshot per track for the before/after compare. usage: node w2-iconshots.js <outdir> <port> <label>
const OUT=path.resolve(process.argv[2]);const PORT=process.argv[3];const L=process.argv[4];fs.mkdirSync(OUT,{recursive:true});const sl=ms=>new Promise(r=>setTimeout(r,ms));
const D={backend:[[['client',30,200],['dns',30,50],['cdn',250,60],['lb',250,220],['server',470,140],['cache',470,300],['sql',700,140],['queue',700,300]],[[1,2],[1,3],[1,4],[4,5],[5,6],[5,7],[5,8]]],
 frontend:[[['browser-client',30,200],['service-worker',30,50],['cdn',250,60],['api-gateway',250,220],['bff',470,140],['websocket-server',470,300],['state-store',700,140],['analytics',700,300]],[[1,2],[1,3],[1,4],[4,5],[4,6],[1,7],[1,8]]]};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});
 for(const tr of ['backend','frontend']){const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,reducedMotion:'reduce'});
  await p.goto('http://localhost:'+PORT+'/?app=1');await sl(900);await p.evaluate(()=>{if(Onboarding.active)Onboarding.finish(true)});
  await p.evaluate(([tr,d])=>{if(SysDraw.track!==tr)SysDraw.setTrack(tr);build(d[0],d[1])},[tr,D[tr]]);
  await sl(500);await p.screenshot({path:OUT+'/'+L+'-'+tr+'.png'});await p.close()}
 await b.close();console.log('ok')})().catch(e=>{console.error(e);process.exit(1)});

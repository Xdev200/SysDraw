const {chromium}=require('playwright-core');const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
async function run(label,moves){const ctx=await b.newContext({viewport:{width:1024,height:768},hasTouch:true});const p=await ctx.newPage();let nav=[];p.on('framenavigated',f=>nav.push(f.url()));
await p.goto('http://localhost:8765/?app=1');await p.waitForFunction(()=>typeof SysDraw=='object');await p.evaluate(()=>Onboarding.active&&Onboarding.finish(true));
await p.evaluate(()=>{SysDraw.openScenario('b1');build([['client',40,180],['server',40,400]],[])});
const cdp=await ctx.newCDPSession(p);const T=(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[{x:pt.x,y:pt.y}]:[]});
const port=await p.evaluate(()=>{const r=document.querySelector('#ng .port').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});
await T('touchStart',port);for(let i=1;i<=moves;i++)await T('touchMove',{x:port.x-60,y:port.y+i*16});await T('touchEnd');await sl(400);
let r;try{r=await p.evaluate(()=>({edges:SysDraw.graph.edges.length,nodes:SysDraw.graph.nodes.map(n=>[n.x,n.y])}))}catch(e){r='page gone'}
console.log(label,JSON.stringify(r),nav.join(' > '));await ctx.close()}
await run('tap',0);await run('vertical drag port->node2',15);
await b.close()})();

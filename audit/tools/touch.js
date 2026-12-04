const {chromium}=require('playwright-core');const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:1024,height:768},hasTouch:true});const p=await ctx.newPage();p.on('framenavigated',f=>console.log('nav',f.url()));p.on('pageerror',e=>console.log('err',e.message));
await p.goto('http://localhost:8765/?app=1');await p.waitForFunction(()=>typeof SysDraw=='object');await p.evaluate(()=>Onboarding.active&&Onboarding.finish(true));
await p.evaluate(()=>{SysDraw.openScenario('b1');build([['client',40,180],['server',360,180]],[])});
const cdp=await ctx.newCDPSession(p);
const port=await p.evaluate(()=>{const r=document.querySelector('#ng .port').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});
const tgt=await p.evaluate(()=>{const n=SysDraw.graph.nodes[1];const r=document.querySelector('#cv').getBoundingClientRect();return{x:r.left+SysDraw.pan.x+n.x+90,y:r.top+SysDraw.pan.y+n.y+34}});
const T=async(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[{x:pt.x,y:pt.y}]:[]});
await T('touchStart',port);for(let i=1;i<=15;i++)await T('touchMove',{x:port.x+(tgt.x-port.x)*i/15,y:port.y+(tgt.y-port.y)*i/15});await T('touchEnd');await sl(300);
const edges=await p.evaluate(()=>SysDraw.graph.edges.length);
// node drag by touch
const n0=await p.evaluate(()=>({...SysDraw.graph.nodes[0]}));const nb=await p.evaluate(()=>{const n=SysDraw.graph.nodes[0];const r=document.querySelector('#cv').getBoundingClientRect();return{x:r.left+SysDraw.pan.x+n.x+90,y:r.top+SysDraw.pan.y+n.y+15}});
await T('touchStart',nb);for(let i=1;i<=10;i++)await T('touchMove',{x:nb.x+i*10,y:nb.y+i*10});await T('touchEnd');await sl(200);
const n1=await p.evaluate(()=>({...SysDraw.graph.nodes[0]}));
// palette drag by touch
const pi=await p.evaluate(()=>{const r=document.querySelector('.pi[data-t=cdn]').getBoundingClientRect();return{x:r.x+20,y:r.y+r.height/2}});
const before=await p.evaluate(()=>SysDraw.graph.nodes.length);
await T('touchStart',pi);await sl(800);for(let i=1;i<=15;i++)await T('touchMove',{x:pi.x-40*i,y:pi.y+5*i});await T('touchEnd');await sl(300);
const after=await p.evaluate(()=>SysDraw.graph.nodes.length);
console.log(JSON.stringify({touchConnectEdges:edges,nodeMovedByTouch:n0.x!=n1.x||n0.y!=n1.y,paletteTouchAdded:after-before}));
// keyboard: can Enter on palette add a node?
await p.focus('#chk');await p.keyboard.press('Shift+Tab');
console.log('tip at 375 visible?');await b.close()})();

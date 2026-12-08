// screenshot of the b1 Client→Server results review: node b1shot.js <port> <out.png>
const {chromium}=require('playwright-core');
(async()=>{const [port,out]=process.argv.slice(2);const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();
await p.goto(`http://localhost:${port}/?app=1`);await p.waitForFunction(()=>typeof SysDraw=='object');await p.evaluate(()=>{localStorage.clear()});await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');
await p.evaluate(()=>{Onboarding.active&&Onboarding.finish(true);document.body.classList.add('nofx');SysDraw.openScenario('b1');build([['client',40,180],['server',300,180]],[[1,2]]);doCheck()});
await new Promise(r=>setTimeout(r,500));await p.evaluate(()=>{document.querySelectorAll('.toast,#toasts>*').forEach(e=>e.remove());const r=document.querySelector('#sideBody .res');r&&r.scrollIntoView({block:'start'})});
await new Promise(r=>setTimeout(r,200));const res=await p.evaluate(()=>({score:document.querySelector('#sideBody .score')?.innerText,rules:[...document.querySelectorAll('#sideBody .rule')].map(e=>e.innerText.split('\n')[0]+(e.classList.contains('f')?' ✗':' ✓'))}));
await p.screenshot({path:out});console.log(JSON.stringify(res));await b.close()})();

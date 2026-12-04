const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await b.newPage();
await p.goto('http://localhost:8765/?app=1');await p.waitForFunction(()=>typeof SysDraw=='object');
console.log(JSON.stringify(await p.evaluate(()=>FRONTEND_SCENARIOS.map(s=>{const ts=Object.keys(FRONTEND_C);const nodes=ts.map((t,i)=>({id:i+1,t,x:0,y:0}));const edges=[];nodes.forEach(a=>nodes.forEach(b=>{if(a!=b)edges.push({a:a.id,b:b.id})}));const r=grade(s,{nodes,edges});return [s.id,r.pct,r.stars]}))));
console.log(JSON.stringify(await p.evaluate(()=>{const s=findS('b1');const r=grade(s,{nodes:[{id:1,t:'client',x:0,y:0},{id:2,t:'server',x:0,y:0},{id:3,t:'sql',x:0,y:0}],edges:[{a:1,b:2},{a:2,b:3},{a:1,b:3}]});return r.rs.filter(x=>!x.ok).map(x=>x.label)})));
console.log('grade fn:',await p.evaluate(()=>grade.toString().slice(0,700)));
await b.close()})();

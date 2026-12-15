// W1-7: honest partial-pass feedback (score line, toast, confetti) and the 2-toast cap with merged achievements.
const {launch,api,sleep}=require('./lib');
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 await p.keyboard.press('Escape');
 await A.ev(()=>{window.__max=0;window.__ct=0;new MutationObserver(()=>{__max=Math.max(__max,document.querySelectorAll('#toasts .toast').length)}).observe(document.getElementById('toasts'),{childList:true})});
 const toasts=()=>A.ev(()=>[...document.querySelectorAll('#toasts .toast')].map(t=>t.innerText.replace(/\n/g,' | ')));
 const score=()=>A.ev(()=>document.querySelector('#sideBody .score').innerText);
 const reset=async()=>{await A.ev(()=>{document.getElementById('toasts').innerHTML='';__max=0});};
 // ---- 0★ capped: no first star yet ----
 await A.ev(()=>openScenario('b1'));await A.dragPalette('client',450,250);await A.dragPalette('server',750,250);let g=await A.graph();
 await A.connectNodes(g.nodes[0].id,g.nodes[1].id);await reset();await A.click('#chk');await sleep(250);
 let sc=await score();t(/^9 of 11 checks pass\. Capped at 0★ until “Uses SQL DB” passes\.$/.test(sc),'0★ (capped): '+sc);
 t((await toasts()).length==0&&await A.ev(()=>lastRes.stars)==0,'no toast on a 0★ Check (the Scenario panel carries the result)');
 // ---- 2★: add SQL, leave it unconnected ----
 await A.dragPalette('sql',1000,420);g=await A.graph();await reset();await A.click('#chk');await sleep(250);
 sc=await score();const star2=await A.ev(()=>lastRes.stars);
 t(star2>=1&&star2<3&&/^\d+ of 11 checks pass\. Fix the rest for 3★\.$/.test(sc),star2+'★ score line is honest: '+sc);
 let tt=await toasts();t(tt.length==2,'one result toast + one merged achievements toast: '+tt.length);
 t(tt.some(x=>new RegExp('^'+star2+'★ earned \\| \\d+ checks? still failing\\.').test(x)),'partial toast says "still failing": '+JSON.stringify(tt));
 t(!tt.some(x=>/Scenario solved|Solved!/.test(x)),'no "Scenario solved" wording at partial credit');
 t(tt.some(x=>/achievements unlocked/.test(x)&&/Hello World/.test(x)&&/No Training Wheels/.test(x)),'achievements merged into one toast');
 t(await A.ev(()=>__max)<=2,'never more than 2 toasts at once (max seen '+await A.ev(()=>__max)+')');
 t(!/Solved!/.test(await A.ev(()=>document.querySelector('#sideBody').innerText)),'panel never says "Solved!" below 3 stars');
 // ---- second Check: no new XP wording ----
 await reset();await A.click('#chk');await sleep(200);tt=await toasts();
 t(tt.length==1&&/No new XP\. Beat your best score to earn more\./.test(tt[0])&&!/\(no new XP/.test(tt[0]),'repeat Check: "No new XP. Beat your best score to earn more." '+JSON.stringify(tt));
 // ---- 3★ ----
 g=await A.graph();const sql=g.nodes.find(n=>n.t=='sql'),srv=g.nodes.find(n=>n.t=='server');await A.connectNodes(srv.id,sql.id);await reset();
 await A.ev(()=>{document.body.classList.remove('nofx');window.__cf=0;const cv=document.getElementById('confetti');new MutationObserver(()=>{if(cv.style.display=='block')__cf++}).observe(cv,{attributes:true,attributeFilter:['style']})});
 await A.click('#chk');await sleep(250);sc=await score();tt=await toasts();
 t(await A.ev(()=>lastRes.stars)==3&&/^All 11 checks pass\.$/.test(sc),'3★ score line: '+sc);
 t(tt.some(x=>/^\s*Perfect design!/.test(x))&&!tt.some(x=>/still failing/.test(x)),'3★ toast is "Perfect design!": '+JSON.stringify(tt));
 t(await A.ev(()=>__cf)>0,'confetti fires at 3★');
 // confetti is not fired at partial credit
 await A.ev(()=>{__cf=0;g.edges=g.edges.filter(e=>e.b!=g.nodes.find(n=>n.t=='sql').id);draw()});await A.click('#chk');await sleep(200);
 t(await A.ev(()=>__cf)==0&&(await A.ev(()=>lastRes.stars))<3,'no confetti below 3★');
 // ---- 0★ with no cap: "Pass N more checks" line ----
 sc=await A.ev(()=>{openScenario('b2');build([['client',40,180]],[]);doCheck();return document.querySelector('#sideBody .score').innerText});
 t(/^Pass \d+ more checks? to earn your first star\.$/.test(sc)||/Capped at 0★/.test(sc),'0★ line gives a target: '+sc);
 await A.ev(()=>{openScenario('b2');build([['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]]);document.getElementById('toasts').innerHTML='';doCheck();window.__s=document.querySelector('#sideBody .score').innerText});
 // ---- 1★ (roadmap acceptance): three loose nodes, no arrows ----
 await A.ev(()=>{openScenario('b1');build([['client',40,180],['server',300,180],['sql',560,180]],[]);document.getElementById('toasts').innerHTML=''});await A.click('#chk');await sleep(250);tt=await toasts();
 t(await A.ev(()=>lastRes.stars)==1,'loose nodes earn 1★ ('+await score()+')');
 t(tt.some(x=>/^1★ earned \| 3 checks still failing\./.test(x))||tt.some(x=>/1★ earned.*still failing/.test(x)),'1★ toast contains "still failing": '+JSON.stringify(tt));
 // ---- cap holds under bursts ----
 await A.ev(()=>{document.getElementById('toasts').innerHTML='';for(let i=0;i<6;i++)toast('t'+i,'x')});
 t(await A.ev(()=>document.querySelectorAll('#toasts .toast').length)==2,'toast() keeps at most 2 on screen');
 t(await A.ev(()=>[...document.querySelectorAll('#toasts .toast')].map(e=>e.querySelector('.tt').textContent).join())=='t4,t5','the newest two stay');
 t(errs.length==0,'no console/page errors '+errs.join(' | '));await b.close()})();

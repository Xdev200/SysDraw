const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1440,height:900}});
const find=()=>p.evaluate(()=>{const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.textContent;if(/\bPro\b|💎|PRO|Upgrade|placeholder|Affiliate/i.test(t)&&n.parentElement&&n.parentElement.offsetParent!==null)out.push(t.trim().slice(0,60))}return [...new Set(out)]});
await p.goto('http://localhost:8765/');await p.waitForTimeout(1200);console.log('landing',await find());
await p.goto('http://localhost:8765/?app=1');await p.waitForFunction(()=>typeof SysDraw=='object');await p.evaluate(()=>Onboarding.active&&Onboarding.finish(true));console.log('app',await find());
await p.evaluate(()=>showCampaign());console.log('campaign',await find());
console.log('expert tier shown as', await p.evaluate(()=>document.querySelector('.soonRow')&&document.querySelector('.soonRow').textContent.slice(0,80)));
// learn-first default open + body text visible lengths
console.log(await p.evaluate(()=>{closeModal();const d=document.querySelector('details.learn');const sb=document.querySelector('#sideBody');const req=[...sb.querySelectorAll('h3')].find(h=>/Requirements/.test(h.textContent));return{learnOpen:d.open,reqTop:Math.round(req.getBoundingClientRect().top),viewportH:innerHeight,sideScrollH:sb.scrollHeight,lcardClamp:getComputedStyle(document.querySelector('.lcard span')).webkitLineClamp}}));
// landing words in DOM after JS vs raw HTML
await p.goto('http://localhost:8765/');await p.waitForTimeout(1200);console.log('landing rendered words',await p.evaluate(()=>document.body.innerText.split(/\s+/).length),'h1',await p.evaluate(()=>[...document.querySelectorAll('h1')].map(h=>h.textContent)));
// landing hero CTA where do they go
console.log(await p.evaluate(()=>[...document.querySelectorAll('#landing a,#landing button')].slice(0,14).map(e=>(e.textContent.trim().slice(0,30))+' -> '+(e.getAttribute('href')||e.getAttribute('onclick')||e.dataset.go||e.id||''))));
await b.close()})();

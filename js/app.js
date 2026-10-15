// ---- SysDraw app: canvas editor + scenario UI ----
const $=s=>document.querySelector(s),NS='http://www.w3.org/2000/svg',W=180,H=68;
let g={nodes:[],edges:[]},sel=null,pan={x:0,y:0},nid=1,cur=null,attemptHints=0,revealed=new Set(),lastRes=null,tab='brief',inspectT=null;
const errors=[];window.addEventListener('error',e=>errors.push(e.message));
const allScenarios=()=>[...SCENARIOS,...P.custom];
const findS=id=>allScenarios().find(s=>s.id==id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// ---------- palette ----------
for(const k in C){const d=document.createElement('div');d.className='pi';d.draggable=true;d.innerHTML=`<span class=ic>${iconSVG(k,40)}</span><span>${C[k][1]}</span>`;d.ondragstart=e=>e.dataTransfer.setData('t',k);d.onclick=()=>inspect(k);$('#pal').append(d)}
// ---------- canvas ----------
const wrap=$('#wrap'),svg=$('#cv');
function el(n,a){const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);return e}
const N=id=>g.nodes.find(n=>n.id==id);
function addNode(t,x,y){const n={id:nid++,t,x,y};g.nodes.push(n);bump('placed');draw();return n}
function connect(a,b){if(a==b||g.edges.some(z=>z.a==a&&z.b==b))return false;g.edges.push({a,b});bump('wires');draw();return true}
wrap.ondragover=e=>e.preventDefault();
wrap.ondrop=e=>{e.preventDefault();const t=e.dataTransfer.getData('t');if(!C[t])return;const r=svg.getBoundingClientRect();addNode(t,e.clientX-r.left-pan.x-W/2,e.clientY-r.top-pan.y-H/2)};
function draw(){$('#vp').setAttribute('transform',`translate(${pan.x},${pan.y})`);const eg=$('#eg'),ng=$('#ng');eg.innerHTML='';ng.innerHTML='';
 g.edges.forEach(ed=>{const a=N(ed.a),b=N(ed.b);if(!a||!b)return;const p=el('path',{class:'edge'+(sel&&sel.e==ed?' sel':''),d:ep(a,b)});p.onmousedown=ev=>{ev.stopPropagation();sel={e:ed};draw()};eg.append(p)});
 g.nodes.forEach(n=>{const gr=el('g',{class:'node'+(sel&&sel.n==n?' sel':''),transform:`translate(${n.x},${n.y})`});gr.append(el('rect',{width:W,height:H,rx:12}));
  const ic=el('svg',{x:8,y:6,width:56,height:56,viewBox:'0 0 64 64'});ic.innerHTML=ICON[n.t]();const t2=el('text',{x:68,y:39});t2.textContent=cname(n.t);gr.append(ic,t2);
  const pt=el('circle',{class:'port',cx:W,cy:H/2,r:6});pt.onmousedown=ev=>{ev.stopPropagation();startLink(n,ev)};gr.append(pt);
  gr.onmousedown=ev=>{ev.stopPropagation();sel={n};inspect(n.t);drag(n,ev);draw()};ng.append(gr)})}
const ctr=n=>({x:n.x+W/2,y:n.y+H/2});
function edgePt(n,to){const c=ctr(n),dx=to.x-c.x,dy=to.y-c.y,s=Math.min(Math.abs((W/2+4)/(dx||1e-9)),Math.abs((H/2+4)/(dy||1e-9)));return{x:c.x+dx*s,y:c.y+dy*s}}
function ep(a,b){const p=edgePt(a,ctr(b)),q=edgePt(b,ctr(a));return`M${p.x},${p.y}L${q.x},${q.y}`}
function drag(n,ev){const sx=ev.clientX-n.x,sy=ev.clientY-n.y;onmousemove=e=>{n.x=e.clientX-sx;n.y=e.clientY-sy;draw()};onmouseup=()=>{onmousemove=onmouseup=null}}
function startLink(n){const r=svg.getBoundingClientRect(),tmp=el('path',{class:'edge'});$('#eg').append(tmp);const c=ctr(n);
 onmousemove=e=>tmp.setAttribute('d',`M${c.x},${c.y}L${e.clientX-r.left-pan.x},${e.clientY-r.top-pan.y}`);
 onmouseup=e=>{onmousemove=onmouseup=null;const x=e.clientX-r.left-pan.x,y=e.clientY-r.top-pan.y,t=g.nodes.find(m=>x>=m.x&&x<=m.x+W&&y>=m.y&&y<=m.y+H);if(t&&t!=n)connect(n.id,t.id);draw()}}
svg.onmousedown=ev=>{sel=null;const sx=ev.clientX-pan.x,sy=ev.clientY-pan.y;onmousemove=e=>{pan.x=e.clientX-sx;pan.y=e.clientY-sy;draw()};onmouseup=()=>{onmousemove=onmouseup=null};draw()};
onkeydown=e=>{if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;if(e.key=='Escape')closeModal();
 if((e.key=='Delete'||e.key=='Backspace')&&sel){if(sel.n){g.edges=g.edges.filter(z=>z.a!=sel.n.id&&z.b!=sel.n.id);g.nodes=g.nodes.filter(n=>n!=sel.n)}else g.edges=g.edges.filter(z=>z!=sel.e);sel=null;draw()}};
function setGraph(x){g=JSON.parse(JSON.stringify(x||{nodes:[],edges:[]}));nid=Math.max(0,...g.nodes.map(n=>n.id))+1;sel=null;pan={x:0,y:0};draw()}
// ---------- side panel ----------
function setTab(t){tab=t;document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t==t));renderSide()}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>setTab(b.dataset.t));
function inspect(t){inspectT=t;setTab('inspect')}
const chip=(t,no)=>`<span class="chipc${no?' no':''}">${iconSVG(t,22)}${cname(t)}</span>`;
function renderSide(){const b=$('#sideBody');
 if(tab=='inspect'){if(!inspectT){b.innerHTML='<p class=mut>Click any component (on the canvas or in the palette) to learn about it.</p>';return}const c=C[inspectT];
  b.innerHTML=`<div style="text-align:center">${iconSVG(inspectT,96)}</div><h2>${c[1]}</h2><p>${c[2]}</p><h3>When to use</h3><p>${c[3]}</p><h3>Trade-offs</h3><p>${c[4]}</p>${sel&&sel.n?'<p class=mut>Press Delete to remove the selected node.</p>':''}`;return}
 if(!cur){b.innerHTML=`<h2>Free build</h2><p>Sandbox mode: drag components, wire them up, then press <b>Check</b> for a quick sanity review (no XP).</p><button class=pri onclick="showCampaign()">🗺 Open the campaign</button> <button onclick="startDaily()">📅 Daily challenge</button>${resultHTML()}`;return}
 const s=cur,isD=dailyScenario()&&dailyScenario().id==s.id;
 b.innerHTML=`<div><span class="badge t-${s.tier}">${s.tier}</span>${s.type=='incident'?'<span class="badge b-inc">🚨 Incident</span>':''}${isD?'<span class="badge b-pro">📅 Daily +75 XP</span>':''}</div>
 <h2>${esc(s.title)}</h2><div class=brief>${esc(s.brief)}</div>
 ${s.stats&&Object.keys(s.stats).length?`<h3>Targets</h3><div class=stats>${Object.entries(s.stats).map(([k,v])=>`<div class=stat><small>${k.replace('ReadWrite','Read : Write')}</small><b>${esc(v)}</b></div>`).join('')}</div>`:''}
 <h3>Requirements</h3><ul class=req>${(s.reqs||[]).map(r=>`<li>${esc(r)}</li>`).join('')}</ul>
 ${(s.required||[]).length?`<h3>Must use</h3><div class=chips>${s.required.map(t=>chip(t)).join('')}</div>`:''}
 ${(s.forbidden||[]).length?`<h3>Forbidden</h3><div class=chips>${s.forbidden.map(([t])=>chip(t,1)).join('')}</div>`:''}
 <p class=mut style="margin-top:12px">Reward: up to <b>${Math.round((s.custom?80:TIER_XP[s.tier])*1.25)+30} XP</b> · Best: ${starStr((P.best[s.id]||{}).stars||0)}</p>${resultHTML()}`}
const starStr=n=>[1,2,3].map(i=>`<span class="${i<=n?'':'off'}">⭐</span>`).join('');
function resultHTML(){if(!lastRes)return'';const r=lastRes;
 let h=`<h3>Review</h3><div class=res><div class=stars>${starStr(r.stars)}</div><div class=score>${r.pct}% of checks passed · ${r.stars?'Solved!':'Need 60% for 1 star'}</div>`;
 if(r.award&&r.award.total)h+=`<div class=xpgain>+${r.award.gained} XP${r.award.bonus?` · +${r.award.bonus} daily bonus`:''}${r.noHints&&r.stars?' · 🧠 no-hint bonus':''}</div>`;
 h+=r.rs.map((x,i)=>`<div class="rule${x.ok?'':' f'}"><span>${x.ok?'✅':'❌'}</span><div>${esc(x.label)}${!x.ok?(revealed.has(i)?`<div class=h>💡 ${esc(x.hint)}</div>`:`<div><button onclick="revealHint(${i})">💡 Reveal hint</button></div>`):''}</div></div>`).join('');
 if(cur&&r.stars>0){const canModel=P.pro||cur.custom||CONFIG.FREE.modelAnswerTiers.includes(cur.tier);
  h+=`<h3>Model answer</h3>`+(canModel?`<div class=model>${esc(cur.model||'—')}</div>`:`<div class=locked>🔒 Model answers for ${cur.tier} scenarios are a Pro feature.<br><button class=gold style="margin-top:8px" onclick="showPricing('Model answers')">Unlock with Pro</button></div>`);
  const nx=nextScenario();if(nx)h+=`<p><button class=pri onclick="openScenario('${nx.id}')">Next: ${esc(nx.title)} →</button></p>`}
 return h+'</div>'}
function nextScenario(){const i=SCENARIOS.indexOf(cur);return i>=0?SCENARIOS.slice(i+1).find(playable):null}
// ---------- scenario flow ----------
function openScenario(id){const s=findS(id);if(!s)return false;
 if(proLocked(s)){showPricing(`"${s.title}" is a Pro scenario`);return false}
 if(!playable(s)){toast('🔒 Locked','Solve the previous scenario to unlock this one.');return false}
 cur=s;attemptHints=0;revealed=new Set();lastRes=null;closeModal();
 const saved=localStorage.getItem('sysdraw.design.'+s.id);setGraph(saved?JSON.parse(saved):s.start);
 $('#banner').style.display=s.type=='incident'?'block':'none';$('#banner').textContent=s.type=='incident'?'🚨 Incident: fix the existing (broken) design':'';
 updateHeader();setTab('brief');return true}
function freeBuild(){cur=null;lastRes=null;$('#banner').style.display='none';updateHeader();setTab('brief')}
function startDaily(){const d=dailyScenario();if(d)openScenario(d.id)}
function doCheck(){const s=cur||{rules:['entry','db','mon','conn'],required:[],forbidden:[]};const r=grade(s,g);r.noHints=attemptHints==0;
 if(cur){r.award=award(cur,r,r.noHints);if(r.stars>0){confetti(r.stars==3?220:120);toast(r.stars==3?'🏆 Perfect design!':'✅ Scenario solved',`${starStr(r.stars)} ${r.award.total?`+${r.award.total} XP`:'(no new XP: beat your best for more)'}`)}}
 lastRes=r;revealed=new Set();updateHeader();setTab('brief');return r}
function revealHint(i){if(!spendHint()){showPricing(`You've used today's ${CONFIG.FREE.hintsPerDay} free hints`);return}attemptHints++;revealed.add(i);updateHeader();renderSide()}
function hintBtn(){const s=cur||{rules:['entry','db','mon','conn'],required:[],forbidden:[]};const r=grade(s,g);const i=r.rs.findIndex(x=>!x.ok);
 if(i<0){toast('👍 Looks good','All checks pass. Hit Check to claim your stars!');return}if(!spendHint()){showPricing(`You've used today's ${CONFIG.FREE.hintsPerDay} free hints`);return}attemptHints++;
 lastRes=lastRes||r;toast('💡 Hint',esc(r.rs[i].hint));updateHeader()}
// ---------- header ----------
function updateHeader(){const L=levelOf(P.xp);$('#lvlRing').style.setProperty('--p',(L.pct*100)+'%');$('#lvlNum').textContent=L.i+1;$('#lvlTitle').textContent=L.title;
 $('#xpTxt').textContent=`${P.xp} XP`+(L.next?` / ${L.next}`:'');$('#xpFill').style.width=(L.pct*100)+'%';$('#streak').textContent=`🔥 ${P.streak}`;
 $('#scTitle').innerHTML=cur?`<b>${esc(cur.title)}</b> · ${cur.tier}`:'Free build';
 const hl=hintsLeft();$('#hintLeft').textContent=hl==Infinity?'∞':hl;$('#goPro').style.display=P.pro?'none':'';$('#proTag').style.display=P.pro?'':'none';
 document.querySelectorAll('[data-pro]').forEach(b=>b.querySelector('.lk')&&(b.querySelector('.lk').textContent=P.pro?'':'🔒'))}
// ---------- simulate ----------
let simT=null;function toggleSim(){if(simT){clearInterval(simT);simT=null;$('#dg').innerHTML='';$('#sim').textContent='▶ Simulate';return}$('#sim').textContent='■ Stop';bump('sims');
 simT=setInterval(()=>{const st=g.nodes.filter(n=>CLI.includes(n.t));(st.length?st:g.nodes.slice(0,1)).forEach(s=>hop(s,0))},700)}
function hop(n,d){if(d>12)return;const out=g.edges.filter(e=>e.a==n.id);if(!out.length)return;const e=out[Math.random()*out.length|0],b=N(e.b);if(!b)return;const p=edgePt(n,ctr(b)),q=edgePt(b,ctr(n)),dot=el('circle',{class:'dot',r:5});$('#dg').append(dot);let t=0;
 (function f(){t+=.04;if(t>=1||!simT){dot.remove();if(simT)hop(b,d+1);return}dot.setAttribute('cx',p.x+(q.x-p.x)*t);dot.setAttribute('cy',p.y+(q.y-p.y)*t);requestAnimationFrame(f)})()}
// ---------- save / export ----------
const slot=()=>'sysdraw.design.'+(cur?cur.id:'free');
function saveDesign(){localStorage.setItem(slot(),JSON.stringify(g));toast('💾 Saved','Design saved in this browser.')}
function loadDesign(){const s=localStorage.getItem(slot());if(s){setGraph(JSON.parse(s));toast('📂 Loaded','Restored your saved design.')}else toast('Nothing saved','No saved design for this scenario yet.')}
function resetDesign(){localStorage.removeItem(slot());setGraph(cur&&cur.start);lastRes=null;renderSide()}
function download(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click()}
function exportJSON(){download('sysdraw-design.json',new Blob([JSON.stringify({scenario:cur&&cur.id,...g},null,2)],{type:'application/json'}))}
function exportPNG(){if(!P.pro){showPricing('Export PNG');return}if(!g.nodes.length)return;
 const xs=g.nodes.map(n=>n.x),ys=g.nodes.map(n=>n.y),x0=Math.min(...xs)-30,y0=Math.min(...ys)-30,w=Math.max(...xs)+W+30-x0,h=Math.max(...ys)+H+30-y0;
 const cl=svg.cloneNode(true);cl.querySelector('#dg').innerHTML='';cl.querySelector('#vp').removeAttribute('transform');cl.setAttribute('viewBox',`${x0} ${y0} ${w} ${h}`);cl.setAttribute('width',w*2);cl.setAttribute('height',h*2);cl.setAttribute('xmlns',NS);
 const st=document.createElementNS(NS,'style');st.textContent='.node rect{fill:#1a1f2d;stroke:#3a4360;stroke-width:1.5}.node text{fill:#e6e8ee;font:600 13px system-ui,sans-serif}.port{fill:#7aa2ff}.edge{stroke:#6b7699;stroke-width:2;fill:none;marker-end:url(#ar)}';
 cl.prepend(st);cl.querySelector('defs').insertAdjacentHTML('beforeend',$('#gdefs').innerHTML);cl.insertAdjacentHTML('afterbegin',`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#0f1117"/>`);
 const img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=w*2;c.height=h*2;c.getContext('2d').drawImage(img,0,0);c.toBlob(b=>download('sysdraw-design.png',b))};
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(cl))}
// ---------- modals ----------
function modal(html){$('#mbox').innerHTML=`<button class=x onclick="closeModal()">✕</button>`+html;$('#modal').classList.add('on')}
function closeModal(){$('#modal').classList.remove('on')}
$('#modal').onmousedown=e=>{if(e.target.id=='modal')closeModal()};
function showCampaign(){const d=dailyScenario();let h=`<h1>🗺 Campaign</h1><p class=mut>${totalStars()} / ${SCENARIOS.length*3} stars · Solve scenarios to unlock the next. ⭐ Gold border = today's daily challenge.</p>`;
 TIERS.forEach(t=>{const ss=SCENARIOS.filter(s=>s.tier==t),done=ss.filter(s=>(P.best[s.id]||{}).stars>0).length;
  h+=`<div class=tierRow><h3><span class="badge t-${t}">${t}</span> <span class=mut>${done}/${ss.length} solved · ${TIER_XP[t]} XP each</span></h3><div class=trk>`+ss.map((s,i)=>{const b=P.best[s.id]||{},pl=proLocked(s),pu=progressUnlocked(s);
   return(i?`<div class="conn${(P.best[ss[i-1].id]||{}).stars?' on':''}"></div>`:'')+`<div class="mn${pl?' pro':''}${!pu||pl?' lock':''}${b.stars?' done':''}${d&&d.id==s.id?' daily':''}" onclick="openScenario('${s.id}')"><span class=lk>${pl?'💎':!pu?'🔒':b.stars?'✅':''}</span>
   <div>${iconSVG(s.type=='incident'?'mon':(s.required&&s.required[0])||'server',34)}</div><div class=ti>${s.type=='incident'?'🚨 ':''}${esc(s.title)}</div><div class=st>${starStr(b.stars||0)}</div></div>`}).join('')+`</div></div>`});
 h+=`<div class=tierRow><h3><span class="badge t-Custom">Custom</span> <span class=mut>Your own scenarios ${P.pro?'':'(Pro)'}</span></h3><div class=trk>`+P.custom.map(s=>`<div class="mn${(P.best[s.id]||{}).stars?' done':''}" onclick="openScenario('${s.id}')"><div>${iconSVG('micro',34)}</div><div class=ti>${esc(s.title)}</div><div class=st>${starStr((P.best[s.id]||{}).stars||0)}</div></div><div class=conn></div>`).join('')+`<div class=mn onclick="showCustom()"><div style="font-size:30px">➕</div><div class=ti>Create scenario ${P.pro?'':'💎'}</div></div></div></div>`;
 h+=`<p><button onclick="freeBuild();closeModal()">🧪 Free build sandbox</button></p>`;modal(h)}
function showPricing(reason){const C$=CONFIG.CURRENCY;
 let h=`<div style="text-align:center"><h1>💎 Upgrade to SysDraw Pro</h1><p class=mut>${reason?`<b style="color:var(--gold)">${esc(reason)}</b> · `:''}Master system design interviews with every scenario, unlimited hints and model answers.</p></div>
 <div class=plans>${CONFIG.PRICING.map(p=>`<div class="plan${p.featured?' feat':''}">${p.featured?'<div class=tag>BEST VALUE</div>':''}<b>${p.name}</b><div class=price>${C$}${p.price}<small> ${p.per}</small></div><p class=mut style="font-size:12.5px">${p.note}</p>
  <ul class=req style="font-size:12.5px;margin-bottom:14px">${CONFIG.PRO_FEATURES.slice(0,4).map(f=>`<li>${f}</li>`).join('')}</ul><button class="${p.featured?'gold':'pri'}" onclick="checkout('${p.id}')">Choose ${p.name}</button></div>`).join('')}</div>
 <table class=cmp><tr><th>Feature</th><th>Free</th><th>Pro</th></tr>
 <tr><td>Beginner scenarios + 2 Intermediate</td><td>✅</td><td>✅</td></tr><tr><td>All ${SCENARIOS.length} scenarios incl. Advanced & Expert</td><td>—</td><td>✅</td></tr>
 <tr><td>Hints</td><td>${CONFIG.FREE.hintsPerDay}/day</td><td>Unlimited</td></tr><tr><td>Model answers</td><td>Beginner only</td><td>All</td></tr>
 <tr><td>Export PNG</td><td>—</td><td>✅</td></tr><tr><td>Custom scenarios</td><td>—</td><td>✅</td></tr><tr><td>XP, levels, streaks, badges</td><td>✅</td><td>✅</td></tr></table>
 <h3 style="margin-top:18px">Already purchased? Enter your license key</h3><div class=lic><input id=licIn placeholder="${CONFIG.LICENSE.prefix}-XXXX-XXXX-XXXX" value="${esc(P.license)}"><button class=pri onclick="applyLicense()">Activate</button></div><div id=licMsg class=mut style="margin-top:6px;font-size:12px"></div>
 ${P.pro?`<p>✅ Pro is active (${esc(P.plan)}). <button onclick="deactivatePro();updateHeader();showPricing()">Deactivate on this device</button></p>`:''}
 <p class=mut style="font-size:11.5px;margin-top:14px">Secure checkout via ${CONFIG.PAYMENT.provider=='none'?'(payment provider not configured yet)':CONFIG.PAYMENT.provider}. Prices in USD. 14-day money-back guarantee.</p>`;modal(h)}
function checkout(plan){const url=CONFIG.PAYMENT.links[plan];if(CONFIG.PAYMENT.provider!='none'&&url){window.open(url,'_blank');return}
 $('#licMsg').innerHTML='⚙️ Checkout is not configured yet. Set <code>CONFIG.PAYMENT</code> in <code>js/config.js</code> (see MONETIZATION.md).'}
async function applyLicense(){const ok=await activateLicense($('#licIn').value);$('#licMsg').innerHTML=ok?'✅ Pro unlocked! Thank you for supporting SysDraw.':'❌ That key is not valid.';if(ok){confetti();updateHeader();setTimeout(closeModal,1200)}}
function showProfile(){const L=levelOf(P.xp);
 modal(`<h1>👤 Your profile</h1><p class=mut>${P.pro?'💎 Pro member':'Free plan'} · Level ${L.i+1}: <b style="color:var(--txt)">${L.title}</b></p>
 <div class=bigxp><i style="width:${L.pct*100}%"></i></div><div class=mut style="font-size:12px">${P.xp} XP${L.next?` · ${L.next-P.xp} XP to ${LEVELS[L.i+1][1]}`:' · max level!'}</div>
 <div class=chips style="margin-top:10px">${LEVELS.map((l,i)=>`<span class=chipc style="padding:3px 10px;${i<=L.i?'background:#312e81':''}">${i<=L.i?'✔':'○'} ${l[1]} <span class=mut>${l[0]}</span></span>`).join('')}</div>
 <div class=pgrid><div class=pstat><b>${P.solves}</b>Scenarios solved</div><div class=pstat><b>⭐ ${totalStars()}</b>Stars</div><div class=pstat><b>🔥 ${P.streak}</b>Day streak (best ${P.bestStreak})</div><div class=pstat><b>${Object.keys(P.ach).length}/${ACH.length}</b>Badges</div>
 <div class=pstat><b>${P.placed}</b>Components placed</div><div class=pstat><b>${P.wires}</b>Connections</div><div class=pstat><b>${P.totalHints}</b>Hints used</div><div class=pstat><b>${P.sims}</b>Simulations</div></div>
 <h3>Achievements</h3><div class=achs>${ACH.map(([id,ic,n,d])=>`<div class="ach${P.ach[id]?'':' off'}"><div class=ai>${ic}</div><b>${n}</b><div class=mut>${d}</div></div>`).join('')}</div>
 <p style="margin-top:14px"><button onclick="if(confirm('Reset all progress?')){localStorage.removeItem(PKEY);location.reload()}">Reset progress</button></p>`)}
function showCustom(){if(!P.pro){showPricing('Custom scenarios');return}
 const ck=n=>`<div class=ckgrid>${Object.keys(C).map(k=>`<label style="margin:0;color:var(--txt)"><input type=checkbox name=${n} value=${k}> ${cname(k)}</label>`).join('')}</div>`;
 modal(`<h1>✏️ Create a custom scenario</h1><p class=mut>Great for bootcamps, interview prep or teaching your team.</p><div class=form>
 <label>Title</label><input id=cTitle placeholder="e.g. Design a food-delivery app"><label>Narrative brief</label><textarea id=cBrief rows=3></textarea>
 <label>Requirements (one per line)</label><textarea id=cReqs rows=3></textarea><label>Must use</label>${ck('req')}<label>Forbidden</label>${ck('forb')}
 <label>Model answer (shown after solving)</label><textarea id=cModel rows=2></textarea></div><p><button class=pri onclick="saveCustom()">Save scenario</button></p>`)}
function saveCustom(){const v=n=>[...document.querySelectorAll(`input[name=${n}]:checked`)].map(i=>i.value),title=$('#cTitle').value.trim();if(!title){alert('Title required');return}
 const s={id:'c'+Date.now(),custom:true,tier:'Custom',type:'build',title,brief:$('#cBrief').value,reqs:$('#cReqs').value.split('\n').filter(Boolean),required:v('req'),forbidden:v('forb').map(t=>[t,'']),rules:['entry','conn'],stats:{},model:$('#cModel').value};
 P.custom.push(s);saveP();checkAch();openScenario(s.id)}
// ---------- wiring ----------
$('#chk').onclick=doCheck;$('#hint').onclick=hintBtn;$('#sim').onclick=toggleSim;$('#btnMap').onclick=showCampaign;$('#btnDaily').onclick=startDaily;$('#chip').onclick=showProfile;$('#goPro').onclick=()=>showPricing();
$('#sv').onclick=saveDesign;$('#ld').onclick=loadDesign;$('#exj').onclick=exportJSON;$('#exp').onclick=exportPNG;$('#rst').onclick=resetDesign;$('#clr').onclick=()=>setGraph();$('#cust').onclick=showCustom;
document.querySelectorAll('.dd>button').forEach(b=>b.onclick=e=>{e.stopPropagation();b.parentNode.classList.toggle('open')});document.addEventListener('click',()=>document.querySelectorAll('.dd').forEach(d=>d.classList.remove('open')));
// checkout return: ?license=KEY
const qp=new URLSearchParams(location.search).get(CONFIG.PAYMENT.redirectParam);if(qp)activateLicense(qp).then(ok=>{toast(ok?'💎 Pro unlocked':'License problem',ok?'Thanks for your purchase!':'The license in the link was not valid.');updateHeader()});
// ---------- boot ----------
window.SysDraw={get graph(){return g},get profile(){return P},openScenario,addNode,connect,check:doCheck,activateLicense,errors};
updateHeader();
const H0=location.hash;
if(H0=='#selftest')runSelfTest();
else if(H0.startsWith('#show=')){document.body.classList.add('nofx');const w=H0.slice(6);if(['demo','campaign','pricing','profile'].includes(w))seedDemo();if(w=='campaign')showCampaign();if(w=='pricing')showPricing('Advanced & Expert scenarios');if(w=='profile')showProfile();}
else if(!P.solves&&!localStorage.getItem('sysdraw.seen')){localStorage.setItem('sysdraw.seen',1);openScenario('b1');setTimeout(showCampaign,300)}
else openScenario(Object.keys(P.best).length?(SCENARIOS.find(s=>playable(s)&&!(P.best[s.id]||{}).stars)||SCENARIOS[0]).id:'b1');
// --- dev hooks (screenshots / smoke test) ---
function build(spec,edges){setGraph({nodes:spec.map(([t,x,y],i)=>({id:i+1,t,x,y})),edges:edges.map(([a,b])=>({a,b}))})}
function seedDemo(){localStorage.clear();P=defProfile();
 const sol={b1:[[['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]]],
  b2:[[['client',30,190],['lb',240,190],['server',460,100],['server',460,280],['sql',690,190]],[[1,2],[2,3],[2,4],[3,5],[4,5]]],
  b3:[[['client',30,200],['lb',240,200],['server',460,110],['server',460,290],['cache',700,60],['sql',700,250]],[[1,2],[2,3],[2,4],[3,5],[4,5],[3,6],[4,6]]]};
 for(const id of ['b1','b2','b3']){openScenario(id);build(...sol[id]);doCheck()}
 openScenario('b4');build([['client',30,200],['dns',30,50],['cdn',250,60],['lb',250,220],['server',470,140],['server',470,300],['s3',700,60],['sql',700,260]],[[1,2],[1,3],[1,4],[4,5],[4,6],[3,7],[5,8],[6,8],[5,7],[6,7]]);
 toggleSim();doCheck();document.getElementById('toasts').innerHTML=''}
function runSelfTest(){const out=[],ok=(c,m)=>out.push((c?'PASS ':'FAIL ')+m);
 localStorage.clear();P=defProfile();
 ok(!openScenario('b2'),'b2 locked until b1 solved');ok(!openScenario('i3'),'Pro scenario i3 blocked for free user');closeModal();
 ok(openScenario('b1'),'open scenario b1');build([['client',40,180],['server',300,180],['sql',560,180]],[[1,2],[2,3]]);ok(doCheck().stars==3,'b1 solved with 3 stars');
 ok(openScenario('b2'),'b2 unlocked after solving b1');
 const c=addNode('client',30,190),lb=addNode('lb',240,190),s1=addNode('server',460,100),s2=addNode('server',460,280),db=addNode('sql',690,190);
 let r=doCheck();ok(r.stars<3,'incomplete design not 3 stars (got '+r.stars+')');
 [[c,lb],[lb,s1],[lb,s2],[s1,db],[s2,db]].forEach(([a,b])=>connect(a.id,b.id));
 r=doCheck();ok(r.stars==3,'complete design gets 3 stars ('+r.pct+'%)');ok(P.xp>0,'XP awarded: '+P.xp);ok(r.award.gained==Math.round(100*1.25)+30,'XP = base + perfect + no-hint bonus ('+r.award.gained+')');
 const again=doCheck();ok(again.award.gained==0,'replay does not farm XP');ok(!!P.ach.first&&!!P.ach.three&&!!P.ach.nohint,'achievements unlocked: '+Object.keys(P.ach).join(','));
 ok(P.streak==1,'streak started');ok(JSON.parse(localStorage.getItem(PKEY)).xp==P.xp,'profile persisted to localStorage');
 ok(!progressUnlocked(findS('i1')),'Intermediate locked until 60% of Beginner solved');['b3','b4','b5'].forEach(id=>P.best[id]={stars:1,xp:10});
 ok(openScenario('i1'),'i1 (free incident) opens');ok(g.nodes.length==6,'incident i1 loads broken start design');ok(grade(cur,g).rs.find(x=>x.label.includes('synchronous')).ok===false,'incident flags sync worker');
 ok(!validLicenseFormat('SYSD-AAAA-BBBB-CCCC'),'bad license rejected');
 activateLicense('SYSD-DEMO-2026-VS4O').then(v=>{ok(v&&P.pro,'demo license unlocks Pro');ok(!proLocked(findS('e4')),'Expert scenario no longer Pro-locked after unlock');ok(hintsLeft()==Infinity,'Pro has unlimited hints');ok(SCENARIOS.length>=15,'scenario count '+SCENARIOS.length);
  SCENARIOS.forEach(s=>scenarioRules(s).forEach(x=>{if(!x||!x.test)ok(false,'bad rule in '+s.id)}));
  ok(errors.length==0,'no JS errors '+errors.join('|'));const pre=document.createElement('pre');pre.id='selftest';pre.textContent=out.join('\n');document.body.append(pre);document.title=out.some(l=>l.startsWith('FAIL'))?'SELFTEST FAIL':'SELFTEST PASS'})}

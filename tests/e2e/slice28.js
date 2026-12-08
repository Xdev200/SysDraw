// W5-1: keyboard-operable canvas. Everything here uses key presses only; a capture-phase counter proves no mouse/pointer event fires.
const {launch,api,sleep}=require('./lib');
(async()=>{const {b,p,errs}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);const K=p.keyboard;
 await A.ev(()=>localStorage.clear());await p.reload();await p.waitForFunction(()=>typeof SysDraw=='object');await sleep(400);
 await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true);openScenario('b1',{quiet:true});setGraph();window.__mouse=0;for(const ev of ['mousedown','mouseup','mousemove','pointerdown','pointerup','pointermove','dblclick','contextmenu','wheel'])addEventListener(ev,()=>{__mouse++},true);addEventListener('click',e=>{if(e.detail>0)__mouse++},true)});await sleep(150);
 const act=()=>A.ev(()=>{const e=document.activeElement,n=e&&e.closest&&e.closest('#ng g.node');return{pal:!!(e&&e.classList&&e.classList.contains('pi')),t:e&&e.dataset&&e.dataset.t,node:!!n,id:n?+n.dataset.id:null,label:n&&n.getAttribute('aria-label'),tag:e&&e.tagName,eid:e&&e.id}});
 const press=async key=>{if(key=='Shift+Tab'){await K.down('Shift');await K.press('Tab');await K.up('Shift')}else await K.press(key)};const tabTo=async(pred,key='Tab',max=60)=>{for(let i=0;i<max;i++){if(pred(await act()))return true;await press(key)}return pred(await act())};
 const chord=async(m,k)=>{await K.down(m);await K.press(k);await K.up(m)};const gr=()=>A.graph(),sr=()=>A.ev(()=>document.querySelector('#sr').textContent);
 const palTo=async ty=>{await tabTo(a=>a.pal);await K.press('Home');for(let i=0;i<30&&(await act()).t!=ty;i++)await K.press('ArrowDown');return (await act()).t==ty};
 const nodeFocus=async lab=>{await tabTo(a=>a.node,'Shift+Tab');for(const key of ['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','ArrowRight','ArrowDown']){if(((await act()).label||'').startsWith(lab))return true;await K.press(key)}return((await act()).label||'').startsWith(lab)};
 // ---- palette ----
 t(await A.ev(()=>[...document.querySelectorAll('#pal .pi')].every(e=>e.tagName=='BUTTON'&&e.type=='button')),'palette parts are real <button>s');
 t(await A.ev(()=>document.querySelectorAll('#pal .pi[tabindex="0"]').length)==1,'palette is one tab stop (roving tabindex)');
 t(await tabTo(a=>a.pal),'Tab reaches the palette');
 const n0=(await act()).t;await K.press('ArrowDown');t((await act()).t!=n0&&(await act()).pal,'ArrowDown moves to the next part');
 await K.press('End');const last=(await act()).t;t(last==await A.ev(()=>[...document.querySelectorAll('#pal .pi')].pop().dataset.t),'End jumps to the last part');await K.press('Home');t((await act()).t==n0,'Home jumps to the first part');
 t(await A.ev(()=>document.querySelectorAll('#pal .pi[tabindex="0"]').length)==1&&await A.ev(()=>document.activeElement.tabIndex)==0,'the roving tab stop follows focus');
 // ---- Enter adds ----
 await palTo('client');await K.press('Enter');await sleep(150);
 let g=await gr();t(g.nodes.length==1&&g.nodes[0].t=='client','Enter on a palette part adds it to an empty canvas');
 let a=await act();t(a.node&&a.id==g.nodes[0].id,'focus moves to the new part');
 t(/^Client\/Browser, 0 outgoing, 0 incoming connections$/.test(a.label)&&await A.ev(()=>document.activeElement.getAttribute('role'))=='button','a part is role=button with a name that includes its connection counts');
 const wb=await A.ev(()=>{const r=document.querySelector('#wrap').getBoundingClientRect(),n=SysDraw.graph.nodes[0];return{cx:n.x+90+SysDraw.pan.x,w:r.width}});t(Math.abs(wb.cx-wb.w/2)<12,'the first part lands in the middle of the canvas');
 await sleep(80);t(/Client\/Browser added\. 1 part on the canvas\./.test(await sr()),'adding is announced in #sr: "'+await sr()+'"');
 await palTo('server');await K.press('Enter');await sleep(150);g=await gr();
 t(g.nodes.length==2&&g.nodes[1].x>g.nodes[0].x+W0()&&g.nodes[1].y==g.nodes[0].y||g.nodes.length==2&&!overlap(g.nodes),'the next part is placed beside the focused one, not on top of it');
 function W0(){return 180}function overlap(ns){return ns.some((m,i)=>ns.some((n,j)=>j>i&&Math.abs(m.x-n.x)<180&&Math.abs(m.y-n.y)<68))}
 await palTo('sql');await K.press('Enter');await sleep(150);g=await gr();t(g.nodes.length==3&&!overlap(g.nodes),'three parts, none overlapping');
 t(await A.ev(()=>[...document.querySelectorAll('#ng g.node')].filter(e=>e.tabIndex==0).length)==1,'parts are one tab stop (roving tabindex)');
 // ---- arrow focus + nudge ----
 await nodeFocus('Client');a=await act();t(/^Client/.test(a.label),'Shift+Tab from the palette lands on the canvas parts');
 const cid=a.id;let moved=false;for(const key of ['ArrowRight','ArrowDown']){await K.press(key);const x=await act();if(x.node&&x.id!=cid){moved=true;break}}t(moved,'arrow keys move focus to a neighbouring part');
 await nodeFocus('Client');const p0=(await gr()).nodes.find(n=>n.id==cid);const hist0=await A.ev(()=>Hist.u.length);
 await K.down('Shift');await K.press('ArrowRight');await K.press('ArrowDown');await K.up('Shift');await sleep(60);
 const p1=(await gr()).nodes.find(n=>n.id==cid);t(p1.x==p0.x+10&&p1.y==p0.y+10,'Shift+arrows nudge the part 10 px each press');
 t((await act()).id==cid,'focus survives the redraw after a nudge');t(await A.ev(()=>Hist.u.length)==hist0+2,'each nudge is one undo step');
 await chord('Control','z');await chord('Control','z');await sleep(60);const p2=(await gr()).nodes.find(n=>n.id==cid);t(p2.x==p0.x&&p2.y==p0.y,'Ctrl+Z puts the part back');
 // ---- connect mode ----
 await nodeFocus('Client');await K.press('c');await sleep(80);
 t(await A.ev(()=>!!document.querySelector('.node.armed')&&!document.querySelector('#armNote').hidden&&/Connecting from Client\/Browser/.test(document.querySelector('#armNote').textContent)),'C starts connect mode: the part is highlighted and the prompt is shown');
 t(/Connecting from Client\/Browser\. Arrow keys choose a part, Enter connects, Escape cancels\./.test(await sr()),'the prompt is announced in #sr');
 t((await act()).id==cid,'focus stays on the source part');
 await K.press('Escape');await sleep(60);t(await A.ev(()=>!document.querySelector('.node.armed')&&document.querySelector('#armNote').hidden)&&(await gr()).edges.length==0,'Escape cancels connect mode and adds nothing');
 t(/cancelled/i.test(await sr())&&(await act()).id==cid,'cancel is announced and focus stays put');
 await K.press('c');let hit=false;for(const key of ['ArrowRight','ArrowDown','ArrowLeft','ArrowUp']){await K.press(key);if(/^Web\/App Server/.test((await act()).label||'')){hit=true;break}}
 t(hit,'arrows move the target choice while connecting');await K.press('Enter');await sleep(100);g=await gr();const sid=(await act()).id;
 t(g.edges.length==1&&g.edges[0].a==cid&&g.edges[0].b==sid,'Enter on the target connects source → target');t(/Connected Client\/Browser to Web\/App Server/.test(await sr()),'the connection is announced');
 t(/Web\/App Server, 0 outgoing, 1 incoming connections/.test((await act()).label),'the target part’s name now counts the new connection');
 await K.press('c');await K.press('Tab');t((await act()).node&&(await act()).id!=sid,'Tab also steps through targets in connect mode');await K.press('Escape');
 await nodeFocus('Client');await K.press('c');for(const key of ['ArrowRight','ArrowDown','ArrowLeft','ArrowUp']){await K.press(key);if(/^Web\/App Server/.test((await act()).label||''))break}await K.press('Enter');await sleep(80);
 t((await gr()).edges.length==1&&/already connected/.test(await sr()),'connecting twice is refused and announced (no duplicate edge)');
 await K.press('c');await K.press('Enter');await sleep(60);t(await A.ev(()=>!document.querySelector('.node.armed')),'Enter on the source part again leaves connect mode');
 // second edge for the star run below
 await K.press('c');for(const key of ['ArrowRight','ArrowDown','ArrowLeft','ArrowUp']){await K.press(key);if(/^SQL/.test((await act()).label||''))break}await K.press('Enter');await sleep(80);
 t((await gr()).edges.length==2,'a second connection (Web/App Server → SQL DB) the same way');
 // ---- Inspect connections list ----
 await K.press('Enter');await sleep(100);
 t(await A.ev(()=>document.querySelector('.tabs button[data-t=inspect]').classList.contains('on')&&/Connections of SQL DB/.test(document.querySelector('#sideBody').textContent)),'Enter on a focused part opens Inspect with its Connections list');
 await nodeFocus('Web/App Server');await K.press('Enter');await sleep(100);
 const li=await A.ev(()=>[...document.querySelectorAll('#sideBody .conns li')].map(l=>l.textContent.replace(/\s+/g,' ').trim()));t(li.length==2&&/Sends to SQL DB/.test(li.join('|'))&&/Receives from Client\/Browser/.test(li.join('|')),'the list names each arrow: '+JSON.stringify(li));
 t(await A.ev(()=>[...document.querySelectorAll('#sideBody .cx')].every(b=>/^Remove connection .+ to .+$/.test(b.getAttribute('aria-label')))),'every ✕ has an accessible name ("Remove connection A to B")');
 // remove with keyboard from the list
 await A.ev(()=>document.querySelector('#sideBody .cx[aria-label*="Web/App Server to SQL"]').focus());await K.press('Enter');await sleep(100);
 t((await gr()).edges.length==1&&await A.ev(()=>document.querySelectorAll('#sideBody .conns li').length)==1,'Enter on a ✕ removes that arrow and the list updates');
 t(/Connection removed: Web\/App Server to SQL DB/.test(await sr())&&await A.ev(()=>document.activeElement.classList.contains('cx')||document.activeElement.id=='acSel'),'removal is announced and focus stays inside the list');
 // add with the select
 await A.ev(()=>document.querySelector('#acSel').focus());await K.press('ArrowDown');const opt=await A.ev(()=>document.querySelector('#acSel').selectedOptions[0].textContent);await A.ev(()=>document.querySelector('#acBtn').focus());await K.press('Enter');await sleep(100);
 t((await gr()).edges.length==2&&await A.ev(()=>document.querySelectorAll('#sideBody .conns li').length)==2,'"Add connection" adds the chosen arrow ('+opt+')');
 t(await A.ev(()=>{const s=document.querySelector('#acSel'),to=[...document.querySelectorAll('#sideBody .conns li')].filter(l=>/^Sends to/.test(l.textContent.trim())).map(l=>l.querySelector('b').textContent);return!s||[...s.options].every(o=>!to.includes(o.textContent))}),'the select lists only parts not already connected');
 // ---- Delete ----
 await nodeFocus('SQL');const before=(await gr()).nodes.length;await K.press('Delete');await sleep(120);g=await gr();
 t(g.nodes.length==before-1&&!g.nodes.some(n=>n.t=='sql')&&g.edges.every(e=>g.nodes.some(n=>n.id==e.a)&&g.nodes.some(n=>n.id==e.b)),'Delete removes the focused part and its arrows');
 a=await act();t(a.node,'focus moves to the nearest remaining part (not lost to <body>)');t(/SQL DB removed\. Focus is on /.test(await sr()),'removal and the new focus are announced: "'+await sr()+'"');
 await chord('Control','z');await sleep(100);t((await gr()).nodes.some(n=>n.t=='sql'),'Ctrl+Z brings the part back');
 // ---- Check by keyboard + the roadmap acceptance run ----
 t(true,'--- acceptance: keyboard-only build of b1 to 3★ ---');
 const mouseBefore=await A.ev(()=>window.__mouse);
 await A.ev(()=>{setGraph();});await sleep(100);
 await tabTo(x=>x.pal);for(const ty of ['client','server','sql']){await palTo(ty);await K.press('Enter');await sleep(120)}
 for(const [from,to] of [['Client','Web/App Server'],['Web/App Server','SQL']]){await nodeFocus(from);await K.press('c');for(const key of ['ArrowRight','ArrowDown','ArrowLeft','ArrowUp']){await K.press(key);if(((await act()).label||'').startsWith(to))break}await K.press('Enter');await sleep(100)}
 await chord('Control','Enter');await sleep(250);
 t(await A.ev(()=>lastRes&&lastRes.stars)==3,'Ctrl+Enter runs Check: b1 reaches 3★');
 t(await A.ev(()=>window.__mouse)===mouseBefore&&mouseBefore===0,'zero mouse or pointer events were fired during the whole keyboard session (count '+await A.ev(()=>window.__mouse)+')');
 // ---- help ----
 await A.ev(()=>document.querySelector('.dd>button').click());await A.ev(()=>document.querySelector('#kbh').click());await sleep(120);
 t(await A.ev(()=>{const m=document.querySelector('#mbox');return document.querySelector('#modal').classList.contains('on')&&/Keyboard help/.test(m.textContent)&&/Shift/.test(m.textContent)&&/Delete/.test(m.textContent)}),'File → Keyboard help lists the keys');
 t(await A.ev(()=>document.querySelector('#cv').getAttribute('aria-describedby')=='cvHelp'&&/Arrow keys/.test(document.querySelector('#cvHelp').textContent)),'the canvas has a screen-reader description of the keys');
 await A.ev(()=>closeModal());
 // ---- phone: keyboard add inside the Parts drawer ----
 await p.setViewport({width:375,height:812});await sleep(300);await A.ev(()=>{setGraph();setDrawer('pal')});await sleep(450);
 await tabTo(x=>x.pal);await K.press('Enter');await sleep(250);
 t(await A.ev(()=>SysDraw.graph.nodes.length==1&&!document.body.hasAttribute('data-drawer'))&&(await act()).node,'375 px: Enter in the Parts drawer adds the part, closes the drawer and focuses the part');
 // ---- mouse still works as before ----
 await p.setViewport({width:1440,height:900});await sleep(300);await A.ev(()=>setGraph());
 await A.dragPalette('client',400,300);await A.dragPalette('server',700,300);g=await gr();t(g.nodes.length==2,'mouse: dragging from the (now <button>) palette still adds parts');
 await A.connectNodes(g.nodes[0].id,g.nodes[1].id);t((await gr()).edges.length==1,'mouse: drag from a port still connects');
 await A.click('#pal .pi[data-t="cache"]');t(await A.ev(()=>document.querySelector('.tabs button[data-t=inspect]').classList.contains('on')),'mouse: clicking a palette part still opens Inspect (desktop)');
 t(errs.length==0,'no console/page errors '+errs.join('|'));
 await b.close()})();

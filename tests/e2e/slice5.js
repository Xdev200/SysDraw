const {launch,api,sleep}=require('./lib');const fs=require('fs');
(async()=>{const {b,p,errs,dl}=await launch();const A=api(p);const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 p.on('dialog',d=>d.accept());await p.keyboard.press('Escape');await A.ev(()=>document.querySelector('#clr').click());
 // build with mouse, export, clear, import back via the File menu + file chooser
 await A.dragPalette('client',450,250);await A.dragPalette('lb',700,250);await A.dragPalette('server',950,250);
 const ids=(await A.graph()).nodes.map(n=>n.id);await A.connectNodes(ids[0],ids[1]);await A.connectNodes(ids[1],ids[2]);
 const orig=await A.graph();await A.click('.dd>button');await A.click('#exj');await sleep(800);
 const exp=fs.readdirSync(dl).find(f=>f.endsWith('.json'));t(!!exp,'Export JSON downloaded '+exp);
 await A.ev(()=>document.querySelector('#clr').click());t((await A.graph()).nodes.length==0,'canvas cleared');
 const imp=async file=>{await A.click('.dd>button');const [fc]=await Promise.all([p.waitForFileChooser(),p.click('#imj')]);await fc.accept([file]);await sleep(400)};
 await imp(dl+'/'+exp);const back=await A.graph();
 t(back.nodes.length==3&&back.edges.length==2&&back.nodes.every((n,i)=>n.t==orig.nodes[i].t&&n.x==orig.nodes[i].x),'round-trip import via File → Import JSON restores design');
 t(await A.ev(()=>{const r=document.querySelector('#cv').getBoundingClientRect();return SysDraw.graph.nodes.every(n=>n.x+pan.x>=0&&n.x+pan.x+180<=r.width)}),'import fits design into view');
 const bad=[['notjson.json','{nodes:['],['wrongtype.json','[1,2,3]'],['badcomp.json',JSON.stringify({nodes:[{id:1,t:'mainframe',x:0,y:0}],edges:[]})],
  ['dangling.json',JSON.stringify({nodes:[{id:1,t:'server',x:0,y:0}],edges:[{a:1,b:9}]})],['dupid.json',JSON.stringify({nodes:[{id:1,t:'server',x:0,y:0},{id:1,t:'sql',x:5,y:5}],edges:[]})],
  ['nocoords.json',JSON.stringify({nodes:[{id:1,t:'server',x:'a',y:null}]})]];
 for(const [name,body] of bad){fs.writeFileSync('/tmp/'+name,body);await imp('/tmp/'+name);const st=await A.ev(()=>({modal:document.querySelector('#modal.on .importErr')?.innerText||'',n:SysDraw.graph.nodes.length}));
  t(st.modal&&st.n==3,`rejects ${name} with message, canvas untouched: ${st.modal.split('\n')[0].slice(0,90)}`);await p.keyboard.press('Escape')}
 fs.writeFileSync('/tmp/warn.json',JSON.stringify({scenario:'b2',nodes:[{id:1,t:'client',x:0,y:0},{id:2,t:'server',x:300,y:0}],edges:[{a:1,b:2},{a:1,b:2},{a:2,b:2}]}));
 await imp('/tmp/warn.json');const w=await A.ev(()=>({g:SysDraw.graph,toast:document.querySelector('#toasts').innerText}));t(w.g.edges.length==1&&/duplicate/i.test(w.toast)&&/self-connection/i.test(w.toast),'duplicates/self-loops dropped with warnings');
 t(errs.length==0,'no errors '+errs.join('|'));await b.close()})();

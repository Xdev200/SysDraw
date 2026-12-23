// W1-8 canvas feedback after Check: rule keys, rule → canvas targets, and the app wiring (row buttons, clearing on edit).
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const R=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const ctx={window:{},console,location:{hash:''},addEventListener(){}};
vm.createContext(ctx);
vm.runInContext(['js/components.js','js/frontend-components.js','js/scenarios.js','js/frontend-scenarios.js'].map(R).join('\n')+
  '\n;globalThis.__x={RL,scenarioRules,grade,ruleTargets,failingTargets,BACKEND_SCENARIOS,FRONTEND_SCENARIOS};',ctx);
const X=ctx.__x;
const plain=x=>JSON.parse(JSON.stringify(x));
const find=id=>[...X.BACKEND_SCENARIOS,...X.FRONTEND_SCENARIOS].find(s=>s.id==id);
const graph=(ts,es)=>({nodes:ts.map((t,i)=>({id:i+1,t,x:i*220,y:100})),edges:es.map(([a,b])=>({a,b}))});
const rowFor=(s,g,label)=>{const rs=X.grade(s,g).rs;const i=rs.findIndex(r=>r.label==label);return{r:rs[i],t:plain(X.ruleTargets(rs[i],g,s)),rs}};

test('every graded rule of every scenario carries a key',()=>{
  for(const s of [...X.BACKEND_SCENARIOS,...X.FRONTEND_SCENARIOS])for(const r of X.scenarioRules(s))assert.ok(r.key,'no key for '+r.label+' in '+s.id);
});
test('grade keeps the key on its result rows',()=>{
  const s=find('b1');assert.ok(X.grade(s,graph(['client'],[])).rs.every(r=>r.key));
});
test('b1 without a DB: the server is marked .need-edge for "Durable database behind the servers"',()=>{
  const s=find('b1'),g=graph(['client','server'],[[1,2]]);
  const {r,t}=rowFor(s,g,'Durable database behind the servers');
  assert.equal(r.ok,false);assert.ok(t.nodes.includes(2));assert.ok(t.need.includes(2));assert.deepEqual(t.missing,['SQL DB / NoSQL DB']);
});
test('b1 with an unconnected DB outlines the server and the DB',()=>{
  const s=find('b1'),g=graph(['client','server','sql'],[[1,2]]);
  const {t}=rowFor(s,g,'Durable database behind the servers');
  assert.ok(t.nodes.includes(2)&&t.nodes.includes(3));assert.deepEqual(t.missing,[]);
});
test('a missing required part names it and points at the parts on the canvas',()=>{
  const s=find('b1'),g=graph(['client','server'],[[1,2]]);
  const {t}=rowFor(s,g,'Uses SQL DB');
  assert.deepEqual(t.missing,['SQL DB']);assert.ok(t.need.includes(2));
});
test('a backwards arrow is outlined as an edge',()=>{
  const s=find('b1'),g=graph(['client','server','sql'],[[1,2],[3,2]]);
  const {r,t}=rowFor(s,g,'Arrows point downstream (caller → callee)');
  assert.equal(r.ok,false);assert.deepEqual(t.edges,[{a:3,b:2}]);
});
test('a direct Client → DB arrow is outlined',()=>{
  const s=find('b1'),g=graph(['client','server','sql'],[[1,2],[2,3],[1,3]]);
  const {t}=rowFor(s,g,'Clients never touch data stores directly');
  assert.deepEqual(t.edges,[{a:1,b:3}]);
});
test('unconnected parts are outlined for "Every component is wired up"',()=>{
  const s=find('b1'),g=graph(['client','server','sql'],[[1,2]]);
  const {t}=rowFor(s,g,'Every component is wired up');
  assert.deepEqual(t.nodes,[3]);
});
test('frontend fb1 without a State Store points at the browser',()=>{
  const s=find('fb1'),g=graph(['browser-client','bff'],[[1,2]]);
  const {r,t}=rowFor(s,g,'Shared UI state lives in a State Store');
  assert.equal(r.ok,false);assert.ok(t.nodes.includes(1));assert.deepEqual(t.missing,['State Store']);
});
test('every failing rule of every scenario returns well-formed targets without throwing',()=>{
  for(const s of [...X.BACKEND_SCENARIOS,...X.FRONTEND_SCENARIOS])for(const g of [graph([],[]),graph(['client','server'],[[1,2]]),graph(['browser-client','bff'],[[2,1]]),s.start||graph([],[])]){
    for(const r of X.grade(s,g).rs){const t=X.ruleTargets(r,g,s);assert.ok(Array.isArray(t.nodes)&&Array.isArray(t.need)&&Array.isArray(t.edges)&&Array.isArray(t.missing),s.id+' '+r.label);
      t.need.forEach(id=>assert.ok(t.nodes.includes(id)));t.nodes.forEach(id=>assert.ok(g.nodes.some(n=>n.id==id)))}
  }
});
test('failingTargets is the union of the failing rules only',()=>{
  const s=find('b1'),g=graph(['client','server','sql'],[[1,2],[2,3]]);
  const rs=X.grade(s,g).rs;assert.ok(rs.every(r=>r.ok));assert.deepEqual(plain(X.failingTargets(rs,g,s)).nodes,[]);
});
test('app wiring: failing rows get a button after a Check, edits clear the outlines, reduced motion is covered globally',()=>{
  const app=R('js/app.js'),css=R('css/app.css');
  assert.match(app,/class="ghost rulego" data-act="focusRule"/);
  assert.match(app,/focusRule:el=>focusRule\(\+el\.dataset\.i\)/);
  assert.match(app,/function touch\(\)\{clearFeedback\(\);/);
  assert.match(app,/lastRes=r;fb=\{rs:r\.rs,s,pick:null\}/);
  assert.match(css,/\.node\.need-edge>rect/);
  assert.match(css,/prefers-reduced-motion:reduce\)[\s\S]*animation:none!important/);
});

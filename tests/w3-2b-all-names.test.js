// W3-2b: no third-party company, product or brand name (C7 list, audit/04-content-language.md) in any
// scenario text (backend + frontend), shared RL rule labels and hints, component labels and descriptions,
// or landing demo node labels. All 39 scenario ids and 49 component type ids are unchanged.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const ctx={};vm.createContext(ctx);
vm.runInContext(rd('js/components.js')+';'+rd('js/frontend-components.js')+';'+rd('js/scenarios.js')+';'+rd('js/frontend-scenarios.js')+
  ';this.B=BACKEND_SCENARIOS;this.F=FRONTEND_SCENARIOS;this.RL=RL;this.BC=BACKEND_C;this.FC=FRONTEND_C',ctx);
const C7=/\b(twitter|tweets?|tweeted|retweets?|whatsapp|youtube|netflix|instagram|google|uber|bit\.ly|pagerduty|us-east(-\d)?|black friday|redis|kafka|s3|postgres(ql)?|mysql|elasticsearch|cassandra|dynamodb|spanner|cockroachdb|okta|google workspace|apns|fcm|ps[3-6]|facebook|amazon|aws)\b/i;
const BIDS=['b1','b2','b3','b4','b5','b6','i1','i2','i3','i4','i5','i6','i7','i8','a1','a2','a3','a4','a5','a6','e1','e2','e3','e4'];
const FIDS=['fb1','fb2','fb3','fb4','fb5','fi1','fi2','fi3','fi4','fi5','fa1','fa2','fa3','fa4','fa5'];
const BCIDS=['client','mobile','dns','cdn','lb','gw','server','micro','cache','sql','nosql','replica','queue','s3','search','worker','rl','auth','mon'];
const hit=v=>typeof v==='string'&&C7.test(v)?v.match(C7)[0]:null;
const scenText=s=>[['title',s.title],['brief',s.brief],['model',s.model],...Object.entries(s.stats||{}).map(([k,v])=>['stats.'+k,v]),
  ...(s.tips||[]).map((x,i)=>['tips['+i+']',x]),...(s.reqs||[]).map((x,i)=>['reqs['+i+']',x])];

test('39 scenario ids unchanged, in order',()=>{
  assert.strictEqual(JSON.stringify(ctx.B.map(s=>s.id)),JSON.stringify(BIDS));
  assert.strictEqual(JSON.stringify(ctx.F.map(s=>s.id)),JSON.stringify(FIDS));
});
test('49 component type ids unchanged',()=>{
  assert.strictEqual(JSON.stringify(Object.keys(ctx.BC)),JSON.stringify(BCIDS));
  assert.strictEqual(Object.keys(ctx.FC).length,30);
  assert.strictEqual(Object.keys(ctx.BC).length+Object.keys(ctx.FC).length,49);
});
test('the name check itself catches the old Day 3 strings',()=>{
  for(const s of ['Cache (Redis)','Object Storage (S3)','Search (Elasticsearch)','Redis Cache','Instagram-style Feed','Home Timeline (Twitter/X)','WhatsApp-style web chat','YouTube Watch Page','Netflix-style Browse','feel like Google','Limiter counters shared in Redis','Cassandra/DynamoDB','Postgres/MySQL'])assert.ok(C7.test(s),s);
  assert.ok(!C7.test('In-memory Cache')&&!C7.test('Kulhad Feed: Home Timeline (Frontend)'));
});
for(const s of [...ctx.B,...ctx.F])test(s.id+' '+(s.title||'')+': no C7 name in title, brief, tips, reqs, stats or model',()=>{
  assert.deepStrictEqual(scenText(s).map(([k,v])=>[k,hit(v)]).filter(x=>x[1]).map(([k,h])=>k+': '+h),[]);
});
test('shared RL rule labels and hints: no C7 name',()=>{
  const hits=[];for(const [k,r] of Object.entries(ctx.RL)){for(const f of ['label','hint']){const h=hit(r[f]);if(h)hits.push(k+'.'+f+': '+h)}}
  assert.ok(Object.keys(ctx.RL).length>=40,'RL has '+Object.keys(ctx.RL).length+' rules');
  assert.deepStrictEqual(hits,[]);
});
test('all 49 components: no C7 name in label, description, when-to-use or caveat',()=>{
  const hits=[];for(const [t,c] of [...Object.entries(ctx.BC),...Object.entries(ctx.FC)])for(let i=1;i<c.length;i++){const h=hit(c[i]);if(h)hits.push(t+'['+i+']: '+h)}
  assert.deepStrictEqual(hits,[]);
});
test('landing demo node labels: no C7 name',()=>{
  const src=rd('js/landing.js');const labels=[...src.matchAll(/label:'([^']*)'/g)].map(m=>m[1]);
  assert.ok(labels.length>=10,'found '+labels.length+' labels');
  assert.deepStrictEqual(labels.filter(l=>hit(l)),[]);
});
test('approved Day 3 titles and labels',()=>{
  const t=Object.fromEntries(ctx.F.map(s=>[s.id,s.title]));
  assert.strictEqual(t.fi1,'Kulhad Feed: Photo Stream');assert.strictEqual(t.fi2,'Kulhad Feed: Home Timeline (Frontend)');
  assert.strictEqual(t.fa1,'Video Watch Page');assert.strictEqual(t.fa2,'Streaming Browse Page');
  assert.strictEqual(ctx.BC.cache[1],'In-memory Cache');assert.strictEqual(ctx.BC.s3[1],'Object Storage');assert.strictEqual(ctx.BC.search[1],'Search Index');
});

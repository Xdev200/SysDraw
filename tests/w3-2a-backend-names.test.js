// W3-2a: backend scenario text (title, brief, tips, reqs, model) names no third-party company, product or brand
// from the C7 list (audit/04-content-language.md), and the 24 scenario ids are unchanged so saved designs and progress keep working.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const src=fs.readFileSync(path.join(__dirname,'..','js/scenarios.js'),'utf8');
const ctx={};vm.createContext(ctx);vm.runInContext(src+';this.B=BACKEND_SCENARIOS',ctx);
const B=ctx.B;
const IDS=['b1','b2','b3','b4','b5','b6','i1','i2','i3','i4','i5','i6','i7','i8','a1','a2','a3','a4','a5','a6','e1','e2','e3','e4'];
// C7 names plus the other brands found in backend text (Okta, Google Workspace, APNs/FCM, PS6).
const C7=/\b(twitter|tweets?|tweeted|retweets?|whatsapp|youtube|netflix|instagram|google|uber|bit\.ly|pagerduty|us-east(-\d)?|black friday|redis|kafka|s3|postgres(ql)?|mysql|elasticsearch|cassandra|dynamodb|spanner|cockroachdb|okta|google workspace|apns|fcm|ps[3-6]|facebook|amazon|aws)\b/i;
const textOf=s=>[['title',s.title],['brief',s.brief],['model',s.model],...(s.tips||[]).map((x,i)=>['tips['+i+']',x]),...(s.reqs||[]).map((x,i)=>['reqs['+i+']',x])];

test('there are 24 backend scenarios with the original ids, in order',()=>{
  assert.strictEqual(JSON.stringify(B.map(s=>s.id)),JSON.stringify(IDS));
});
test('the name check itself catches the old strings',()=>{
  for(const s of ['The Viral Tweet','Build bit.ly.','PagerDuty: signup','servers → Redis → DB','media in S3+CDN','in Postgres','Twitter Home Timeline'])assert.ok(C7.test(s),s);
  assert.ok(!C7.test('Build a URL shortener for Kulhad Labs.'));
});
for(const s of B)test(s.id+' '+(s.title||'')+': no C7 name in title, brief, tips, reqs or model',()=>{
  const hits=textOf(s).filter(([,v])=>typeof v==='string'&&C7.test(v)).map(([k,v])=>k+': '+v.match(C7)[0]);
  assert.deepStrictEqual(hits,[]);
});
test('approved renamed titles',()=>{
  const t=Object.fromEntries(B.map(s=>[s.id,s.title]));
  assert.strictEqual(t.b2,'The Viral Post');assert.strictEqual(t.i3,'Kulhad Feed: Home Timeline');assert.strictEqual(t.a1,'Kulhad Labs Flash Sale');
});

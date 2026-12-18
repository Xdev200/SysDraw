// W3-3 story bridge: every one of the 39 scenarios names an existing story (storyId) and carries a one-line
// cast intro that names Kulhad Labs or the cast, with no C7 third-party name and no emoji. Scenario ids unchanged.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const ctx={window:{}};vm.createContext(ctx);
vm.runInContext(rd('data/story-index.js')+';'+rd('js/components.js')+';'+rd('js/frontend-components.js')+';'+rd('js/scenarios.js')+';'+rd('js/frontend-scenarios.js')+
  ';this.B=BACKEND_SCENARIOS;this.F=FRONTEND_SCENARIOS;this.IX=window.SYSDRAW_STORY_INDEX',ctx);
const STORIES=new Set(JSON.parse(rd('data/stories.json')).stories.map(s=>s.id));
const INDEX=new Set(ctx.IX.ids);
const C7=/\b(twitter|tweets?|tweeted|retweets?|whatsapp|youtube|netflix|instagram|google|uber|bit\.ly|pagerduty|us-east(-\d)?|black friday|redis|kafka|s3|postgres(ql)?|mysql|elasticsearch|cassandra|dynamodb|spanner|cockroachdb|okta|google workspace|apns|fcm|ps[3-6]|facebook|amazon|aws)\b/i;
const EMOJI=/[\u{1F000}-\u{1FAFF}\u2300-\u23FF\u25A0-\u25FF\u2600-\u27BF\u2B00-\u2BFF\u2190-\u21FF]\uFE0F?/u;
const CAST=/Kulhad Labs|Kulhad Feed|\bRiya\b|Naina di|Bablu bhaiya|\bRaju\b/;
const BIDS=['b1','b2','b3','b4','b5','b6','i1','i2','i3','i4','i5','i6','i7','i8','a1','a2','a3','a4','a5','a6','e1','e2','e3','e4'];
const FIDS=['fb1','fb2','fb3','fb4','fb5','fi1','fi2','fi3','fi4','fi5','fa1','fa2','fa3','fa4','fa5'];
const ALL=[...ctx.B,...ctx.F];

test('39 scenario ids unchanged, in order',()=>{
  assert.strictEqual(JSON.stringify(ctx.B.map(s=>s.id)),JSON.stringify(BIDS));
  assert.strictEqual(JSON.stringify(ctx.F.map(s=>s.id)),JSON.stringify(FIDS));
});
test('story data has 200 stories and the index lists the same ids',()=>{
  assert.strictEqual(STORIES.size,200);
  assert.deepStrictEqual([...STORIES].sort(),[...INDEX].sort());
});
for(const s of ALL){
  test(s.id+' '+s.title+': storyId names an existing story',()=>{
    assert.ok(typeof s.storyId==='string'&&s.storyId,s.id+' has no storyId');
    assert.ok(STORIES.has(s.storyId),s.id+' storyId '+s.storyId+' is not in data/stories.json');
    assert.ok(INDEX.has(s.storyId),s.id+' storyId '+s.storyId+' is not in the eager story index');
  });
  test(s.id+' '+s.title+': cast intro is one line, names the story world, no C7 name, no emoji',()=>{
    const c=s.castIntro;
    assert.ok(typeof c==='string'&&c.trim().length>=20,s.id+' has no cast intro');
    assert.ok(!/\n/.test(c),s.id+' cast intro is more than one line');
    assert.ok(c.length<=140,s.id+' cast intro is '+c.length+' chars (>140)');
    assert.ok(CAST.test(c),s.id+' cast intro names neither Kulhad Labs nor the cast: '+c);
    assert.ok(!C7.test(c),s.id+' cast intro has a C7 name: '+(c.match(C7)||[])[0]);
    assert.ok(!EMOJI.test(c),s.id+' cast intro has an emoji');
  });
}

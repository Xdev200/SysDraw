// W3-5 + W3-6: every scenario has ordered tips for the Hint button to show first; every scenario has a Hinglish
// brief_hi with no C7 third-party name and no UI emoji; scenario ids unchanged; app and reader wire the features.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const ctx={window:{}};vm.createContext(ctx);
vm.runInContext(rd('js/components.js')+';'+rd('js/frontend-components.js')+';'+rd('js/scenarios.js')+';'+rd('js/frontend-scenarios.js')+
  ';this.B=BACKEND_SCENARIOS;this.F=FRONTEND_SCENARIOS',ctx);
const C7=/\b(twitter|tweets?|tweeted|retweets?|whatsapp|youtube|netflix|instagram|google|uber|bit\.ly|pagerduty|us-east(-\d)?|black friday|redis|kafka|s3|postgres(ql)?|mysql|elasticsearch|cassandra|dynamodb|spanner|cockroachdb|okta|google workspace|apns|fcm|ps[3-6]|facebook|amazon|aws)\b/i;
const EMOJI=/[\u{1F000}-\u{1FAFF}\u2300-\u23FF\u25A0-\u25FF\u2600-\u27BF\u2B00-\u2BFF\u2190-\u21FF]\uFE0F?/u;
// Hinglish markers: common romanised Hindi function words. A brief_hi with none of these is probably still English.
const HI=/\b(hai|hain|ho|karo|karein|karta|karti|karte|ki|ke|ka|ko|mein|se|aur|nahi|aap|aapki|aapke|aapko|chahiye|ek|par|bhi|jaata|jaate|hota|hote|liye|wala|ya)\b/i;
const BIDS=['b1','b2','b3','b4','b5','b6','i1','i2','i3','i4','i5','i6','i7','i8','a1','a2','a3','a4','a5','a6','e1','e2','e3','e4'];
const FIDS=['fb1','fb2','fb3','fb4','fb5','fi1','fi2','fi3','fi4','fi5','fa1','fa2','fa3','fa4','fa5'];
const ALL=[...ctx.B,...ctx.F];

test('39 scenario ids unchanged, in order',()=>{
  assert.strictEqual(JSON.stringify(ctx.B.map(s=>s.id)),JSON.stringify(BIDS));
  assert.strictEqual(JSON.stringify(ctx.F.map(s=>s.id)),JSON.stringify(FIDS));
});

for(const s of ALL){
  test(s.id+' '+s.title+': tips[] has 3 distinct non-empty tips, no C7 name, no emoji',()=>{
    assert.ok(Array.isArray(s.tips),s.id+' has no tips[]');
    assert.strictEqual(s.tips.length,3,s.id+' has '+s.tips.length+' tips');
    s.tips.forEach((t,i)=>assert.ok(typeof t==='string'&&t.trim().length>=10,s.id+' tip '+(i+1)+' is empty or too short'));
    assert.strictEqual(new Set(s.tips).size,3,s.id+' repeats a tip');
    const j=s.tips.join(' ');
    assert.ok(!C7.test(j),s.id+' tips have a C7 name: '+(j.match(C7)||[])[0]);
    assert.ok(!EMOJI.test(j),s.id+' tips have an emoji');
  });
  test(s.id+' '+s.title+': brief_hi is Hinglish, differs from brief, no C7 name, no emoji',()=>{
    const h=s.brief_hi;
    assert.ok(typeof h==='string'&&h.trim().length>=40,s.id+' has no brief_hi');
    assert.notStrictEqual(h.trim(),String(s.brief).trim(),s.id+' brief_hi equals the English brief');
    assert.ok(HI.test(h),s.id+' brief_hi has no Hinglish marker: '+h);
    assert.ok(!C7.test(h),s.id+' brief_hi has a C7 name: '+(h.match(C7)||[])[0]);
    assert.ok(!EMOJI.test(h),s.id+' brief_hi has an emoji: '+(h.match(EMOJI)||[])[0]);
  });
}

test('W3-5: Hint shows tips before failing-check hints, and tips are free',()=>{
  const app=rd('js/app.js');
  const fn=app.slice(app.indexOf('function hintBtn()'),app.indexOf('function hintsHTML()'));
  const tipAt=fn.indexOf('tipsShown<tips.length'),hintAt=fn.indexOf('revealed.add(x.label)');
  assert.ok(tipAt>0,'hintBtn does not check for unshown tips');
  assert.ok(hintAt>tipAt,'hintBtn reveals a check hint before the tips');
  const tipBranch=fn.slice(tipAt,fn.indexOf('\n',tipAt));
  assert.ok(!/spendHint|attemptHints/.test(tipBranch),'showing a tip spends a hint or costs the no-hint bonus');
  assert.ok(/tips\[k\]/.test(tipBranch),'tips are not shown in data order');
});
test('W3-5: tip progression resets on scenario switch and on Reset',()=>{
  const app=rd('js/app.js');
  const open=app.slice(app.indexOf('function openScenario('),app.indexOf('function freeBuild('));
  assert.ok(/tipsShown=0/.test(open),'openScenario does not reset tipsShown');
  const reset=app.slice(app.indexOf('function resetDesign('),app.indexOf('function download('));
  assert.ok(/tipsShown=0/.test(reset)&&/revealed=new Set\(\)/.test(reset),'resetDesign does not reset tips and revealed hints');
});
test('W3-6: reader marks Hinglish story content lang="hi-Latn"; app marks the Hinglish brief',()=>{
  const r=rd('js/reader.js');
  assert.ok(/<article class="rdcol \$\{m\}"\$\{m==='story'\?' lang=hi-Latn':''\}>/.test(r),'story article has no lang="hi-Latn"');
  assert.ok(/class=rdnudge lang=hi-Latn/.test(r),'Standard-mode Hinglish nudge has no lang="hi-Latn"');
  const app=rd('js/app.js');
  assert.ok(/lang=hi-Latn/.test(app)&&/ui\.briefLang/.test(app),'brief switch or hi-Latn missing in app.js');
  assert.ok(/<html lang="en">/.test(rd('index.html')),'document language stays en');
});

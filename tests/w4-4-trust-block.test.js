// W4-4: landing trust block (Week 4 Day 4). Built by xdev200, email feedback link, changelog dialog,
// local-first privacy note, no ebook link, no third-party or real-person names, no UI emoji.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const L=rd('js/landing.js'),CSS=rd('css/landing.css'),APP=rd('js/app.js');
const foot=(L.match(/function trustHTML\(\)\{[\s\S]*?\n  \}/)||[''])[0];
const chg=(L.match(/const CHANGELOG=\[[\s\S]*?\n  \];/)||[''])[0];
const C7=/\b(twitter|tweets?|whatsapp|youtube|netflix|instagram|google|uber|bit\.ly|pagerduty|redis|kafka|s3|postgres(ql)?|mysql|elasticsearch|cassandra|dynamodb|facebook|amazon|aws|gumroad|github|taqnik|founder)\b/i;
const EMOJI=/\p{Extended_Pictographic}|\uFE0F/u;

test('landing footer uses the trust block, old one-line footer is gone',()=>{
  assert.ok(foot.length>0,'trustHTML exists');
  assert.ok(L.includes('\${trustHTML()}'));
  assert.ok(!/<footer class="lfoot">Built for learning/.test(L));
  assert.ok(foot.includes('<footer class="lfoot">'));
});
test('maker attribution is xdev200',()=>{
  assert.match(foot,/Built by <b>xdev200<\/b>/);
});
test('feedback link is mailto:xdev200200@gmail.com with a SysDraw feedback subject',()=>{
  assert.ok(L.includes("const FEEDBACK_MAILTO='mailto:xdev200200@gmail.com?subject=SysDraw%20feedback'"));
  assert.ok(foot.includes('id="lFeedback" href="'+String.fromCharCode(36)+'{FEEDBACK_MAILTO}">Send feedback'));
});
test('no ebook link anywhere in the landing or index.html',()=>{
  for(const s of [L,rd('index.html')])assert.ok(!/ebook/i.test(s.replace(/\/\/[^\n]*/g,'')),'ebook mentioned in markup');
  assert.ok(!/\.pdf/i.test(foot+chg));
});
test('changelog button opens an in-app dialog and entries are dated, newest first, no internal ids',()=>{
  assert.match(foot,/<button type="button" class="lfoot-link" id="lChangelog" data-act="changelog" aria-haspopup="dialog">Changelog<\/button>/);
  assert.ok(L.includes("act==='changelog')openChangelog()"));
  assert.ok(L.includes("modal(changelogHTML(),'chg')"));
  const dates=[...chg.matchAll(/date:'(\d{4}-\d\d-\d\d)'/g)].map(m=>m[1]);
  assert.ok(dates.length>=3,'has entries');
  assert.deepStrictEqual(dates,[...dates].sort().reverse());
  assert.ok(!/\bW\d-\d/.test(chg),'no internal ids');
});
test('privacy note is local-first and matches behaviour (localStorage, no account, analytics off)',()=>{
  assert.match(foot,/Your progress and saved designs stay in this browser\. No account is needed, and SysDraw does not send them to a server\./);
  assert.ok(rd('js/game.js').includes('localStorage'));
  assert.match(rd('js/config.js'),/ANALYTICS:\{handler:null,endpoint:null\}/);
});
test('trust block and changelog have no third-party or real-person names and no emoji',()=>{
  const txt=foot+chg;
  assert.ok(!C7.test(txt),'name found: '+(txt.match(C7)||[])[0]);
  assert.ok(!EMOJI.test(txt));
  assert.ok(!/teach/i.test(txt));
});
test('footer links are 44 px tap targets, styled with tokens, and keyboard focus is visible',()=>{
  const rule=(CSS.match(/\.lfoot-link,\.lfoot-link:visited\{[^}]*\}/)||[''])[0];
  assert.match(rule,/min-height:44px/);
  assert.match(rule,/color:var\(--ink\)/);
  assert.match(CSS,/\.lfoot-link:focus-visible\{outline:3px solid var\(--ink\)/);
  assert.ok(!/#[0-9a-f]{3,8}\b/i.test(CSS));
});
test('modal makes the landing inert while open, so focus stays in the dialog',()=>{
  assert.ok(APP.includes("document.querySelectorAll('header,main,#landing')"));
});

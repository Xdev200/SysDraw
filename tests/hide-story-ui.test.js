// Hinglish Story UI hidden "for now" (CONFIG.STORIES_UI in js/config.js). The switch hides every Story button, tab, badge
// and link; story data, saved preferences and the /learn/<id>/story/ pages stay. Flip STORIES_UI to true to restore.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const ctx={};vm.runInNewContext(rd('js/config.js')+';this.CONFIG=CONFIG;this.storiesUI=storiesUI',ctx);
const hidden=ctx.CONFIG.STORIES_UI===false;

test('CONFIG.STORIES_UI is a boolean and storiesUI() follows it',()=>{
  assert.equal(typeof ctx.CONFIG.STORIES_UI,'boolean');
  assert.equal(ctx.storiesUI(),!hidden);
});

test('reader: Story tab, story nudge and story cup marks render only while the Story UI is on; a hidden UI forces Standard',()=>{
  const r=rd('js/reader.js');
  assert.match(r,/\$\{storiesUI\(\)\?`<div class=rdtabs id=rdTabs/);
  assert.match(r,/\$\{s&&storiesUI\(\)\?`<div class=rdnudge/);
  assert.match(r,/\$\{storiesUI\(\)&&Stories\.has\(r\)\?' '\+ui\('cup'/);
  assert.match(r,/this\.mode=mode\|\|this\.modeFor\(id\);if\(!storiesUI\(\)\)this\.mode='standard';/);
  assert.ok(!/STORE\.set\('readMode'/.test(r.slice(r.indexOf('show(id,mode)'),r.indexOf('close(){'))),'opening the reader does not rewrite the saved readMode');
});

test('study guide, Check result and landing page gate their Story entry points on storiesUI()',()=>{
  assert.match(rd('js/guide.js'),/Stories\.has\(c\.id\)&&storiesUI\(\)\?' · '\+ui\('cup'/);
  assert.match(rd('js/app.js'),/function storyLinkHTML\(s\)\{if\(!storiesUI\(\)\)return'';/);
  const l=rd('js/landing.js');
  assert.match(l,/\$\{storiesUI\(\)\?'<button type="button" data-act="stories">Read Hinglish Stories<\/button>':''\}/);
  assert.match(l,/\$\{storiesUI\(\)\?`<div class="lstat"><b data-stat="stories">/);
  assert.match(l,/\$\{storiesUI\(\)\?` Plus \$\{stories\} Hinglish stories when you want the why\.`:.?''\}/);
});

test('static pages: the generator follows CONFIG.STORIES_UI, and story data and story pages are kept',()=>{
  const G=require('../scripts/build-pages.js');
  assert.equal(G.STORIES_UI,!hidden);
  assert.ok(fs.existsSync(path.join(ROOT,'data/stories.json')));
  const n=fs.readdirSync(path.join(ROOT,'learn')).filter(d=>fs.existsSync(path.join(ROOT,'learn',d,'story','index.html'))).length;
  assert.equal(n,200);
  if(hidden){
    const dirs=fs.readdirSync(path.join(ROOT,'learn')).filter(d=>fs.existsSync(path.join(ROOT,'learn',d,'index.html')));
    for(const d of dirs){const s=rd('learn/'+d+'/index.html');assert.ok(!/href="\/learn\/[^"/]+\/story\/"/.test(s),'learn/'+d+'/ links to a story');}
  }
});

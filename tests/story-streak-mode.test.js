// Remaining W1-5 fixes D: the reader records a story read for the streak only when the topic is shown in Story mode and a story exists.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const R=fs.readFileSync(path.join(__dirname,'..','js/reader.js'),'utf8');
test('reader streak call is gated on Story mode and an existing story',()=>{
  assert.match(R,/if\(this\.mode==='story'&&Stories\.get\(id\)&&typeof touchStreak=='function'\)touchStreak\('story'\)/);
  assert.equal((R.match(/touchStreak\('story'\)/g)||[]).length,1);
});
test('switching mode re-runs show, so Standard -> Story in the same open counts',()=>{
  assert.match(R,/setMode\(m\)\{[^}]*this\.show\(this\.id,m\)/);
});

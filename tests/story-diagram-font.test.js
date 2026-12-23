// Story diagrams name the self-hosted body font (IBM Plex Sans, renamed in the shipped files but declared as "IBM Plex Sans"),
// not "Source Sans Pro", which the app does not ship. Same font as the reader's .rddiag text rule.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const R=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('js/story-diagram.js uses the self-hosted body font',()=>{
  const s=R('js/story-diagram.js');assert.ok(!/Source Sans/.test(s),'story-diagram.js still names Source Sans Pro');
  const fams=[...s.matchAll(/font-family="([^"]+)"/g)].map(m=>m[1]);assert.ok(fams.length>=2&&fams.every(f=>/^IBM Plex Sans, sans-serif$/.test(f)),fams.join(' | '));
  assert.match(R('css/app.css'),/\.rddiag text\{font-family:var\(--font-body\)\}/);
});

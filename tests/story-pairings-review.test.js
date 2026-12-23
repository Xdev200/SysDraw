// Remaining Weeks 1-5 fixes B: review of the judgement-call story pairings. fb3 (Notification System) now reads the
// notification story fsd-10-10; fb2, fb5, e1 and e4 keep theirs. Every reviewed storyId resolves to a real story.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const R=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const src=R('js/scenarios.js')+'\n'+R('js/frontend-scenarios.js');
const stories=new Set(require('../data/stories.json').stories.map(s=>s.id));
const sid=id=>{const m=src.match(new RegExp("(?:id:'"+id+"',|F\\('"+id+"',\\{)storyId:'([^']+)'"));return m&&m[1]};
test('reviewed pairings',()=>{
  assert.equal(sid('fb2'),'fsd-10-13');assert.equal(sid('fb3'),'fsd-10-10');assert.equal(sid('fb5'),'websockets');
  assert.equal(sid('e1'),'availability');assert.equal(sid('e4'),'cap-theorem');
  for(const id of ['fb2','fb3','fb5','e1','e4'])assert.ok(stories.has(sid(id)),id+' storyId missing');
});

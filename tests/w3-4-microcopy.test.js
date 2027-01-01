// W3-4: microcopy rewrites (audit/08-microcopy-rewrites.md, 20 items). For every item the After wording is
// present and the Before wording is gone, in source (index.html, js/*.js). Items done in Week 1 (#1-#5, #17) are checked too.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const UI=['index.html','js/app.js','js/game.js','js/landing.js','js/onboarding.js','js/config.js'].map(rd).join('\n');
// [item, label, after-strings that must be present, before-strings that must be gone]
const ITEMS=[
 [1,'instruction pill',['Drag a part onto the canvas'],['drag blue port → node to connect']],
 [2,'score line',['checks pass'],['% of checks passed · Solved!']],
 [3,'score line, no star',['to earn your first star'],['Need 60% for 1 star']],
 [4,'success toast',['★ earned'],['Scenario solved']],
 [5,'no new XP',['No new XP. Beat your best score to earn more.'],['(no new XP: beat your best for more)']],
 [6,'hint toast, all pass',['Press Check design to collect your stars.'],['Hit Check to claim your stars',"ui('check')+'Looks good'"]],
 [7,'hint toast, all revealed',['Every failing check already shows its hint in the Scenario tab.'],['already has its hint shown in the Scenario panel']],
 [8,'hint button',["$('#hintLeft').textContent=hl==Infinity?'':hl;"],["hl==Infinity?'∞':hl",'Hint ∞']],
 [9,'save toast',['Saved in this browser only. Use Export JSON to keep a copy.'],['Design saved in this browser.']],
 [10,'Reset menu label',['Reset to starting design…'],['</svg>Reset scenario</button>']],
 [11,'Clear menu label',['Clear canvas…'],['</svg>Clear canvas</button>']],
 [12,'locked toast',['Solve “${esc(prev.title)}” first.','lockWhy(s)'],['Solve the previous scenario to unlock this one.\');']],
 [13,'campaign subtitle',["Solve a scenario to unlock the next one. Today's daily challenge (+75 XP) has an orange outline."],['Solve scenarios to unlock the next. Orange outline = today']],
 [14,'daily badge',["Today\\'s daily · +75 XP bonus"],["+'Daily +75 XP</span>'"]],
 [15,'coach step 2',["on a part\\'s right edge and drop it on another part. Need two parts? Add one more first.",'then tap another part. Dragging from the dot works too.'],['orange port','(Add a second component first if you need one.)']],
 [16,'Learn first',['Read first (optional) · <span class=mut>'],["books')}Learn first"]],
 [17,'affiliate block',['AFFILIATES:[]'],['Example Course (placeholder)']],
 [18,'profile reset',["Delete all XP, stars, streak and badges on this browser? Saved designs stay. This can"],["confirm('Reset all progress?')"]],
 [19,'landing description',['Build architectures on a canvas, catch weak spots, and fix them.','<span>Free</span> <span>Open source</span> <span>Works offline</span> <span>No ads</span>'],["label:'SPOF on one server'","label:'No SPOF'",'100K RPS']],
 [20,'free-build panel',['Free build: no scenario and no XP. Check design runs 4 basic checks (entry, database, monitoring, everything wired).'],['Sandbox mode:','quick sanity review']],
];
for(const [n,label,after,before] of ITEMS)test('#'+n+' '+label+': After present, Before gone',()=>{
  for(const a of after)assert.ok(UI.includes(a),'missing After: '+a);
  for(const b of before)assert.ok(!UI.includes(b),'Before still present: '+b);
});
test('#10/#11 the W1-9 confirms still say the canvas change can be undone',()=>{
  const a=rd('js/app.js');assert.ok(a.includes('You can undo it with')&&a.includes('You can undo the canvas change with'));
  assert.ok(!/Remove all @@\{n\} components\? This can't be undone/.test(a));
});
test('#12 tier-boundary lock names the 60% rule instead of one scenario',()=>{
  assert.ok(rd('js/app.js').includes('Solve 60% of the ${prev.tier} scenarios first.'));
});

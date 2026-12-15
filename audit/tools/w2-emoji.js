// W2-7: finds emoji and pictographic or symbol glyphs in UI source files. Shared by tests/emoji.test.js and the inventory report.
// usage: node audit/tools/w2-emoji.js [--list]   (prints the per-file counts, or every hit with --list)
const fs=require('fs');const path=require('path');const root=path.join(__dirname,'../..');
// Pictographs, dingbats, arrows, technical and geometric symbols. FE0F (emoji presentation) is swallowed with its base.
const EM=/[\u{1F000}-\u{1FAFF}\u2190-\u21FF\u2300-\u23FF\u25A0-\u25FF\u2600-\u27BF\u2B00-\u2BFF]\uFE0F?/gu;
// Typographic glyphs that are text, not icons: arrows in prose and key caps, the star rating, the Mac command key.
const TYPO=new Set(['\u2192','\u2190','\u2191','\u2193','\u2605','\u2318']);
const UI_FILES=['index.html','js/app.js','js/config.js','js/game.js','js/guide.js','js/landing.js','js/onboarding.js','js/reader.js','js/components.js','js/frontend-components.js','js/tracks.js','js/analytics.js','js/icons.js','js/frontend-icons.js','js/ui-icons.js'];
// Authored content, not chrome (DESIGN.md section 6): scenario briefs and concept data.
const CONTENT_FILES=['js/scenarios.js','js/frontend-scenarios.js','js/concepts.js','data/concepts.js','data/stories.js','data/story-index.js'];
const strip=(s,f)=>{s=s.replace(/\/\*[\s\S]*?\*\//g,m=>m.replace(/[^\n]/g,''));if(f.endsWith('.js'))s=s.replace(/^[ \t]*\/\/.*$/mg,'').replace(/(^|[^:'"])\/\/ .*$/mg,'$1');if(f.endsWith('.html'))s=s.replace(/<!--[\s\S]*?-->/g,m=>m.replace(/[^\n]/g,''));return s};
function scan(f,{comments=false}={}){let s=fs.existsSync(path.join(root,f))?fs.readFileSync(path.join(root,f),'utf8'):'';if(!comments)s=strip(s,f);const hits=[];
  s.split('\n').forEach((l,i)=>{for(const m of l.matchAll(EM)){const g=m[0].replace(/\uFE0F/,'');if(TYPO.has(g))continue;hits.push({file:f,line:i+1,glyph:m[0],cp:'U+'+g.codePointAt(0).toString(16).toUpperCase(),ctx:l.slice(Math.max(0,m.index-40),m.index+30).trim()})}});return hits}
module.exports={scan,UI_FILES,CONTENT_FILES,EM,TYPO,strip};
if(require.main===module){const list=process.argv.includes('--list');let tot=0;for(const f of [...UI_FILES,...CONTENT_FILES]){const h=scan(f,{comments:true});if(!h.length)continue;tot+=h.length;
  console.log((UI_FILES.includes(f)?'UI      ':'CONTENT ')+f+': '+h.length);if(list)for(const x of h)console.log('  '+x.line+'\t'+x.glyph+'\t'+x.cp+'\t'+x.ctx.replace(/\t/g,' '))}console.log('total (comments included): '+tot)}

// Runs every snippet in data/snippets.json in plain Node and compares stdout with `expect`.
// Usage: node tests/snippets.test.js   (exit 1 on any failure)
const {execFileSync}=require('child_process');const path=require('path');
const ids=new Set([...require('../data/concepts.json').concepts,...require('../data/frontend-concepts.json').concepts].map(c=>c.id));
const {snippets}=require('../data/snippets.json');let fail=0;
for(const [id,s] of Object.entries(snippets)){const errs=[];
  if(!ids.has(id))errs.push('unknown concept id');
  const lines=s.code.split('\n').length;if(lines<10||lines>15)errs.push(`${lines} lines (want 10-15, max 15)`);
  if(/\brequire\(|\bimport\s/.test(s.code))errs.push('no imports allowed');
  if(!s.title||!s.note)errs.push('title and note required');
  let out='';try{out=execFileSync(process.execPath,['-e',s.code],{encoding:'utf8',timeout:5000})}catch(e){errs.push('crashed: '+String(e.stderr||e.message).split('\n')[0])}
  if(!out.trim())errs.push('prints nothing');else if(out!==s.expect)errs.push(`output differs:\n${out}\n--- expected ---\n${s.expect}`);
  console.log(`${errs.length?'FAIL':'PASS'} ${id} (${lines} lines)${errs.length?'\n  '+errs.join('\n  '):''}`);if(errs.length)fail++}
console.log(fail?`${fail} snippet(s) failed`:`all ${Object.keys(snippets).length} snippets ran and matched`);process.exit(fail?1:0);

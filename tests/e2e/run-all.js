// Runs every slice test in sequence and fails if any line reports FAIL.
const {execFileSync}=require('child_process');const fs=require('fs');const path=require('path');
let fails=0;for(const f of fs.readdirSync(__dirname).filter(f=>/^slice\d+\.js$/.test(f)).sort()){
  console.log('\n## '+f);let out='';try{out=execFileSync(process.execPath,[path.join(__dirname,f)],{encoding:'utf8',timeout:120000})}catch(e){out=(e.stdout||'')+'\nCRASH '+e.message;fails++}
  process.stdout.write(out);fails+=(out.match(/^FAIL /mg)||[]).length}
console.log(fails?`\n${fails} failure(s)`:'\nALL PASS');process.exitCode=fails?1:0;

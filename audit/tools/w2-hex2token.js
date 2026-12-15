#!/usr/bin/env node
// W2-4: replace hard-coded hex colours with design tokens (audit/pass2/w2day4/DESIGN.md sections 1-5).
// usage: node audit/tools/w2-hex2token.js <css|js> <file> [--lines a-b,c-d]   (rewrites the file in place; prints a summary)
// CSS: context-aware (#fff as text colour vs surface). JS: SVG attribute strings in the page-DOM files; the tag decides ink as text or line.
const fs=require('fs');
const [,,kind,file,...rest]=process.argv;
const lineArg=rest.includes('--lines')?rest[rest.indexOf('--lines')+1]:null;
const ranges=lineArg?lineArg.split(',').map(r=>r.split('-').map(Number)):null;
const inRange=n=>!ranges||ranges.some(([a,b])=>n>=a&&n<=(b||a));
const TOKEN={ // lower-case hex (no #) -> token; same value unless it is a snap listed in DESIGN.md section 3
 a8431f:'var(--accent)','24613d':'var(--ok)',f6dad6:'var(--bad-tint)',fbefd0:'var(--highlight-tint)',f6e0d5:'var(--accent-tint)',d9cdb0:'var(--rule)',
 '3a2f2459':'var(--scrim)','3a2f24b3':'var(--scrim-strong)','11111f2e':'var(--dot)','0002':'var(--shade-1)','0004':'var(--shade-2)','0006':'var(--shade-3)','0000':'transparent',
 '8f3818':'var(--accent-hover)',f2c14f:'var(--highlight-hover)','3e5c63':'var(--cat-measure)','7a3b52':'var(--cat-cause)','8a6a12':'var(--cat-analogy)',
 fbf3e0:'var(--text-on-header)','1114':'var(--shade-2)','111':'var(--line)',f4f1ea:'var(--surface)',ddcda6:'var(--rule)',cfc5b0:'var(--rule)',ddd:'var(--rule)',ccc:'var(--rule)','8a2a0c':'var(--bad)',
 a8431f40:'color-mix(in srgb,var(--accent) 25%,transparent)',a8431f33:'color-mix(in srgb,var(--accent) 20%,transparent)',a8431f26:'color-mix(in srgb,var(--accent) 15%,transparent)',
};
const HEX=/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;
let src=fs.readFileSync(file,'utf8'),n=0;const left={};
if(kind==='css'){
 const lines=src.split('\n');
 lines.forEach((ln,i)=>{if(!inRange(i+1))return;
  lines[i]=ln.replace(HEX,(m,h,off)=>{const k=h.toLowerCase();let t=TOKEN[k];
   if(k==='fff'||k==='ffffff'){const prop=(ln.slice(0,off).match(/([a-zA-Z-]+)\s*:[^;:{}]*$/)||[,''])[1];
    const textFill=prop==='fill'&&/\.lbadge-txt/.test(ln);
    t=(prop==='color'||textFill)?'var(--text-on-accent)':'var(--surface-card)'}
   if(!t){left[m]=(left[m]||0)+1;return m}n++;return t})});
 src=lines.join('\n');
}else if(kind==='js'){
 const SEM={a8431f:'var(--accent)',c4562f:'var(--accent-fill)',e9a820:'var(--highlight)','94cda5':'var(--ok-fill)',eadfc4:'var(--surface-sunk)',f4ecd8:'var(--surface)',dcebdd:'var(--ok-tint)'};
 const orig=src;
 src=orig.replace(HEX,(m,h,off)=>{const k=h.toLowerCase();let t;
  const head=orig.slice(Math.max(0,off-200),off);const tag=head.slice(Math.max(0,head.lastIndexOf('<')));
  const attr=(head.match(/(fill|stroke)\s*=\s*["']?$/)||[,''])[1];
  if(k==='fff')t=attr==='stroke'?'var(--text-on-accent)':'var(--surface-card)';
  else if(k==='111')t=/^<text\b/.test(tag)?'var(--text)':'var(--line)';
  else t=SEM[k];
  if(!t){left[m]=(left[m]||0)+1;return m}n++;return t});
}
fs.writeFileSync(file,src);
console.log(file+': replaced '+n+(Object.keys(left).length?'; left: '+JSON.stringify(left):''));

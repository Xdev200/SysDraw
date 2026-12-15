// usage: node audit/tools/w2-lh-summary.js <dir>   reads lh-<label>-<page>-<form>-<n>.json and prints the median LCP, FCP, TBT, CLS and the four category scores
const fs=require('fs'),path=require('path');const dir=process.argv[2];
const med=a=>{const s=[...a].sort((x,y)=>x-y);return s[s.length>>1]};
const groups={};for(const f of fs.readdirSync(dir).filter(f=>/^lh-.*-\d+\.json$/.test(f))){const m=f.match(/^lh-(.+)-(landing|app)-(mobile|desktop)-(\d+)\.json$/);if(!m)continue;const k=m[1]+'|'+m[2]+'|'+m[3];(groups[k]=groups[k]||[]).push(JSON.parse(fs.readFileSync(path.join(dir,f),'utf8')))}
for(const k of Object.keys(groups).sort()){const [l,p,f]=k.split('|'),rs=groups[k],A=r=>r.audits,C=r=>r.categories;
 const lcp=rs.map(r=>Math.round(A(r)['largest-contentful-paint'].numericValue));
 const sc=c=>rs.map(r=>Math.round(C(r)[c].score*100));
 console.log((l+' '+p+' '+f).padEnd(24)+'LCP runs '+lcp.join('/')+'  median '+med(lcp)+' ms | FCP median '+Math.round(med(rs.map(r=>A(r)['first-contentful-paint'].numericValue)))+' | TBT median '+Math.round(med(rs.map(r=>A(r)['total-blocking-time'].numericValue)))+' | CLS median '+med(rs.map(r=>A(r)['cumulative-layout-shift'].numericValue)).toFixed(4)+' | perf '+sc('performance').join('/')+' a11y '+med(sc('accessibility'))+' bp '+med(sc('best-practices'))+' seo '+med(sc('seo')))}

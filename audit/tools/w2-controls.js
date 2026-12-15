// W2-5: computed-style inventory of buttons, chips and dialogs over the 96 w2-axe states (32 screens x 1440/768/375).
// usage: NODE_PATH=<node_modules> node audit/tools/w2-controls.js <out.json> <port>
// Records, per state, every visible button, chip (legacy classes and .chip) and dialog with a style signature; prints distinct-signature counts and the buttons under 44 px at 375.
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
const out=path.resolve(process.argv[2]||'controls.json');
const {ALL,WIDTHS}=require('./w2-axe.js');
const CHIP='.badge,.chipc,.cchip,.affd,.gwk,.rdtag,.rdbl,#proTag,.plan .tag,.chip';
const DLG='#modal.on #mbox,#coach,#reader';const POP='.toast,.dd.open>.ddm';
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const collect=([CHIP,DLG,POP])=>{
 const vis=e=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!='hidden'&&cs.display!='none'};
 const sig=e=>{const c=getComputedStyle(e);return{bg:c.backgroundColor,fg:c.color,bw:c.borderTopWidth,bs:c.borderTopStyle,bc:c.borderTopColor,rad:c.borderTopLeftRadius,sh:c.boxShadow,fw:c.fontWeight,fs:c.fontSize,tt:c.textTransform,pad:c.padding}};
 const row=(kind,e)=>{const r=e.getBoundingClientRect();return{kind,cls:(e.getAttribute('class')||'')+(e.id?'#'+e.id:''),tag:e.tagName.toLowerCase(),text:(e.textContent||'').trim().slice(0,24),w:Math.round(r.width),h:Math.round(r.height),dis:!!e.disabled,...sig(e)}};
 const o=[];
 document.querySelectorAll('button').forEach(e=>vis(e)&&o.push(row(e.matches('.gtile,.lguide')?'card':'button',e)));
 document.querySelectorAll(CHIP).forEach(e=>vis(e)&&o.push(row('chip',e)));
 document.querySelectorAll(DLG).forEach(e=>vis(e)&&o.push(row('dialog',e)));
 document.querySelectorAll(POP).forEach(e=>vis(e)&&o.push(row('popover',e)));
 return o};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});const res={};
for(const [name,fn] of Object.entries(ALL))for(const [w,h] of WIDTHS){const key=name+'-'+w;const ctx=await b.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'});const p=await ctx.newPage();
 try{await fn(p);await sl(900);res[key]=await p.evaluate(collect,[CHIP,DLG,POP])}catch(e){res[key]={error:e.message.split('\n')[0]}}await ctx.close()}
fs.writeFileSync(out,JSON.stringify(res));await b.close();
const rows=[];for(const [k,v] of Object.entries(res)){if(v.error){console.log('ERR',k,v.error);continue}for(const r of v)rows.push({state:k,...r})}
const vs=r=>[r.bg,r.fg,r.bw,r.bs,r.bc,r.rad,r.sh,r.fw].join('|');
for(const kind of ['button','chip','dialog','popover','card']){const R=rows.filter(r=>r.kind==kind);const m={};R.forEach(r=>{(m[vs(r)]=m[vs(r)]||[]).push(r)});console.log(kind+': '+R.length+' instances, '+Object.keys(m).length+' distinct visual signatures (bg|fg|border|radius|shadow|weight)')}
const shapes=r=>[r.bw,r.bs,r.rad,r.sh].join('|');
for(const kind of ['button','chip','dialog','popover','card']){const R=rows.filter(r=>r.kind==kind);console.log(kind+' distinct shapes (border width/style, radius, shadow): '+new Set(R.map(shapes)).size+'; radii '+[...new Set(R.map(r=>r.rad))].join(' ')+'; shadows '+new Set(R.map(r=>r.sh)).size)}
const small={};rows.filter(r=>r.kind=='button'&&/-375$/.test(r.state)&&Math.min(r.w,r.h)<44).forEach(r=>{const k=r.cls||r.text;small[k]=small[k]||{n:0,minh:999,minw:999};small[k].n++;small[k].minh=Math.min(small[k].minh,r.h);small[k].minw=Math.min(small[k].minw,r.w)});
const tot375=rows.filter(r=>r.kind=='button'&&/-375$/.test(r.state)).length;
console.log('375: '+Object.keys(small).length+' button classes under 44 px ('+tot375+' button instances in 32 states)');
for(const [k,v] of Object.entries(small).sort((a,b)=>b[1].n-a[1].n).slice(0,40))console.log('  '+(k||'(no class)').padEnd(28)+' n='+v.n+' min '+v.minw+'x'+v.minh);
})();

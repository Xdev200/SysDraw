const {chromium}=require('playwright-core');const fs=require('fs');const path=require('path');
// W2-6: contact sheet of every component icon (both tracks) at 24 and 16 px, plus a distinctness report.
// usage: CHROME=... NODE_PATH=<tools>/node_modules node audit/tools/w2-icons.js <outdir> <port> <label>
// Writes <label>-sheet.png (device scale 2), <label>-sheet-1x.png (true pixels), <label>-sheet-grey.png and, when the
// icons are flat, <label>-distinct.json: per track, the closest pairs of 16 px rasters (mean alpha difference, 0..1).
const OUT=path.resolve(process.argv[2]);const PORT=process.argv[3]||'8797';const LABEL=process.argv[4]||'icons';fs.mkdirSync(OUT,{recursive:true});
const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});
 for(const dsf of [2,1]){const p=await b.newPage({viewport:{width:1500,height:900},deviceScaleFactor:dsf});
  await p.goto('http://localhost:'+PORT+'/?app=1');await sl(900);await p.evaluate(()=>{if(window.Onboarding&&Onboarding.active)Onboarding.finish(true)});
  await p.evaluate(()=>{const T=[['Backend',Object.keys(BACKEND_C)],['Frontend',Object.keys(FRONTEND_C)]];
   const d=document.createElement('div');d.id='__sheet';d.style.cssText='position:absolute;left:0;top:0;z-index:99999;background:#FFFDF7;padding:16px;width:1460px;font:12px system-ui,sans-serif;color:#1F1A17';
   d.innerHTML=T.map(([n,ks])=>'<h3 style="margin:6px 0">'+n+' ('+ks.length+')</h3><div style="display:grid;grid-template-columns:repeat(10,1fr);gap:6px">'+ks.map(k=>'<div style="border:1px solid #D9CDB0;padding:6px 4px;text-align:center;background:#fff"><div style="display:flex;gap:10px;justify-content:center;align-items:center;height:28px">'+iconSVG(k,24)+iconSVG(k,16)+'</div><div style="margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+k+'</div></div>').join('')+'</div>').join('');
   document.body.append(d);window.scrollTo(0,0)});
  await sl(300);const el=await p.$('#__sheet');
  await el.screenshot({path:OUT+'/'+LABEL+'-sheet'+(dsf==1?'-1x':'')+'.png'});
  if(dsf==2){await p.evaluate(()=>{document.getElementById('__sheet').style.filter='grayscale(1)'});await el.screenshot({path:OUT+'/'+LABEL+'-sheet-grey.png'})}
  if(dsf==1){const rep=await p.evaluate(async()=>{const flat=ICON.client().includes('class="ico');if(!flat)return null;
    const ras=async k=>{const s=iconSVG(k,16).replace(/currentColor/g,'#000').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ');
     const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);await img.decode();const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');x.drawImage(img,0,0,16,16);return Array.from(x.getImageData(0,0,16,16).data.filter((_,i)=>i%4==3))};
    const out={};for(const [n,ks] of [['backend',Object.keys(BACKEND_C)],['frontend',Object.keys(FRONTEND_C)]]){const R={};for(const k of ks)R[k]=await ras(k);const pairs=[];
     for(let i=0;i<ks.length;i++)for(let j=i+1;j<ks.length;j++){let s=0;for(let q=0;q<256;q++)s+=Math.abs(R[ks[i]][q]-R[ks[j]][q]);pairs.push([ks[i],ks[j],+(s/255/256).toFixed(3)])}
     pairs.sort((a,b)=>a[2]-b[2]);out[n]={closest:pairs.slice(0,8),min:pairs[0]}}return out});
   if(rep)fs.writeFileSync(OUT+'/'+LABEL+'-distinct.json',JSON.stringify(rep,null,1))}
  await p.close()}
 await b.close();console.log('ok',OUT,LABEL)})().catch(e=>{console.error(e);process.exit(1)});

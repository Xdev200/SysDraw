// ---- Component icons: flat, outlined, one colour per category (Pass 2 W2-6) ----
const ICON={};
// W2-6 flat outlined icons (audit/pass2/w2day6/DESIGN.md): 24-unit grid, one stroke width (1.75), round caps and joins, currentColor.
// Colour comes from CSS: class k-<category> takes the token --ic-<category> (css/app.css). In bodies, {T} is the tinted key shape (second tone),
// {S} a solid mark without stroke, {F} a solid shape that keeps its stroke. Fills are none or currentColor only (tests/icons.test.js).
const ICON_VB='0 0 24 24';
const ICON_CAT={};
const ICON_ATTR={T:' fill="currentColor" fill-opacity=".14"',S:' fill="currentColor" stroke="none"',F:' fill="currentColor"'};
function iconDef(cat,map){for(const k in map){const g='<g class="ico k-'+cat+'" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+map[k].replace(/\{([TSF])\}/g,(m,a)=>ICON_ATTR[a])+'</g>';ICON_CAT[k]=cat;ICON[k]=()=>g}}
// Same concept in the other track: same drawing, same category.
function iconAlias(k,src){ICON_CAT[k]=ICON_CAT[src];ICON[k]=()=>ICON[src]()}
// Arrowhead path segment: tip (x,y), pointing along angle a (degrees), arms of length l.
function iconHead(x,y,a,l){const p=d=>{const r=(a+180+d)*Math.PI/180;return (x+l*Math.cos(r)).toFixed(2)+' '+(y+l*Math.sin(r)).toFixed(2)};return 'M'+p(-40)+'L'+x+' '+y+'L'+p(40)}
// Gear outline: n teeth, outer radius R, root radius r.
function iconGear(cx,cy,R,r,n){const pt=(a,d)=>{a=a*Math.PI/180;return (cx+d*Math.cos(a)).toFixed(2)+' '+(cy+d*Math.sin(a)).toFixed(2)};let s='';for(let i=0;i<n;i++){const t=i*360/n;s+=(i?'L':'M')+pt(t-16,r)+'L'+pt(t-9,R)+'L'+pt(t+9,R)+'L'+pt(t+16,r)}return s+'Z'}
iconDef('client',{
 client:'<rect x="3" y="4" width="18" height="16" rx="2"{T}/><path d="M3 8.5h18"/><circle cx="6" cy="6.25" r=".9"{S}/><circle cx="8.75" cy="6.25" r=".9"{S}/>',
 mobile:'<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"{T}/><path d="M10.5 18.5h3"/>'
});
iconDef('edge',{
 dns:'<path d="M12 21.5V2.5"/><path d="M12 5h6.5L21 7.75 18.5 10.5H12z"{T}/><path d="M12 13H5.5L3 15.75 5.5 18.5H12z"/>',
 cdn:'<circle cx="12" cy="12" r="8.5"{T}/><ellipse cx="12" cy="12" rx="3.5" ry="8.5"/><path d="M3.5 12h17"/>',
 lb:'<circle cx="5" cy="12" r="2.25"{T}/><path d="M7.25 12H11M11 12l6.25-6.5M11 12h6.25M11 12l6.25 6.5"/><circle cx="19" cy="5.5" r="1.75"/><circle cx="19" cy="12" r="1.75"/><circle cx="19" cy="18.5" r="1.75"/>',
 gw:'<path d="M4 21V10a8 8 0 0 1 16 0v11"{T}/><path d="M2.5 21h19"/><path d="M8 15.5h7.5'+iconHead(15.5,15.5,0,3)+'"/>',
 rl:'<path d="M3.5 16.5a8.5 8.5 0 0 1 17 0z"{T}/><path d="M12 8v2M5.99 10.49l1.41 1.41M18.01 10.49l-1.41 1.41M12 16.5l3.5-5"/><circle cx="12" cy="16.5" r="1.25"{S}/>'
});
iconDef('compute',{
 server:'<rect x="4" y="3.5" width="16" height="7.5" rx="1.5"{T}/><rect x="4" y="13" width="16" height="7.5" rx="1.5"{T}/><circle cx="7.75" cy="7.25" r=".9"{S}/><circle cx="7.75" cy="16.75" r=".9"{S}/><path d="M11.5 7.25h5M11.5 16.75h5"/>',
 micro:'<path d="M12 2.75l8 4.5v9.5l-8 4.5-8-4.5v-9.5z"{T}/><path d="M4 7.25l8 4.5 8-4.5M12 11.75v9.5"/>',
 worker:'<path d="'+iconGear(12,12,9,6.6,8)+'"{T}/><circle cx="12" cy="12" r="2.75"/>'
});
iconDef('data',{
 cache:'<path d="M13.5 2.5L5 13.5h6.5l-1 8 8.5-11h-6.5z"{T}/>',
 sql:'<path d="M4.5 6v12c0 1.5 3.4 2.75 7.5 2.75s7.5-1.25 7.5-2.75V6"{T}/><ellipse cx="12" cy="6" rx="7.5" ry="2.75"/><path d="M4.5 12c0 1.5 3.4 2.75 7.5 2.75s7.5-1.25 7.5-2.75"/>',
 nosql:'<path d="M6 2.75h8l4.5 4.5v14H6z"{T}/><path d="M14 2.75v4.5h4.5M9 12h2M13.5 12h2M9 16h2M13.5 16h2"/>',
 replica:'<path d="M3.5 4.5V14c0 1 1.8 1.75 4 1.75s4-.75 4-1.75V4.5"{T}/><ellipse cx="7.5" cy="4.5" rx="4" ry="1.75"/><path d="M12.5 10v9.5c0 1 1.8 1.75 4 1.75s4-.75 4-1.75V10"/><ellipse cx="16.5" cy="10" rx="4" ry="1.75"/>',
 s3:'<path d="M4 6.5l1.75 13a1.5 1.5 0 0 0 1.5 1.25h9.5a1.5 1.5 0 0 0 1.5-1.25L20 6.5"{T}/><ellipse cx="12" cy="6.5" rx="8" ry="2.5"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"{T}/><path d="M15.25 15.25l5.25 5.25"/>'
});
iconDef('realtime',{
 queue:'<rect x="2.5" y="7" width="19" height="10" rx="5"{T}/><path d="M7.5 10v4M12 10v4M16.5 10v4"/>'
});
iconDef('security',{
 auth:'<rect x="5" y="10.5" width="14" height="10.5" rx="2"{T}/><path d="M8 10.5v-3a4 4 0 0 1 8 0v3M12 14.75v2.5"/>'
});
iconDef('observe',{
 mon:'<path d="M7.5 15l3.5-4 3 2.5 5-6V20H7.5z"{T} stroke="none"/><path d="M4 3.5V20h16.5M7.5 15l3.5-4 3 2.5 5-6"/>'
});
// Decorative by default (every icon sits next to its visible name). Pass label for a standalone icon: role=img plus <title>.
const iconSVG=(t,sz,label)=>'<svg viewBox="'+ICON_VB+'" width="'+sz+'" height="'+sz+'"'+(label?' role="img"><title>'+String(label).replace(/[<&]/g,c=>c=='<'?'&lt;':'&amp;')+'</title>':' aria-hidden="true" focusable="false">')+(ICON[t]||ICON.client)()+'</svg>';

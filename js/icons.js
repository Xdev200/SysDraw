// ---- Hand-crafted 3D SVG icons ----
const GD=new Set(),defs=()=>document.getElementById('gdefs');
function hg(h,s=75){const id='h'+h+'_'+s;if(!GD.has(id)){GD.add(id);defs().insertAdjacentHTML('beforeend',
`<linearGradient id="${id}t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},${s}%,82%)"/><stop offset="1" stop-color="hsl(${h},${s}%,62%)"/></linearGradient>
<linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${h},${s}%,58%)"/><stop offset="1" stop-color="hsl(${h},${s}%,42%)"/></linearGradient>
<linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${h},${s}%,40%)"/><stop offset="1" stop-color="hsl(${h},${s}%,26%)"/></linearGradient>
<linearGradient id="${id}c" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="hsl(${h},${s}%,32%)"/><stop offset=".35" stop-color="hsl(${h},${s}%,62%)"/><stop offset=".55" stop-color="hsl(${h},${s}%,52%)"/><stop offset="1" stop-color="hsl(${h},${s}%,24%)"/></linearGradient>
<radialGradient id="${id}s" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="hsl(${h},${s}%,85%)"/><stop offset=".5" stop-color="hsl(${h},${s}%,55%)"/><stop offset="1" stop-color="hsl(${h},${s}%,25%)"/></radialGradient>`)}return k=>`url(#${id}${k})`}
const SH=(cx=32,cy=57,rx=20)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="4.5" fill="#000" opacity=".45" filter="url(#blur)"/>`;
const GL=`<path d="M0,0" />`;
// isometric box: center x, top y, half-width w, height h
function box(h,x,y,w,ht,s){const f=hg(h,s),q=w/2;return`<polygon points="${x},${y} ${x+w},${y+q} ${x},${y+w} ${x-w},${y+q}" fill="${f('t')}"/>
<polygon points="${x-w},${y+q} ${x},${y+w} ${x},${y+w+ht} ${x-w},${y+q+ht}" fill="${f('l')}"/>
<polygon points="${x},${y+w} ${x+w},${y+q} ${x+w},${y+q+ht} ${x},${y+w+ht}" fill="${f('r')}"/>
<polyline points="${x-w},${y+q} ${x},${y} ${x+w},${y+q}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1"/>`}
// cylinder: center x, top y, rx, height
function cyl(h,x,y,rx,ht,s){const f=hg(h,s),ry=rx*.38;return`<path d="M${x-rx},${y} v${ht} a${rx},${ry} 0 0 0 ${2*rx},0 v-${ht}z" fill="${f('c')}"/>
<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f('t')}" stroke="#fff" stroke-opacity=".5" stroke-width=".8"/>`}
function sphere(h,cx,cy,r,s){return`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${hg(h,s)('s')}"/><ellipse cx="${cx-r*.35}" cy="${cy-r*.45}" rx="${r*.35}" ry="${r*.2}" fill="#fff" opacity=".55"/>`}
const ICON={
client:()=>SH(32,56,24)+`<polygon points="8,44 40,30 58,40 26,54" fill="${hg(215,15)('t')}"/><polygon points="8,44 26,54 26,57 8,47" fill="${hg(215,15)('l')}"/><polygon points="26,54 58,40 58,43 26,57" fill="${hg(215,15)('r')}"/>
<polygon points="12,42 12,16 40,4 40,30" fill="${hg(215,15)('r')}"/><polygon points="14.5,40 14.5,17.5 37.5,7.5 37.5,30" fill="${hg(205,85)('s')}"/><polygon points="16,24 30,18 30,22 16,28" fill="#fff" opacity=".6"/><polygon points="16,31 26,27 26,30 16,34" fill="#fff" opacity=".35"/>`,
mobile:()=>SH(32,57,14)+`<rect x="21" y="6" width="24" height="46" rx="5" fill="${hg(230,20)('r')}"/><rect x="18" y="5" width="24" height="46" rx="5" fill="${hg(230,15)('l')}" stroke="#fff" stroke-opacity=".4"/><rect x="20.5" y="10" width="19" height="35" rx="2" fill="${hg(265,80)('s')}"/><circle cx="30" cy="48" r="1.6" fill="#fff" opacity=".7"/><rect x="23" y="14" width="14" height="4" rx="1" fill="#fff" opacity=".55"/><rect x="23" y="21" width="9" height="3" rx="1" fill="#fff" opacity=".35"/>`,
dns:()=>SH(32,58,18)+sphere(200,32,30,22,80)+`<g fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.2"><ellipse cx="32" cy="30" rx="9" ry="22"/><ellipse cx="32" cy="30" rx="22" ry="7"/><line x1="32" y1="8" x2="32" y2="52"/></g><rect x="20" y="40" width="24" height="12" rx="3" fill="${hg(40,90)('l')}"/><text x="32" y="49.5" font-size="9" font-weight="800" text-anchor="middle" fill="#fff" font-family="sans-serif">DNS</text>`,
cdn:()=>SH(32,58,20)+sphere(170,32,31,19,70)+`<g fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.1"><ellipse cx="32" cy="31" rx="8" ry="19"/><ellipse cx="32" cy="31" rx="19" ry="6"/></g><ellipse cx="32" cy="31" rx="29" ry="10" fill="none" stroke="hsl(45,95%,60%)" stroke-width="2" transform="rotate(-20 32 31)"/>`+sphere(45,7,38,4,95)+sphere(45,57,24,4,95)+sphere(330,46,10,3.5,85),
lb:()=>SH()+box(260,32,20,22,18,65)+`<g stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none"></g><g transform="translate(32 28)" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M-12,0 L0,6 L12,0 M0,6 L0,-6"/></g>`,
gw:()=>SH(32,57,22)+box(280,14,22,7,26,60)+box(280,50,22,7,26,60)+`<polygon points="10,18 32,7 56,19 34,30" fill="${hg(280,60)('t')}"/><polygon points="10,18 34,30 34,36 10,24" fill="${hg(280,60)('l')}"/><polygon points="34,30 56,19 56,25 34,36" fill="${hg(280,60)('r')}"/><path d="M27,40 l8,4 l-8,4" stroke="hsl(50,95%,65%)" stroke-width="3" fill="none" stroke-linecap="round"/>`,
server:()=>SH()+box(220,32,30,20,8,25)+box(220,32,19,20,8,25)+box(220,32,8,20,8,25)+[22,33,44].map(y=>`<circle cx="38" cy="${y+3}" r="1.6" fill="#4ade80"/><circle cx="43" cy="${y+.5}" r="1.6" fill="#60a5fa"/>`).join(''),
micro:()=>SH(32,57,24)+box(200,20,28,11,11,80)+box(200,44,28,11,11,80)+box(190,32,8,12,12,85),
cache:()=>SH()+box(355,32,14,21,22,80)+`<path d="M36,22 L26,38 H33 L29,52 L42,33 H35 L39,22Z" fill="hsl(48,100%,60%)" stroke="hsl(30,100%,40%)" stroke-width="1" transform="translate(-2,0)"/>`,
sql:()=>SH(32,58,20)+cyl(215,32,40,19,10,80)+cyl(215,32,27,19,10,80)+cyl(215,32,14,19,10,80),
nosql:()=>SH(32,58,20)+cyl(145,32,38,19,12,65)+cyl(145,32,18,19,14,65)+`<path d="M27,22 q2,-10 12,-12 q0,10 -12,12z" fill="hsl(100,70%,70%)"/>`,
replica:()=>SH(36,58,22)+cyl(215,24,22,14,22,55)+cyl(195,40,30,14,22,75)+`<path d="M18,10 a12,12 0 0 1 20,-2" stroke="hsl(45,95%,62%)" stroke-width="2.4" fill="none" marker-end="url(#iar)"/>`,
queue:()=>SH(32,57,26)+[0,1,2].map(i=>{const y=16+i*13,f=hg(30,90);return`<rect x="8" y="${y}" width="44" height="10" rx="5" fill="${f('l')}"/><ellipse cx="52" cy="${y+5}" rx="3.5" ry="5" fill="${f('t')}"/>`+[16,26,36].map(x=>`<rect x="${x}" y="${y+1.5}" width="7" height="7" rx="1.5" fill="#fff" opacity=".8"/>`).join('')}).join(''),
s3:()=>SH(32,58,16)+`<path d="M12,16 L18,52 A14,4.5 0 0 0 46,52 L52,16Z" fill="${hg(25,90)('c')}"/><ellipse cx="32" cy="16" rx="20" ry="7" fill="${hg(25,85)('t')}" stroke="#fff" stroke-opacity=".6"/><ellipse cx="32" cy="16" rx="16" ry="5" fill="${hg(25,80)('r')}"/><path d="M14,28 A18,5 0 0 0 50,28" stroke="#fff" stroke-opacity=".35" stroke-width="2" fill="none"/>`,
search:()=>SH(30,58,18)+`<rect x="38" y="36" width="9" height="22" rx="4" transform="rotate(-45 42 47)" fill="${hg(30,40)('c')}"/>`+`<circle cx="27" cy="27" r="19" fill="${hg(48,90)('c')}"/><circle cx="27" cy="27" r="14" fill="${hg(190,80)('s')}" opacity=".9"/><ellipse cx="21" cy="21" rx="6" ry="3.5" fill="#fff" opacity=".7" transform="rotate(-35 21 21)"/>`,
worker:()=>{const t=[...Array(8)].map((_,i)=>`<rect x="28" y="6" width="8" height="10" rx="1.5" transform="rotate(${i*45} 32 30)"/>`).join('');return SH()+`<g transform="translate(1.5 3)" fill="${hg(210,15)('r')}">${t}<circle cx="32" cy="30" r="17"/></g><g fill="${hg(210,20)('s')}">${t}<circle cx="32" cy="30" r="17"/></g><circle cx="32" cy="30" r="6.5" fill="#1a1f2b"/><circle cx="32" cy="30" r="6.5" fill="none" stroke="#fff" stroke-opacity=".5"/>`},
rl:()=>SH(32,58,13)+`<rect x="23" y="5" width="22" height="48" rx="6" fill="${hg(220,15)('r')}"/><rect x="20" y="4" width="22" height="48" rx="6" fill="${hg(220,12)('l')}"/>`+[[0,13],[50,28],[130,43]].map(([h,y])=>sphere(h,31,y,5.3,90)).join('')+`<rect x="30" y="52" width="4" height="6" fill="#555"/>`,
auth:()=>SH(32,58,16)+`<path d="M34,5 L54,12 V28 C54,42 44,51 34,56Z" fill="${hg(160,70)('r')}"/><path d="M32,5 L12,12 V28 C12,42 22,51 32,56 C42,51 52,42 52,28 V12Z" fill="${hg(160,70)('s')}" stroke="#fff" stroke-opacity=".5"/><rect x="24" y="27" width="16" height="13" rx="2.5" fill="hsl(48,95%,62%)"/><path d="M27,27 v-4 a5,5 0 0 1 10,0 v4" stroke="hsl(48,95%,62%)" stroke-width="2.6" fill="none"/><circle cx="32" cy="33" r="2" fill="#7a5b00"/>`,
mon:()=>SH(32,57,24)+box(250,32,6,22,30,15)+`<polygon points="13,18 30,26.5 30,48 13,39.5" fill="#0b1020"/><polyline points="15,32 19,28 23,34 28,30" fill="none" stroke="#4ade80" stroke-width="2"/><polygon points="34,26.5 51,18 51,39.5 34,48" fill="#0b1020"/>`+[[37,3],[41,6],[45,10],[49,14]].map(([x,hh])=>`<polygon points="${x},${44-(x-34)/2} ${x+2},${43-(x-34)/2} ${x+2},${43-(x-34)/2-hh} ${x},${44-(x-34)/2-hh}" fill="hsl(${190+x},80%,60%)"/>`).join('')};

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

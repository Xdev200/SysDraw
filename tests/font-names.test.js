// OFL 1.1 licence hygiene for the self-hosted fonts (W2 Day 3 fix-up 8.1): IBM reserves the name "Plex"; our Plex files are subsets
// (modified versions), so no name record that names the font may contain it. Copyright (0), trademark notice (7), licence text (13)
// and licence URL (14) are legal notices and stay as shipped. Pure Node: parses the WOFF2 container and its Brotli stream.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),zlib=require('zlib');
const DIR=path.join(__dirname,'../fonts');
const KNOWN=['cmap','head','hhea','hmtx','maxp','name','OS/2','post','cvt ','fpgm','glyf','loca','prep','CFF ','VORG','EBDT','EBLC','gasp','hdmx','kern','LTSH','PCLT','VDMX','vhea','vmtx','BASE','GDEF','GPOS','GSUB','EBSC','JSTF','MATH','CBDT','CBLC','COLR','CPAL','SVG ','sbix','acnt','avar','bdat','bloc','bsln','cvar','fdsc','feat','fmtx','fvar','gvar','hsty','just','lcar','mort','morx','opbd','prop','trak','Zapf','Silf','Glat','Gloc','Feat','Sill'];
function nameRecords(buf){
 assert.strictEqual(buf.slice(0,4).toString('latin1'),'wOF2');
 const n=buf.readUInt16BE(12),total=buf.readUInt32BE(20);let o=48;const tabs=[];
 const b128=()=>{let v=0;for(let i=0;i<5;i++){const c=buf[o++];v=v*128+(c&127);if(!(c&128))return v}throw new Error('bad UIntBase128')};
 for(let i=0;i<n;i++){const fl=buf[o++];let tag;const idx=fl&63;if(idx==63){tag=buf.slice(o,o+4).toString('latin1');o+=4}else tag=KNOWN[idx];
  const ver=fl>>6,orig=b128();const transformed=(tag=='glyf'||tag=='loca')?ver==0:(tag=='hmtx'?ver==1:ver!=0);let len=orig;if(transformed)len=b128();tabs.push({tag,len})}
 const data=zlib.brotliDecompressSync(buf.slice(o,o+total));let p=0,nm;
 for(const t of tabs){if(t.tag=='name')nm=data.slice(p,p+t.len);p+=t.len}
 assert.ok(nm,'font has a name table');
 const cnt=nm.readUInt16BE(2),so=nm.readUInt16BE(4),rec=[];
 for(let i=0;i<cnt;i++){const r=6+i*12,pl=nm.readUInt16BE(r),id=nm.readUInt16BE(r+6),len=nm.readUInt16BE(r+8),off=nm.readUInt16BE(r+10);const raw=nm.slice(so+off,so+off+len);
  rec.push({id,pl,s:pl==3||pl==0?Buffer.from(raw).swap16().toString('utf16le'):raw.toString('latin1')})}
 return rec}
const files=fs.readdirSync(DIR).filter(f=>f.endsWith('.woff2')).sort();
test('there are shipped woff2 files and each name carries a version',()=>{assert.ok(files.length>=3);for(const f of files)assert.match(f,/\.v\d+\.woff2$/,f)});
test('no shipped woff2 name record that names the font contains "Plex" (legal records 0, 7, 13, 14 excepted)',()=>{
 for(const f of files){const rec=nameRecords(fs.readFileSync(path.join(DIR,f)));assert.ok(rec.length>5,f+' has name records');
  for(const r of rec)if(![0,7,13,14].includes(r.id))assert.ok(!/plex/i.test(r.s),`${f}: nameID ${r.id} contains "Plex": ${r.s}`)}});
test('Plex subsets are renamed SysDraw Sans / SysDraw Mono; copyright and licence records are intact in every file',()=>{
 for(const f of files){const rec=nameRecords(fs.readFileSync(path.join(DIR,f)));const get=id=>(rec.find(r=>r.id==id&&r.pl==3)||{}).s||'';
  assert.match(get(0),/Copyright/,f+' keeps its copyright record');assert.match(get(13),/Open Font License/,f+' keeps its licence record');assert.match(get(14),/scripts\.sil\.org\/OFL/,f+' keeps its licence URL');
  if(/^ibm-plex-sans/.test(f)){assert.strictEqual(get(1),'SysDraw Sans');assert.match(get(6),/^SysDrawSans-/);assert.match(get(0),/IBM Corp/)}
  if(/^ibm-plex-mono/.test(f)){assert.strictEqual(get(1),'SysDraw Mono');assert.match(get(6),/^SysDrawMono-/);assert.match(get(0),/IBM Corp/)}
  if(/^bricolage/.test(f))assert.match(get(1),/^Bricolage Grotesque/)}});
test('the three OFL texts ship next to the fonts; only IBM Plex reserves a name',()=>{
 for(const f of ['OFL-BricolageGrotesque.txt','OFL-IBMPlexSans.txt','OFL-IBMPlexMono.txt'])assert.ok(fs.existsSync(path.join(DIR,f)),f);
 assert.ok(!/with Reserved Font Name/.test(fs.readFileSync(path.join(DIR,'OFL-BricolageGrotesque.txt'),'utf8')));
 for(const f of ['OFL-IBMPlexSans.txt','OFL-IBMPlexMono.txt'])assert.match(fs.readFileSync(path.join(DIR,f),'utf8'),/Reserved Font Name "Plex"/)});

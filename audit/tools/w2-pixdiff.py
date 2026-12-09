#!/usr/bin/env python3
"""Pixel diff of two folders of same-named PNGs. usage: w2-pixdiff.py <A> <B> [--out report.json] [--diffdir dir]
Per screen: % of pixels that differ at all, and % that differ by more than TOL (8/255) in any channel."""
import sys,os,json
import numpy as np
from PIL import Image
TOL=8
a,b=sys.argv[1],sys.argv[2]
out=sys.argv[sys.argv.index('--out')+1] if '--out' in sys.argv else None
dd=sys.argv[sys.argv.index('--diffdir')+1] if '--diffdir' in sys.argv else None
if dd:os.makedirs(dd,exist_ok=True)
rows=[]
for f in sorted(x for x in os.listdir(a) if x.endswith('.png')):
    pb=os.path.join(b,f)
    if not os.path.exists(pb):rows.append({'screen':f[:-4],'error':'missing in B'});continue
    A=np.asarray(Image.open(os.path.join(a,f)).convert('RGB')).astype(int);B=np.asarray(Image.open(pb).convert('RGB')).astype(int)
    if A.shape!=B.shape:rows.append({'screen':f[:-4],'error':f'size {A.shape} vs {B.shape}','any':100.0,'gt8':100.0});continue
    d=np.abs(A-B).max(axis=2);n=d.size
    r={'screen':f[:-4],'any':round(100*float((d>0).sum())/n,4),'gt8':round(100*float((d>TOL).sum())/n,4),'maxchan':int(d.max())}
    rows.append(r)
    if dd and r['any']>0:
        m=np.zeros(A.shape,dtype=np.uint8);m[...]=(B*0.25+191).astype(np.uint8);m[d>0]=[220,0,0];Image.fromarray(m).save(os.path.join(dd,f))
ok=[r for r in rows if 'error' not in r or 'any' in r]
mx=max(ok,key=lambda r:r['gt8']) if ok else None
mxa=max(ok,key=lambda r:r['any']) if ok else None
summary={'screens':len(rows),'errors':[r for r in rows if 'error' in r],'max_gt8':mx,'max_any':mxa,'over_1pct_gt8':[r['screen'] for r in ok if r['gt8']>=1],'over_1pct_any':[r['screen'] for r in ok if r['any']>=1],'identical':sum(1 for r in ok if r['any']==0)}
if out:json.dump({'summary':summary,'rows':rows},open(out,'w'),indent=1)
print(json.dumps(summary,indent=1))

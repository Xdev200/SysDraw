// Remaining Weeks 1-5 fixes: very tall share cards use a full-height right panel ('tall'), drawn larger than the split panel.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const share=fs.readFileSync(path.join(__dirname,'..','js/share.js'),'utf8');
const ctx={window:{}};vm.createContext(ctx);vm.runInContext(share,ctx);const S=ctx.window.SysDrawShare;
test('a 6-part vertical stack is drawn at least 1.25x larger than in the split panel',()=>{
  const dw=208,dh=5*120+68+28;
  assert.equal(S.cardLayout(dw,dh),'tall');
  const r=S.fitDiagram(dw,dh,S.PANELS.tall).k/S.fitDiagram(dw,dh,S.PANELS.split).k;
  assert.ok(r>=1.25,'ratio '+r.toFixed(2));
});
test('4:3, wide and empty diagrams keep their previous layout',()=>{
  assert.equal(S.cardLayout(300,300),'tall','a square diagram is drawn larger in the full-height panel');assert.equal(S.cardLayout(600,450),'split');assert.equal(S.cardLayout(0,0),'split');
  assert.equal(S.cardLayout(3*180+2*80+28,96),'wide');
});
test('the tall panel stays inside the card border',()=>{const P=S.PANELS.tall;
  assert.ok(P.x>=40&&P.y>=36&&P.x+P.w+8<=1180&&P.y+P.h+8<=610);
  assert.match(share,/if\(layout==='tall'\)\{c\.textAlign='left';c\.fillText\('Learn system design by building',140,124\)/);
});

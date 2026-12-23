// Component descriptions name no products: Monitoring and State Store use the same generic wording as the /learn/ generator.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const R=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('Monitoring and State Store descriptions are generic',()=>{
  const b=R('js/components.js'),f=R('js/frontend-components.js');
  assert.ok(!/Prometheus|Grafana/.test(b),'Monitoring still names a product');
  assert.ok(!/Redux|Zustand/.test(f),'State Store still names a product');
  assert.match(b,/alerting \(metrics and dashboards tools\)/);
  assert.match(f,/May be a single-store library, a lightweight store, or a server-state library\./);
});

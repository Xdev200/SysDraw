// Day 8 fix 4: a returning user who was last in the app is taken straight back to their design on reload (no landing page).
// First-time visitors still get the landing; the SysDraw brand is an explicit way home and that choice is remembered too.
const {launch,api,sleep}=require('./lib');const {start}=require('./serve');
(async()=>{const srv=await start(0);const BASE='http://localhost:'+srv.address().port+'/';const {b,errs}=await launch();const t=(ok,m)=>console.log((ok?'PASS ':'FAIL ')+m);
 const p=await b.newPage();await p.setViewport({width:1440,height:900});const A=api(p);
 const ready=async()=>{await p.waitForFunction(()=>typeof SysDraw=='object'&&typeof Landing=='object');await sleep(500);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)})};
 const land=()=>A.ev(()=>Landing.visible);
 const ev=()=>A.ev(()=>SYSDRAW_TRACK_LOG.map(e=>e.event+(e.props&&e.props.from?':'+e.props.from:'')).filter(e=>/^(landing_view|app_open)/.test(e)));
 // first-time visitor
 await p.goto(BASE);await p.evaluate(()=>localStorage.clear());await p.goto(BASE);await ready();
 t(await land(),'first-time visitor: the landing page is shown');
 t(JSON.stringify(await ev())==JSON.stringify(['landing_view']),'first-time visitor: landing_view recorded');
 // reload before entering: still the landing
 await p.reload();await ready();t(await land(),'reload without entering the app: still the landing');
 // enter, build, reload
 await p.click('[data-act="enter"]');await sleep(400);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true);openScenario('b1',{quiet:true});build([['client',40,120],['server',300,120],['sql',560,120]],[[1,2],[2,3]]);touch();flushAutosave()});await sleep(300);
 t(!(await land())&&await A.ev(()=>STORE.get('ui.view'))=='app','Start Designing enters the app and remembers it (ui.view = app)');
 await p.goto(BASE);await ready();
 t(!(await land()),'reload at / (no ?app=1): straight back in the app, no landing page');
 const g=await A.graph();t(g.nodes.length==3&&g.edges.length==2,'the autosaved design is restored ('+g.nodes.length+' parts, '+g.edges.length+' arrows)');
 t(JSON.stringify(await ev())==JSON.stringify(['app_open:return']),'funnel: a remembered return logs app_open from "return" and no landing_view ('+JSON.stringify(await ev())+')');
 t(await A.ev(()=>!document.body.classList.contains('landing-on')&&document.querySelector('#landing').hidden),'the landing layer is hidden');
 // explicit way home
 await A.click('#brand');await sleep(300);t(await land(),'clicking the SysDraw brand goes Home to the landing page');
 t(await A.ev(()=>STORE.get('ui.view'))=='home','going Home is remembered (ui.view = home)');
 await p.reload();await ready();t(await land(),'reload after going Home: the landing page stays');
 await p.click('[data-act="enter"]');await sleep(400);await A.ev(()=>{if(Onboarding.active)Onboarding.finish(true)});
 t(!(await land())&&(await A.graph()).nodes.length==3,'Start Designing from Home returns to the design');
 await p.reload();await ready();t(!(await land()),'and the next reload goes straight back to the app again');
 // deep link to a guide still shows the landing + the guide
 await p.goto(BASE+'#learn=backend');await p.reload();await ready();await sleep(300);
 t(await land()&&await A.ev(()=>!!document.querySelector('#modal.on')),'a #learn=backend deep link still opens the landing with the guide');
 // ?app=1 still works and marks the app as entered
 await p.goto(BASE);await p.evaluate(()=>localStorage.clear());await p.goto(BASE+'?app=1');await ready();
 t(!(await land())&&await A.ev(()=>STORE.get('ui.view'))=='app','?app=1 still opens the app directly (and counts as having entered)');
 t(errs.length==0,'no console/page errors '+errs.join(' | '));await b.close();srv.close()})();

// Track switcher: Backend (existing campaign) vs Frontend (syllabus campaign).
// XP, levels, streaks and shared badges stay global; palettes, scenarios and
// tier-completion badges are track-scoped.
const TRACKS={
  backend:{id:'backend',label:'Backend',components:BACKEND_C,scenarios:null,cats:null},
  frontend:{id:'frontend',label:'Frontend',components:FRONTEND_C,scenarios:null,cats:FRONTEND_CATS}
};
// scenarios are filled after both scenario files load
function bindTrackScenarios(){
  TRACKS.backend.scenarios=typeof BACKEND_SCENARIOS!=='undefined'?BACKEND_SCENARIOS:SCENARIOS;
  TRACKS.frontend.scenarios=typeof FRONTEND_SCENARIOS!=='undefined'?FRONTEND_SCENARIOS:[];
}
bindTrackScenarios();

const FRONTEND_CREDIT='Topic titles and the 10 category names come from the Frontend System Design PDF by Shubham / codersoni (@code_baithak). Summaries and practice write-ups were added for this site.';

function defaultTrack(){
  const h=location.hash||'';
  if(/^#(show=|selftest)/.test(h)){
    if(/#show=frontend/.test(h)||/#show=learn/.test(h))return 'frontend';
    return 'backend';
  }
  const s=STORE.get('track');
  return (s&&TRACKS[s])?s:'backend';
}
let curTrack=defaultTrack();
function trackDef(){return TRACKS[curTrack]}
function campaignScenarios(){bindTrackScenarios();return trackDef().scenarios||[]}
function scenarioTrack(s){return (s&&s.track)==='frontend'?'frontend':'backend'}
function allCampaignScenarios(){bindTrackScenarios();return TRACKS.backend.scenarios.concat(TRACKS.frontend.scenarios)}
function comp(t){return (typeof C!=='undefined'&&C[t])||(typeof BACKEND_C!=='undefined'&&BACKEND_C[t])||(typeof FRONTEND_C!=='undefined'&&FRONTEND_C[t])||null}

function setTrack(id,opts){
  if(!TRACKS[id])return false;
  const keep=opts&&opts.keepScenario;
  const prev=curTrack;
  curTrack=id;
  C=TRACKS[id].components;
  STORE.set('track',id);
  document.body.dataset.track=id;document.body.classList.toggle('track-frontend',id==='frontend');
  document.querySelectorAll('#trackSw [data-track]').forEach(b=>b.classList.toggle('on',b.dataset.track===id));
  if(typeof renderPalette==='function')renderPalette();
  if(typeof updateHeader==='function')updateHeader();
  if(prev===id)return true;
  if(!keep){
    const ss=campaignScenarios();
    const nxt=ss.find(s=>typeof playable==='function'&&playable(s)&&!(P.best[s.id]||{}).stars)||ss.find(s=>typeof playable==='function'&&playable(s))||ss[0];
    if(nxt&&typeof openScenario==='function')openScenario(nxt.id);
    else if(typeof freeBuild==='function')freeBuild();
  }
  if(typeof closeModal!=='function')return true;
  const mb=$('#mbox'),on=$('#modal')&&$('#modal').classList.contains('on');
  if(on&&mb){
    const t=mb.querySelector('h1,h2');
    const tx=t?t.textContent:'';
    if(/Campaign/.test(tx)&&typeof showCampaign==='function')showCampaign();
    if(/Learn/.test(tx)&&typeof showLearn==='function')showLearn();
  }
  return true;
}
function applyTrack(){setTrack(curTrack,{keepScenario:true})}

// ---- First-run onboarding: 3 coach marks (drag → connect → check), dismissible, remembered in STORE ----
const Onboarding={
  i:0,active:false,base:null,checked:false,
  steps:[
    {id:'drag',title:'Drag a component',body:'Grab any component from the palette and drop it onto the canvas.',
     anchor:()=>document.querySelector('#pal'),place:'left',done:o=>g.nodes.length>o.base.nodes,
     nar:{title:'Add a component',body:'Tap <b>'+ui('puzzle')+'Parts</b>, then tap any component to put it on the canvas.',anchor:()=>document.body.hasAttribute('data-drawer')?document.querySelector('#pal .pi'):document.querySelector('#btnParts'),place:'below'}},
    {id:'connect',title:'Connect two components',body:'Drag from the <b class=port-word>orange port</b> on the right edge of a node and drop it on another node to draw an arrow. (Add a second component first if you need one.)',
     anchor:()=>{const ps=document.querySelectorAll('#ng .port');return ps.length?ps[0]:document.querySelector('#wrap')},place:'below',done:o=>g.edges.length>o.base.edges,
     nar:{body:'Tap the <b class=port-word>orange port</b> on a node, then tap another node to draw an arrow. Dragging from the port works too. (Add a second component first if you need one.)'}},
    {id:'check',title:'Check your design',body:'Press <b>Check design</b> to grade it against the scenario. Stuck? <b>'+ui('bulb')+'Hint</b> reveals what\'s missing.',
     anchor:()=>document.querySelector('#chk'),place:'below',done:o=>o.checked}
  ],
  start(force){if(this.active||(!force&&STORE.get('onboarded')))return false;this.active=true;this.go(0);if(typeof syncEmpty=='function')syncEmpty();return true},
  step(){const s=this.steps[this.i];return narrow()&&s.nar?{...s,...s.nar}:s},
  go(i){this.i=i;this.base={nodes:g.nodes.length,edges:g.edges.length};this.checked=false;this.render()},
  render(){let c=document.getElementById('coach'),r=document.getElementById('coachRing');
    if(!c){c=document.createElement('div');c.id='coach';document.body.append(c);r=document.createElement('div');r.id='coachRing';document.body.append(r)}
    const s=this.step(),n=this.steps.length;
    c.innerHTML=`<button class="x ghost" title="Skip tour" onclick="Onboarding.finish(true)">${ui('close')}</button><div class=cstep>Step ${this.i+1} of ${n}</div><div class=ctitle>${s.title}</div><div class=cbody>${s.body}</div>
     <div class=cfoot><div class=cdots>${this.steps.map((_,j)=>`<i class="${j==this.i?'on':j<this.i?'done':''}"></i>`).join('')}</div><button onclick="Onboarding.finish(true)">Skip tour</button><button class=pri onclick="Onboarding.next()">${this.i==n-1?'Finish':'Next →'}</button></div>`;
    this.place()},
  place(){if(!this.active)return;const s=this.step(),a=s.anchor(),c=document.getElementById('coach'),r=document.getElementById('coachRing');if(!a||!c)return;
    const b=a.getBoundingClientRect(),pad=a.classList&&a.classList.contains('port')?10:4;
    Object.assign(r.style,{left:b.left-pad+'px',top:b.top-pad+'px',width:b.width+2*pad+'px',height:b.height+2*pad+'px',borderRadius:pad>4?'50%':'12px'});
    const cw=c.offsetWidth,ch=c.offsetHeight;let x,y;
    if(s.place=='right'){x=b.right+16;y=Math.min(b.top+60,innerHeight-ch-16)}else if(s.place=='left'){x=b.left-cw-16;y=Math.min(b.top+60,innerHeight-ch-16)}else{x=b.left+b.width/2-cw/2;y=b.bottom+14}
    x=Math.max(12,Math.min(x,innerWidth-cw-12));y=Math.max(12,Math.min(y,innerHeight-ch-12));c.style.left=x+'px';c.style.top=y+'px';c.dataset.place=s.place},
  tick(){if(!this.active)return;const s=this.steps[this.i];if(s.done(this))this.next();else this.place()},
  onCheck(){if(!this.active)return;this.checked=true;this.tick()},
  next(){if(this.i<this.steps.length-1)this.go(this.i+1);else this.finish(false)},
  finish(skipped){if(!this.active)return;this.active=false;if(typeof syncEmpty=='function')syncEmpty();STORE.set('onboarded',skipped?'skipped':'done');
    ['coach','coachRing'].forEach(id=>{const e=document.getElementById(id);e&&e.remove()});
    if(typeof track=='function')track('onboarding_done',{skipped,step:this.i+1});if(!skipped&&!document.querySelector('#toasts .toast'))toast(ui('cap')+'You\'re ready','Finish the scenario to earn XP, then open the '+ui('map')+'Campaign for more.')}
};
addEventListener('resize',()=>Onboarding.place());

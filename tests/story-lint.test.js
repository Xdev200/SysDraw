// Negative cases for the story format v3 lint (scripts/lib/story-lint.js): each broken story must be caught.
// Run: node tests/story-lint.test.js
'use strict';
const assert=require('assert');
const {lint}=require('../scripts/lib/story-lint');
// Distinct, digit-free filler words per call so filler never overlaps between beats.
let seq=0; const word=i=>{let w='';do{w+=String.fromCharCode(97+i%26);i=Math.floor(i/26)}while(i);return 'zq'+w};
const filler=n=>Array.from({length:n},()=>word(seq++)).join(' ');
const base=()=>({
  title:'Ek akela counter', frame:{problem:'Sale mein checkout atak gaya.'},
  hook:'Raat ko order aaye aur app ruk gaya. Kya karein? '+filler(30),
  beats:{
    symptom:'Users ko 4 s ka wait aur Server busy dikh raha tha. '+filler(30),
    measure:'Dashboard pe Server One ka CPU 98% tha, baaki do khaali baithe the. '+filler(30),
    cause:'DNS mein sirf ek server ka IP tha, isliye saari requests usi ek machine pe ja rahi thi. '+filler(10),
    analogy:'Naina di boli: gate pe Raju sabko alag counter bhejta hai. Yeh hai **load balancer**. '+filler(30),
    fix:'Riya ne **load balancer** lagaya aur health check jod diya, response 400 ms aa gaya. '+filler(30),
    tradeoff:'Load balancer khud ek naya hissa hai jo gir sakta hai, isliye do rakhe. '+filler(30)},
  pause:'Teen server hain par traffic ek pe ja raha hai. Aap kya karoge?'
});
const T={conceptTitle:'Load Balancer'};
const has=(s,re)=>lint(s,T).some(m=>re.test(m));
assert.deepStrictEqual(lint(base(),T),[], 'clean story passes: '+lint(base(),T).join('; '));
let s=base(); s.frame.idea='Traffic baanto.'; assert(has(s,/frame\.idea/),'Idea in frame');
s=base(); s.beats={fix:s.beats.fix,...s.beats}; assert(has(s,/in that order/),'beat order');
s=base(); s.pause='Kya load balancer lagaoge?'; assert(has(s,/pause names "load balancer"/),'fix term in pause');
s=base(); s.title='Load balancer ki kahani'; assert(has(s,/title names/),'fix term in title');
s=base(); s.beats.cause='Bablu bhaiya ki tapri pe ek hi counter tha, isliye line lambi ho gayi aur sab ruk gaye wahan.'; assert(has(s,/cause holds the analogy/),'analogy in cause');
s=base(); s.beats.analogy=s.beats.analogy.replace('Naina di boli:','Riya ne socha:'); assert(has(s,/Naina di/),'analogy without Naina di');
s=base(); s.beats.measure='Graph pe wait 4 s dikha. '+filler(30); assert(has(s,/repeat the same number/),'symptom/measure shared number');
s=base(); s.beats.measure=s.beats.symptom; assert(has(s,/overlap too much/),'symptom/measure n-gram overlap');
s=base(); s.hook='Riya ne **load balancer** lagaya aur health check jod diya socha. '+filler(30); assert(has(s,/repeats the Fix|names "load balancer"/),'fix phrasing in hook');
s=base(); s.beats.cause=filler(90); assert(has(s,/beats\.cause = 90 words/),'cause budget');
// The expert's kettle example: the Measure restates the Symptom's numbers.
s=base(); s.beats.symptom='16-core server pe 8 guna kharcha, sirf 2 guna speed, 32-core plan. '+filler(25); s.beats.measure='Graph ne dikhaya 16-core se 32-core pe 8 guna paisa aur 2 guna throughput. '+filler(25);
assert(has(s,/repeat the same number/),'kettle example');
// Pause rules: no either/or, and at most 2 long words shared with the Fix.
s=base(); s.pause='Rewrite karoge, ya pehle dekhoge ki asal mein kya toot raha hai?'; assert(has(s,/either\/or/),'either/or pause');
s=base(); s.pause='Ek machine badhaoge ya machines badhaoge?'; assert(has(s,/either\/or/),'either/or pause without comma');
s=base(); s.beats.fix='Riya ne **load balancer** lagaya, health check jodkar response tez kiya aur traffic baanta. '+filler(30); s.pause='Traffic tez response ke saath health kaise baante?';
assert(has(s,/shares \d+ long words with the Fix/),'pause echoes the fix');
s=base(); s.pause='Teen server hain par traffic ek pe ja raha hai. Kya pata karoge ki kaun sa jawab de?'; assert(!has(s,/either\/or/),'"pata karoge ki" is not either/or');
// Problem line vs hook: no repeated scene.
s=base(); s.frame.problem='Raat ko order aaye aur app ruk gaya.'; assert(has(s,/frame\.problem repeats the hook/),'problem repeats hook');
// The three cases the fourth review found: the Problem re-asks the hook's closing question.
s=base(); s.hook='Order aaye. Har call tez thi. Phir bhi kaam itna dheema kyun? '+filler(30); s.frame.problem='Har kadam tez hai, phir bhi poora kaam itna lamba kyun?';
assert(has(s,/echoes the hook's wording/),'problem echoes the hook question (word pairs)');
s=base(); s.hook="Menu page 1 second mein dikh jaata. Users tap karte aur kuch nahi hota: 'Button kharab hai.' Button toh dikh raha tha. Phir chal kyun nahi raha tha? "+filler(30); s.frame.problem='Jo dikh raha hai woh kaam kyun nahi kar raha?';
assert(has(s,/reuses \d+% of its words from the hook/),'problem reuses most of the hook words');
s=base(); s.hook='Filter app mein tha, toh link mein kyun nahi? '+filler(30); s.frame.problem='Screen ki state ko share karne layak address kaise banayein?';
assert(!has(s,/frame\.problem/),'a general question in new words passes');
// Quick-check length cue (scripts/lib/quiz.js)
const {lengthBias,LENGTH_BIAS_MAX}=require('../scripts/lib/quiz');
const longQ={options:['Chhota','Yeh sahi jawab sabse lamba aur detail wala hai','Thoda'],answer:1};
const midQ={options:['Ek kaafi lamba galat jawab jo detail deta hai','Sahi jawab beech ka','Galat'],answer:1};
let lb=lengthBias([longQ,longQ,midQ]); assert(lb.longest===2&&lb.longestShare>LENGTH_BIAS_MAX,'length bias detected');
lb=lengthBias([longQ,midQ,midQ]); assert(lb.longest===1&&lb.longestShare<=LENGTH_BIAS_MAX,'balanced set passes');
console.log('story-lint tests: PASS (22 cases)');

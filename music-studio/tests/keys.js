/* Answer-key check for Music Studio. Run from the repo root:  node music-studio/tests/keys.js
   Generates thousands of questions for every room, level, band and question type and checks that each one
   has exactly one right answer, that the answer matches the picture, and that the explanations are true. */
const store={};
global.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};
global.window=global;global.AudioContext=function(){};/* so 'hear' questions are made */global.matchMedia=()=>({matches:false});global.document={readyState:'complete',querySelectorAll:()=>[],documentElement:{classList:{toggle(){}},dataset:{world:'music'}},addEventListener(){}};
require('../../shared/academy.js');require('../shared/sing.js');require('../shared/music.js');
const M=window.Music,R=M.ROOMS,fails=[];let n=0;
const bad=(msg,q)=>{if(fails.length<30)fails.push(msg+' :: '+JSON.stringify({id:q&&q.id,text:q&&q.text,ans:q&&q.ans}))};
const LINES={64:1,67:1,71:1,74:1,77:1},SPACES={65:1,69:1,72:1,76:1};
/* Staff: the drawing must put line notes on lines and space notes in spaces. */
for(const m of [60,62,64,65,67,69,71,72,74,76,77]){const svg=M.staff(m),cy=+/class="head [^"]*" cx="[\d.]+" cy="([\d.-]+)"/.exec(svg)[1];
  const onLine=[20,32,44,56,68].includes(cy);if(LINES[m]&&!onLine||SPACES[m]&&onLine)bad('staff position '+m+' y='+cy);
  if(m===60&&!/class="ledger" d="M[\d.]+ 80H/.test(svg))bad('middle C needs a ledger line');
  const said=M.SPOT[m];if(LINES[m]&&!/line/.test(said)||SPACES[m]&&!/space/.test(said))bad('words for '+m+': '+said)}
for(const band of ['rookie','pro'])for(const id of ['keys','notes','rhythm'])for(const lv of R[id].levels)for(const type of [...new Set(R[id].order.concat(R[id].playTypes||[]))])
 for(let i=0;i<4000;i++){const q=R[id].question(lv,{type,band,last:null});n++;
  if(q.answer==='keys'){const ws=[];for(let m=60;m<=72;m++)ws.push(m);const ok=ws.filter(q.ok);
    if(!ok.length||ok.some(m=>!M.isWhite(m)||M.letter(m)!==q.id)||ok.length!==q.rights.length)bad('keys find',q);
    if(!(lv.notes.includes(q.id)))bad('find outside level',q);continue}
  const vs=q.choices.map(c=>c.v);if(new Set(vs).size!==vs.length)bad('duplicate choices',q);
  if(vs.filter(v=>v===q.ans).length!==1)bad('answer not exactly once',q);
  if(band==='rookie'&&vs.length>4)bad('too many rookie choices',q);
  if(id==='keys'){if(M.letter(q.play)!==q.ans)bad('key name',q);if(!lv.notes.includes(q.ans))bad('outside level',q)}
  if(id==='notes'){if(!lv.notes.includes(q.id))bad('note outside level',q);
    if(type==='read'&&M.letter(q.id)!==q.ans)bad('read ans',q);
    if(type==='where'){if(+q.ans!==q.id)bad('where ans',q);const ls=vs.map(v=>M.letter(+v));if(ls.filter(l=>l===M.letter(q.id)).length!==1)bad('two choices with the asked letter',q)}}
  if(id==='rhythm'){const units=lv.units;
    if(type==='say'&&(!units.includes(q.ans)||!vs.every(v=>units.includes(v))))bad('say',q);
    if(type!=='say'){const bar=q.id.split(' '),beats=bar.reduce((s,u)=>s+M.U[u].beats,0);
      if(beats!==4)bad('bar is not 4 beats',q);if(!bar.every(u=>units.includes(u)))bad('unit outside level',q);
      if(type==='count'&&+q.ans!==bar.reduce((s,u)=>s+M.claps(u),0))bad('clap count',q);
      if(q.ear){vs.forEach(v=>{if(v.split(' ').reduce((s,u)=>s+M.U[u].beats,0)!==4)bad('choice not 4 beats',q)});
        const sig=vs.map(v=>M.onsets(v.split(' ')).map(o=>o.t).join(','));if(new Set(sig).size!==sig.length)bad('two rhythm choices sound the same',q)}}}}
/* Ear Games: every level, band and question type, with the sound on (listening) and off (looking). */
const E=R.ear,ALL=['up','down','same','diff'];
for(const sound of [true,false]){localStorage.setItem('music-sound',JSON.stringify(sound));
 for(const band of ['rookie','pro'])for(const lv of E.levels)for(const type of [...new Set(lv.order.concat(lv.playTypes))])
  for(let i=0;i<4000;i++){const q=E.question(lv,{type,band,last:null});n++;
   const vs=q.choices.map(c=>c.v);if(new Set(vs).size!==vs.length||!vs.every(v=>ALL.includes(v)))bad('ear choices',q);
   if(vs.filter(v=>v===q.ans).length!==1)bad('ear answer not exactly once',q);
   if(band==='rookie'&&vs.length>2)bad('rookies get 2 choices in Ear Games',q);
   if(!q.skill||!/^music\.ear\.(up|same|step|tune)$/.test(q.skill)||E.levelOfSkill(q.skill)>lv.n)bad('ear skill',q);
   if(sound===!!q.look)bad('listening vs looking',q);
   if(q.skill!==E.skillOf(q.id))bad('skill must match the question shown',q);
   if(sound&&(!q.ear||!q.replay))bad('a listening question must play something',q);
   if(q.tunes){const [t1,t2]=q.tunes,diff=t1.filter((m,j)=>m!==t2[j]).length;
     if(t1.length!==3||diff>1||(diff===0)!==(q.ans==='same'))bad('tune answer',q);
     if(diff&&Math.abs(t1.find((m,j)=>m!==t2[j])-t2.find((m,j)=>m!==t1[j]))<(band==='pro'?1:3))bad('tune change too small',q);
     if([...t1,...t2].some(m=>!M.isWhite(m)||m<60||m>72))bad('tune notes',q);continue}
   const [a,b]=q.notes,d=b-a;
   if(q.look){if(![a,b].every(m=>M.isWhite(m)&&m>=60&&m<=77))bad('staff notes must be white keys on the staff',q)}
   else if(a<60||a>76||b<60||b>76)bad('ear notes out of range',q);
   if(vs.includes('up')){const want=d>0?'up':d<0?'down':'same';if(q.ans!==want)bad('higher/lower answer',q);
     if(!vs.includes('same')&&d===0)bad('same note with no Same choice',q);
     if(!q.look){const s=Math.abs(d);if(type==='step'&&d&&(s>(band==='pro'?2:3)||s<(band==='pro'?1:2)))bad('tiny step size',q);
       if(type==='hl'&&d&&(s<(band==='pro'?3:5)||s>12))bad('big jump size',q)}}
   else{if(q.ans!==(d===0?'same':'diff'))bad('same/different answer',q);if(!q.look&&d&&Math.abs(d)<(band==='pro'?1:3))bad('different too close for the band',q)}}}
localStorage.removeItem('music-sound');
/* Coach's pick knows every Ear Games skill. */
for(const s of ['up','same','step','tune']){localStorage.setItem('music-miss',JSON.stringify({['music.ear.'+s]:3}));localStorage.setItem('music-unlock','true');
  const c=M.coach('ear');if(!c||c.room.id!=='ear'||!E.levels[c.n-1].tabs.includes(c.id))bad('coach for ear '+s)}
localStorage.removeItem('music-miss');localStorage.removeItem('music-unlock');
/* Play Along: practice questions, and the songs written down right. */
const P=R.play;
for(const band of ['rookie','pro'])for(const anyOctave of [true,false])for(const lv of P.levels)for(let i=0;i<3000;i++){const q=P.question(lv,{type:'find',band,last:null,anyOctave});n++;
  if(!lv.notes.includes(q.note)||M.letter(q.note)!==q.id||q.skill!==P.skillOf(q.id)||P.levelOfSkill(q.skill)>lv.n)bad('play note',q);
  const ws=[];for(let m=60;m<=72;m++)ws.push(m);const ok=ws.filter(q.ok);
  if(!q.ok(q.note)||ok.some(m=>M.letter(m)!==q.id||!M.isWhite(m))||(!anyOctave&&ok.length!==1)||ok.length!==q.rights.length)bad('play ok',q);
  if(q.ok(q.note+1)||q.ok(q.note-1))bad('play neighbour counted',q);
  if(!new Set(M.SONGS[lv.song].lines.flat()).has(q.note))bad('practice note not in the song',q)}
const song=k=>M.SONGS[k].lines.flat().map(M.letter).join(' ');
if(song('hcb')!=='E D C E D C C C C C D D D D E D C')bad('Hot Cross Buns notes');
if(song('mary')!=='E D C D E E E D D D E G G E D C D E E E E D D E D C')bad('Mary Had a Little Lamb notes');
if(song('ode')!=='E E F G G F E D C C D E E D D E E F G G F E D C C D E D C C')bad('Ode to Joy notes');
for(const lv of P.levels){const used=[...new Set(M.SONGS[lv.song].lines.flat())].sort((a,b)=>a-b);if(used.join()!==lv.notes.slice().sort((a,b)=>a-b).join())bad('level notes vs song '+lv.n);
  if(used.some(m=>!M.FINGER[m]))bad('song outside the C position '+lv.n)}
/* Sing Studio: every level, band and range gives a white note inside the child's comfy range, with the right game,
   skill, zone and hold time; and Coach's pick knows every singing skill. */
const SG=R.sing,Sg=window.Sing;
const ranges=[null,{lo:60,hi:69},{lo:55,hi:72},{lo:48,hi:62},{lo:64,hi:67},{lo:62,hi:65},{lo:43,hi:79},{lo:70,hi:84}];
for(const band of ['rookie','pro'])for(const range of ranges)for(const lv of SG.levels)for(const type of [...new Set(lv.order.concat(lv.playTypes))])
 for(let i=0;i<1500;i++){const q=SG.question(lv,{type,band,last:null,range,tol:Sg.tolFor(null,band)});n++;
  const r=range||Sg.DEFAULT;
  const kind=SG.kindOf(type);if(q.kind!==kind||q.skill!==SG.skillOf(type)||SG.levelOfSkill(q.skill)>lv.n||q.answer!=='custom'||q.band!==band)bad('sing skill or shape',q);
  if(kind==='slide'){if(q.shape!==type||q.target!==q.path.at(0)||q.replay.glide!==q.path.points||q.tol!==90)bad('slide question',q);continue}
  if(kind==='tune'||kind==='scale'){if(q.notes.join()!==q.replay.notes[0].join()||q.names.length!==q.notes.length||q.says.length!==q.notes.length||q.tol!==50||q.target!==q.notes[0])bad('row of notes',q);
    if(kind==='tune'&&q.names.some((x,j)=>x!==M.letter(q.notes[j])))bad('tune letters',q);
    if(kind==='scale'){const up={do:0,re:2,mi:4,fa:5,sol:7,la:9,ti:11};if(q.names.some((x,j)=>(q.notes[j]-q.notes[0])%12!==up[x]))bad('do re mi steps',q)}
    if(q.show&&!q.notes.every(M.isWhite))bad('a black key on the staff would read as the wrong note',q);continue}
  if(!M.isWhite(q.target)||M.letter(q.target)!==q.letter)bad('sing note',q);
  if(q.target<r.lo-2||q.target>r.hi+2)bad('sing note outside the range '+JSON.stringify(r),q);
  if(r.hi-r.lo>=6&&(q.target<=r.lo||q.target>=r.hi))bad('sing note on the edge of a wide range',q);
  if(q.kind!==type||q.skill!==SG.skillOf(type)||SG.levelOfSkill(q.skill)>lv.n)bad('sing skill',q);
  if(q.answer!=='custom'||!q.replay||q.replay.notes[0][0]!==q.target)bad('sing question shape',q);
  if(q.tol!==50||q.hold!==(band==='pro'?4:3)||q.band!==band)bad('sing zone or hold',q);
  if(lv.n===1&&type!=='match')bad('level 1 is Match My Note',q)}
for(const lv of SG.levels)for(const id of lv.tabs){const c=SG.learn(lv,id);if(!c.title||!c.text||!c.say||/undefined/.test(c.text+c.say))bad('sing learn '+id)}
for(const s of ['match','steady','slide','tune','scale']){localStorage.setItem('music-miss',JSON.stringify({['music.sing.'+s]:3}));localStorage.setItem('music-unlock','true');
  const c=M.coach('sing');if(!c||c.room.id!=='sing'||!SG.levels[c.n-1].tabs.includes(c.id)||/undefined/.test(c.what))bad('coach for sing '+s)}
localStorage.removeItem('music-miss');localStorage.removeItem('music-unlock');
/* The music facts the rooms rely on. */
const facts=[[M.U.q.beats===1&&M.claps('q')===1,'ta'],[M.U.ee.beats===1&&M.claps('ee')===2,'ti-ti'],[M.U.h.beats===2&&M.claps('h')===1,'ta-a'],[M.U.r.beats===1&&M.claps('r')===0,'shh'],
  [M.letter(60)==='C'&&M.letter(62)==='D'&&M.letter(77)==='F'&&!M.isWhite(61)&&M.isWhite(64)&&M.isWhite(65),'note names']];
facts.forEach(([ok,what])=>{if(!ok)bad('fact: '+what)});
console.log(`${n} questions checked. ${fails.length?fails.length+' problem(s):\n'+fails.join('\n'):'No problems.'}`);process.exit(fails.length?1:0);

/* Listening-engine check for Music Studio. Run from the repo root:  node music-studio/tests/listen.js
   Makes piano-like notes in memory (strong overtones, slightly stretched like real strings, fading away, with room
   hiss), feeds them to the Tracker in 30 ms steps like the page does, and checks what it hears. Then it checks the
   timing: how exactly a key press is timed, the timing check, and the steady-beat marks (shared/beat.js). */
const L=require('../shared/listen.js'),B=require('../shared/beat.js');
/* the songs, read from music.js itself (it needs a few stand-ins for the browser) */
const SONGS=(()=>{const g=global,none=()=>null;g.localStorage={getItem:none,setItem(){},removeItem(){}};g.window=g;g.matchMedia=()=>({matches:false});g.addEventListener=g.addEventListener||(()=>{});
  g.document={readyState:'complete',hidden:false,querySelectorAll:()=>[],documentElement:{classList:{toggle(){}},dataset:{world:'music'}},addEventListener(){}};
  require('../../shared/academy.js');require('../shared/sing.js');require('../shared/music.js');return g.Music.SONGS})();
const SR=48000,HOP=1440,WIN=2048,fails=[];let checks=0;
const ok=(c,msg)=>{checks++;if(!c&&fails.length<40)fails.push(msg)};
let seed=7;const rand=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
const hz=(m,cents=0)=>440*Math.pow(2,(m-69)/12+cents/1200);
/* A piano-ish note: 8 partials, stretched (inharmonicity), higher ones fade faster; 4 ms attack. */
/* off: when the key is let go (seconds after the strike); the damper then stops the string in about a tenth of a second.
   Leave it out for the sustain pedal (the note rings on). */
function piano(buf,start,f,dur,amp=.3,off){const B=.0004,A=[1,.9,.55,.4,.25,.18,.12,.08];
  for(let k=1;k<=8;k++){const fk=k*f*Math.sqrt(1+B*k*k);if(fk>SR/2.2)break;const tau=1.1/(1+.35*(k-1)),ph=rand()*6.28;
    for(let i=0;i<dur*SR&&start+i<buf.length;i++){const t=i/SR,env=Math.min(1,t/.004)*Math.exp(-t/tau)*(off!=null&&t>off?Math.exp(-(t-off)/.03):1);buf[start+i]+=amp*A[k-1]*env*Math.sin(6.2832*fk*t+ph)}}
  /* the knock of the hammer: a very short, bright noise */
  for(let i=0;i<SR*.012&&start+i<buf.length;i++)buf[start+i]+=amp*.25*(rand()*2-1)*Math.exp(-i/(SR*.003))}
function sine(buf,start,f0,f1,dur,amp=.2){let ph=0;for(let i=0;i<dur*SR&&start+i<buf.length;i++){const t=i/SR,f=f0+(f1-f0)*Math.min(1,t/(dur*.3))+3*Math.sin(6.28*5.5*t)*f0/440;
  ph+=6.2832*f/SR;buf[start+i]+=amp*Math.min(1,t/.05)*Math.sin(ph)}}
function hiss(buf,amp=.0015,from=0,to=buf.length){for(let i=from;i<to;i++)buf[i]+=amp*(rand()*2-1)}
/* Run a recording through a Tracker; returns the note events. */
function run(buf,o={}){const ev=[],tr=L.Tracker(Object.assign({onNote:e=>ev.push(e)},o.tracker));if(o.ref)tr.ref=o.ref;
  for(let end=WIN;end<=buf.length;end+=HOP){const t=end/SR;if(o.at)o.at(tr,t);tr.frame(buf.subarray(end-WIN,end),t,SR)}return ev}
const notes=ev=>ev.map(e=>e.note).join(' ');

/* 1. Every note from C3 to C6 on its own: heard once, the right note, close to in tune. */
for(let m=48;m<=84;m++){const b=new Float32Array(SR*2);hiss(b);piano(b,SR*.3|0,hz(m),1.6);const ev=run(b);
  ok(ev.length===1,`single ${L.noteName(m)}: ${ev.length} events (${notes(ev)})`);
  if(ev[0]){ok(ev[0].note===m,`single ${L.noteName(m)} heard as ${ev[0].name}`);ok(Math.abs(ev[0].cents)<=12,`single ${L.noteName(m)} off by ${ev[0].cents} cents`)}}

/* 2. YIN on its own: pure frames, many pitches, including the low and high ends. */
for(let m=45;m<=88;m+=1){const b=new Float32Array(WIN);piano(b,0,hz(m),WIN/SR,.3);const p=L.yin(b,SR);
  ok(p.hz>0&&Math.abs(1200*Math.log2(p.hz/hz(m)))<15,`yin ${L.noteName(m)}: ${p.hz.toFixed(1)} Hz`)}

/* 3. An out-of-tune piano (30 cents flat): heard as flat but still the right note; after tuning to its A, close to 0. */
{const b=new Float32Array(SR*3);hiss(b);piano(b,SR*.2|0,hz(69,-30),1.2);piano(b,SR*1.6|0,hz(64,-30),1.2);
  const ev=run(b);ok(notes(ev)==='69 64',`flat piano notes: ${notes(ev)}`);ok(ev.every(e=>Math.abs(e.cents+30)<=10),'flat piano cents '+ev.map(e=>e.cents));
  const c=L.centsFromA(ev[0].hz);ok(Math.abs(c+30)<=8,'tuning reads '+c);
  const ev2=run(b,{ref:L.refFor(c)});ok(ev2.every(e=>Math.abs(e.cents)<=8),'after tuning '+ev2.map(e=>e.cents));
  ok(L.match(ev[1].midi,64).ok,'30 cents flat is inside ±40')}
/* A piano 45 cents sharp would miss without tuning, and fits after it. */
{const b=new Float32Array(SR*1.5);hiss(b);piano(b,SR*.2|0,hz(60,45),1.2);const ev=run(b);
  ok(ev.length===1&&!L.match(ev[0].midi,60).ok,'45 cents sharp is outside ±40 untuned');
  const ev2=run(b,{ref:L.refFor(45)});ok(ev2.length===1&&L.match(ev2[0].midi,60).ok,'45 cents sharp fits once tuned')}

/* 4. Hot Cross Buns at a child's pace, with the repeated C C C C and D D D D (each one a new key press).
      Each key is held until just after the next one is pressed (a little overlap, like real fingers). */
const HCB=[64,62,60,64,62,60,60,60,60,60,62,62,62,62,64,62,60];
for(const gap of [.7,.55,.4]){const b=new Float32Array(SR*(HCB.length*gap+1.5));hiss(b);
  HCB.forEach((m,i)=>piano(b,SR*(.3+i*gap)|0,hz(m),1.5,.3,HCB[i+1]===m?gap-.1:gap+.06)); /* a key must come up before it can be played again */const ev=run(b);ok(notes(ev)===HCB.join(' '),`Hot Cross Buns (${gap} s a note) heard as ${notes(ev)}`);
  ok(ev.every(e=>Math.abs(e.cents)<=25),`Hot Cross Buns (${gap} s) cents ${ev.map(e=>e.cents)}`)}
/* Softer, and the keys let go early (staccato). */
{const song=[60,60,60,60,62,62,62,62],b=new Float32Array(SR*4);hiss(b);song.forEach((m,i)=>piano(b,SR*(.3+i*.35)|0,hz(m),1.5,.08,.2));
  const ev=run(b);ok(notes(ev)===song.join(' '),`quick soft repeats heard as ${notes(ev)}`)}
/* With the sustain pedal down the whole time: every note keeps ringing under the next one. */
{const song=[64,62,60,62,64,64,64],b=new Float32Array(SR*5);hiss(b);song.forEach((m,i)=>piano(b,SR*(.3+i*.6)|0,hz(m),2));
  const ev=run(b);ok(notes(ev)===song.join(' '),`whole song with the pedal heard as ${notes(ev)}`);ok(ev.every(e=>Math.abs(e.cents)<=40),`pedal cents ${ev.map(e=>e.cents)}`)}

/* 5. One long held note (3 s) counts once. */
{const b=new Float32Array(SR*4);hiss(b);piano(b,SR*.3|0,hz(67),3.5);const ev=run(b);ok(ev.length===1&&ev[0].note===67,`held note: ${notes(ev)}`)}

/* 6. Sustain pedal: C keeps ringing while E and then G are played. */
{const b=new Float32Array(SR*3);hiss(b);piano(b,SR*.3|0,hz(60),2.6);piano(b,SR*1|0,hz(64),1.9);piano(b,SR*1.7|0,hz(67),1.2);
  const ev=run(b);ok(notes(ev)==='60 64 67',`pedal: ${notes(ev)}`)}

/* 7. Room noise only, a hand clap and a door knock: no notes. */
{const b=new Float32Array(SR*3);hiss(b,.004);for(const at of [.8,1.9]){const s=SR*at|0;for(let i=0;i<SR*.05;i++)b[s+i]+=.5*(rand()*2-1)*Math.exp(-i/600)}
  const ev=run(b);ok(ev.length===0,`noise and claps gave ${notes(ev)}`)}

/* 8. Singing: a voice slides from C up to E without a new "strike", with vibrato: C, then E. */
{const b=new Float32Array(SR*3);hiss(b);sine(b,SR*.3|0,hz(60),hz(60),1,.15);sine(b,SR*1.3|0,hz(60),hz(64),1.5,.15);
  const ev=run(b);ok(notes(ev)==='60 64',`singing glide: ${notes(ev)}`)}

/* A child holding one sung note for 2 s, wobbling in loudness and pitch: still one note. */
{const b=new Float32Array(SR*3);hiss(b);sine(b,SR*.3|0,hz(67),hz(67),2,.15);for(let i=SR*.3|0;i<SR*2.3;i++)b[i]*=1+.25*Math.sin(6.28*4*i/SR);
  const ev=run(b);ok(notes(ev)==='67',`wobbly sung note: ${notes(ev)}`)}

/* 9. The app's own sound: while the app plays a note (quiet time), nothing counts, not even its fading tail.
      A real key press afterwards does. */
{const b=new Float32Array(SR*3.2);hiss(b);piano(b,SR*.3|0,hz(72),2.5);piano(b,SR*2.2|0,hz(64),.9);
  const ev=run(b,{at:(tr,t)=>{if(Math.abs(t-.3)<.02)tr.quiet(.9)}});ok(notes(ev)==='64',`app sound ignored: ${notes(ev)}`)}

/* 9b. Piano mode, as Play Along uses it (only key presses count, pitch worked out only when needed).
       Two notes ringing together (pedal or fingers left down) must give just the two notes, for many random starts. */
const PIANO={tracker:{glide:false,every:false}};
for(let sd=1;sd<=(+process.env.SEEDS||12);sd++){seed=sd*7919;
  for(const [a,b2,name] of [[60,64,'C then E'],[64,65,'E then F'],[60,67,'C then G'],[67,60,'G then C'],[62,60,'D then C']]){
    const b=new Float32Array(SR*3.5);hiss(b);piano(b,SR*.3|0,hz(a),3.2);piano(b,SR*.9|0,hz(b2),2.5);const ev=run(b,PIANO);
    ok(notes(ev)===a+' '+b2,`pedal ${name} (seed ${sd}): ${notes(ev)}`)}
  {const b=new Float32Array(SR*2.5);hiss(b);piano(b,SR*.3|0,hz(60),2,.3,.75);piano(b,SR*.9|0,hz(67),1.5,.3,1);const ev=run(b,PIANO);
    ok(notes(ev)==='60 67',`C then G, fingers overlapping 150 ms (seed ${sd}): ${notes(ev)}`)}
  {const b=new Float32Array(SR*3.5);hiss(b);for(let i=0;i<4;i++)piano(b,SR*(.3+i*.6)|0,hz(60),3-i*.6);const ev=run(b,PIANO);
    ok(notes(ev)==='60 60 60 60',`C C C C with the pedal (seed ${sd}): ${notes(ev)}`)}
  {const song=[64,64,65,67,67,65,64,62],b=new Float32Array(SR*6);hiss(b);song.forEach((m,i)=>piano(b,SR*(.3+i*.6)|0,hz(m),2.5));const ev=run(b,PIANO);
    ok(notes(ev)===song.join(' '),`Ode to Joy with the pedal (seed ${sd}): ${notes(ev)}`)}
  {const b=new Float32Array(SR*(HCB.length*.55+1.5));hiss(b);HCB.forEach((m,i)=>piano(b,SR*(.3+i*.55)|0,hz(m),1.5,.3,HCB[i+1]===m?.45:.61));
    const ev=run(b,PIANO);ok(notes(ev)===HCB.join(' '),`Hot Cross Buns in piano mode (seed ${sd}): ${notes(ev)}`)}}
/* Wait mode, matching as Play Along does (matchNote). With the pedal held all the way through Ode to Joy and every
   note left ringing at full length, each note must still match within ±40 cents; and a wrong key (F♯ for F) must
   still be heard as wrong. */
for(let sd=1;sd<=(+process.env.SEEDS||12);sd++){seed=sd*104729;
  const song=[64,64,65,67,67,65,64,62,60,60,62,64,64,62,62],b=new Float32Array(SR*(song.length*.6+3));hiss(b);song.forEach((m,i)=>piano(b,SR*(.3+i*.6)|0,hz(m),4));
  let i=0;
  /* the page moves on when the right note is heard; replay that here */
  const got=[],tr=L.Tracker({glide:false,every:false,onNote:e=>{if(i<song.length&&L.matchNote(e,song[i]).ok)i++;got.push(e)}});
  for(let end=WIN;end<=b.length;end+=HOP)tr.frame(b.subarray(end-WIN,end),end/SR,SR);
  ok(i===song.length&&got.length===song.length,`Ode to Joy, pedal held, wait mode (seed ${sd}): matched ${i} of ${song.length}; heard ${got.map(e=>e.name+(e.cents>0?'+':'')+e.cents+(e.ringing?'r':'')).join(' ')}`);
  const w=new Float32Array(SR*2.5);hiss(w);piano(w,SR*.3|0,hz(64),2.2);piano(w,SR*.9|0,hz(66),1.5);let k2=0;const g2=[];
  const t2=L.Tracker({glide:false,every:false,onNote:e=>{g2.push(e);if(L.matchNote(e,[64,65][k2]).ok)k2++}});
  for(let end=WIN;end<=w.length;end+=HOP)t2.frame(w.subarray(end-WIN,end),end/SR,SR);
  ok(g2.length===2&&g2[1].note===66&&k2===1,`F♯ played when F is wanted (seed ${sd}): ${g2.map(e=>e.name+' '+e.cents).join(', ')}`)}

/* A broken frame (NaN) doesn't stop listening. */
{const b=new Float32Array(SR*2);hiss(b);b[SR*.2|0]=NaN;b[(SR*.2|0)+1]=Infinity;piano(b,SR*.6|0,hz(64),1.2);const ev=run(b);ok(notes(ev)==='64',`after a broken frame: ${notes(ev)}`)}

/* 10. Matching: ±40 cents, and the right note in another octave only when asked. */
ok(L.matchNote({midi:64.55,ringing:true},64).ok&&!L.matchNote({midi:64.55,ringing:false},64).ok&&!L.matchNote({midi:64.65,ringing:true},64).ok&&L.match(64.39,64).ok&&!L.match(64.41,64).ok&&L.match(63.61,64).ok&&!L.match(63.59,64).ok,'±40 cents edges');
ok(!L.match(76,64).ok&&L.match(76,64,{anyOctave:true}).ok&&L.match(76,64,{anyOctave:true}).octave===1,'octave up');
ok(L.match(52.2,64,{anyOctave:true}).octave===-1&&!L.match(53,64,{anyOctave:true}).ok,'octave down, and F is not E in any octave');
ok(L.match(88,64,{anyOctave:true}).octave===2,'two octaves');
ok(Math.abs(L.centsFromA(880*Math.pow(2,20/1200))-20)<.01&&Math.abs(L.centsFromA(220*Math.pow(2,-35/1200))+35)<.01,'centsFromA');
ok(Math.abs(Math.abs(L.centsFromA(hz(68)))-100)<1e-6,'G♯ is 100 cents from A');

/* 11. Speed: one frame must take well under the 30 ms between frames. */
{const b=new Float32Array(WIN);piano(b,0,hz(48),WIN/SR);const t0=process.hrtime.bigint();for(let i=0;i<200;i++)L.yin(b,SR);
  const ms=Number(process.hrtime.bigint()-t0)/1e6/200;ok(ms<8,`yin takes ${ms.toFixed(2)} ms a frame`);console.log(`YIN: ${ms.toFixed(2)} ms a frame here.`)}

/* ---------- Keeping time: shared/beat.js ---------- */
const bell=sd=>{let s=0;for(let i=0;i<6;i++)s+=rand();return(s-3)*sd*1.414}; /* a random slip, about `sd` seconds */
const right=(h,m)=>L.matchNote(h,m).ok,ORDER=['rookie','pro'];
const judgeAt=(ph,hits,pace,o={})=>{const beat=60/pace.bpm;return B.judge(ph.notes.map(n=>({m:n.m,at:n.at*beat})),hits,Object.assign({win:pace.win,reach:pace.reach*beat,right},o))};
const say=r=>r.marks.map(k=>k.s||'?').join(' ')+(r.extras.length?` +${r.extras.length}`:'');
const at=(ph,pace,shift=0,sd=0)=>ph.notes.map(n=>({midi:n.m,note:n.m,t:n.at*60/pace.bpm+shift+(sd?bell(sd):0)})).sort((a,b)=>a.t-b.t);

/* 12. The time given to a key press: always the same small delay, whatever the note, the loudness, the pedal and where
       the press falls between two 30 ms looks. The steady beat depends on this. */
{const late=[];for(const m of [60,62,64,65,67])for(const amp of [.08,.3])for(const ring of [false,true])for(let k=0;k<6;k++){seed=m*97+k*31+amp*1000;
    const b=new Float32Array(SR*2.6),at=1+k*.005;hiss(b);if(ring)piano(b,SR*.3|0,hz(m===60?64:60),2.2,amp);piano(b,SR*at|0,hz(m),1.4,amp);
    const ev=run(b,PIANO).filter(e=>e.t>.9);ok(ev.length===1&&ev[0].note===m,`timing of ${L.noteName(m)}: heard ${notes(ev)}`);if(ev[0])late.push(ev[0].t-at)}
  const lo=Math.min(...late),hi=Math.max(...late);ok(lo>=0&&hi-lo<=.05,`key presses are timed ${(lo*1000).toFixed(0)} to ${(hi*1000).toFixed(0)} ms after they happen`);
  console.log(`A key press is timed ${(lo*1000).toFixed(0)} to ${(hi*1000).toFixed(0)} ms after it happens.`)}

/* 13. The songs in time: a length for every note, whole 4-beat bars, and no note held over a bar line. */
for(const id in SONGS){const S=SONGS[id],P=B.phrases(S),all=P.flatMap(p=>p.notes);
  ok(S.beats.length===S.lines.flat().length&&all.map(n=>n.m).join()===S.lines.flat().join(),`${id}: a beat for every note, all played once and in order`);
  ok(P.every(p=>p.beats===4||p.beats===8),`${id}: phrases of ${P.map(p=>p.beats)} beats`);
  ok(all.every(n=>n.at%4+n.beats<=4),`${id}: a note crosses a bar line`)}
ok(SONGS.hcb.beats.join()==='1,1,2,1,1,2,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,1,1,2','Hot Cross Buns rhythm');
ok(SONGS.ode.beats.slice(12,15).join()==='1.5,0.5,2'&&SONGS.ode.beats.slice(-3).join()==='1.5,0.5,2','Ode to Joy: long, short, long at the end of a line');

/* 14. The timing check: finds the delay of many devices from a child's uneven tapping; says no to tapping that isn't on
       the beat, too few notes, or none. */
{let worst=0;for(const d of [-.06,0,.03,.08,.15,.25,.35])for(let k=0;k<40;k++){seed=k*7919+Math.round((d+.1)*1e4)+11;const hits=Array.from({length:8},(_,i)=>100+i*.75+d+bell(.035));
    if(k%4===1)hits.splice(3,1);if(k%4===2)hits.push(100+4.4*.75);const r=B.check(hits,100,.75);ok(r.ok&&Math.abs(r.offset-d)<.045,`timing check, ${d*1000} ms device: ${JSON.stringify(r)}`);if(r.ok)worst=Math.max(worst,Math.abs(r.offset-d))}
  console.log(`The timing check is never more than ${(worst*1000).toFixed(0)} ms out.`);
  let fooled=0;for(let k=0;k<300;k++){seed=k*104729+5;if(B.check(Array.from({length:10},()=>100+rand()*6).sort((a,b)=>a-b),100,.75).ok)fooled++}ok(fooled<=6,`random tapping passed the timing check ${fooled} of 300 times`);
  ok(B.check([],100,.75).why==='few'&&B.check([100,100.75,101.5,102.2],100,.75).why==='few','too few notes');
  ok(!B.check(Array.from({length:16},(_,i)=>100+i*.375),100,.75).ok,'twice as fast is not on the beat');
  ok(!B.check(Array.from({length:8},(_,i)=>100+i*.6),100,.75).ok,'a different speed is not on the beat')}

/* 15. The marks, for every line of every song at both speeds. */
for(const band of ORDER){const pace=B.PACE[band],beat=60/pace.bpm;for(const id in SONGS)B.phrases(SONGS[id]).forEach((ph,pi)=>{const nm=`${id} line ${pi+1} (${band})`,N=ph.notes.length;
  const all=(r,s)=>r.marks.every(k=>k.s===s)&&!r.extras.length;let r;
  ok(all(r=judgeAt(ph,at(ph,pace),pace),'on'),`${nm} right on the beat: ${say(r)}`);
  for(const d of [-1,1]){ok(all(r=judgeAt(ph,at(ph,pace,d*(pace.win-.01)),pace),'on'),`${nm} just inside: ${say(r)}`);
    ok(all(r=judgeAt(ph,at(ph,pace,d*(pace.win+.02)),pace),d<0?'early':'late'),`${nm} just outside, ${d<0?'early':'late'}: ${say(r)}`)}
  for(let i=0;i<N;i++){const h=at(ph,pace);h[i].t+=pace.win+.03;r=judgeAt(ph,h,pace);ok(r.marks.every((k,j)=>k.s===(j===i?'late':'on')),`${nm} note ${i+1} late: ${say(r)}`);
    const w=at(ph,pace);w[i].midi=w[i].note=ph.notes[i].m+(ph.notes[i].m===67?-1:1);r=judgeAt(ph,w,pace);ok(r.marks.every((k,j)=>k.s===(j===i?'wrong':'on')),`${nm} note ${i+1} on another key: ${say(r)}`);
    const m=at(ph,pace);m.splice(i,1);r=judgeAt(ph,m,pace);ok(r.marks.every((k,j)=>k.s===(j===i?'missed':'on')),`${nm} note ${i+1} missed: ${say(r)}`);
    const x=at(ph,pace);x.push({midi:71,note:71,t:x[i].t+beat*.24});x.sort((a,b)=>a.t-b.t);r=judgeAt(ph,x,pace);ok(r.marks.every(k=>k.s==='on')&&r.extras.length===1,`${nm} an extra note after ${i+1}: ${say(r)}`)}
  /* while the line is still going, a note is never called missed before it could have been heard */
  const h=at(ph,pace),mid=ph.notes[1].at*beat+.05;r=judgeAt(ph,h.filter(x=>x.t<=mid),pace,{now:mid});ok(r.marks[0].s==='on'&&r.marks[1].s==='on'&&r.marks.slice(2).every(k=>k.s===''),`${nm} half-way: ${say(r)}`);
  ok(all(r=judgeAt(ph,[],pace),'missed'),`${nm} silence: ${say(r)}`)})}
/* a wrong key put right quickly counts as the right note, late, with one extra */
{const ph=B.phrases(SONGS.hcb)[0],p=B.PACE.rookie,h=at(ph,p);h.splice(1,1,{midi:65,note:65,t:1},{midi:62,note:62,t:1.3});const r=judgeAt(ph,h,p);ok(say(r)==='on late on +1',`put right quickly: ${say(r)}`)}

/* wrong keys played late are still shown as different keys, not as silence (found in review) */
for(const band of ORDER){const p=B.PACE[band],ph=B.phrases(SONGS.hcb)[0],r=judgeAt(ph,at(ph,p,.35*60/p.bpm).map(h=>({...h,midi:65,note:65})),p);ok(say(r)==='wrong wrong wrong',`wrong keys, late (${band}): ${say(r)}`)}

/* 16. Stars: good playing gets 3; one key over and over, random keys and hammering don't. */
for(const band of ORDER){const pace=B.PACE[band],beat=60/pace.bpm;for(const id in SONGS){const P=B.phrases(SONGS[id]),N=SONGS[id].beats.length,play=f=>B.total(P.map(ph=>judgeAt(ph,f(ph),pace)));
  let good=0,silly=0,hammer=0,one=0;const T=40;for(let k=0;k<T;k++){seed=k*7907+N;
    if(play(ph=>at(ph,pace,0,band==='pro'?.045:.06)).stars===3)good++;
    if(play(ph=>at(ph,pace,0,.05).map(h=>{const m=[60,62,64,65,67][Math.floor(rand()*5)];return{...h,midi:m,note:m}})).stars>1)silly++;
    if(play(ph=>Array.from({length:Math.ceil(ph.beats*beat/.2)},(_,i)=>{const m=[60,62,64,65,67][i%5];return{midi:m,note:m,t:i*.2}})).stars>1)hammer++;
    if(play(ph=>at(ph,pace,0,.05).map(h=>({...h,midi:64,note:64}))).stars>1)one++}
  ok(good>=T*.95,`${id} (${band}): a good player got 3 stars ${good} of ${T}`);ok(silly===0,`${id} (${band}): random keys got 2 stars or more ${silly} of ${T}`);
  ok(hammer===0,`${id} (${band}): running up and down the keys got 2 stars or more ${hammer} of ${T}`);ok(one===0,`${id} (${band}): one key all the time got 2 stars or more ${one} of ${T}`)}}
{const n=(...s)=>[{marks:s.map(x=>({s:x})),extras:[]}],on=k=>Array(k).fill('on');
  ok(B.total(n(...on(17),'late','late','late')).stars===3&&B.total(n(...on(8),'missed','missed')).stars===2&&B.total(n(...on(8),'missed','missed'),2).stars===3&&B.total(n('late','late','late')).stars===1,'stars and the Balloon');
  ok(B.total([{marks:[{s:'on'}],extras:[1,2,3,4,5,6]}]).stars===1,'extra notes take a little off')}

/* 17. All together: a piano, a device that hears late, the timing check, then whole songs played on the beat, early and
       late through the real engine. After the check, on the beat must be marked on time, on any device. */
/* With the pedal held right down, the engine sometimes misses a repeated note (see the lesson doc), so there 97 of
   100 notes is enough; without it, every single one must be right. */
let pn=0,pok=0,pex=0;const pbad=[];
for(const band of ORDER){const pace=B.PACE[band],beat=60/pace.bpm;for(const delay of [0,.06,.2])for(const pedal of [false,true]){seed=Math.round(delay*1e4)+(pedal?77:3)+pace.bpm;
  const hear=(ts,ms,len)=>{const b=new Float32Array(SR*(len+2.5)|0);hiss(b);ts.forEach((t,i)=>{const next=ts[i+1]-t;piano(b,SR*(.8+t)|0,hz(ms[i]),pedal?2.5:1.6,.3,pedal?undefined:ms[i+1]===ms[i]?Math.max(.12,next-.1):next+.05)});
    return run(b,PIANO).map(e=>({midi:e.midi,note:e.note,ringing:e.ringing,t:e.t-.8+delay}))}; /* the device reports every note `delay` seconds late */
  const c=B.check(hear(Array.from({length:8},(_,i)=>i*.75+bell(.02)),Array(8).fill(60),6).map(h=>h.t),0,.75);
  const nm=`${band}, ${delay*1000} ms device${pedal?', pedal':''}`;ok(c.ok&&Math.abs(c.offset-delay)<.06,`${nm}: timing check ${JSON.stringify(c)}`);if(!c.ok)continue;
  for(const id in SONGS){for(const [shift,want] of [[0,'on'],[-pace.win-.06,'early'],[pace.win+.06,'late']])B.phrases(SONGS[id]).forEach((ph,pi)=>{
      const ts=ph.notes.map(n=>n.at*beat+shift+bell(.012)),hs=hear(ts,ph.notes.map(n=>n.m),ph.beats*beat).map(h=>({...h,t:h.t-c.offset})),r=judgeAt(ph,hs,pace);
      if(!pedal)return ok(r.marks.every(k=>k.s===want)&&!r.extras.length,`${nm}: ${id} line ${pi+1} played ${want}: ${say(r)}`);
      const g=r.marks.filter(k=>k.s===want).length;pn+=r.marks.length;pok+=g;pex+=r.extras.length;if(g<r.marks.length||r.extras.length)pbad.push(`${nm}: ${id} line ${pi+1} ${want}: ${say(r)} heard ${hs.map(h=>L.noteName(h.note)+'@'+h.t.toFixed(2))}`)})}}}
ok(pok/pn>=.97&&pex<=pn*.02,`with the pedal: ${pok} of ${pn} notes right, ${pex} extra`);console.log(`With the pedal held down: ${pok} of ${pn} notes marked right, ${pex} extra.`);
if(process.env.SHOW)console.log(pbad.join('\n'));

console.log(`${checks} listening checks. ${fails.length?fails.length+' problem(s):\n'+fails.join('\n'):'No problems.'}`);process.exit(fails.length?1:0);

/* Sing Studio check. Run from the repo root:  node music-studio/tests/sing.js
   Makes children's (and grown-ups') singing voices in memory: a sung "ooo" with vibrato, a slow wobble, sliding into
   the note, breathy noise and room hiss. Each one goes through the real listening engine (shared/listen.js, set up
   as the Sing Studio page sets it: glides on, a pitch every frame) and then through the judging rules
   (shared/sing.js), 30 ms at a time like the page. It checks that in-tune singing passes, off-key singing doesn't,
   any octave counts, silence is "I didn't hear you" (not a wrong answer), and that the zone, range and note rules hold.
   SEEDS=20 tries more random voices. */
const L=require('../shared/listen.js'),S=require('../shared/sing.js');
const SR=48000,HOP=1440,WIN=2048,fails=[];let checks=0;
const ok=(c,msg)=>{checks++;if(!c&&fails.length<40)fails.push(msg)};
let seed=11;const rand=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
const hz=m=>440*Math.pow(2,(m-69)/12);
const SING={glide:true,every:true,minClarity:.8};

/* A sung vowel. midiAt(t): the pitch the singer aims at, t seconds after they start (fractional MIDI).
   o: vib (vibrato depth in cents, about 5.5 a second), wob (slow wander in cents), amp, breath (noise). */
function voice(buf,start,dur,midiAt,o={}){const vib=o.vib==null?25:o.vib,wob=o.wob==null?15:o.wob,amp=o.amp||.15,breath=o.breath==null?.02:o.breath;
  const A=[1,.5,.28,.12,.07,.04],ph=A.map(()=>rand()*6.28),w1=rand()*6.28,w2=rand()*6.28,vr=5+rand();let p=0;
  for(let i=0;i<dur*SR&&start+i<buf.length;i++){const t=i/SR;
    const c=vib*Math.sin(6.2832*vr*t)+wob*(.6*Math.sin(6.2832*.7*t+w1)+.4*Math.sin(6.2832*1.3*t+w2));
    const f=hz(midiAt(t)+c/100);p+=6.2832*f/SR;
    const env=Math.min(1,t/.06)*Math.min(1,(dur-t)/.08)*(1+.1*Math.sin(6.2832*3*t));
    let s=0;for(let k=0;k<A.length;k++)s+=A[k]*Math.sin((k+1)*p+ph[k]);
    buf[start+i]+=amp*env*(s+breath*(rand()*2-1))}}
function hiss(buf,amp=.0015){for(let i=0;i<buf.length;i++)buf[i]+=amp*(rand()*2-1)}
/* Feed a recording to a Tracker and the frames to a Judge (started at `from` seconds, as after the guide note). */
function judge(buf,q,from=0){const J=S.Judge(q),line=[];const tr=L.Tracker(Object.assign({},SING,{onFrame:f=>{
    if(f.t<from||J.done)return;const m=f.loud?f.midi:null;line.push(m);J.frame(m,f.t)}}));
  for(let end=WIN;end<=buf.length&&!J.done;end+=HOP)tr.frame(buf.subarray(end-WIN,end),end/SR,SR);
  /* the page keeps sending frames after the recording ends (silence), so finish the clock */
  let t=buf.length/SR;while(!J.done&&t<buf.length/SR+12){t+=.03;J.frame(null,t)}
  return Object.assign({},J.result,{line})}
const desc=r=>`ok=${r.ok} silent=${r.silent} dir=${r.dir} cents=${r.cents} oct=${r.octave} share=${r.share&&r.share.toFixed(2)} inZone=${r.inZone&&r.inZone.toFixed(2)}`;
const SEEDS=+process.env.SEEDS||4;

/* 1. The engine follows a sung voice frame by frame: every clear frame within 30 cents of the sung pitch
      (vibrato included), from a low grown-up note to a high child's note. */
for(const m of [48,55,60,64,67,72,76,79]){const b=new Float32Array(SR*2);hiss(b);voice(b,SR*.2|0,1.6,()=>m,{vib:0,wob:0});
  const got=[];const tr=L.Tracker(Object.assign({},SING,{onFrame:f=>{if(f.loud&&f.midi!=null&&f.t>.5&&f.t<1.6)got.push(f.midi)}}));
  for(let end=WIN;end<=b.length;end+=HOP)tr.frame(b.subarray(end-WIN,end),end/SR,SR);
  ok(got.length>25,`voice ${L.noteName(m)}: only ${got.length} clear frames`);
  ok(got.every(x=>Math.abs(x-m)<.3),`voice ${L.noteName(m)}: frames off by up to ${Math.round(Math.max(...got.map(x=>Math.abs(x-m)))*100)} cents`)}

/* 2. Match My Note and Steady Note, for many random voices. */
for(let sd=1;sd<=SEEDS;sd++){seed=sd*7919;
  for(const target of [60,62,65,67,69]){
    const sing=(midiAt,dur,o)=>{const b=new Float32Array(SR*(dur+1));hiss(b);voice(b,SR*.3|0,dur,midiAt,o);return b};
    /* in tune, with a child's vibrato and wobble: passes at the widest zone, for both games and both bands */
    for(const band of ['rookie','pro']){
      const r=judge(sing(()=>target,2.5),{kind:'match',target,tol:50,band});ok(r.ok&&!r.octave,`match in tune ${L.noteName(target)} ${band} (seed ${sd}): ${desc(r)}`);
      const hold=S.STEADY.hold[band],r2=judge(sing(()=>target,hold+1),{kind:'steady',target,tol:50,band});ok(r2.ok,`steady in tune ${L.noteName(target)} ${band} (seed ${sd}): ${desc(r2)}`)}
    /* a careful Pro with a small vibrato passes even at the narrowest zone (±25) */
    {const r=judge(sing(()=>target,5,{vib:12,wob:6}),{kind:'steady',target,tol:25,band:'pro'});ok(r.ok,`steady at ±25, small vibrato ${L.noteName(target)} (seed ${sd}): ${desc(r)}`)}
    /* sliding up into the note from 2 semitones below over 0.35 s (as children do): still passes both */
    {const slide=t=>target-2*Math.max(0,1-t/.35);
      const r=judge(sing(slide,2.5),{kind:'match',target,tol:50,band:'rookie'});ok(r.ok,`match sliding in ${L.noteName(target)} (seed ${sd}): ${desc(r)}`);
      const r2=judge(sing(slide,4),{kind:'steady',target,tol:50,band:'rookie'});ok(r2.ok,`steady sliding in ${L.noteName(target)} (seed ${sd}): ${desc(r2)}`)}
    /* any octave: a child singing a grown-up's note an octave up, and a grown-up singing a child's note an octave down */
    {const r=judge(sing(()=>target+12,2.5),{kind:'match',target,tol:50,band:'rookie'});ok(r.ok&&r.octave===1,`match an octave up ${L.noteName(target)} (seed ${sd}): ${desc(r)}`);
      const r2=judge(sing(()=>target-12,4),{kind:'steady',target,tol:50,band:'rookie'});ok(r2.ok&&r2.octave===-1,`steady an octave down ${L.noteName(target)} (seed ${sd}): ${desc(r2)}`)}
    /* a whole semitone sharp or flat (the next key): not a match, and the advice says which way */
    for(const off of [1,-1]){const r=judge(sing(()=>target+off,4.5),{kind:'match',target,tol:50,band:'rookie'});
      ok(!r.ok&&!r.silent&&r.dir===(off>0?'high':'low'),`match a semitone ${off>0?'sharp':'flat'} ${L.noteName(target)} (seed ${sd}): ${desc(r)}`);
      const r2=judge(sing(()=>target+off,4),{kind:'steady',target,tol:50,band:'rookie'});ok(!r2.ok&&r2.dir===(off>0?'high':'low'),`steady a semitone off ${L.noteName(target)} (seed ${sd}): ${desc(r2)}`)}
    /* 75 cents flat: outside even the widest zone */
    {const r=judge(sing(()=>target-.75,4.5,{vib:10,wob:5}),{kind:'match',target,tol:50,band:'rookie'});ok(!r.ok&&r.dir==='low',`match 75 cents flat ${L.noteName(target)} (seed ${sd}): ${desc(r)}`)}
    /* 35 cents sharp, steady: inside the wide zone, outside a Pro's narrow one */
    {const r=judge(sing(()=>target+.35,5,{vib:8,wob:4}),{kind:'steady',target,tol:50,band:'pro'});ok(r.ok,`steady 35 cents sharp at ±50 (seed ${sd}): ${desc(r)}`);
      const r2=judge(sing(()=>target+.35,5,{vib:8,wob:4}),{kind:'steady',target,tol:25,band:'pro'});ok(!r2.ok&&r2.dir==='high',`steady 35 cents sharp at ±25 (seed ${sd}): ${desc(r2)}`)}
    /* on the note for 1.2 s, then drifting 90 cents down: Match My Note already passed, Steady Note doesn't */
    {const drift=t=>t<1.2?target:target-.9*Math.min(1,(t-1.2)/.3);
      const r=judge(sing(drift,4),{kind:'match',target,tol:50,band:'rookie'});ok(r.ok,`match then drift (seed ${sd}): ${desc(r)}`);
      const r2=judge(sing(drift,4),{kind:'steady',target,tol:50,band:'rookie'});ok(!r2.ok&&r2.share<.5,`steady then drift (seed ${sd}): ${desc(r2)}`)}
    /* stopping after 1 second of a 3 second hold: not steady */
    {const r=judge(sing(()=>target,1),{kind:'steady',target,tol:50,band:'rookie'});ok(!r.ok&&!r.silent,`steady stopped early (seed ${sd}): ${desc(r)}`)}}}

/* 3. Silence, room hiss and a single cough: "I didn't hear you", never a wrong answer. */
for(const kind of ['match','steady']){
  const b=new Float32Array(SR*3);hiss(b,.004);const r=judge(b,{kind,target:64,tol:50,band:'rookie'});ok(r.silent&&!r.ok,`${kind} with only room noise: ${desc(r)}`);
  const c=new Float32Array(SR*3);hiss(c);for(let i=0;i<SR*.08;i++)c[SR+i]+=.4*(rand()*2-1)*Math.exp(-i/900);const r2=judge(c,{kind,target:64,tol:50,band:'rookie'});ok(r2.silent,`${kind} with a cough: ${desc(r2)}`)}

/* 4. The guide note isn't the child: the page leaves out frames while the app's note sounds (judging starts after it). */
{const b=new Float32Array(SR*4);hiss(b);
  for(let i=0;i<SR*1.3;i++){const t=i/SR;b[(SR*.2|0)+i]+=.3*Math.exp(-t/.5)*(Math.sin(6.2832*hz(64)*t)+.35*Math.sin(6.2832*2*hz(64)*t))}
  const r=judge(b,{kind:'match',target:64,tol:50,band:'rookie'},1.7);ok(r.silent,`only the guide note, nobody singing: ${desc(r)}`)}

/* 5. The rules themselves. */
ok(S.fold(76,64)===0&&S.fold(52.3,64).toFixed(2)==='0.30'&&Math.abs(S.fold(70,64))===6,'fold: octaves come off');
ok(S.fold(65,64)===1&&S.fold(63.5,64)===-.5&&S.octaveOf(88,64)===2&&S.octaveOf(51.6,64)===-1,'fold and octave');
ok(S.zone(.5,50)==='on'&&S.zone(.51,50)==='high'&&S.zone(-.51,50)==='low'&&S.zone(-.25,25)==='on'&&S.zone(.26,25)==='high','zone edges');
/* the zone: starts at ±50, narrows by 5 after each 2 right in a row, to ±35 (Rookies) or ±25 (Pros); a miss widens it */
{let s=null;const seen=[];for(let i=0;i<12;i++){s=S.nextTol(s,true,'rookie');seen.push(s.tol)}
  ok(seen.join()==='50,45,45,40,40,35,35,35,35,35,35,35','rookie zone narrows: '+seen);
  s=null;const p=[];for(let i=0;i<12;i++){s=S.nextTol(s,true,'pro');p.push(s.tol)}ok(p.join()==='50,45,45,40,40,35,35,30,30,25,25,25','pro zone narrows: '+p);
  const w=S.nextTol({tol:25,streak:1},false,'pro');ok(w.tol===30&&w.streak===0,'a miss widens the zone');
  ok(S.nextTol({tol:50,streak:0},false,'rookie').tol===50,'never wider than ±50');
  ok(S.tolFor({tol:25},'rookie')===35&&S.tolFor({tol:25},'pro')===25&&S.tolFor(null,'pro')===50,'tolFor clamps to the band')}
/* the range check */
ok(JSON.stringify(S.rangeFrom(58.8,70.2))==='{"lo":59,"hi":70}','range from two notes');
ok(JSON.stringify(S.rangeFrom(70.2,58.8))==='{"lo":59,"hi":70}','range, the notes the wrong way round');
ok(S.rangeFrom(64,65.4).error==='close'&&S.rangeFrom(20,60).error==='odd'&&S.rangeFrom(null,60).error==='odd'&&S.rangeFrom(NaN,60).error==='odd','range errors');
for(let lo=40;lo<=84;lo++)for(let hi=lo+3;hi<=Math.min(96,lo+30);hi++){const t=S.targets({lo,hi});
  ok(t.length>=2&&t.every(S.isWhite)&&t.every(m=>m>=lo-2&&m<=hi+2)&&Math.max(...t)-Math.min(...t)<=10,`targets for ${lo}-${hi}: ${t}`);
  if(hi-lo>=6)ok(t.every(m=>m>lo&&m<hi),`targets stay off the edges of ${lo}-${hi}: ${t}`);
  ok(t.includes(S.middle({lo,hi})),'middle note is a target')}
ok(S.targets(null).join()==='62,64,65,67'&&S.targets({lo:60,hi:61}).join()===S.targets(null).join(),'default notes: D to G, inside C to A');
/* collecting a held note: the middle of the hold, not the slide in or the fall at the end */
{const C=S.Collect(1.5);let t=0;for(let i=0;i<80&&!C.done;i++){t+=.03;C.add(i<6?55+i:i>60?50:60+(i%3-1)*.1,t)}ok(C.done&&Math.abs(C.value-60)<.15,'collect: '+C.value)}
/* stopping early in Steady Note gets "you stopped early", and a voice wobbling across ±6 semitones isn't "on it" */
{const J=S.Judge({kind:'steady',target:64,band:'rookie'});let t=0;for(;t<1.6;t+=.03)J.frame(64,t);while(!J.done){t+=.03;J.frame(null,t)}
  ok(!J.result.ok&&/stopped early/.test(S.advice(J.result,'E').text),'stopped-early advice: '+S.advice(J.result,'E').text);
  const K=S.Judge({kind:'match',target:64});t=0;for(let i=0;i<200&&!K.done;i++){t+=.03;K.frame(64+(i%2?5.9:-5.9),t)}ok(!K.result.ok&&K.result.dir!=='on','wobble across ±6: '+K.result.dir)}
/* the advice words */
ok(/low/.test(S.advice({dir:'low',cents:-120},'E').text)&&/up/.test(S.advice({dir:'low',cents:-120},'E').text)&&/down/.test(S.advice({dir:'high',cents:90},'E').text)&&/didn't hear/.test(S.advice({silent:true},'E').text),'advice');

console.log(`${checks} singing checks. ${fails.length?fails.length+' problem(s):\n'+fails.join('\n'):'No problems.'}`);process.exit(fails.length?1:0);

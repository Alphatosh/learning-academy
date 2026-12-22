/* Sing Studio check. Run from the repo root:  node music-studio/tests/sing.js
   Makes children's (and grown-ups') singing voices in memory: a sung "ooo" with vibrato, a slow wobble, sliding into
   the note, breathy noise and room hiss. Each one goes through the real listening engine (shared/listen.js, set up
   as the Sing Studio page sets it: glides on, a pitch every frame) and then through the judging rules
   (shared/sing.js), 30 ms at a time like the page. It checks that in-tune singing passes, off-key singing doesn't,
   any octave counts, slides and rows of notes are followed (not faked by holding or jumping), silence is "I didn't hear you" (not a wrong answer), and that the zone, range and note rules hold.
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

/* 6. Slide Up/Down, Echo Me and Sing the Scale: whole questions made the way the page makes them, sung by voices that
      do it right and voices that don't. A slide's line sets off once the voice is on its first note, so the singer
      here holds that note first (`wait`), then follows the ball `lag` seconds late, as people do. */
const RANGES=[null,{lo:57,hi:74},{lo:64,hi:67},{lo:70,hi:73},{lo:48,hi:62}];
const singIt=(midiAt,dur,o)=>{const b=new Float32Array(Math.ceil(SR*(dur+.8)));hiss(b);voice(b,SR*.3|0,dur,midiAt,o);return b};
/* The same singer without the sound: the pitch (with vibrato and wobble) goes straight to the judge, 30 ms at a time.
   Quick, so it is used for the many ways of getting it wrong; the right ways go through the real engine. */
const pitch=(midiAt,dur,q,o={})=>{const J=S.Judge(q),vib=o.vib==null?25:o.vib,wob=o.wob==null?15:o.wob,a=rand()*6,b=rand()*6;let t=0;
  while(!J.done&&t<30){t+=.03;const u=t-.3;const m=u<0||u>dur?null:midiAt(u);J.frame(m==null?null:m+(vib*Math.sin(34*u+a)+wob*Math.sin(5*u+b))/100,t)}return Object.assign({},J.result)};
const more=r=>`ok=${r.ok} why=${r.why} share=${r.share&&r.share.toFixed(2)} step=${r.step}/${r.total} cents=${r.cents} oct=${r.octave}`;
for(let sd=1;sd<=SEEDS*3;sd++)for(const band of ['rookie','pro']){seed=sd*104729+(band==='pro'?1:0);const range=RANGES[sd%RANGES.length],loud=sd<=SEEDS; /* loud: with sound, through the engine */
  for(const shape of ['up','down','siren']){const s=S.slideFor(range,shape,band),P=s.path,first=P.at(0),dur=P.dur+.8,tol=S.zoneFor('slide',50),who=`${shape} ${s.id} ${band} (seed ${sd})`;
    const Q={kind:'slide',path:P,tol,band},run=(f,o={},d=dur,t=tol)=>{const q=Object.assign({},Q,{tol:t});return loud?judge(singIt(f,d,o),q):pitch(f,d,q,o)},no=(f,d=dur)=>pitch(f,d,Q);
    const follow=(lag,add=0)=>t=>P.at(Math.max(0,t-.3-lag))+add; /* the ball sets off about 0.3 s after the voice */
    let r=run(follow(.15));ok(r.ok&&!r.octave,`follows 0.15 s late: ${who}: ${more(r)}`);
    r=run(follow(.15,12));ok(r.ok&&r.octave===1,`follows an octave up: ${who}: ${more(r)}`);
    r=run(follow(.15,-12));ok(r.ok&&r.octave===-1,`follows an octave down: ${who}: ${more(r)}`);
    r=run(follow(.1),{vib:12,wob:6},dur,S.zoneFor('slide',band==='pro'?25:35));ok(r.ok,`careful singer, narrowest zone: ${who}: ${more(r)}`);
    /* finding the first note from 3 semitones below is fine: the line waits */
    r=run(t=>t<.6?first-3+3*Math.max(0,(t-.3)/.3):P.at(Math.max(0,t-.95)),{},dur+.8);ok(r.ok,`slides into the first note: ${who}: ${more(r)}`);
    /* not a slide */
    r=no(()=>first,dur+1);ok(!r.ok&&r.why==='flat',`holds the first note: ${who}: ${more(r)}`);
    r=no(()=>(s.lo+s.hi)/2,dur+3);ok(!r.ok&&r.why==='flat',`holds the middle: ${who}: ${more(r)}`);
    /* jumping between the two end notes at the halfway point of each slope */
    r=no(t=>P.at(Math.max(0,t-.3))>(s.lo+s.hi)/2?s.hi:s.lo);ok(!r.ok&&r.why==='jump',`jumps: ${who}: ${more(r)}`);
    /* a semitone and a half flat or sharp all the way (the line sets off without them after 2.5 s) */
    for(const off of [-1.5,1.5]){r=no(t=>P.at(Math.max(0,t-2.5))+off,dur+3);ok(!r.ok&&r.dir===(off<0?'low':'high'),`off by ${off}: ${who}: ${more(r)}`)}
    /* the other way */
    r=no(t=>2*first-P.at(Math.max(0,t-.3)));ok(!r.ok&&r.why==='wrongway',`slides the wrong way: ${who}: ${more(r)}`);
    /* three times too fast is "too fast", not a jump; a rest in the middle isn't "stopped before the end" */
    if(shape!=='siren'){r=no(t=>P.at(t<.6?0:.3+(t-.6)*3));ok(r.ok||r.why!=='jump',`too fast: ${who}: ${more(r)}`)}
    r=no(t=>t>.8&&t<.8+P.dur*.6?null:P.at(Math.max(0,t-.3)));ok(!r.ok&&r.why==='gap',`a long rest in the middle: ${who}: ${more(r)}`);
    /* a stray "okay", then 4 seconds of thinking, then a good slide: the line waited */
    r=no(t=>t<.3?first-4:t<4?null:P.at(Math.max(0,t-4.3)),dur+4);ok(r.ok,`a stray sound first: ${who}: ${more(r)}`);
    /* stops a third of the way along */
    r=no(follow(.1),.3+P.dur/3);ok(!r.ok&&r.why==='stop',`stops early: ${who}: ${more(r)}`)}
  for(const kind of ['tune','scale3','scale5']){const s=kind==='tune'?S.tuneFor(range,band):S.scaleFor(range,kind,band),N=s.notes,k=kind==='tune'?'tune':'scale',who=`${kind} ${N} ${band} (seed ${sd})`;
    const run=(f,d,o={},t=50)=>{const q={kind:k,notes:N,tol:S.zoneFor(k,t),band};return loud?judge(singIt(f,d,o),q):pitch(f,d,q,o)},no=(f,d)=>pitch(f,d,{kind:k,notes:N,tol:50,band});
    /* half a second or so a note, gliding between them, as a child sings a tune back */
    const tune=(ns,len=.6,add=0)=>t=>{const i=Math.min(ns.length-1,Math.floor(t/len)),u=t-i*len;return(i&&u<.08?ns[i-1]+(ns[i]-ns[i-1])*u/.08:ns[i])+add};
    const L6=N.length*.6+.3;let r=run(tune(N),L6);ok(r.ok&&r.step===N.length,`sung back: ${who}: ${more(r)}`);
    r=run(tune(N,.6,12),L6);ok(r.ok&&r.octave===1,`sung back an octave up: ${who}: ${more(r)}`);
    r=run(tune(N,.9),N.length*.9,{vib:12,wob:6},25);ok(r.ok,`slower, at the narrowest zone: ${who}: ${more(r)}`);
    /* stays on the first note */
    r=no(()=>N[0],7);ok(!r.ok&&r.step===1&&r.why==='stay',`stays on note 1: ${who}: ${more(r)}`);
    /* sings only the first note, then stops */
    r=no(()=>N[0],.7);ok(!r.ok&&r.step===1&&r.why==='stop',`stops after note 1: ${who}: ${more(r)}`);
    /* everything a semitone and a bit flat or sharp from the start */
    for(const off of [-1.2,1.2]){r=no(()=>N[0]+off,6);ok(!r.ok&&r.step===0&&r.dir===(off<0?'low':'high'),`note 1 off by ${off}: ${who}: ${more(r)}`)}
    /* the last note is wrong and held: the notes before it still count, and the advice points the right way */
    const bad=N.slice(),e=N.length-1,way=N[e-1]<N[e]?1.5:-1.5;bad[e]+=way;r=no(tune(bad),N.length*.6+5);ok(!r.ok&&r.step===e&&r.dir===(way>0?'high':'low'),`last note off: ${who}: ${more(r)}`);
    /* out of order: last note first, and stopping there */
    if(kind==='tune'&&N[0]!==N[2]&&Math.abs(N[2]-N[1])>1){r=no(tune([N[2],N[1]]),1.4);ok(!r.ok,`wrong order: ${who}: ${more(r)}`)}
    /* a breath between two notes */
    if(loud){const b=new Float32Array(SR*(N.length*.8+2)|0);hiss(b);let at=.3;N.forEach((m,i)=>{voice(b,SR*at|0,.65,()=>m);at+=i===1?1.3:.7});
      const q=judge(b,{kind:k,notes:N,tol:50,band});ok(q.ok,`a breath in the middle: ${who}: ${more(q)}`)}}}
/* humming up and down past the notes, or singing any old notes, doesn't pass a tune or a scale (now and then is luck) */
for(const band of ['rookie','pro'])for(const kind of ['tune','scale3','scale5']){let hum=0,any=0;const n=400;seed=77;
  for(let i=0;i<n;i++){const s=kind==='tune'?S.tuneFor(null,band):S.scaleFor(null,kind,band),q={kind:kind==='tune'?'tune':'scale',notes:s.notes,tol:50,band},per=1.5+2.5*rand(),ph=rand()*6.28,ns=Array.from({length:60},()=>58+Math.floor(rand()*13));
    hum+=pitch(t=>64+5*Math.sin(6.2832*t/per+ph),30,q).ok;any+=pitch(t=>ns[Math.floor(t/.5)%60],30,q).ok}
  console.log(`  ${band} ${kind}: humming passes ${(hum/n*100).toFixed(1)}%, random notes ${(any/n*100).toFixed(1)}%`);
  ok(hum/n<.1,`${band} ${kind}: humming up and down passes ${hum} of ${n}`);ok(any/n<.2,`${band} ${kind}: random notes pass ${any} of ${n}`)}
/* the right tune sung too quickly: "hold each note a little longer"; one frame in the wrong octave changes nothing */
{const r=pitch(t=>[62,67,64][Math.min(2,Math.floor(t/.15))],.45,{kind:'tune',notes:[62,67,64],tol:50,band:'pro'},{vib:0,wob:0});ok(!r.ok&&r.why==='short','too quick: '+more(r));
  const J=S.Judge({kind:'tune',notes:[62,67,64],tol:50});let t=0;for(;t<.4;t+=.03)J.frame(62,t);J.frame(55,t+=.03);while(!J.done){t+=.03;J.frame(65.7,t)}ok(J.result.dir==='low'&&J.result.cents===-130,'one octave slip: '+more(J.result))}
for(const q of [{kind:'slide',path:S.slideFor(null,'up','rookie').path},{kind:'tune',notes:[62,65,64]},{kind:'scale',notes:[60,62,64]}]){
  const b=new Float32Array(SR*3);hiss(b,.004);let r=judge(b,Object.assign({tol:90},q));ok(r.silent&&!r.ok,`${q.kind} with only room noise: ${more(r)}`);
  const c=new Float32Array(SR*3);hiss(c);for(let i=0;i<SR*.08;i++)c[SR+i]+=.4*(rand()*2-1)*Math.exp(-i/900);r=judge(c,Object.assign({tol:90},q));ok(r.silent,`${q.kind} with a cough: ${more(r)}`)}
/* the moving target itself, and a voice left far behind reads as low, not as high in the next octave */
{const p=S.path([[0,60],[.3,60],[2.3,64],[2.6,64]]);ok(p.at(-1)===60&&p.at(.2)===60&&Math.abs(p.at(1.3)-62)<1e-9&&p.at(9)===64&&p.dur===2.6,'path');
  const J=S.Judge({kind:'slide',path:S.path([[0,60],[.3,60],[3.3,67],[3.6,67]]),tol:90});let t=0;while(!J.done){t+=.03;J.frame(60,t)}
  ok(J.last.dev===-7,'a voice 7 behind reads 7 low: '+J.last.dev);
  const K=S.Judge({kind:'tune',notes:[60,67,64],tol:50});t=0;for(;t<2;t+=.03)K.frame(60,t);ok(K.step===1&&K.last.dev===-7,'tune, same: '+K.last.dev)}
/* the questions, for every range: notes stay inside the comfy edges (2 past them at most, for a tiny range) */
for(let lo=40;lo<=84;lo++)for(let hi=lo+3;hi<=Math.min(96,lo+30);hi++)for(const band of ['rookie','pro']){const r={lo,hi},give=hi-lo>=8?0:2,inside=ms=>ms.every(m=>m>=lo-give&&m<=hi+give);
  for(const shape of ['up','down','siren']){const s=S.slideFor(r,shape,band),d=s.hi-s.lo,[a,b]=S.SLIDE.span[band];
    ok(d>=a&&d<=b&&inside([s.lo,s.hi]),`slide ${s.id} for ${lo}-${hi} ${band}`);
    ok(s.path.dur<=(shape==='siren'?(d>4&&band==='rookie'?7.2:6.7):4.5),`slide ${s.id} fits in a breath: ${s.path.dur}`);
    ok(shape==='down'?s.path.at(0)===s.hi&&s.path.at(99)===s.lo:s.path.at(0)===s.lo&&s.path.at(99)===(shape==='up'?s.hi:s.lo),`slide shape ${s.id}`)}
  const t=S.tuneFor(r,band).notes;ok(t.length===3&&t[0]!==t[1]&&t[1]!==t[2]&&t.every(S.isWhite)&&inside(t),`tune ${t} for ${lo}-${hi} ${band}`);
  for(const type of ['scale3','scale5']){const c=S.scaleFor(r,type,band);ok(inside(c.notes)&&c.notes.length===c.names.length&&c.names[0]==='do'&&c.notes.every((m,i)=>!i||[1,2].includes(Math.abs(m-c.notes[i-1]))),`scale ${c.notes} for ${lo}-${hi} ${band}`)}}
/* every kind of advice is a real sentence with nothing missing */
for(const why of ['stop','gap','flat','wrongway','jump','fast','low','high','loose'])for(const shape of ['up','down','siren']){const a=S.advice({kind:'slide',why},{shape});ok(a.text&&!/undefined|<|null/.test(a.say)&&!/undefined/.test(a.text),`slide advice ${why} ${shape}`)}
for(const why of ['stop','stay','short','low','high','loose'])for(const step of [0,1,2]){if(!step&&why==='stay')continue;const a=S.advice({kind:'tune',why,step,total:3,cents:90,dir:/low|high/.test(why)?why:null},{notes:[62,65,64],names:['D','F','E'],says:['D','F','E']});ok(!/undefined|<|null/.test(a.say)&&!/undefined/.test(a.text),`tune advice ${why} ${step}: ${a.say}`);
  if(why==='stay')ok(new RegExp(step===1?'higher':'lower').test(a.say),`stay advice direction: ${a.say}`)}

console.log(`${checks} singing checks. ${fails.length?fails.length+' problem(s):\n'+fails.join('\n'):'No problems.'}`);process.exit(fails.length?1:0);

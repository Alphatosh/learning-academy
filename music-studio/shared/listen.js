/* Music Studio listening engine (Stage 2): hears one note at a time from a real piano (or a voice).
   Everything happens inside this browser tab. Sound from the microphone is looked at a few milliseconds at a time
   to work out the pitch, then thrown away: it is never recorded, saved or sent anywhere.

   Parts:
   - yin(samples, sampleRate): the YIN pitch detector (de Cheveigné and Kawahara, 2002), a detector made for music.
     It is much less likely than a plain FFT peak to jump an octave on piano notes, whose overtones are strong.
   - Tracker: turns a stream of short frames into note events. A loudness gate ignores room noise, and a new note
     is only counted when a key is struck (the sound gets suddenly louder) or the pitch clearly moves to a new note
     and stays there (singing, or a new key while the pedal is down). A held note or the sustain pedal never counts twice.
   - match(midi, target, o): is a heard pitch the note we wanted? ±40 cents by default; o.anyOctave accepts the
     right note in another octave (for beginners, and because piano overtones can fool any detector).
   - Tuning: "tune to my piano" hears an A and shifts every note to match, so an out-of-tune piano still works.
   - Mic: start() asks for the microphone with echo cancellation, noise suppression and auto gain turned OFF
     (those are made for phone calls and damage music), and stop() turns it off again.
   Works in the browser (window.Listen) and in Node for the tests (module.exports). */
(function(){
const root=typeof window!=='undefined'?window:globalThis;
const log2=Math.log2;
const NAMES=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const noteName=m=>{const r=Math.round(m);return NAMES[((r%12)+12)%12]+(Math.floor(r/12)-1)};
const TOL=40; /* cents either side of a note: nearly half a semitone, so a slightly out-of-tune piano still counts */
const TOL_RINGING=60;

/* ---------- YIN ----------
   x: the newest samples (Float32Array, about 2048 of them). Returns {hz, clarity}: clarity is 1 for a perfectly
   steady pitch and near 0 for noise. hz is 0 when nothing clear was found. */
function yin(x,sr,o={}){const minHz=o.minHz||70,maxHz=o.maxHz||1400,th=o.threshold||.15;
  const tMax=Math.min(Math.floor(x.length/2),Math.ceil(sr/minHz)),tMin=Math.max(2,Math.floor(sr/maxHz)),W=x.length-tMax;
  const d=o.scratch&&o.scratch.length>tMax?o.scratch:new Float32Array(tMax+1);
  /* difference function, then the cumulative mean normalised difference d'(tau) */
  d[0]=1;let run=0;
  for(let tau=1;tau<=tMax;tau++){let s=0;for(let j=0;j<W;j++){const v=x[j]-x[j+tau];s+=v*v}run+=s;d[tau]=run>0?s*tau/run:1}
  /* the first dip under the threshold (then down to the bottom of that dip): the shortest period that fits well */
  /* If no dip is that deep (two notes ringing together), take the first dip under twice the threshold, never the
     deepest dip overall: that one is often a very low "note" that isn't being played at all. */
  let tau=-1;for(const lim of [th,th*2])if(tau<0)for(let t=tMin;t<tMax;t++)if(d[t]<lim){while(t+1<tMax&&d[t+1]<d[t])t++;tau=t;break}
  if(tau<0)return{hz:0,clarity:0}
  const ap=d[tau];if(ap>=.5)return{hz:0,clarity:Math.max(0,1-ap)};
  let b=tau;if(tau>1&&tau<tMax){const a=d[tau-1],c=d[tau+1],den=a+c-2*d[tau];if(den>0)b=tau+.5*(a-c)/den}
  return{hz:sr/b,clarity:1-ap}}

/* ---------- Matching ---------- */
/* midi: the heard pitch as a (fractional) MIDI number, already tuned. target: the wanted MIDI note. */
function match(midi,target,o={}){const tol=(o.tol==null?TOL:o.tol)/100;let d=midi-target;
  if(Math.abs(d)<=tol)return{ok:true,octave:0,cents:Math.round(d*100)};
  if(o.anyOctave){const k=Math.round(d/12),r=d-12*k;if(k&&Math.abs(r)<=tol)return{ok:true,octave:k,cents:Math.round(r*100)}}
  return{ok:false,octave:0,cents:Math.round(d*100),heard:Math.round(midi)}}
/* How far a heard A is from A = 440 Hz, in cents (−600 to 600, measured from the nearest A in any octave). */
function centsFromA(hz){const c=1200*log2(hz/440);return((c%1200)+1800)%1200-600}

/* ---------- Tracker ----------
   Feed it frames: tr.frame(samples, timeInSeconds, sampleRate). It calls o.onNote(event) once per new note:
   {midi (tuned, fractional), note (whole MIDI number), cents, hz, t, how:'strike'|'glide'} and o.onFrame(info) every frame. */
function Tracker(o={}){
  const T={ref:o.ref||440,quietUntil:0,onNote:o.onNote||null,onFrame:o.onFrame||null};
  /* o.glide:false for a piano: only key presses count, so two notes ringing together under the pedal can never
     make a note of their own. Keep glides on for singing. o.every:false works out the pitch only when needed
     (just after a key press), which saves a phone's battery; the grown-ups' page wants it every frame. */
  const rise=o.rise||1.45,minRms=o.minRms||.0025,minClarity=o.minClarity||.85,refractory=.12,minHz=o.minHz||70,
    glide=o.glide!==false,every=o.every!==false;
  let floor=minRms/2,hist=[],pending=null,curF=null,blocked=false,lastOn=-1,cand=null,candN=0,quiet=0,scratch=null;
  /* Ignore everything for a while (the app is playing a note or talking), then wait for a fresh key press. */
  T.quiet=sec=>{T.quietUntil=Math.max(T.quietUntil,T.now+sec)};T.now=0;
  T.reset=()=>{hist=[];pending=null;curF=null;cand=null;candN=0;blocked=false};
  function emit(m,t,hz,how,ringing=false){const e={midi:m,note:Math.round(m),cents:Math.round((m-Math.round(m))*100),hz,t,how,name:noteName(m),ringing};
    curF=m;if(T.onNote)T.onNote(e);return e}
  const hzOf=m=>T.ref*Math.pow(2,(m-69)/12);
  T.frame=function(x,t,sr){T.now=t;
    const n=Math.min(1024,x.length);let s=0,s2=0;for(let i=x.length-n;i<x.length;i++){s+=x[i]*x[i];const d=x[i]-x[i-1];s2+=d*d}
    const rms=Math.sqrt(s/n),hf=Math.sqrt(s2/n); /* hf: the bright part of the sound, which jumps when a hammer hits a string */
    /* one broken frame (NaN or Infinity) must not stop listening for good */
    if(!isFinite(rms)){const info={t,rms:0,gate:0,loud:false,hz:0,midi:null,clarity:0,busy:false,events:[]};if(T.onFrame)T.onFrame(info);return info}
    let min=Infinity,peak=0,hmin=Infinity,hpeak=0;for(const h of hist){const a=t-h.t;if(a<=.07){if(h.r<min)min=h.r;if(h.h<hmin)hmin=h.h}if(a>.07&&a<=.2){if(h.r>peak)peak=h.r;if(h.h>hpeak)hpeak=h.h}}
    hist.push({t,r:rms,h:hf});while(hist.length&&t-hist[0].t>.25)hist.shift();
    /* the noise floor follows quiet moments quickly and loud ones very slowly */
    floor=rms<floor?floor*.7+rms*.3:floor+(rms-floor)*.0004;if(!isFinite(floor))floor=minRms/2;
    const gate=Math.max(minRms,floor*3.2),loud=rms>=gate;
    const busy=t<T.quietUntil||!!(o.busy&&o.busy());
    /* a key press: the sound jumps up compared with the last 70 ms, and goes above where it was just before that
       (so two notes beating together under the pedal don't look like new presses) */
    /* Pressing the same key again while it still rings (pedal down) may hardly change the loudness, but the knock of
       the hammer makes the bright part of the sound jump, so that counts too. */
    const struck=loud&&min<Infinity&&t-lastOn>=refractory&&((rms>min*rise&&rms>peak*1.1)||(hf>hmin*1.6&&hf>hpeak*1.3));
    let p=null,mf=null;
    if(loud&&(every||pending||struck||(glide&&!blocked))){if(!scratch)scratch=new Float32Array(Math.ceil(sr/Math.min(70,minHz))+2);
      /* While another note is still ringing, two notes together can look like a much lower note that nobody
         played (C and G together repeat like a low C). So don't look far below the note that is ringing. */
      const lo=(pending||struck)&&curF!=null?Math.max(minHz,hzOf(curF-8)):minHz;
      p=yin(x,sr,{scratch,minHz:lo});
      /* Right after a key press the old note may still be ringing, so a less clear pitch is allowed then. */
      if(p.hz>0&&p.clarity>=(pending||struck?.6:minClarity))mf=69+12*log2(p.hz/T.ref)}
    const info={t,rms,gate,loud,hz:mf!=null?p.hz:0,midi:mf,clarity:p?p.clarity:0,busy,events:[]};
    if(!loud){if(++quiet>=3){curF=null;blocked=false;cand=null}}else quiet=0;
    if(busy){blocked=true;pending=null;cand=null;if(T.onFrame)T.onFrame(info);return info}
    if(struck){lastOn=t;pending={t,ps:[],before:curF};blocked=false;cand=null;candN=0}
    if(pending){if(mf!=null)pending.ps.push({m:mf,c:p.clarity});const ps=pending.ps,k=ps.length,age=t-pending.t;
      /* Wait until three clear frames in a row agree, so the clang of the hammer, the end of the last note or a
         voice sliding in isn't taken as the note. If the old note is still ringing, take less clear frames
         after a fifth of a second. */
      const agree=(n,c,w,end)=>{if(end<n)return null;const l=ps.slice(end-n,end);if(l.some(x=>x.c<c))return null;const ms=l.map(x=>x.m);
        return Math.max(...ms)-Math.min(...ms)<w?ms.reduce((a,b)=>a+b)/n:null};
      let m=agree(3,minClarity,.3,k);
      /* later on, any three frames in a row that agree will do (one odd frame in between doesn't spoil it) */
      if(m==null&&age>=.2)for(let e=k;e>=3&&m==null;e--)m=agree(3,.6,.3,e);
      /* ringing: another note was still sounding when this key was pressed (pedal, or a finger left down).
         The two together can pull the reading up to about half a semitone, so matching allows more for it. */
      if(m!=null){info.events.push(emit(m,pending.t,hzOf(m),'strike',pending.before!=null));pending=null}
      else if(age>.5)pending=null}
    else if(glide&&mf!=null&&!blocked){
      /* a new pitch without a new key press (singing): it must move and stay put for 6 frames (about 0.2 s) */
      if(curF==null||Math.abs(mf-curF)>=.75){if(cand!=null&&Math.abs(mf-cand)<.35){candN++;cand+=(mf-cand)/candN}else{cand=mf;candN=1}
        if(candN>=6){info.events.push(emit(cand,t,hzOf(cand),'glide'));cand=null;candN=0}}
      else{cand=null;candN=0}}
    if(T.onFrame)T.onFrame(info);return info};
  return T}

/* ---------- The microphone (browser only) ---------- */
const TUNE_KEY='academy-music-tune'; /* saved per device (it belongs to the piano, not to a player) */
const store={get(){try{const v=+localStorage.getItem(TUNE_KEY);return isFinite(v)?v:0}catch(e){return 0}},
  set(c){try{c?localStorage.setItem(TUNE_KEY,String(c)):localStorage.removeItem(TUNE_KEY)}catch(e){}}};
const refFor=c=>440*Math.pow(2,c/1200);

function Mic(){
  /* opts: Tracker options. Play Along uses {glide:false, every:false} (a piano: key presses only); Sing Studio
     uses {glide:true, every:true, minClarity:.8, useTune:false} (a pitch every frame for the live voice line). */
  const M={on:false,error:'',settings:null,tracker:null,listeners:new Set(),frames:new Set(),tune:0,opts:{}};
  let stream=null,ctx=null,an=null,buf=null,timer=0,gen=0,starting=null;
  M.tune=store.get();
  /* Why listening can't work here, or '' if it can. */
  M.problem=()=>{if(typeof navigator==='undefined')return 'nomic';
    if(typeof isSecureContext!=='undefined'&&!isSecureContext)return 'insecure';
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return 'nomic';
    if(!(root.AudioContext||root.webkitAudioContext))return 'noaudio';return ''};
  M.onNote=f=>{M.listeners.add(f);return()=>M.listeners.delete(f)};
  M.onFrame=f=>{M.frames.add(f);return()=>M.frames.delete(f)};
  /* opts.useTune:false (Sing Studio): a voice copies the app's own guide note, which is always at A = 440 Hz,
     so the piano's tuning offset is left out there. */
  const refNow=()=>M.opts.useTune===false?440:refFor(M.tune);
  M.setTune=c=>{M.tune=Math.round(c)||0;store.set(M.tune);if(M.tracker)M.tracker.ref=refNow()};
  M.quiet=sec=>{if(M.tracker)M.tracker.quiet(sec)};
  M.busy=()=>false; /* the page can say when the app itself is making sound */
  /* Start listening. Safe to call twice (the second call waits for the first), and safe to stop() while the
     browser is still asking for permission: the mic is then turned straight off again. */
  M.start=function(){if(M.on)return Promise.resolve(true);if(!starting)starting=begin().finally(()=>{starting=null});return starting};
  async function begin(){const my=++gen;M.error=M.problem();if(M.error)return false;
    const gone=()=>my!==gen||(typeof document!=='undefined'&&document.hidden);
    let st;
    try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}})}
    catch(e){const n=e&&e.name;M.error=n==='NotAllowedError'||n==='SecurityError'?'denied':n==='NotFoundError'||n==='OverconstrainedError'?'nomic':n==='NotReadableError'||n==='AbortError'?'inuse':'failed';fire('state');return false}
    if(gone()){st.getTracks().forEach(t=>t.stop());return false}
    stream=st;
    try{const C=root.AudioContext||root.webkitAudioContext;ctx=new C();if(ctx.state==='suspended')await ctx.resume();
      if(gone()){M.stop();return false}
      const src=ctx.createMediaStreamSource(stream);an=ctx.createAnalyser();
      /* about 43 ms of sound at 48 kHz; twice as many samples at 88.2 kHz and above, so low notes still fit */
      an.fftSize=ctx.sampleRate>60000?4096:2048;an.smoothingTimeConstant=0;src.connect(an);
      /* some browsers only run a node that leads to the speakers: send it there at zero volume */
      const mute=ctx.createGain();mute.gain.value=0;an.connect(mute);mute.connect(ctx.destination);
      buf=new Float32Array(an.fftSize)}
    catch(e){M.stop();M.error='failed';fire('state');return false}
    const tr=stream.getAudioTracks()[0];M.settings=tr&&tr.getSettings?tr.getSettings():null;M.label=tr?tr.label:'';
    if(tr)tr.addEventListener('ended',()=>{M.stop();M.error='ended';fire('state')});
    M.tracker=Tracker(Object.assign({},M.opts,{ref:refNow(),busy:()=>M.busy(),
      onNote:e=>{M.listeners.forEach(f=>{try{f(e)}catch(err){console.error(err)}})},
      onFrame:f=>{M.frames.forEach(g=>{try{g(f)}catch(err){console.error(err)}})}}));
    M.sampleRate=ctx.sampleRate;M.on=true;M.error='';
    timer=setInterval(()=>{if(!an)return;an.getFloatTimeDomainData(buf);M.tracker.frame(buf,performance.now()/1000,ctx.sampleRate)},30);
    fire('state');return true}
  M.stop=function(){gen++;clearInterval(timer);timer=0;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;
    if(ctx)try{ctx.close()}catch(e){}ctx=null;an=null;M.tracker=null;const was=M.on;M.on=false;if(was)fire('state')};
  function fire(k){if(typeof document!=='undefined')document.dispatchEvent(new CustomEvent('listen-'+k,{detail:M}))}
  /* Turn the mic off when the page is hidden or closed: nothing listens in the background. */
  if(typeof addEventListener!=='undefined'){addEventListener('pagehide',()=>M.stop());
    if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(document.hidden)M.stop()})}
  /* Tune to my piano: listen for `count` A notes and set the tuning to their middle value. Calls back with
     {ok, cents} when done, {wrong:true, name} for a note that isn't an A, and {progress:k} after each A. */
  M.tuneToA=function(cb,count=3){const got=[];const off=M.onNote(e=>{const c=centsFromA(e.hz);
      if(Math.abs(c)>80){cb({wrong:true,name:noteName(69+12*log2(e.hz/440))});return}
      got.push(c);cb({progress:got.length,of:count,cents:Math.round(c)});
      if(got.length>=count){off();const s=got.slice().sort((a,b)=>a-b),med=s[Math.floor(s.length/2)];M.setTune(med);cb({ok:true,cents:M.tune})}});
    return off};
  return M}

/* Match a heard note event: ±40 cents, or ±60 when another note was still ringing (still far from the next key, 100 cents away). */
const matchNote=(e,target,o={})=>match(e.midi,target,Object.assign({tol:e.ringing?TOL_RINGING:TOL},o));
const api={yin,Tracker,match,matchNote,centsFromA,noteName,TOL,TOL_RINGING,refFor};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(typeof window!=='undefined'){api.mic=Mic();window.Listen=api}
})();

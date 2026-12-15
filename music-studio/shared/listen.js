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
  const rise=o.rise||1.45,minRms=o.minRms||.0025,minClarity=o.minClarity||.85,refractory=.12;
  let floor=minRms/2,hist=[],pending=null,curF=null,blocked=false,lastOn=-1,cand=null,candN=0,quiet=0,scratch=null;
  /* Ignore everything for a while (the app is playing a note or talking), then wait for a fresh key press. */
  T.quiet=sec=>{T.quietUntil=Math.max(T.quietUntil,T.now+sec)};T.now=0;
  T.reset=()=>{hist=[];pending=null;curF=null;cand=null;candN=0;blocked=false};
  function emit(m,t,hz,how){const e={midi:m,note:Math.round(m),cents:Math.round((m-Math.round(m))*100),hz,t,how,name:noteName(m)};
    curF=m;if(T.onNote)T.onNote(e);return e}
  T.frame=function(x,t,sr){T.now=t;
    const n=Math.min(1024,x.length);let s=0;for(let i=x.length-n;i<x.length;i++)s+=x[i]*x[i];const rms=Math.sqrt(s/n);
    let min=Infinity;for(const h of hist)if(t-h.t<=.07&&h.r<min)min=h.r;
    hist.push({t,r:rms});while(hist.length&&t-hist[0].t>.25)hist.shift();
    /* the noise floor follows quiet moments quickly and loud ones very slowly */
    floor=rms<floor?floor*.7+rms*.3:floor+(rms-floor)*.0004;
    const gate=Math.max(minRms,floor*3.2),loud=rms>=gate;
    const busy=t<T.quietUntil||!!(o.busy&&o.busy());
    let p=null,mf=null;
    /* Right after a key press the old note may still be ringing, so a less clear pitch is allowed then. */
    if(loud){if(!scratch)scratch=new Float32Array(Math.ceil(sr/70)+2);p=yin(x,sr,{scratch});
      if(p.hz>0&&p.clarity>=(pending||(rms>min*rise&&t-lastOn>=refractory)?.7:minClarity))mf=69+12*log2(p.hz/T.ref)}
    const info={t,rms,gate,loud,hz:mf!=null?p.hz:0,midi:mf,clarity:p?p.clarity:0,busy,events:[]};
    if(!loud){if(++quiet>=3){curF=null;blocked=false;cand=null}}else quiet=0;
    if(busy){blocked=true;pending=null;cand=null;if(T.onFrame)T.onFrame(info);return info}
    /* a key press: the sound jumps up compared with the last 70 ms */
    if(loud&&min<Infinity&&rms>min*rise&&t-lastOn>=refractory){lastOn=t;pending={t,ps:[]};blocked=false;cand=null;candN=0}
    if(pending){if(mf!=null)pending.ps.push({m:mf,c:p.clarity});const ps=pending.ps,k=ps.length,age=t-pending.t;
      /* Wait until three clear frames in a row agree, so the clang of the hammer, the end of the last note or a
         voice sliding in isn't taken as the note. If the old note is still ringing, take less clear frames
         after a quarter of a second. */
      const agree=(n,c,w)=>{if(k<n)return null;const l=ps.slice(-n);if(l.some(x=>x.c<c))return null;const ms=l.map(x=>x.m);
        return Math.max(...ms)-Math.min(...ms)<w?ms.reduce((a,b)=>a+b)/n:null};
      const m=agree(3,minClarity,.3)??(age>=.25?agree(3,.7,.3):null);
      if(m!=null){info.events.push(emit(m,pending.t,T.ref*Math.pow(2,(m-69)/12),'strike'));pending=null}
      else if(age>.5)pending=null}
    else if(mf!=null&&!blocked){
      /* a new pitch without a new key press (singing, or the pedal is down): it must move and stay put for 6 frames (about 0.2 s) */
      if(curF==null||Math.abs(mf-curF)>=.75){if(cand!=null&&Math.abs(mf-cand)<.35){candN++;cand+=(mf-cand)/candN}else{cand=mf;candN=1}
        if(candN>=6){info.events.push(emit(cand,t,T.ref*Math.pow(2,(cand-69)/12),'glide'));cand=null;candN=0}}
      else{cand=null;candN=0}}
    if(T.onFrame)T.onFrame(info);return info};
  return T}

/* ---------- The microphone (browser only) ---------- */
const TUNE_KEY='academy-music-tune'; /* saved per device (it belongs to the piano, not to a player) */
const store={get(){try{const v=+localStorage.getItem(TUNE_KEY);return isFinite(v)?v:0}catch(e){return 0}},
  set(c){try{c?localStorage.setItem(TUNE_KEY,String(c)):localStorage.removeItem(TUNE_KEY)}catch(e){}}};
const refFor=c=>440*Math.pow(2,c/1200);

function Mic(){
  const M={on:false,error:'',settings:null,tracker:null,listeners:new Set(),frames:new Set(),tune:0};
  let stream=null,ctx=null,an=null,buf=null,timer=0;
  M.tune=store.get();
  /* Why listening can't work here, or '' if it can. */
  M.problem=()=>{if(typeof navigator==='undefined')return 'nomic';
    if(typeof isSecureContext!=='undefined'&&!isSecureContext)return 'insecure';
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return 'nomic';
    if(!(root.AudioContext||root.webkitAudioContext))return 'noaudio';return ''};
  M.onNote=f=>{M.listeners.add(f);return()=>M.listeners.delete(f)};
  M.onFrame=f=>{M.frames.add(f);return()=>M.frames.delete(f)};
  M.setTune=c=>{M.tune=Math.round(c)||0;store.set(M.tune);if(M.tracker)M.tracker.ref=refFor(M.tune)};
  M.quiet=sec=>{if(M.tracker)M.tracker.quiet(sec)};
  M.busy=()=>false; /* the page can say when the app itself is making sound */
  M.start=async function(){if(M.on)return true;M.error=M.problem();if(M.error)return false;
    try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}})}
    catch(e){M.error=e&&(e.name==='NotAllowedError'||e.name==='SecurityError')?'denied':e&&e.name==='NotFoundError'?'nomic':'failed';return false}
    try{const C=root.AudioContext||root.webkitAudioContext;ctx=new C();if(ctx.state==='suspended')await ctx.resume();
      const src=ctx.createMediaStreamSource(stream);an=ctx.createAnalyser();an.fftSize=2048;an.smoothingTimeConstant=0;src.connect(an);
      /* some browsers only run a node that leads to the speakers: send it there at zero volume */
      const mute=ctx.createGain();mute.gain.value=0;an.connect(mute);mute.connect(ctx.destination);
      buf=new Float32Array(an.fftSize)}
    catch(e){M.stop();M.error='failed';return false}
    const tr=stream.getAudioTracks()[0];M.settings=tr&&tr.getSettings?tr.getSettings():null;M.label=tr?tr.label:'';
    if(tr)tr.addEventListener('ended',()=>{M.stop();M.error='ended';fire('state')});
    M.tracker=Tracker({ref:refFor(M.tune),busy:()=>M.busy(),
      onNote:e=>{M.listeners.forEach(f=>{try{f(e)}catch(err){console.error(err)}})},
      onFrame:f=>{M.frames.forEach(g=>{try{g(f)}catch(err){console.error(err)}})}});
    M.sampleRate=ctx.sampleRate;M.on=true;
    timer=setInterval(()=>{if(!an)return;an.getFloatTimeDomainData(buf);M.tracker.frame(buf,performance.now()/1000,ctx.sampleRate)},30);
    fire('state');return true};
  M.stop=function(){clearInterval(timer);timer=0;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;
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

const api={yin,Tracker,match,centsFromA,noteName,TOL,refFor};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(typeof window!=='undefined'){api.mic=Mic();window.Listen=api}
})();

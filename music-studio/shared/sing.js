/* Sing Studio rules (Stage 3): how a child's sung pitch is judged. No microphone or drawing code here, so the
   tests run it in Node. The page feeds it one pitch per frame from the listening engine (shared/listen.js,
   glides on, pitch every frame). The voice itself never reaches this file: only a number for "how high" each
   30 ms, which is thrown away when the question ends. Nothing is recorded, saved or sent.

   Kids' voices wobble, slide into notes and sit in different ranges, so:
   - fold(): any octave counts. A child singing a grown-up's note an octave higher is right.
   - Tolerance starts wide (±50 cents: a zone one semitone wide, "about a half note") and narrows a little after
     each 2 right answers in a row, down to ±35 for Rookies and ±25 for Pros. A miss widens it again.
   - Match My Note passes when the voice has been in the zone for half a second in total.
   - Steady Note gives the voice 0.4 s to slide in, then passes when it was in the zone for "most of the time"
     (55% for Rookies, 70% for Pros) of a 3 s (Rookies) or 4 s (Pros) hold.
   - The range check ("sing your lowest and highest comfy note") moves the notes into the child's own range.
   Works in the browser (window.Sing) and in Node (module.exports). */
(function(){
const TOL={start:50,max:50,min:{rookie:35,pro:25},step:5,streak:2};
const MATCH={need:.5,afterStart:4,wait:8};       /* seconds: in the zone; time after the voice starts; waiting for a voice */
const STEADY={grace:.4,hold:{rookie:3,pro:4},need:{rookie:.55,pro:.7},wait:8};
const DEFAULT={lo:60,hi:69};                       /* C4 to A4: comfy for most children */
const WHITE=[0,2,4,5,7,9,11],isWhite=m=>WHITE.includes(((m%12)+12)%12);

/* How far a sung pitch is from the target, in semitones, with whole octaves taken off (−6 to 6). */
const fold=(midi,target)=>{const d=midi-target;return d-12*Math.round(d/12)};
const octaveOf=(midi,target)=>Math.round((midi-target)/12);
/* 'on', 'low' or 'high' for a folded distance (semitones) and a tolerance (cents either side). */
const zone=(dev,tol)=>Math.abs(dev*100)<=tol?'on':dev<0?'low':'high';
const median=a=>{if(!a.length)return null;const s=a.slice().sort((x,y)=>x-y),h=s.length>>1;return s.length%2?s[h]:(s[h-1]+s[h])/2};

/* Tolerance for this player: state {tol, streak} saved per player. */
const tolFor=(s,band)=>Math.min(TOL.max,Math.max(TOL.min[band]||TOL.min.rookie,(s&&s.tol)||TOL.start));
function nextTol(s,ok,band){const min=TOL.min[band]||TOL.min.rookie;const n={tol:tolFor(s,band),streak:(s&&s.streak)||0};
  if(ok){n.streak++;if(n.streak>=TOL.streak){n.tol=Math.max(min,n.tol-TOL.step);n.streak=0}}
  else{n.streak=0;n.tol=Math.min(TOL.max,n.tol+TOL.step)}
  return n}

/* The range check: the middle pitch of the lowest and the highest comfy notes. Returns {lo, hi} in whole MIDI
   notes, or {error:'close'} when they are less than 3 semitones apart, or {error:'odd'} for something no voice does. */
function rangeFrom(low,high){if(low==null||high==null||!isFinite(low)||!isFinite(high))return{error:'odd'};
  let lo=Math.round(low),hi=Math.round(high);if(lo>hi)[lo,hi]=[hi,lo];
  if(lo<36||hi>96)return{error:'odd'};if(hi-lo<3)return{error:'close'};return{lo,hi}}
/* Target notes for a range: white keys inside the comfy edges, at most 9 semitones around the middle. */
function targets(r){r=r&&r.hi-r.lo>=3?r:DEFAULT;const mid=(r.lo+r.hi)/2;
  let a=Math.max(r.lo+1,Math.round(mid-4.5)),b=Math.min(r.hi-1,Math.round(mid+4.5));if(b-a<3){a=r.lo;b=r.hi}
  const out=[];for(let m=a;m<=b;m++)if(isWhite(m))out.push(m);
  if(out.length<2){out.length=0;for(let m=r.lo-2;m<=r.hi+2;m++)if(isWhite(m))out.push(m)}
  return out}
/* The middle note of the range (a white key), for the free voice line. */
const middle=r=>{const t=targets(r);return t[(t.length-1)>>1]};

/* Collects a held note for the range check: call add(midi, t) every frame (midi null when no clear pitch).
   It is done after `need` seconds of voice; value is the middle pitch heard. */
function Collect(need=1.5){const C={ms:[],voiced:0,done:false,value:null,progress:0};let last=null;
  C.add=(midi,t)=>{if(C.done)return C;const dt=last==null?0:Math.min(.1,Math.max(0,t-last));last=t;
    if(midi!=null){C.voiced+=dt;C.ms.push(midi)}
    C.progress=Math.min(1,C.voiced/need);
    if(C.voiced>=need){C.done=true;
      /* the middle of the hold, so a voice sliding in or falling off at the end doesn't count */
      const n=C.ms.length,part=C.ms.slice(Math.floor(n*.2),Math.ceil(n*.9));C.value=median(part.length?part:C.ms)}
    return C};
  return C}

/* Judges one question. o: {kind:'match'|'steady', target (MIDI), tol (cents), band}.
   Call frame(midi, t) every frame: midi is the sung pitch (null when there's no clear voice), t in seconds.
   Leave out frames when the app itself is making sound. When done: result {ok, silent, dir, cents, octave, share}. */
function Judge(o){const band=o.band==='pro'?'pro':'rookie',kind=o.kind==='steady'?'steady':'match',tol=o.tol||TOL.start;
  const hold=o.hold||STEADY.hold[band],need=o.need||(kind==='steady'?STEADY.need[band]:MATCH.need);
  const J={kind,target:o.target,tol,hold,need,done:false,result:null,inZone:0,voiced:0,progress:0,share:0,start:null};
  let t0=null,last=null;const devs=[],raws=[];
  function end(silent){J.done=true;
    /* unwrap around the first heard pitch, so a voice wobbling across ±6 semitones isn't averaged to "on it" */
    const d0=devs[0],un=devs.map(d=>d-12*Math.round((d-d0)/12)),md0=median(un),md=md0==null?null:fold(o.target+md0,o.target),mr=median(raws);
    const ok=!silent&&(kind==='match'?J.inZone>=need:J.share>=need);
    J.result={ok,silent:!!silent,share:J.share,inZone:J.inZone,kind,voiced:J.voiced,hold,need,
      cents:md==null?null:Math.round(md*100),dir:md==null?null:zone(md,tol),octave:mr==null?0:octaveOf(mr,o.target)};
    return J}
  J.frame=(midi,t)=>{if(J.done)return J;if(t0==null)t0=t;const dt=last==null?0:Math.min(.1,Math.max(0,t-last));last=t;
    const dev=midi==null?null:fold(midi,o.target);
    if(dev!=null&&J.start==null)J.start=t;
    if(J.start==null){if(t-t0>=(kind==='steady'?STEADY.wait:MATCH.wait))return end(true);return J}
    const since=t-J.start;
    if(kind==='match'){if(dev!=null){J.voiced+=dt;devs.push(dev);raws.push(midi);if(Math.abs(dev*100)<=tol)J.inZone+=dt}
      J.progress=Math.min(1,J.inZone/need);
      if(J.inZone>=need)return end(false);
      if(since>=MATCH.afterStart)return end(J.voiced<.25);
      return J}
    /* steady: the first 0.4 s is for sliding in; then every moment of the hold counts, quiet ones too */
    if(since>STEADY.grace){const counted=Math.min(dt,since-STEADY.grace);
      if(dev!=null){J.voiced+=counted;devs.push(dev);raws.push(midi);if(Math.abs(dev*100)<=tol)J.inZone+=counted}}
    J.progress=Math.max(0,Math.min(1,(since-STEADY.grace)/hold));J.share=Math.min(1,J.inZone/hold);
    if(since>=STEADY.grace+hold)return end(J.voiced<.25);
    return J};
  return J}

/* Words for a result: what happened and what to try next. */
function advice(r,letter){if(r.silent)return{text:"I didn't hear any singing. Tap ▶ Try again and sing out!",say:"I didn't hear any singing. Try again and sing out!"};
  if(r.kind==='steady'&&!r.ok&&r.voiced<r.need*r.hold&&r.dir==='on')return{text:'Lovely note! But you stopped early. Keep singing until the bar is full.',say:'Lovely note! But you stopped early. Keep singing until the bar is full.'};
  const c=Math.abs(r.cents||0);
  const how=c>=150?'quite a bit':c>=80?'a little':'just a tiny bit';
  if(r.dir==='low')return{text:`You were ${how} <b>low</b>. Listen to my ${letter} again and slide your voice <b>up</b> into the green zone.`,say:`You were ${how} low. Listen again and slide your voice up.`};
  if(r.dir==='high')return{text:`You were ${how} <b>high</b>. Listen to my ${letter} again and slide your voice <b>down</b> into the green zone.`,say:`You were ${how} high. Listen again and slide your voice down.`};
  return{text:'Your note was close, but it wobbled out of the green zone. Take a big breath and hold it steady, like a straight road.',say:'So close! Take a big breath and hold it steady.'}}

const api={TOL,MATCH,STEADY,DEFAULT,fold,octaveOf,zone,median,tolFor,nextTol,rangeFrom,targets,middle,Collect,Judge,advice,isWhite};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(typeof window!=='undefined')window.Sing=api;
})();

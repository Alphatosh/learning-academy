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
   - Slide Up/Down gives a target that moves: the line waits until the voice is on its first note, then sets off. It
     passes when the voice was in the moving zone for 60% (Rookies) or 65% (Pros) of the way. The moving zone is 40
     cents wider each side. Holding one note, or jumping from the first note to the last, isn't enough to pass.
   - Echo Me and Sing the Scale are several notes in a row: each one has to be held in the zone for a moment (0.25 s,
     in one go) before the next one counts, so humming up and down past them isn't enough. Rhythm isn't scored, and a breath in between is fine.
   - The range check ("sing your lowest and highest comfy note") moves the notes into the child's own range.
   Works in the browser (window.Sing) and in Node (module.exports). */
(function(){
const TOL={start:50,max:50,min:{rookie:35,pro:25},step:5,streak:2};
const MATCH={need:.5,afterStart:4,wait:8};       /* seconds: in the zone; time after the voice starts; waiting for a voice */
const STEADY={grace:.4,hold:{rookie:3,pro:4},need:{rookie:.55,pro:.7},wait:8};
const SLIDE={extra:40,need:{rookie:.6,pro:.65},speed:{rookie:1.5,pro:2},siren:{rookie:1.6,pro:2.1}, /* speed: semitones a second */
  span:{rookie:[4,5],pro:[5,7]},lead:.3,top:.3,tail:.3,on:.2,late:2.5,wait:8};  /* on: time on the first note before the line sets off; late: after this much singing it sets off anyway */
const NOTES={need:{rookie:.25,pro:.25},slip:.12,each:{rookie:4,pro:4},wait:8,minTol:35};  /* slip: off the note for longer than this and its time starts again; each: the longest wait for one note */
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

/* ---------- What to sing in Slide Up/Down, Echo Me and Sing the Scale ----------
   All are picked from the child's comfy range, near its middle. The edges are used only when there's too little choice
   without them, and notes just past them (2 semitones at most) only for a very small range. */
const pickOne=(list,last,id)=>{const o=list.filter(x=>id(x)!==last),l=o.length?o:list;return l[Math.floor(Math.random()*l.length)]};
const okRange=r=>r&&r.hi-r.lo>=3?r:DEFAULT;
/* the lowest and highest notes to use: `e` semitones inside the comfy edges, at most `half` either side of the middle */
const span=(r,e,half)=>{const mid=(r.lo+r.hi)/2;return[Math.max(r.lo+e,Math.round(mid-half)),Math.min(r.hi-e,Math.round(mid+half))]};
const whites=([a,b])=>{const o=[];for(let m=a;m<=b;m++)if(isWhite(m))o.push(m);return o};
/* the first window with enough choice; past the comfy edges only when nothing else fits */
function choose(r,half,make,enough){let best=[];for(const e of[1,0,-1,-2]){if(e<0&&best.length)break;const l=make(span(r,e,half));if(l.length>best.length)best=l;if(best.length>=enough)break}return best}

/* A path: points [seconds, MIDI], straight lines in between. at(t) is the target at that moment. */
function path(points){const dur=points[points.length-1][0],ms=points.map(p=>p[1]);
  return{points,dur,lo:Math.min(...ms),hi:Math.max(...ms),at(t){if(t<=points[0][0])return points[0][1];
    for(let i=1;i<points.length;i++)if(t<=points[i][0]){const[a,x]=points[i-1],[b,y]=points[i];return b===a?y:x+(y-x)*(t-a)/(b-a)}return ms[ms.length-1]}}}
/* shape: 'up', 'down' or 'siren' (up and back down). Returns {id, shape, lo, hi, path}. */
function slideFor(r,shape,band,last){r=okRange(r);const b=band==='pro'?'pro':'rookie',min=SLIDE.span[b][0],max=shape==='siren'?SLIDE.span[b][1]-1:SLIDE.span[b][1]; /* a siren is two slides in one breath */
  const pairs=top=>choose(r,5,w=>{const o=[],k=whites(w);for(const x of k)for(const y of k)if(y-x>=min&&y-x<=top)o.push([x,y]);return o},3);
  let all=pairs(max);if(!all.length||all.some(p=>p[0]<r.lo||p[1]>r.hi)){const wide=pairs(max+1).filter(p=>p[0]>=r.lo&&p[1]<=r.hi);if(wide.length||!all.length)all=wide.length?wide:pairs(max+1)}
  const id=p=>`${shape}:${p.join('-')}`,p=pickOne(all,last,id),[lo,hi]=p,L=SLIDE.lead;
  const D=(hi-lo)/(shape==='siren'?SLIDE.siren:SLIDE.speed)[b];let pts;
  if(shape==='siren')pts=[[0,lo],[L,lo],[L+D,hi],[L+D+SLIDE.top,hi],[L+2*D+SLIDE.top,lo],[L+2*D+SLIDE.top+SLIDE.tail,lo]];
  else{const[a,z]=shape==='down'?[hi,lo]:[lo,hi];pts=[[0,a],[L,a],[L+D,z],[L+D+SLIDE.tail,z]]}
  return{id:id(p),shape,lo,hi,path:path(pts)}}
/* A 3-note tune of white keys. Neighbours are always different notes. Rookies get moves of 2 to 5 semitones, Pros 1 to 7. */
function tuneFor(r,band,last){r=okRange(r);const pro=band==='pro',min=pro?1:2,max=pro?7:5,ok=(a,b)=>Math.abs(a-b)>=min&&Math.abs(a-b)<=max;
  const all=choose(r,5,w=>{const o=[],k=whites(w);for(const a of k)for(const b of k)if(ok(a,b))for(const c of k)if(ok(b,c)&&Math.abs(a-c)<=max)o.push([a,b,c]);return o},4);
  const t=pickOne(all,last,x=>x.join('-'));return{id:t.join('-'),notes:t}}
/* Do-re-mi from any "do" that fits the voice (white keys only when they fit). type 'scale3': do re mi (Pros: and back
   down); 'scale5': do to sol, or for Pros with a range of an octave or more, sometimes the whole scale up to high do; 'five': do to sol for everyone (the Learn card). */
const MAJOR=[0,2,4,5,7,9,11,12],SOLFA=['do','re','mi','fa','sol','la','ti','do'],SOLSAY=['doh','ray','mee','fah','soh','lah','tee','doh'];
function scaleFor(r,type,band,last){r=okRange(r);const pro=band==='pro';
  const three=pro?[0,1,2,1,0]:[0,1,2],five=[0,1,2,3,4],eight=[0,1,2,3,4,5,6,7];
  const dos=(shape,es)=>{const top=MAJOR[Math.max(...shape)];
    for(const white of[true,false])for(const e of es){const[a,b]=span(r,e,7),o=[];for(let d=a;d+top<=b;d++)if(!white||shape.every(k=>isWhite(d+MAJOR[k])))o.push(d);if(o.length)return o}return[]};
  const eights=pro&&type==='scale5'&&Math.random()<.5?dos(eight,[0]):[];
  let shape=eights.length?eight:type==='scale5'||type==='five'?five:three,list=eights.length?eights:dos(shape,[1,0]);
  if(!list.length){shape=three;list=dos(three,[1,0,-1,-2])}
  const id=d=>`${d}:${shape.join('')}`,d=pickOne(list,last,id);
  return{id:id(d),notes:shape.map(k=>d+MAJOR[k]),names:shape.map(k=>SOLFA[k]),says:shape.map(k=>SOLSAY[k])}}
/* The zone each game uses, from the player's own zone: wider for a moving target, never tiny for a row of short notes. */
const zoneFor=(kind,tol)=>kind==='slide'?tol+SLIDE.extra:kind==='tune'||kind==='scale'?Math.max(NOTES.minTol,tol):tol;

/* Where a voice is compared with a target that changes. Any octave counts, but once the voice has been on the target
   its octave is kept, so a voice left 7 semitones behind reads as 7 low, not 5 high. */
function Placer(tol){let k=null,nk=null,n=0;const P=(midi,target)=>{const f=fold(midi,target);
  /* one frame heard in the wrong octave doesn't move it: a new octave needs 4 frames in a row */
  if(Math.abs(f*100)<=tol){const o=octaveOf(midi,target);if(k==null)k=o;else if(o===k)n=0;else{n=o===nk?n+1:1;nk=o;if(n>=4){k=o;n=0}}return f}return k==null?f:midi-12*k-target};
  P.octave=()=>k||0;return P}
/* 'low' or 'high' when a voice was off the zone to the same side nearly all of the time, else null */
function side(devs,tol){const off=devs.filter(d=>Math.abs(d*100)>tol),low=off.filter(d=>d<0).length;
  return off.length<3?null:low>=off.length*.75?'low':low<=off.length*.25?'high':null}

/* Slide Up/Down. o: {path, tol, band}. */
function SlideJudge(o){const band=o.band==='pro'?'pro':'rookie',P=o.path,tol=o.tol||zoneFor('slide',TOL.start),need=o.need||SLIDE.need[band],place=Placer(tol);
  const J={kind:'slide',tol,need,done:false,result:null,inZone:0,voiced:0,progress:0,share:0,start:null,at:null,last:null};
  let t0=null,prev=null,off=null,on=0,heard=0,lastV=null,foundIt=false;const devs=[],raws=[],line=[];
  J.want=()=>P.at(J.at||0);
  function end(silent){J.done=true;const ok=!silent&&J.share>=need;let why=null;
    if(!ok&&!silent){const s=raws.slice().sort((a,b)=>a-b),moved=s[Math.floor((s.length-1)*.9)]-s[Math.floor((s.length-1)*.1)];
      /* the middle of each slope: a voice that jumps is in the zone at both ends but not there */
      const mid=(P.lo+P.hi)/2,q=(P.hi-P.lo)/6,inner=line.filter(p=>Math.abs(p.w-mid)<=q),outer=line.filter(p=>Math.abs(p.w-mid)>2*q),share=l=>l.length?l.filter(p=>p.on).length/l.length:0;
      /* did the voice go the way the line goes? (-1: exactly the other way) and how far did it get in a fifth of a second? */
      const sung=line.filter(p=>p.m!=null),avg=(l,k)=>l.reduce((s,p)=>s+p[k],0)/(l.length||1),mw=avg(sung,'w'),mm=avg(sung,'m');
      let a=0,b=0,c=0,leap=0;for(const p of sung){a+=(p.w-mw)*(p.m-mm);b+=(p.w-mw)**2;c+=(p.m-mm)**2}const way=b&&c?a/Math.sqrt(b*c):0;
      for(let i=0,j=0;i<sung.length;i++){while(sung[i].t-sung[j].t>.2)j++;leap=Math.max(leap,Math.abs(sung[i].m-sung[j].m))}
      const ends=share(outer)>=.6&&share(inner)<.3;
      why=J.voiced<need*P.dur?(lastV<P.dur-.5?'stop':'gap'):moved<(P.hi-P.lo)*.4?'flat':way<-.5?'wrongway':ends?(leap>=(P.hi-P.lo)*.55?'jump':'fast'):side(devs,tol)||'loose'}
    const md=median(devs);
    J.result={ok,silent:!!silent,kind:'slide',why,found:foundIt,heard,share:J.share,inZone:J.inZone,voiced:J.voiced,need,cents:md==null?null:Math.round(md*100),dir:why==='low'||why==='high'?why:null,octave:place.octave()};
    return J}
  J.frame=(midi,t)=>{if(J.done)return J;if(t0==null)t0=t;const dt=prev==null?0:Math.min(.1,Math.max(0,t-prev));prev=t;
    if(off==null){ /* waiting for the voice to find the first note */
      if(midi!=null){if(J.start==null)J.start=t;heard+=dt;lastV=t}
      const d=midi==null?null:place(midi,P.at(0)),z=d!=null&&Math.abs(d*100)<=tol;if(z)on+=dt;
      J.last={at:0,want:P.at(0),dev:d,on:z};
      /* only singing counts, so a cough or an "okay" doesn't set the line off without the child */
      if(t-(lastV==null?t0:lastV)>=SLIDE.wait)return end(true);
      if(on>=SLIDE.on||heard>=SLIDE.late){off=t;J.at=0;foundIt=on>=SLIDE.on;lastV=0}
      return J}
    J.at=t-off;const at=Math.min(J.at,P.dur),want=P.at(at),d=midi==null?null:place(midi,want),z=d!=null&&Math.abs(d*100)<=tol;
    if(d!=null){J.voiced+=dt;lastV=J.at;devs.push(d);raws.push(midi);if(z)J.inZone+=dt}
    line.push({t,w:want,m:midi,on:z});J.last={at,want,dev:d,on:z};
    J.progress=Math.min(1,J.at/P.dur);J.share=Math.min(1,J.inZone/P.dur);
    if(J.at>=P.dur)return end(J.voiced<.25);
    return J};
  return J}

/* Echo Me and Sing the Scale: the notes one after another. o: {kind:'tune'|'scale', notes, tol, band}. J.step is the note being sung. */
function NotesJudge(o){const band=o.band==='pro'?'pro':'rookie',notes=o.notes,tol=o.tol||zoneFor('tune',TOL.start),need=o.need||NOTES.need[band],each=o.each||NOTES.each[band],place=Placer(tol);
  const J={kind:o.kind,notes,tol,need,done:false,result:null,step:0,inZone:0,voiced:0,progress:0,start:null,last:null};
  let t0=null,prev=null,from=null,devs=[],raws=[],vNow=0,away=0,touch=0;
  J.want=()=>notes[Math.min(J.step,notes.length-1)];
  function end(silent){J.done=true;const ok=J.step>=notes.length;let why=null;
    if(!ok&&!silent){const mr=median(raws),before=notes[J.step-1];
      why=touch>=.09?'short':vNow<.4?'stop':J.step&&mr!=null&&Math.abs(fold(mr,before))<.5&&side(devs,tol)?'stay':side(devs,tol)||'loose'}
    const md=median(devs);
    J.result={ok,silent:!!silent,kind:o.kind,why,heard:J.voiced,step:J.step,total:notes.length,voiced:J.voiced,need,cents:md==null?null:Math.round(md*100),dir:why==='low'||why==='high'?why:null,octave:place.octave()};
    return J}
  J.frame=(midi,t)=>{if(J.done)return J;if(t0==null)t0=t;const dt=prev==null?0:Math.min(.1,Math.max(0,t-prev));prev=t;
    if(midi!=null&&J.start==null)J.start=from=t;
    const step=J.step,want=notes[step],d=midi==null?null:place(midi,want),z=d!=null&&Math.abs(d*100)<=tol;
    J.last={step,since:from==null?0:t-from,want,dev:d,on:z,hit:false};
    if(J.start==null)return t-t0>=NOTES.wait?end(true):J;
    if(d!=null){J.voiced+=dt;
      /* the first moment after a note is matched is the voice still leaving it */
      if(!step||t-from>.25){vNow+=dt;devs.push(d);raws.push(midi)}
      if(z){J.inZone+=dt;away=0;touch=Math.max(touch,J.inZone)}else{away+=dt;if(away>NOTES.slip)J.inZone=0}}
    J.progress=(step+Math.min(1,J.inZone/need))/notes.length;
    if(J.inZone>=need-1e-6){J.last.hit=true;J.step++;J.inZone=0;from=t;devs=[];raws=[];vNow=away=touch=0;if(J.step>=notes.length)return end(false);return J}
    if(t-from>=each)return end(!step&&vNow<.4); /* hardly a sound before the first note: not a try yet */
    return J};
  return J}

/* Judges one question. o for a single note: {kind:'match'|'steady', target (MIDI), tol (cents), band}.
   Call frame(midi, t) every frame: midi is the sung pitch (null when there's no clear voice), t in seconds.
   Leave out frames when the app itself is making sound. When done: result {ok, silent, dir, cents, octave, share}.
   Slides ({kind:'slide', path}) and rows of notes ({kind:'tune'|'scale', notes}) have their own judges above, used the
   same way; their results add why: 'stop' | 'gap' | 'flat' | 'wrongway' | 'jump' | 'fast' | 'low' | 'high' | 'loose' for slides, 'stop' | 'stay' | 'short' |
   'low' | 'high' | 'loose' for rows; rows also add step and total, slides found (the voice was on the first note). */
function Judge(o){if(o.kind==='slide')return SlideJudge(o);if(o.kind==='tune'||o.kind==='scale')return NotesJudge(o);
  const band=o.band==='pro'?'pro':'rookie',kind=o.kind==='steady'?'steady':'match',tol=o.tol||TOL.start;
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

const plain=t=>t.replace(/<[^>]+>/g,''),both=(text,say)=>({text,say:say||plain(text)});
const howFar=c=>c>=150?'quite a bit':c>=80?'a little':'just a tiny bit';
const ORDER=['first','second','third','fourth','fifth','sixth','seventh','eighth'];
/* Slides: shape is 'up', 'down' or 'siren'. */
function slideAdvice(r,shape){const way=shape==='up'?'up':shape==='down'?'down':'up and back down';
  if(r.why==='stop')return both('Good start! But your voice stopped before the end. Take a big breath and keep singing all the way along the line.');
  if(r.why==='gap')return both('You went quiet along the way. Take one big breath at the start, and if you run out, join in again quickly.');
  if(r.why==='wrongway')return both(shape==='siren'?'Your voice went the other way. Start <b>low</b>, slide <b>up</b>, then come back <b>down</b>.':`Your voice went the other way. This one slides <b>${way}</b>. Point ${way} with your finger as you sing.`);
  if(r.why==='fast')return both('You found both ends, but you got there too fast. Slide <b>slowly</b>, right beside the ball.');
  if(r.why==='flat')return both(`Your voice stayed on nearly the same note. Let it slide <b>${way}</b>, like a siren.`);
  if(r.why==='jump')return both('You found both ends, but you jumped. Slide <b>slowly</b> through all the sounds in between, like a playground slide.');
  if(r.why==='low')return both(`Your voice was mostly <b>below</b> the line. ${!r.found?'Listen for my first note and start a little higher.':shape==='up'?'Start sliding up a bit sooner.':shape==='down'?'Slide down more slowly.':'Slide a little higher.'}`);
  if(r.why==='high')return both(`Your voice was mostly <b>above</b> the line. ${!r.found?'Listen for my first note and start a little lower.':shape==='down'?'Start sliding down a bit sooner.':shape==='up'?'Slide up more slowly.':'Slide a little lower.'}`);
  return both(`So close! Watch the ball and slide <b>${way}</b> with it, nice and smoothly.`)}
/* Rows of notes: names are the letters, or do re mi; says is how the voice reads them. */
function notesAdvice(r,notes,names,says){const i=r.step,n=r.total,nm=x=>`<b>${names[x]}</b>`,sy=x=>(says||names)[x],up=i&&notes[i]>notes[i-1];
  const head=i?`You got ${i} of ${n}! `:'',ord=`the ${ORDER[i]} note`,move=i?` It goes ${up?'up':'down'} from`:'';
  const mk=(a,b)=>({text:head+a,say:head+b});
  const goes=f=>i?`${move} ${f(i-1)}.`:'';
  if(r.why==='short')return mk(`You touched ${nm(i)}, but left it too soon. Hold each note a little longer, until its block turns green.`,`You touched ${sy(i)}, but left it too soon. Hold each note a little longer, until its block turns green.`);
  if(r.why==='stop'&&!i)return mk(`Your voice stopped too soon. Start on ${nm(0)} and hold it until its block turns green.`,`Your voice stopped too soon. Start on ${sy(0)} and hold it until its block turns green.`);
  if(r.why==='stop')return mk(`Then your voice stopped. Next is ${ord}, ${nm(i)}.${goes(nm)}`,`Then your voice stopped. Next is ${ord}, ${sy(i)}.${goes(sy)}`);
  if(r.why==='stay')return mk(`Then your voice stayed on ${nm(i-1)}. The next note, ${nm(i)}, is <b>${up?'higher':'lower'}</b>.`,`Then your voice stayed on ${sy(i-1)}. The next note, ${sy(i)}, is ${up?'higher':'lower'}.`);
  const N=ord[0].toUpperCase()+ord.slice(1);
  if(r.dir){const h=howFar(Math.abs(r.cents||0)),low=r.dir==='low';
    return mk(`${N}, ${nm(i)}, was ${h} <b>${r.dir}</b>. Slide your voice <b>${low?'up':'down'}</b> to reach it.`,`${N}, ${sy(i)}, was ${h} ${r.dir}. Slide your voice ${low?'up':'down'} to reach it.`)}
  return mk(`${N}, ${nm(i)}, was the tricky one.${goes(nm)} Listen again and hold it a little longer.`,`${N}, ${sy(i)}, was the tricky one.${goes(sy)} Listen again and hold it a little longer.`)}

/* Words for a result: what happened and what to try next. For a single note, `about` is its letter; for the other games
   it is the question: {shape} for a slide, {notes, names, says} for a row of notes. */
function advice(r,about){if(r.silent&&r.heard>=.25)return both('I only heard a little singing. Take a big breath, sing out, and hold the first note!');
  if(r.silent)return{text:"I didn't hear any singing. Tap ▶ Try again and sing out!",say:"I didn't hear any singing. Try again and sing out!"};
  if(r.kind==='slide')return slideAdvice(r,about.shape);if(r.kind==='tune'||r.kind==='scale')return notesAdvice(r,about.notes,about.names,about.says);
  const letter=about;
  if(r.kind==='steady'&&!r.ok&&r.voiced<r.need*r.hold&&r.dir==='on')return{text:'Lovely note! But you stopped early. Keep singing until the bar is full.',say:'Lovely note! But you stopped early. Keep singing until the bar is full.'};
  const c=Math.abs(r.cents||0);
  const how=howFar(c);
  if(r.dir==='low')return{text:`You were ${how} <b>low</b>. Listen to my ${letter} again and slide your voice <b>up</b> into the green zone.`,say:`You were ${how} low. Listen again and slide your voice up.`};
  if(r.dir==='high')return{text:`You were ${how} <b>high</b>. Listen to my ${letter} again and slide your voice <b>down</b> into the green zone.`,say:`You were ${how} high. Listen again and slide your voice down.`};
  return{text:'Your note was close, but it wobbled out of the green zone. Take a big breath and hold it steady, like a straight road.',say:'So close! Take a big breath and hold it steady.'}}

const api={TOL,MATCH,STEADY,SLIDE,NOTES,DEFAULT,SOLFA,path,slideFor,tuneFor,scaleFor,zoneFor,fold,octaveOf,zone,median,tolFor,nextTol,rangeFrom,targets,middle,Collect,Judge,advice,isWhite};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(typeof window!=='undefined')window.Sing=api;
})();

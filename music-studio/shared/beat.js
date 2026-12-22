/* Music Studio: keeping time (used by Play Along's steady-beat mode). Load before the page's own script.
   Everything except conduct() is plain functions that also run in Node (tests/listen.js).

   - Timing check: a phone hears a key press a little after it happens (20 to 100 ms through a mic, more with some
     devices). check() works out that delay from 8 notes played along to a beat, and it's saved on this device
     (it belongs to the device, not to a player), once for the microphone and once for the keys on the screen.
   - phrases(song): the song cut into lines of one or two 4-beat bars, with the beat each note starts on.
   - judge(notes, hits, o): lines up what was played with what was wanted: on time, early, late, a different key,
     missed, and extra notes.
   - conduct(o): counts in 1, 2, 3, 4 and keeps the beat. While the mic listens to a piano, only the count-in makes a
     sound: a click during the song would reach the mic at the very moment the child plays. After it, the beat is seen. */
(function(){
const KEY='academy-music-timing',GUESS={mic:.06,tap:0}; /* seconds; the guess is used until the check has been done */
const median=a=>{const s=a.slice().sort((x,y)=>x-y),n=s.length;return n?(s[(n-1)>>1]+s[n>>1])/2:0};

/* ---------- The delay saved on this device ---------- */
function load(){try{const v=JSON.parse(localStorage.getItem(KEY))||{},o={};for(const k of ['mic','tap'])if(typeof v[k]==='number'&&isFinite(v[k])&&Math.abs(v[k])<1)o[k]=v[k];return o}catch(e){return{}}}
const saved=src=>load()[src]!=null;
const offset=src=>{const v=load()[src];return v==null?GUESS[src]:v};
function save(src,sec){const o=load();o[src]=Math.round(sec*1000)/1000;try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}

/* ---------- The timing check ----------
   hits: when each note was heard (seconds). first: when the first beat was. n beats, `beat` seconds apart.
   The delay is taken to be between −0.3 of a beat and +0.7 of a beat, because notes arrive late far more than early.
   {ok:true, offset, spread} or {ok:false, why:'few'|'wobbly', n}. */
function check(hits,first,beat,n=8){const lo=-.3*beat,span=[],used=new Set();
  for(const h of hits){const k=Math.floor((h-first-lo)/beat);if(k<0||k>=n)continue;span.push(h-first-k*beat);used.add(k)}
  if(used.size<Math.ceil(n*.6))return{ok:false,why:'few',n:used.size};
  const m=median(span),spread=median(span.map(x=>Math.abs(x-m))),far=span.filter(x=>Math.abs(x-m)>.15).length;
  /* steady enough to trust: half the notes within 70 ms of the middle, and no more than a quarter far away */
  if(spread>.07||far>n/4)return{ok:false,why:'wobbly',n:used.size,spread};
  /* the average of the notes near the middle: steadier than the middle one alone, and one slip can't pull it */
  const near=span.filter(x=>Math.abs(x-m)<=.1);return{ok:true,offset:near.reduce((a,b)=>a+b,0)/near.length,spread,n:used.size}}

/* ---------- Songs in time ---------- */
/* [{notes:[{m, at, beats, i}], beats}]: at = the beat the note starts on, i = its place in the whole song. */
function phrases(song){const ms=song.lines.flat(),bs=song.beats,cut=song.phrases;let i=0;
  return cut.map(n=>{let at=0;const notes=[];for(let k=0;k<n;k++,i++){notes.push({m:ms[i],at,beats:bs[i],i});at+=bs[i]}return{notes,beats:at}})}

/* How fast, and how close counts as "on time" (seconds either side). reach: how far from its beat a note can still
   be taken for that note (a part of a beat). */
const PACE={rookie:{bpm:60,win:.17,reach:.45},pro:{bpm:80,win:.14,reach:.45}};

/* notes: [{m, at}] with `at` in seconds. hits: [{t, ...}] in seconds with the delay already taken off, in order.
   o.right(hit, midi): is it that note? o.now: leave notes as '' while they could still be played or heard.
   Every note gets a mark {s:'on'|'early'|'late'|'wrong'|'missed'|'', d (seconds from its beat), hit}. */
function judge(notes,hits,o){const {win,reach,right,now=Infinity,settle=.55}=o,N=notes.length;if(!N)return{marks:[],extras:[]};
  const hs=hits.filter(h=>h.t>=notes[0].at-reach&&h.t<=notes[N-1].at+reach),K=hs.length;
  /* the cheapest way to line up the two rows in order: a note not played costs 1, an extra note 0.5. A different key at
     about the right time always costs less than those two together, so it's shown as a different key. */
  const MISS=1,EXTRA=.5,cost=(n,h)=>{const d=Math.abs(h.t-n.at)/reach;return d>1?Infinity:right(h,n.m)?d:1.1+.35*d};
  const C=Array.from({length:N+1},()=>new Array(K+1).fill(0)),W=C.map(r=>r.slice());
  for(let i=0;i<=N;i++)for(let j=0;j<=K;j++){if(!i&&!j)continue;let b=Infinity,w=0;
    if(i&&j){const c=C[i-1][j-1]+cost(notes[i-1],hs[j-1]);if(c<b){b=c;w=1}}
    if(i&&C[i-1][j]+MISS<b){b=C[i-1][j]+MISS;w=2}
    if(j&&C[i][j-1]+EXTRA<b){b=C[i][j-1]+EXTRA;w=3}
    C[i][j]=b;W[i][j]=w}
  const marks=notes.map(n=>({s:now>n.at+reach+settle?'missed':'',d:null,hit:null})),extras=[];
  for(let i=N,j=K;i||j;){const w=W[i][j];if(w===1){const n=notes[--i],h=hs[--j],d=h.t-n.at;
      marks[i]={s:!right(h,n.m)?'wrong':Math.abs(d)<=win?'on':d<0?'early':'late',d,hit:h}}
    else if(w===2)i--;else extras.unshift(hs[--j])}
  return{marks,extras}}

/* What each note is worth: 1 on time, a half early or late, 0 for a different key or a missed one; an extra note
   takes off a quarter. free: this many of the worst notes don't count (the Balloon). */
const WORTH={on:1,early:.5,late:.5,wrong:0,missed:0};
const points=r=>Math.max(0,r.marks.reduce((s,m)=>s+(WORTH[m.s]||0),0)-r.extras.length*.25);
function total(rs,free=0){const marks=rs.flatMap(r=>r.marks),n=marks.length,lost=marks.map(m=>1-(WORTH[m.s]||0)).sort((a,b)=>b-a);
  const p=rs.reduce((s,r)=>s+points(r),0)+lost.slice(0,free).reduce((a,b)=>a+b,0),share=n?Math.min(1,p/n):0;
  return{n,share,stars:share>=.85?3:share>=.6?2:1}}
const tally=r=>{const t={on:0,early:0,late:0,wrong:0,missed:0,extra:r.extras.length};r.marks.forEach(m=>{if(m.s)t[m.s]++});return t};

/* ---------- The conductor (browser) ----------
   o: S (Music.Sound), beat (seconds), beats (how many after the count-in), tick (keep clicking after the count-in),
   tail (seconds to go on listening after the last beat), onReady(run), onFrame(b, now), onEnd().
   b counts beats from the first note: −4 to 0 is the count-in. run.T is when the first beat is heard;
   run.deaf is when the last count-in click has faded, so the page can ignore the mic until then. */
function conduct(o){const run={T:Infinity,deaf:Infinity,on:true,stop(){run.on=false;cancelAnimationFrame(raf);o.S.stop()}};let raf=0;
  const clock=()=>performance.now()/1000;
  (async()=>{const c=o.S.ac();
    /* a sleeping sound system wakes up late and would push every click off the beat */
    if(c&&c.state!=='running')await Promise.race([c.resume().catch(()=>{}),new Promise(r=>setTimeout(r,600))]);
    if(!run.on)return;
    const lead=.4,p0=clock()+lead,delay=()=>c?Math.min(o.S.lag()||0,.5):0;
    if(c&&c.state==='running'){const t0=c.currentTime+lead;for(let i=0;i<4+(o.tick?o.beats:0);i++)o.S.click(t0+i*o.beat,i%4===0)}
    /* clicks reach the ear a little after they're scheduled; the browser often knows this only once sound is playing */
    const set=()=>{const d=delay();run.T=p0+4*o.beat+d;run.deaf=p0+3*o.beat+d+.25};
    set();if(o.onReady)o.onReady(run);
    const frame=()=>{if(!run.on)return;const now=clock();if(now<p0+3*o.beat)set();
      o.onFrame((now-run.T)/o.beat,now);
      if(now>run.T+o.beats*o.beat+(o.tail||0)){run.on=false;o.onEnd()}else if(run.on)raf=requestAnimationFrame(frame)};
    raf=requestAnimationFrame(frame)})();
  return run}

const api={KEY,GUESS,PACE,load,saved,offset,save,check,phrases,judge,points,total,tally,conduct};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(typeof window!=='undefined')window.Beat=api;
})();

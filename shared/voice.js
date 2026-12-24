/* 🎙️ The Academy voice: recorded clips, so a room sounds the same on every tablet, phone and computer.
   The browser's built-in voice (speechSynthesis) uses whatever voices the device has, so it changes from device to device
   and is sometimes robotic or missing. A room with clips plays one recorded voice instead: Kokoro (an open-source voice
   model, Apache 2.0), voice af_heart, the same voice as Pip in the films. Clips are made ahead of time by
   shared/voice-make/make.py; nothing is sent anywhere when a child plays, and no account or key is needed.

   How a line is played: it is cut into pieces (each sentence, and the "or" between choices), and each piece is looked up.
   If every piece has a clip, they play one after another. If any piece is missing, play() returns false and the room
   uses the built-in voice for the whole line, so one line never mixes two voices. If a clip can't load (offline before
   it was ever heard, say), the rest of the line goes to the built-in voice.

   Clips load only when they are first said, then the browser keeps them, so a family downloads only what they hear.
   Load this file, then the room's voice/clips.js (which calls Voice.add), then the world's academy.js.
   The same file runs in Node (require('shared/voice.js')) for the build script and the tests: split() and key() only. */
(function(root){
const OR='\u0001';
/* A line → its pieces: each sentence, the "or" between choices, a lead-in ending in ": " before a capital, and each
   word of a list of short choices.
   "Which one will sink? The coin, or, The foil boat, or, Both of them?" →
   ["Which one will sink?","The coin","or","The foil boat","or","Both of them?"]. No lookbehind, for older iPads. */
function split(text){
  const t=String(text).replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/\s+/g,' ').trim()
    .replace(/,\s+or,\s+/gi,' '+OR+' ').replace(/(^|\s)Or,\s+/g,'$1'+OR+' ');
  const out=[];let cur='';
  /* A list of short choices ("lemon, bus, elf?") is said word by word, so every order of the words is covered. */
  const push=()=>{const p=cur.trim();cur='';if(!p)return;const bits=p.split(', ');
    if(bits.length>1&&bits.every(b=>b.split(' ').length<=2))bits.forEach(b=>out.push(b));else out.push(p)};
  for(let i=0;i<t.length;i++){const c=t[i];
    if(c===OR){push();out.push('or');continue}
    cur+=c;if('.!?'.indexOf(c)>=0&&(i+1>=t.length||t[i+1]===' '))push();
    /* "Here is the reason: It is made of wood." → two pieces, so the reason is recorded once, not once per lead-in. */
    else if(c===':'&&t[i+1]===' '&&/[A-Z0-9]/.test(t[i+2]||''))push()}
  push();return out}
/* A piece → its lookup key: lower case, letters, numbers and apostrophes only. */
const key=p=>String(p).toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/[^a-z0-9']+/g,' ').trim();

const V={split,key};
if(typeof window==='undefined'){if(typeof module!=='undefined')module.exports=V;return}

let base='',clips=null,el=null,tok=0,timers=[];
const LEAD=.06,TAIL=.30;   // the quiet make.py puts before and after each clip
const clear=()=>{timers.forEach(clearTimeout);timers=[]};
const SILENT='data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YSADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==';   // a twentieth of a second of quiet
/* iPads and iPhones only let a page play sound after a tap. One audio player, woken on the first tap, is then
   allowed to play every clip after it, also the line said when a new page opens. */
function player(){if(!el&&typeof Audio!=='undefined'){el=new Audio();el.preload='auto'}return el}
let woke=false;
function wake(){const a=player();if(a&&!woke&&a.paused){woke=true;tok++;clear();a.onended=a.onerror=a.onplaying=null;a.src=SILENT;const p=a.play();if(p&&p.catch)p.catch(()=>{})}
  removeEventListener('pointerdown',wake,true);removeEventListener('keydown',wake,true)}
addEventListener('pointerdown',wake,true);addEventListener('keydown',wake,true);

/* clips: {key: file name}. b: where the files are, from the page (usually 'voice/'). */
V.add=(b,c)=>{base=b;clips=Object.assign(clips||{},c)};
V.ready=()=>!!clips&&!!player();
V.has=text=>!!clips&&split(text).every(p=>clips[key(p)]);
/* Play a line. o.onend: called when it's over (or stopped by an error). o.rate: 1 is normal.
   o.onstart() and o.onboundary({name:'word',charIndex}) work as they do for the built-in voice.
   o.fallback(rest): say these words with the built-in voice if a clip fails. Returns false when a clip is missing. */
V.play=(text,o={})=>{if(!V.ready())return false;const ps=split(text),files=ps.map(p=>clips[key(p)]);
  if(!files.length||files.some(f=>!f))return false;
  const a=player(),me=++tok;let i=0,began=false;
  /* Read-along (Story Library): clips carry no word timings, so each word is lit at the share of its piece's time that
     the letters before it take, which is close for a calm, even voice. Each word's place is found in the line as given. */
  const at=[],re=/\S+/g;let m;while((m=re.exec(String(text))))at.push(m.index);
  const first=[];{let w=0;ps.forEach(p=>{first.push(w);w+=p==='or'?1:p.split(' ').length})}
  const marks=j=>{clear();if(!o.onboundary)return;const p=ps[j],d=a.duration;if(!isFinite(d)||d<=LEAD+TAIL)return;
    const ws=p==='or'?['or']:p.split(' '),n=ws.join('').length||1;let c=0;
    ws.forEach((w,k)=>{const t=(LEAD+(d-LEAD-TAIL)*c/n)/(o.rate||1),ci=at[first[j]+k];c+=w.length;
      if(ci!=null)timers.push(setTimeout(()=>{if(me===tok)o.onboundary({name:'word',charIndex:ci})},t*1000))})};
  a.onplaying=()=>{if(me!==tok)return;if(!began){began=true;if(o.onstart)o.onstart({})}marks(i-1)};
  files.forEach(f=>{try{fetch(base+f).catch(()=>{})}catch(e){}});   // warm the cache so the pieces join up without a gap
  const end=()=>{if(me!==tok)return;a.onended=a.onerror=a.onplaying=null;if(o.onend)o.onend()};
  const fail=()=>{if(me!==tok)return;tok++;const rest=ps.slice(Math.max(0,i-1)).filter(p=>p!=='or').join(' ');
    if(o.fallback&&rest)o.fallback(rest);else if(o.onend)o.onend()};
  const next=()=>{if(me!==tok)return;if(i>=files.length){end();return}
    a.src=base+files[i++];a.playbackRate=o.rate||1;try{a.preservesPitch=true}catch(e){}
    const p=a.play();if(p&&p.catch)p.catch(e=>{if(e&&e.name==='NotAllowedError'){if(me===tok)end()}else fail()})};
  a.onended=()=>next();a.onerror=()=>fail();
  a.pause();next();return true};
V.stop=()=>{tok++;clear();if(el){el.onended=el.onerror=el.onplaying=null;try{el.pause()}catch(e){}}};
V.speaking=()=>!!el&&!el.paused&&!el.ended&&el.src!==SILENT;
root.Voice=V;
})(typeof window!=='undefined'?window:this);

/* Learning Academy core: one file for every world but the Math Arcade (which has math-arcade/shared/arcade.js).
   Saving per player, stars, tokens, misses, confetti, shake, small helpers and speech.
   Which world a page belongs to comes from <html data-world="...">; what differs between worlds is in WORLDS, just below.
   Load shared/profiles.js first, then, in a room with recorded clips, shared/voice.js and the room's voice/clips.js, then this file.
   Subject content (characters, questions, drawings) lives in each world's own shared folder and each room's files. */
window.Academy=(()=>{
/* One row per world. To add a world, add a row and its accent colour in shared/academy.css.
     saves    how its saves start: 'bio-' keeps a player's stars as bio-p1.stars. NEVER change one: children's stars would be lost.
     cols     its confetti
     beeps    true if the world makes sounds of its own (notes, beeps), so its Sound switch works on a device without a voice
     title    what the Sound switch says it does
     cant, hear   the "no sound" help: what still works, and what you'd hear in the phone's own browser */
const SPOKEN='Turn the spoken words on or off',BEEPS='Turn spoken words and beeps on or off',
  PICS="<b>This screen can't play sound.</b> Everything still works with pictures and words",ARROWS="<b>This screen can't play sound.</b> Everything still works with pictures, arrows and words.";
const LAB=['#ffcf3d','#0a7ea4','#55a447','#e8412c','#8a5ae0'],GREEN=['#ffcf3d','#55a447','#e8412c','#1f6fc0','#8a5ae0'];
const WORLDS={
  /* Reading Town came first, so its saves start with the app's old name. Its voice settings and the grown-ups' letter-sound
     check belong to the device, not to one player. */
  read:{saves:'academy-',cols:['#ffcf3d','#e8412c','#55a447','#1f6fc0','#8a5ae0'],title:'Turn spoken words on or off',rate:.85,
    device:['sound','voice','rate','read-soundstyle','read-soundcheck'],noSound:'This screen cannot speak. Tap to see how to get sound.',
    cant:"<b>This screen can't speak.</b> The browser inside this app has no built-in voice, so the sound button can't turn on. Everything still works with pictures and words.",hear:'To hear the sounds'},
  write:{saves:'write-',cols:['#ffcf3d','#14958f','#55a447','#1f6fc0','#8a5ae0'],title:SPOKEN,cant:ARROWS,hear:'To hear the words read aloud'},
  sci:{saves:'sci-',cols:GREEN,title:SPOKEN,cant:ARROWS,hear:'To hear the words read aloud'},
  geo:{saves:'geo-',cols:GREEN,title:SPOKEN,cant:ARROWS,hear:'To hear the words read aloud'},
  meas:{saves:'meas-',cols:GREEN,title:SPOKEN,cant:ARROWS,hear:'To hear the words read aloud'},
  music:{saves:'music-',cols:['#ffcf3d','#c2338a','#55a447','#1f6fc0','#8a5ae0'],beeps:true,title:'Turn the music and spoken words on or off',
    cant:PICS+', but music is more fun with sound.',hear:'To hear the notes'},
  code:{saves:'code-',cols:LAB,beeps:true,title:BEEPS,cant:PICS+'.',hear:'To hear Bolt talk and beep'},
  phys:{saves:'phys-',cols:LAB,beeps:true,title:BEEPS,cant:PICS+'.',hear:'To hear Professor Newt talk'},
  chem:{saves:'chem-',cols:LAB,beeps:true,title:BEEPS,cant:PICS+'.',hear:'To hear Ozzie talk'},
  bio:{saves:'bio-',cols:LAB,beeps:true,title:BEEPS,cant:PICS+'.',hear:'To hear Dr. Wren talk'}};
const world=document.documentElement.dataset.world,C=WORLDS[world];
if(!C)throw new Error(`shared/academy.js: no row for data-world="${world}"`);

/* Kid profiles (shared/profiles.js): each player's stars, tokens and progress are saved under their own keys (bio-p1.stars,
   bio-p2.miss). Saves from before profiles move into the first player once. DEVICE keys are shared by every player. */
const W=C.saves,DEVICE=C.device||[],PR=window.Profiles;
if(PR)PR.adopt(W,{keep:DEVICE});
if(world==='read')strays();
const P=k=>DEVICE.includes(k)||!PR?W:PR.prefix(W);
const get=(k,d)=>{try{const v=localStorage.getItem(P(k)+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const set=(k,v)=>{let old=null;try{old=localStorage.getItem(P(k)+k);localStorage.setItem(P(k)+k,JSON.stringify(v))}catch(e){}try{if(PR&&PR.played&&!DEVICE.includes(k))PR.played(W,k,v,old)}catch(e){}};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* Reading Town only: saves an old page (from before profiles, e.g. a tab left open during an update) wrote after the move
   would be out of sight: move each into this player if they don't have it yet. Stars are added together. Nothing is
   deleted unless the copy is confirmed. */
function strays(){if(PR&&PR.isAdopted(W))try{const me=PR.prefix(W);
  for(const k of Object.keys(localStorage)){if(!k.startsWith(W))continue;const rest=k.slice(W.length);
    if(!rest||DEVICE.includes(rest)||/^p\d+\./.test(rest)||['profiles','player-picked','test'].includes(rest))continue;
    const to=me+rest,v=localStorage.getItem(k),old=localStorage.getItem(to);let nv=null;
    if(old==null)nv=v;else if(rest==='stars')nv=String((+old||0)+(+v||0));
    else{/* both kept a record (best stars, tokens, misses, finished buildings): keep the higher of each */
      let a,b;try{a=JSON.parse(old);b=JSON.parse(v)}catch(e){}
      if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)){for(const[x,y]of Object.entries(b))
        if(typeof y==='number')a[x]=Math.max(+a[x]||0,y);else if(y===true)a[x]=true;nv=JSON.stringify(a)}}
    if(nv==null)continue;localStorage.setItem(to,nv);if(localStorage.getItem(to)===nv)localStorage.removeItem(k)}}catch(e){}}

function paintStars(){const s=get('stars',0);document.querySelectorAll('[data-stars]').forEach(e=>e.textContent=s)}
function addStars(n){set('stars',get('stars',0)+n);paintStars();
  document.querySelectorAll('.badge').forEach(b=>{b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')})}
function confetti(){if(reduce)return;
  for(let i=0;i<32;i++){const d=document.createElement('i');d.className='cf';d.style.left=(28+Math.random()*44)+'%';d.style.background=C.cols[i%5];
    d.style.setProperty('--dx',(Math.random()*420-210)+'px');d.style.setProperty('--r',(Math.random()*720-360)+'deg');d.style.animationDelay=(Math.random()*.15)+'s';
    document.body.appendChild(d);setTimeout(()=>d.remove(),1700)}}
function shake(el){el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')}

/* Coach's pick. Skill IDs start with the world's name (bio.habitat, read.letter.m). */
function miss(c){const m=get('miss',{});m[c]=(m[c]||0)+1;set('miss',m)}
/* Finishing a lesson clears its misses and gives a token. `clear` lists extra skill IDs the lesson covered. */
function trained(c,clear=[],max=Infinity){const m=get('miss',{});[c,...clear].forEach(x=>delete m[x]);set('miss',m);const t=get('tokens',{});if((t[c]||0)>=max)return false;t[c]=(t[c]||0)+1;set('tokens',t);return true}
function tokens(){return get('tokens',{})}
function useToken(cs){const t=get('tokens',{}),c=cs.find(x=>t[x]>0);if(!c)return null;t[c]--;set('tokens',t);return c}
function weakest(prefix=''){const e=Object.entries(get('miss',{})).filter(([k])=>k.startsWith(prefix)).sort((a,b)=>b[1]-a[1])[0];return e&&e[1]>0?e[0]:null}

/* Speech: the browser's built-in voice. Always optional: games work with the sound off. */
const synth=window.speechSynthesis||null;
/* A browser can have speechSynthesis but no voices at all, and then it says nothing. Voices can arrive late,
   so wait for voiceschanged or about a second before deciding; if voices come later, speech comes back. */
let noVoices=false;
function voiceCheck(){const was=noVoices,on=soundOn();noVoices=!synth.getVoices().length;
  if(noVoices!==was){paintSound();if(soundOn()!==on)document.dispatchEvent(new CustomEvent('academy-sound',{detail:soundOn()}))}}
if(synth&&synth.getVoices&&!synth.getVoices().length){setTimeout(voiceCheck,1000);if(synth.addEventListener)synth.addEventListener('voiceschanged',voiceCheck)}
const canSpeak=()=>!!synth&&typeof SpeechSynthesisUtterance!=='undefined'&&!noVoices;
/* A room with recorded clips (shared/voice.js and its voice/clips.js) can play sound even where the browser has no voice. */
const VO=window.Voice||null,clipsHere=()=>!!VO&&VO.ready(),RATE0=C.rate||0.9;   // RATE0: the built-in voice's normal speed
const canPlay=()=>!!(window.AudioContext||window.webkitAudioContext);
const canSound=()=>canSpeak()||(!!C.beeps&&canPlay())||clipsHere();
const soundOn=()=>canSound()&&get('sound',true);
function voices(){return canSpeak()?synth.getVoices().filter(v=>/^en([-_]|$)/i.test(v.lang)):[]}
function voice(){const vs=voices(),want=get('voice','');
  return vs.find(v=>v.name===want)||best(vs)}
/* a Canadian voice first, then American, then any English one, built-in before online */
function best(vs){const f=re=>vs.find(v=>re.test(v.lang)&&v.localService)||vs.find(v=>re.test(v.lang));
  return f(/en[-_]CA/i)||f(/en[-_]US/i)||vs.find(v=>v.localService)||vs[0]||null}
/* say(): the room's recorded voice (shared/voice.js) when every piece of the line has a clip, otherwise the built-in voice. */
function say(text,o={}){if(!soundOn()&&!o.force)return false;
  if(VO&&VO.play(text,{onend:o.onend,onstart:o.onstart,onboundary:o.onboundary,rate:(o.rate||get('rate',RATE0))/RATE0,fallback:t=>speak(t,o)})){if(canSpeak())synth.cancel();return true}
  return speak(text,o)}
function speak(text,o={}){if(!canSpeak())return false;if(VO)VO.stop();
  synth.cancel();const u=new SpeechSynthesisUtterance(text),v=voice();
  if(v){u.voice=v;u.lang=v.lang}else u.lang='en-CA';
  u.rate=(o.rate||get('rate',RATE0))*(window.Voice?Voice.speed():1);u.pitch=1.05;
  if(o.onend){u.onend=o.onend;u.onerror=o.onend}
  if(o.onstart)u.onstart=o.onstart;if(o.onboundary)u.onboundary=o.onboundary;
  synth.speak(u);return true}
function hush(){if(VO)VO.stop();if(canSpeak())synth.cancel()}
function paintSound(){const on=soundOn(),can=canSound();document.documentElement.classList.toggle('nosound',!on);
  document.querySelectorAll('[data-sound]').forEach(b=>{b.setAttribute('aria-pressed',on);
    b.textContent=on?'🔊 Sound on':can?'🔇 Sound off':'🔇 No sound here';
    b.title=can?C.title:C.noSound||'This screen cannot play sound. Tap to see how to get sound.'})}
/* Why there's no sound, and how to get it: the world's link (data-link on <html>) opens in the phone's own browser. */
function noSoundHelp(){let d=document.getElementById('nosoundHelp');if(d){d.remove();return}
  const link=document.documentElement.dataset.link;d=document.createElement('div');d.id='nosoundHelp';d.className='nshelp';d.setAttribute('role','dialog');d.setAttribute('aria-label','How to get sound');
  d.innerHTML=`<div class="wrap"><p>${C.cant}</p>
    <p>${C.hear}, open this page in your phone's own browser (Chrome on Android, Safari on iPhone).</p>
    <div class="row">${link?`<a class="btn" href="${link}" target="_blank" rel="noopener">Open in my browser</a><button class="btn alt" id="nsCopy">Copy the link</button>`:''}<button class="btn alt" id="nsClose">Close</button></div></div>`;
  document.body.prepend(d);d.querySelector('#nsClose').onclick=()=>d.remove();
  const c=d.querySelector('#nsCopy');if(c)c.onclick=async()=>{try{await navigator.clipboard.writeText(link);c.textContent='Copied!'}catch(e){c.textContent=link}};
  d.querySelector('.btn').focus()}
function setSound(on){set('sound',on);if(!on)hush();paintSound();document.dispatchEvent(new CustomEvent('academy-sound',{detail:on}))}
/* For Reading Town's letter-sound check: what this device can say. 'academy-voices' tells the page when more voices arrive. */
function speechInfo(){return{synth:'speechSynthesis' in window,utter:typeof SpeechSynthesisUtterance!=='undefined',voices:canSpeak()?synth.getVoices().length:0,
  inApp:/; wv\)|FBAN|FBAV|Instagram|Claude/i.test(navigator.userAgent)}}

const STAR='<svg viewBox="0 0 50 50" aria-hidden="true"><path fill="#fff7d1" stroke="#c98f00" stroke-width="2" d="M25 4l6.2 13.4 14.6 1.6-10.9 9.9 3 14.4L25 36l-12.9 7.3 3-14.4L4.2 19l14.6-1.6z"/></svg>';
function boot(){
  document.querySelectorAll('.badge[data-star]').forEach(b=>b.insertAdjacentHTML('afterbegin',STAR));paintStars();
  document.querySelectorAll('[data-sound]').forEach(b=>b.addEventListener('click',()=>canSound()?setSound(!soundOn()):noSoundHelp()));paintSound();
  if(world==='read'&&canSpeak()&&synth.addEventListener)synth.addEventListener('voiceschanged',()=>document.dispatchEvent(new Event('academy-voices')))}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
return{get,set,rnd,pick,shuffle,addStars,paintStars,confetti,shake,miss,trained,tokens,useToken,weakest,
  say,hush,soundOn,setSound,canSpeak,canPlay,noSoundHelp,speechInfo,voices,voice,reduce,STAR};
})();

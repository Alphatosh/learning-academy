/* Learning Academy core (Music Studio copy). Copied from Reading Town's academy.js (saving, stars, tokens,
   misses, confetti, shake, helpers, speech) with two changes:
   1. Kid profiles: load ../../shared/profiles.js (repo root) first. Each player's saves live under their own
      keys (music-p1.stars, music-p2.band ...), like the Math Arcade's arcade-p1.stars.
   2. One sound switch covers both the spoken voice and the instrument sounds (shared/music.js), and it can
      turn on when the device has instrument sound but no voice.
   Subject content (notes, rhythms, questions, drawings) lives in shared/music.js. */
window.Academy=(()=>{
const W='music-',PR=window.Profiles;if(PR)PR.adopt(W);
const P=()=>PR?PR.prefix(W):W;
const get=(k,d)=>{try{const v=localStorage.getItem(P()+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const set=(k,v)=>{try{localStorage.setItem(P()+k,JSON.stringify(v))}catch(e){}try{if(PR&&PR.played)PR.played(W,k)}catch(e){}};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

function paintStars(){const s=get('stars',0);document.querySelectorAll('[data-stars]').forEach(e=>e.textContent=s)}
function addStars(n){set('stars',get('stars',0)+n);paintStars();
  document.querySelectorAll('.badge').forEach(b=>{b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')})}
function confetti(){if(reduce)return;const cols=['#ffcf3d','#c2338a','#55a447','#1f6fc0','#8a5ae0'];
  for(let i=0;i<32;i++){const d=document.createElement('i');d.className='cf';d.style.left=(28+Math.random()*44)+'%';d.style.background=cols[i%5];
    d.style.setProperty('--dx',(Math.random()*420-210)+'px');d.style.setProperty('--r',(Math.random()*720-360)+'deg');d.style.animationDelay=(Math.random()*.15)+'s';
    document.body.appendChild(d);setTimeout(()=>d.remove(),1700)}}
function shake(el){el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')}

/* Coach's pick. Skill IDs start with the world's name (music.key.D, music.note.E4, music.rhythm.ee). */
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
const VO=window.Voice||null,clipsHere=()=>!!VO&&VO.ready(),RATE0=0.9;
const canPlay=()=>!!(window.AudioContext||window.webkitAudioContext);
const canSound=()=>canSpeak()||canPlay()||clipsHere();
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
  u.rate=(o.rate||get('rate',0.9))*(window.Voice?Voice.speed():1);u.pitch=1.05;
  if(o.onend){u.onend=o.onend;u.onerror=o.onend}
  synth.speak(u);return true}
function hush(){if(VO)VO.stop();if(canSpeak())synth.cancel()}
function paintSound(){const on=soundOn(),can=canSound();document.documentElement.classList.toggle('nosound',!on);
  document.querySelectorAll('[data-sound]').forEach(b=>{b.setAttribute('aria-pressed',on);
    b.textContent=on?'🔊 Sound on':can?'🔇 Sound off':'🔇 No sound here';
    b.title=can?'Turn the music and spoken words on or off':'This screen cannot play sound. Tap to see how to get sound.'})}
/* Why there's no sound, and how to get it: the world's link (data-link on <html>) opens in the phone's own browser. */
function noSoundHelp(){let d=document.getElementById('nosoundHelp');if(d){d.remove();return}
  const link=document.documentElement.dataset.link;d=document.createElement('div');d.id='nosoundHelp';d.className='nshelp';d.setAttribute('role','dialog');d.setAttribute('aria-label','How to get sound');
  d.innerHTML=`<div class="wrap"><p><b>This screen can't play sound.</b> Everything still works with pictures and words, but music is more fun with sound.</p>
    <p>To hear the notes, open this page in your phone's own browser (Chrome on Android, Safari on iPhone).</p>
    <div class="row">${link?`<a class="btn" href="${link}" target="_blank" rel="noopener">Open in my browser</a><button class="btn alt" id="nsCopy">Copy the link</button>`:''}<button class="btn alt" id="nsClose">Close</button></div></div>`;
  document.body.prepend(d);d.querySelector('#nsClose').onclick=()=>d.remove();
  const c=d.querySelector('#nsCopy');if(c)c.onclick=async()=>{try{await navigator.clipboard.writeText(link);c.textContent='Copied!'}catch(e){c.textContent=link}};
  d.querySelector('.btn').focus()}
function setSound(on){set('sound',on);if(!on)hush();paintSound();document.dispatchEvent(new CustomEvent('academy-sound',{detail:on}))}

const STAR='<svg viewBox="0 0 50 50" aria-hidden="true"><path fill="#fff7d1" stroke="#c98f00" stroke-width="2" d="M25 4l6.2 13.4 14.6 1.6-10.9 9.9 3 14.4L25 36l-12.9 7.3 3-14.4L4.2 19l14.6-1.6z"/></svg>';
function boot(){
  document.querySelectorAll('.badge[data-star]').forEach(b=>b.insertAdjacentHTML('afterbegin',STAR));paintStars();
  document.querySelectorAll('[data-sound]').forEach(b=>b.addEventListener('click',()=>canSound()?setSound(!soundOn()):noSoundHelp()));paintSound()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
return{get,set,rnd,pick,shuffle,addStars,paintStars,confetti,shake,miss,trained,tokens,useToken,weakest,
  say,hush,soundOn,setSound,canSpeak,canPlay,noSoundHelp,voices,voice,reduce,STAR};
})();

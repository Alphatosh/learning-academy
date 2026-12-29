/* 👉 What to do next, in every room. A child should never finish listening to a page and wonder what to tap.
   This file adds one short line to three kinds of page, shows it, makes the right button glow, and says it once the
   page's own talking has finished:
     the list of levels      "Tap the glowing level to start."
     a Learn card            "Tap Next to go on.", or, on the last card, "Now you try. Tap Start practice."
     the end of a round      "Tap the glowing button to go on." (unless the room has just said what to tap)
   In practice and games the room asks its own questions; if a child does nothing for a while after a question, it says
   "Your turn. Tap your answer." or "Tap Check when you are ready.", once for each question.
   It finds the pages by the marks every room shares: #vLevels and a.lvl, #stage and .lnext, and #done.
   Load it after shared/voice.js and the world's academy.js. LINES is read by shared/voice-make/make.py, so
   every room that loads this file has these lines recorded. A room with a sound switch of its own (Graph Lab) sets
   Guide.app={say,soundOn}. */
(function(root){
const LINES={level:'Tap the glowing level to start.',next:'Tap Next to go on.',practice:'Now you try. Tap Start practice.',
  button:'Tap the glowing button to go on.',answer:'Your turn. Tap your answer.',check:'Tap Check when you are ready.'};
if(typeof window==='undefined'){module.exports={LINES};return}
const IDLE=12000,$=(s,e=document)=>e.querySelector(s),shown=e=>!!e&&!e.closest('[hidden]');
const app=()=>root.Guide.app||[window.Academy,window.Arcade,window.Lab].find(x=>x&&x.say);
const V=()=>window.Voice;
const css=document.createElement('style');css.textContent=`
.g-next{display:flex;align-items:center;justify-content:center;gap:10px;margin:16px auto 10px;padding:8px 18px 8px 8px;width:fit-content;max-width:100%;border-radius:999px;background:light-dark(#fff3c4,#3d3410);color:light-dark(#3a2c00,#ffeeb0);font-weight:700;font-size:1.05rem;line-height:1.25;text-align:left}
.g-next button{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:light-dark(#fff,#1d1f24);font-size:1.15rem;cursor:pointer}
.g-glow{outline:4px solid #ffb300!important;outline-offset:4px}
@media(prefers-reduced-motion:no-preference){.g-glow.g-now{animation:gGlow 1.1s ease-in-out infinite alternate}}
@keyframes gGlow{to{outline-offset:9px;outline-color:#ff7a00}}`;
let page='',saidAt=0,opened=0,touched=0,quietFrom=0,glowing=null;
/* Which page is showing, where its line goes, and which button it means. */
function look(){
  const ls=$('#vLevels'),L=$('#levels');
  if(shown(ls)&&L){const all=[...L.querySelectorAll('a.lvl')];if(!all.length)return null;
    return{key:'levels',line:LINES.level,at:L,to:all.find(a=>!/★★★/.test(a.textContent)&&!a.querySelector('.tag.ok'))||all[all.length-1]}}
  const st=$('#stage');if(!shown(st))return null;
  const d=$('#done');if(shown(d)){const b=$('.btn.acc',d)||$('.btn',d);if(b){const t=b.closest('.row')||b;
    return{key:'done:'+location.hash+d.textContent.length,line:/^\s*Next\b/.test(b.textContent)?LINES.next:LINES.button,at:t,to:b,end:true}}}
  const r=$('.lnext',st);if(r){const b=[...r.querySelectorAll('.btn')].filter(x=>!x.matches('.alt')).pop();
    if(b)return{key:'learn:'+location.hash,line:/^\s*Next\b/.test(b.textContent)?LINES.next:/^\s*Start practice/.test(b.textContent)?LINES.practice:LINES.button,at:r,to:b,quiet:!!$("#qBox button",st)&&!$("#another",st)}}
  /* a question: only a reminder, after a while */
  const on=[...st.querySelectorAll('button')].filter(b=>!b.disabled&&shown(b)&&!b.matches('.spk,[class*=say]')),q=st.textContent;
  const chk=on.find(b=>/^[^a-z]*check\b/i.test(b.textContent)),ch=on.filter(b=>b.closest('.choices,.ways,#qCh,#qAns,.opts'));
  if(chk)return{key:'q:'+q,line:LINES.check,idle:true};
  if(ch.length>1)return{key:'q:'+q,line:LINES.answer,idle:true};
  return null}
function glow(b,now){if(glowing&&glowing!==b)glowing.classList.remove('g-glow','g-now');glowing=b||null;if(b){b.classList.add('g-glow');b.classList.toggle('g-now',!!now)}}
const words=l=>l.replace(/Tap (Next|Start practice|Check)/,'Tap <b>$1</b>');
const say=l=>{const A=app();if(A)A.say(l)};
function strip(p){const old=$('.g-next');if(old&&old.dataset.line===p.line&&old.nextElementSibling===p.at)return;if(old)old.remove();
  const n=document.createElement('p');n.className='g-next';n.dataset.line=p.line;
  n.innerHTML=`<button type="button" class="g-say" aria-label="Hear what to do next">🔊</button><span><span aria-hidden="true">👉</span> ${words(p.line)}</span>`;
  n.firstChild.onclick=()=>say(p.line);p.at.before(n)}
function tick(){const p=look(),t=Date.now(),v=V(),busy=v&&v.busy&&v.busy();if(busy||!quietFrom)quietFrom=busy?0:t;
  const k=p?p.key:'';if(k!==page){page=k;opened=t;saidAt=0;if(!p||p.idle){const o=$('.g-next');if(o)o.remove();glow(null)}}
  if(!p)return;
  if(!p.idle){strip(p);glow(p.to,saidAt)}
  if(saidAt||busy||!quietFrom||p.quiet)return;const A=app();if(!A||!A.soundOn||!A.soundOn())return;
  /* wait for the page's own words, and don't talk over a child who is busy trying things */
  const wait=p.idle?IDLE:touched>opened+400?6000:900;
  if(t-Math.max(quietFrom,opened,touched)<wait)return;
  saidAt=t;if(p.end&&v&&/\btap\b/i.test(v.last||''))return;
  say(p.line)}
addEventListener('pointerdown',()=>{touched=Date.now()},true);addEventListener('keydown',()=>{touched=Date.now()},true);
const start=()=>{document.head.appendChild(css);tick();setInterval(tick,300)};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
root.Guide={LINES,look};
})(typeof window!=='undefined'?window:this);

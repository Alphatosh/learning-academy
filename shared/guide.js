/* 👉 What to do next, in every room. A child should never finish listening to a page and wonder what to tap.
   This file adds one short line to three kinds of page, shows it, makes the right button glow, and says it once the
   page's own talking has finished:
     the list of levels      "Tap the glowing level to start."
     a Learn card            "Tap Next to go on.", or, on the last card, "Now you try. Tap Start practice."
     the end of a round      "Tap the glowing button to go on." (unless the room has just said what to tap)
   HOW, below, holds the lines that tell how a few boards work.
   In practice and games the room asks its own questions; if a child does nothing for a while after a question, it says
   "Your turn. Tap your answer." or "Tap Check when you are ready.", once for each question.
   It leaves a child time to do what the page asked for: after "Press Play to watch Bolt go", the line about Next waits
   until the child has tried it, or for a while. "Tap Next to go on." is said on the first two cards of a visit; after
   that the glowing button is enough, and the line is only said to a child who has stopped.
   It also keeps things in view on a small screen: a Learn card starts at the top of the screen (as practice and games
   do), and a Next button that comes up below the edge is scrolled to. A new page fades in.
   It finds the pages by the marks every room shares: #vLevels and a.lvl, #stage and .lnext, and #done.
   Load it after shared/voice.js and the world's academy.js. LINES is read by shared/voice-make/make.py, so
   every room that loads this file has these lines recorded. A room with a sound switch of its own (Graph Lab) sets
   Guide.app={say,soundOn}. */
(function(root){
const LINES={level:'Tap the glowing level to start.',next:'Tap Next to go on.',practice:'Now you try. Tap Start practice.',
  button:'Tap the glowing button to go on.',answer:'Your turn. Tap your answer.',check:'Tap Check when you are ready.'};
/* Some boards say what to reach ("Get the gem, then go to the charger.") but not which buttons to use. For these rooms:
   the button that shows such a board is up, and how it works, said once a visit to a child who hasn't touched anything. */
const HOW={
  'code-quest/robot-path':[['Play','Tap the arrows to make a program. Then press Play.']],
  'code-quest/loop-land':[['Play','Tap the tiles to make a program. Then press Play.']],
  'code-quest/block-builder':[['Play','Drag the blocks together to make a program. Then press Play.']],
  'code-quest/turtle':[['Play','Drag the blocks together to make a program. Then press Play.']],
  'code-quest/python':[['Run','Tap the lines of code to make a program. Then press Run.']],
  'code-quest/kitchen':[['Check','Tap the cards in order. Then tap Check.']],
  'physics-lab/forces':[['Roll','Pick how high to make the ramp. Then press Roll.'],['Push','Pick how hard to push. Then press Push.'],['Pull','Pick how hard to pull. Then press Pull.']],
  'chemistry-lab/states':[['Set it','Pick what to do. Then press Set it.']],
  'reading-town/bridge':[['Blend it','Tap the letters to build the word. Then tap Blend it.']],
  'reading-town/yard':[['Blend it','Tap the letters to build the word. Then tap Blend it.']]};
if(typeof window==='undefined'){module.exports={LINES,HOW};return}
const IDLE=12000,ASKED=5000,$=(s,e=document)=>e.querySelector(s),shown=e=>!!e&&!e.closest('[hidden]');
const app=()=>root.Guide.app||[window.Academy,window.Arcade,window.Lab].find(x=>x&&x.say);
const V=()=>window.Voice;
const css=document.createElement('style');css.textContent=`
.g-next{display:flex;align-items:center;justify-content:center;gap:10px;margin:16px auto 10px;padding:8px 18px 8px 8px;width:fit-content;max-width:100%;border-radius:999px;background:light-dark(#fff3c4,#3d3410);color:light-dark(#3a2c00,#ffeeb0);font-weight:700;font-size:1.05rem;line-height:1.25;text-align:left}
.g-next button{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:light-dark(#fff,#1d1f24);font-size:1.15rem;cursor:pointer}
#stage .btn,.g-next{scroll-margin:16px}
.g-glow{outline:4px solid #ffb300!important;outline-offset:4px}
@media(prefers-reduced-motion:no-preference){.g-glow.g-now{animation:gGlow 1.1s ease-in-out infinite alternate}}
@keyframes gGlow{to{outline-offset:9px;outline-color:#ff7a00}}`;
/* How long the page must have been quiet, in ms, before the line is said. */
let nexts=0;
const wait=p=>{if(p.how)return 3000;if(p.idle)return IDLE;if(p.end)return touched>opened+400?6000:900;
  const tried=touched>opened+400;if(tried)return 6000;
  const c=$('#stage');if(p.key.slice(0,6)==='learn:'&&c&&/\b(press|tap|drag)\b/i.test([...c.querySelectorAll('p,.bub,.say')].filter(e=>!e.matches('.g-next')&&!e.closest('.g-next,.lnext')).map(e=>e.textContent).join(' ')))return ASKED;
  return p.line===LINES.next&&nexts>=2?ASKED:900};
/* Small screens: bring something into view, gently. up: put its top at the top of the screen. */
const calm=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const bring=(e,up)=>{if(!e||!e.getBoundingClientRect||!e.scrollIntoView)return;const b=e.getBoundingClientRect();if(!b.height)return;
  if(up?b.top>0:b.bottom>innerHeight-8)e.scrollIntoView({behavior:calm()?'auto':'smooth',block:up?'start':'end'})};
const small=()=>innerWidth<700&&innerHeight<1000;
const fade=()=>{const e=['#vLevels','#stage'].map(s=>$(s)).find(shown);
  if(e&&e.animate&&!calm())e.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:200,easing:'ease-out'})};
let nextSeen=null;
function follow(){const st=$('#stage');if(!shown(st))return;
  const n=[...st.querySelectorAll('button.btn,a.btn')].filter(b=>/^\s*(Next|Keep going|Continue|Go on)\b/.test(b.textContent)&&shown(b)&&!b.closest('.lnext')).pop()||null;
  if(n!==nextSeen){nextSeen=n;if(n)bring(n)}}
let page='',saidAt=0,opened=0,touched=0,quietFrom=0,glowing=null;
const myHow=(Object.entries(HOW).find(([k])=>location.pathname.includes('/'+k+'/'))||[0,[]])[1],told=new Set();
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
  const how=!/^#\w+(-learn.*)?$/.test(location.hash)&&myHow.find(h=>!told.has(h[1])&&[...st.querySelectorAll('button')].some(b=>new RegExp('^\\W*'+h[0]+'\\b').test(b.textContent)));
  if(how)return{key:'how:'+location.hash,line:how[1],idle:true,how:true};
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
  follow();if(!p)return;
  if(!p.idle){strip(p);glow(p.to,saidAt)}
  if(p.how&&(touched>opened+400||!(v&&v.has&&v.has(p.line)))){told.add(p.line);return}
  if(saidAt||busy||!quietFrom||p.quiet)return;const A=app();if(!A||!A.soundOn||!A.soundOn())return;
  /* wait for the page's own words, and don't talk over a child who is busy trying things */
  if(t-Math.max(quietFrom,opened,touched)<wait(p))return;
  saidAt=t;if(p.how)told.add(p.line);if(!p.idle)bring(p.to);if(p.line===LINES.next)nexts++;if(p.end&&v&&/\btap\b/i.test(v.last||''))return;
  say(p.line)}
addEventListener('pointerdown',()=>{touched=Date.now()},true);addEventListener('keydown',()=>{touched=Date.now()},true);
addEventListener('hashchange',()=>setTimeout(()=>{fade();const st=$('#stage');if(small()&&shown(st)&&!shown($('#done')))bring(st,true)},0));
const start=()=>{document.head.appendChild(css);tick();setInterval(tick,300)};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
root.Guide={LINES,HOW,look};
})(typeof window!=='undefined'?window:this);

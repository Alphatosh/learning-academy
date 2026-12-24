/* 🐝 A buddy who reacts: the room's character sits by the question and shows how things are going.
   Right answer: a happy hop. Not quite: a kind, thinking tilt (never a frown or a cross). Finished: a little dance.
   With "reduce motion" on, the face still changes but nothing moves.

   A world gives the drawing: an SVG with three faces, groups with class bd-idle, bd-happy and bd-think
   (and parts with class bd-wing flap while she's happy). Then:
     Buddy.html(svg, label)   the buddy as a button (tap her to hear the question again)
     Buddy.mood(el, 'happy' | 'think' | 'dance' | 'idle')
   Load it in any page; it adds its own small styles. */
window.Buddy=(()=>{
const css=`.buddy{display:inline-grid;place-items:center;flex:none;width:var(--bs,92px);height:var(--bs,92px);padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.buddy svg{width:100%;height:100%;display:block;overflow:visible;transform-origin:50% 92%}
.buddy .bd-f{display:none}.buddy[data-face=idle] .bd-idle,.buddy[data-face=happy] .bd-happy,.buddy[data-face=dance] .bd-happy,.buddy[data-face=think] .bd-think{display:inline}
.buddy .bd-wing{transform-box:fill-box;transform-origin:50% 100%}
.buddy[data-face=idle] svg{animation:bd-bob 2.8s ease-in-out infinite}
.buddy.bd-go[data-face=happy] svg{animation:bd-hop .8s ease-out}
.buddy.bd-go[data-face=think] svg{animation:bd-tilt 1.1s ease-in-out}
.buddy.bd-go[data-face=dance] svg{animation:bd-dance 1.3s ease-in-out 2}
.buddy[data-face=happy] .bd-wing,.buddy[data-face=dance] .bd-wing{animation:bd-flap .14s ease-in-out infinite alternate}
@keyframes bd-bob{50%{transform:translateY(-4px)}}
@keyframes bd-hop{0%{transform:none}35%{transform:translateY(-18px) rotate(-8deg) scale(1.06)}65%{transform:translateY(-6px) rotate(5deg)}100%{transform:none}}
@keyframes bd-tilt{0%{transform:none}30%,75%{transform:rotate(-11deg) translateX(-3px)}100%{transform:none}}
@keyframes bd-dance{0%,100%{transform:none}25%{transform:rotate(-13deg) translateY(-8px)}50%{transform:translateY(-14px) scale(1.05)}75%{transform:rotate(13deg) translateY(-8px)}}
@keyframes bd-flap{to{transform:scaleY(.55)}}
@media(prefers-reduced-motion:reduce){.buddy svg,.buddy .bd-wing{animation:none!important}}`;
function style(){if(document.getElementById('buddyCss'))return;const s=document.createElement('style');s.id='buddyCss';s.textContent=css;document.head.appendChild(s)}
if(document.head)style();else document.addEventListener('DOMContentLoaded',style);
const timers=new WeakMap();
function html(svg,label,cls=''){return`<button type="button" class="buddy ${cls}" data-face="idle" aria-label="${String(label).replace(/"/g,'&quot;')}">${svg}</button>`}
function mood(el,m='idle',ms){if(!el)return;clearTimeout(timers.get(el));el.classList.remove('bd-go');void el.offsetWidth;el.dataset.face=m;
  if(m==='idle')return;el.classList.add('bd-go');
  if(m!=='dance')timers.set(el,setTimeout(()=>{el.classList.remove('bd-go');el.dataset.face='idle'},ms||1700))}
return{html,mood};
})();

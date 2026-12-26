/* Bolt, Code Quest's robot. Our own character: a friendly little robot with a screen face, a light-bulb antenna
   and a yellow heart light. Bolt does exactly what the child's program says.
   Bolt.inner()            the drawing as SVG parts in a 100 × 100 box (used inside the Robot Path board)
   Bolt.svg({mood,label})  a standalone picture. mood: '' (ready), 'happy', 'bonk' (bumped), 'think'
   Moods and where Bolt looks are switched with classes on any parent: .happy, .bonk, .look-up/-down/-left/-right */
window.Bolt=(()=>{
const INNER=`<g class="bf">
  <path d="M50 15V7" stroke="#3d4556" stroke-width="3.5" stroke-linecap="round"/>
  <circle class="b-bulb" cx="50" cy="7" r="5.5" fill="#ffcf3d" stroke="#8a6400" stroke-width="1.5"/>
  <path d="M27 63 Q15 67 18 79" stroke="#0b4f66" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M73 63 Q85 67 82 79" stroke="#0b4f66" stroke-width="5" fill="none" stroke-linecap="round"/>
  <rect x="30" y="83" width="16" height="11" rx="5.5" fill="#26282e"/><rect x="54" y="83" width="16" height="11" rx="5.5" fill="#26282e"/>
  <rect x="44" y="50" width="12" height="7" fill="#3d4556"/>
  <rect x="27" y="55" width="46" height="30" rx="10" fill="#1594bd" stroke="#0b4f66" stroke-width="3"/>
  <circle class="b-heart" cx="50" cy="70" r="6.5" fill="#ffcf3d" stroke="#8a6400" stroke-width="1.5"/>
  <rect x="22" y="14" width="56" height="39" rx="13" fill="#eaf7fc" stroke="#0b4f66" stroke-width="3"/>
  <rect x="29" y="20.5" width="42" height="26" rx="9" fill="#123447"/>
  <g class="b-face" fill="none" stroke="#6fe3ff" stroke-width="2.6" stroke-linecap="round">
    <g class="b-ready"><g class="b-eyes"><circle cx="42" cy="31" r="4.6" fill="#6fe3ff" stroke="none"/><circle cx="58" cy="31" r="4.6" fill="#6fe3ff" stroke="none"/></g><path d="M44.5 39.5 Q50 43.5 55.5 39.5"/></g>
    <g class="b-happy"><path d="M37.5 33 Q42 26.5 46.5 33M53.5 33 Q58 26.5 62.5 33"/><path d="M43 38.5 Q50 45.5 57 38.5"/></g>
    <g class="b-bonk"><path d="M39 27.5l6 6M45 27.5l-6 6M55 27.5l6 6M61 27.5l-6 6"/><path d="M44.5 42 Q50 37.5 55.5 42"/></g>
  </g></g>`;
const CSS=`.bf .b-happy,.bf .b-bonk{display:none}
.happy .bf .b-ready,.bonk .bf .b-ready{display:none}
.happy .bf .b-happy{display:inline}.bonk .bf .b-bonk{display:inline}
.bf .b-eyes{transition:transform .2s}
.look-left .bf .b-eyes{transform:translate(-3px,0)}.look-right .bf .b-eyes{transform:translate(3px,0)}
.look-up .bf .b-eyes{transform:translate(0,-2.5px)}.look-down .bf .b-eyes{transform:translate(0,2.5px)}
.happy .bf .b-bulb,.happy .bf .b-heart{fill:#fff3a8}
@media(prefers-reduced-motion:reduce){.bf .b-eyes{transition:none}}`;
function style(){if(typeof document==='undefined'||document.getElementById('bolt-css'))return;const s=document.createElement('style');s.id='bolt-css';s.textContent=CSS;document.head.appendChild(s)}
const inner=()=>{style();return INNER};
function svg(o={}){style();return`<svg class="boltpic ${o.mood||''} ${o.cls||''}" viewBox="0 0 100 100" role="img" aria-label="${o.label||'Bolt the robot'}">${INNER}</svg>`}
/* Bolt.says(html,mood): Bolt with a speech bubble (code.css .boltsays), used on the end card */
function says(html,mood=''){return`<div class="boltsays ${mood}">${svg({mood,label:'Bolt says'})}<div class="bubble">${html}</div></div>`}
return{inner,svg,says}})();

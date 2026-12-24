/* Tally the raccoon, the Graph Lab's guide, drawn for shared/buddy.js: three faces (idle, happy, think) and a striped tail
   that wags while Tally is happy. window.TALLY is the SVG. Load it before the Graph Lab's own script. */
window.TALLY=`<svg viewBox="0 0 80 84" aria-hidden="true">
  <g class="bd-wing"><path d="M58 70 Q78 66 76 46 Q75 38 69 40 Q71 58 54 62Z" fill="#8a8f98"/><path d="M73 44 Q70 48 71 52 M75 52 Q71 55 70 58 M72 60 Q67 62 64 64" fill="none" stroke="#3d4048" stroke-width="4" stroke-linecap="round"/></g>
  <ellipse cx="38" cy="62" rx="20" ry="17" fill="#8a8f98"/><ellipse cx="38" cy="66" rx="12" ry="11" fill="#d9dce1"/>
  <path d="M14 22 L18 6 L30 16Z M62 22 L58 6 L46 16Z" fill="#6b707a"/><path d="M18 19 L20 11 L26 16Z M58 19 L56 11 L50 16Z" fill="#f2b8c6"/>
  <ellipse cx="38" cy="34" rx="25" ry="21" fill="#a5aab3"/>
  <path d="M14 34 Q20 24 30 28 Q36 31 38 34 Q40 31 46 28 Q56 24 62 34 Q56 42 46 40 Q40 39 38 36 Q36 39 30 40 Q20 42 14 34Z" fill="#2f3239"/>
  <path d="M27 42 Q38 56 49 42 Q44 47 38 47 Q32 47 27 42Z" fill="#f4f4f6"/><ellipse cx="38" cy="44" rx="4" ry="3" fill="#1d1f24"/>
  <g class="bd-f bd-idle"><circle cx="27" cy="33" r="4.6" fill="#fff"/><circle cx="49" cy="33" r="4.6" fill="#fff"/><circle cx="28" cy="34" r="3" fill="#1d1f24"/><circle cx="48" cy="34" r="3" fill="#1d1f24"/><path d="M33 50 Q38 53 43 50" fill="none" stroke="#1d1f24" stroke-width="2" stroke-linecap="round"/></g>
  <g class="bd-f bd-happy"><path d="M22 35 Q27 28 32 35 M44 35 Q49 28 54 35" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/><path d="M32 49 Q38 56 44 49Z" fill="#c2405c"/><circle cx="20" cy="44" r="3.6" fill="#ff8fa3" opacity=".8"/><circle cx="56" cy="44" r="3.6" fill="#ff8fa3" opacity=".8"/></g>
  <g class="bd-f bd-think"><circle cx="27" cy="33" r="4.6" fill="#fff"/><circle cx="49" cy="33" r="4.6" fill="#fff"/><circle cx="29" cy="31" r="3" fill="#1d1f24"/><circle cx="50" cy="31" r="3" fill="#1d1f24"/><path d="M42 22 Q49 18 56 23" fill="none" stroke="#2f3239" stroke-width="2.6" stroke-linecap="round"/><path d="M34 51 L42 50" stroke="#1d1f24" stroke-width="2" stroke-linecap="round"/></g>
  <ellipse cx="27" cy="77" rx="7" ry="4" fill="#2f3239"/><ellipse cx="49" cy="77" rx="7" ry="4" fill="#2f3239"/>
</svg>`;

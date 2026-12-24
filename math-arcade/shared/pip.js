/* Pip the owl, the Math Arcade's guide, drawn for shared/buddy.js: three faces (idle, happy, think) and wings that flap.
   window.PIP is the SVG. Load before shared/lab.js, which shows Pip by every lesson, game and the Shape Lab. */
window.PIP=`<svg viewBox="0 0 80 84" aria-hidden="true">
  <g class="bd-wing"><ellipse cx="15" cy="54" rx="8" ry="16" transform="rotate(18 15 54)" fill="#6c3fc4"/></g>
  <g class="bd-wing"><ellipse cx="65" cy="54" rx="8" ry="16" transform="rotate(-18 65 54)" fill="#6c3fc4"/></g>
  <ellipse cx="40" cy="48" rx="27" ry="28" fill="#8a5ae0"/><ellipse cx="40" cy="57" rx="16" ry="16" fill="#e7dcff"/>
  <path d="M16 26 L22 10 L30 24Z M64 26 L58 10 L50 24Z" fill="#6c3fc4"/>
  <circle cx="29" cy="34" r="11" fill="#fff"/><circle cx="51" cy="34" r="11" fill="#fff"/>
  <g class="bd-f bd-idle"><circle cx="30" cy="35" r="5" fill="#1d1f24"/><circle cx="50" cy="35" r="5" fill="#1d1f24"/><circle cx="31.5" cy="33" r="1.6" fill="#fff"/><circle cx="51.5" cy="33" r="1.6" fill="#fff"/></g>
  <g class="bd-f bd-happy"><path d="M23 37 Q29 28 35 37 M45 37 Q51 28 57 37" fill="none" stroke="#1d1f24" stroke-width="3.2" stroke-linecap="round"/><circle cx="21" cy="46" r="4" fill="#ff8fa3" opacity=".8"/><circle cx="59" cy="46" r="4" fill="#ff8fa3" opacity=".8"/></g>
  <g class="bd-f bd-think"><circle cx="31" cy="30" r="5" fill="#1d1f24"/><circle cx="51" cy="30" r="5" fill="#1d1f24"/><circle cx="32.5" cy="28.5" r="1.6" fill="#fff"/><circle cx="52.5" cy="28.5" r="1.6" fill="#fff"/><path d="M43 19 Q51 15 59 20" fill="none" stroke="#3d2185" stroke-width="2.6" stroke-linecap="round"/></g>
  <path d="M36 42 L44 42 L40 49Z" fill="#ffb000"/><path d="M28 75 l-3 4 M33 76 l0 4 M47 76 l0 4 M52 75 l3 4" stroke="#ffb000" stroke-width="3" stroke-linecap="round"/>
</svg>`;

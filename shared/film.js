/* 🎬 A film inside a lesson. The films are listed in videos/videos.js; this is the one player for all of them, used by the
   Video Library and by every room with a film of its own.

   A room shows its film at two moments:
     before the lesson   Film.first(id, host, go)   the first time, a big picture to tap, and a way to skip it. After the film
                                                    (or a skip) go() starts the lesson. A film this player has seen is not
                                                    offered again: go() is called at once and nothing is shown.
     when they're stuck  Film.help(id, host)        a button that plays only the part that shows the idea (videos.js: part),
                                                    over the page, then goes back to the same question.
   and any time          Film.open(id)              from a "Watch the film" button of the room's own.

   A room whose levels are #1, #2 … needs no film ids: the film is found by its lesson link in videos.js, so these do nothing on
   a page or level without one, and a new film only needs its entry there and the two scripts on its page.
     Film.lesson(host, go)   before the level's first Learn card: true if the film was offered, and then go() comes later
     Film.button(host)       "Watch the film", under the Learn cards
     Film.slip(host)         after each wrong answer: from the second one on, host gets the "See it in the film" button
   The film plays over the page, so nothing the child has done in the lesson is lost.

   Seen films are saved for each player on this device only: films-<player>.seen {film id: times}.
   Load shared/profiles.js first (it works without it), then videos/videos.js, then this file. */
window.Film=(()=>{
const W='films-',PR=window.Profiles||null;if(PR)PR.adopt(W);
const me=document.currentScript&&document.currentScript.src,HOME=me?new URL('../videos/',me).href:'';
const all=()=>window.VIDEOS||[],get=id=>all().find(v=>v.id===id)||null;
const K=()=>PR?PR.key(W,'seen'):W+'seen';
const load=()=>{try{const s=JSON.parse(localStorage.getItem(K()));return s&&typeof s==='object'?s:{}}catch(e){return{}}};
const seen=id=>load()[id]||0;
const mark=id=>{const s=load();s[id]=(s[id]||0)+1;try{localStorage.setItem(K(),JSON.stringify(s))}catch(e){}};
/* a film has its own voices: the room's voice stops first */
const hush=()=>{try{window.Voice&&Voice.stop()}catch(e){}try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}};
/* 3⁄6 is drawn as a stacked fraction */
const frac=s=>s.replace(/^(\d+)⁄(\d+)$/,'<span class="fm-fr"><span>$1</span><span>$2</span></span>');
const still=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const near=e=>e.scrollIntoView({block:'nearest',behavior:still()?'auto':'smooth'});

/* the look goes in with the first film or button, so a page that shows none is left as it was */
const CSS=`
.fm video{width:100%;aspect-ratio:16/9;display:block;border-radius:18px;background:#0f2a4a}
.fm{--fl:light-dark(#dde1e8,#353843);--fc:light-dark(#fff,#1f2128);--fb:light-dark(#f3f4f6,#14151a);--fi:light-dark(#1d1f24,#eceef2);--fg:light-dark(#2f7a2a,#62d070);color:var(--fi)}
.fm [hidden]{display:none!important}
.fm-p{background:var(--fc);border:2px solid var(--fl);border-radius:20px;padding:16px;margin-top:14px}
.fm-p h2{font:800 25px/1.15 'Baloo 2',Nunito,sans-serif;margin:0 0 10px;text-wrap:balance}
.fm-cs{display:flex;flex-wrap:wrap;gap:10px}
.fm-c{min-width:92px;min-height:64px;padding:6px 20px;border-radius:20px;background:var(--fb);border:3px solid var(--fl);color:var(--fi);font:800 24px/1.2 'Baloo 2',Nunito,sans-serif;cursor:pointer}
.fm-c:hover{border-color:#ffcf3d}.fm-c.good{border-color:var(--fg)}.fm-c:disabled{cursor:default}.fm-c:disabled:not(.good){opacity:.5}
.fm-fr{display:inline-grid;line-height:1.1;text-align:center}.fm-fr span+span{border-top:3px solid currentColor}
.fm-say{font-weight:700;margin:12px 0 0;min-height:1.6em}.fm-say:empty{display:none}
.fm-row{display:flex;flex-wrap:wrap;gap:12px;margin-top:14px}
.fm-b{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:50px;padding:8px 22px;border-radius:99px;border:0;background:#ffcf3d;color:#2e2300;font:800 19px/1.2 'Baloo 2',Nunito,sans-serif;cursor:pointer;text-decoration:none}
.fm-b.alt{background:var(--fc);color:var(--fi);border:2px solid var(--fl)}
.fm-ov{position:fixed;inset:0;z-index:70;background:light-dark(#f3f4f6,#14151a);overflow:auto;overscroll-behavior:contain;padding:12px 16px calc(28px + env(safe-area-inset-bottom))}
.fm-ov>div{max-width:min(900px,calc((100vh - 170px)*1.78));min-width:min(100%,300px);margin:0 auto}
.fm-h{display:flex;gap:12px;align-items:center;justify-content:space-between;margin-bottom:10px}
.fm-h h2{font:800 clamp(22px,4vw,30px)/1.1 'Baloo 2',Nunito,sans-serif;margin:0;text-wrap:balance}
.fm-1{max-width:620px;margin:4px 0 0}
.fm-1 h2{font:800 28px/1.12 'Baloo 2',Nunito,sans-serif;margin:0 0 10px}
.fm-pic{position:relative;display:block;width:100%;padding:0;border:0;border-radius:20px;overflow:hidden;cursor:pointer;background:#0f2a4a;aspect-ratio:16/9}
.fm-pic img{width:100%;height:100%;object-fit:cover;display:block}
.fm-pic i{position:absolute;left:50%;top:50%;width:92px;height:92px;margin:-46px 0 0 -46px;border-radius:50%;background:#ffcf3d;display:grid;place-items:center}
.fm-pic i svg{width:42px;height:42px;margin-left:7px}
.fm-pic:hover i{background:#ffe27a}
.fm :focus-visible,.fm-pic:focus-visible{outline:4px solid light-dark(#1f6fc0,#ffcf3d);outline-offset:3px}`;
let dressed=false;const dress=()=>{if(dressed)return;dressed=true;const e=document.createElement('style');e.textContent=CSS;document.head.appendChild(e)};

/* The player: the film, the guess it stops for, the question at the end. host: where it goes.
   o.try: words for the button that goes on, and o.onTry; or o.href for a link. o.part: play only [from, to]. */
function mount(id,host,o={}){const v=get(id);if(!v)return null;const P=o.part?v.part:null;dress();
  host.classList.add('fm');
  const go=(cls='')=>o.href?`<a class="fm-b ${cls}" href="${o.href}">${o.try} ▶</a>`:o.try?`<button class="fm-b fm-try ${cls}">${o.try} ▶</button>`:'';
  host.innerHTML=`<video controls playsinline preload="metadata" poster="${HOME}${v.id}/poster.jpg" src="${HOME}${v.id}/film.mp4" aria-label="${v.title}. The words are shown on screen."></video>
    <section class="fm-p fm-guess" hidden><h2>${v.guess.q}</h2><div class="fm-cs">${v.guess.choices.map(c=>`<button class="fm-c">${c}</button>`).join('')}</div></section>
    <p class="fm-say fm-said" aria-live="polite"></p>
    <section class="fm-p fm-after" hidden><h2>${v.after.q}</h2><div class="fm-cs">${v.after.choices.map((c,i)=>`<button class="fm-c" data-i="${i}" aria-label="${c[0].replace('⁄',' over ')}">${frac(c[0])}</button>`).join('')}</div><p class="fm-say fm-why" aria-live="polite"></p></section>
    <div class="fm-row">${go()}<button class="fm-b alt fm-again">${P?'Watch it again':'Watch again'}</button></div>`;
  const $=s=>host.querySelector(s),el=$('video'),G=$('.fm-guess'),A=$('.fm-after'),said=$('.fm-said');let asked=!!P,over=false;
  const leaveFull=()=>{try{if(document.fullscreenElement)document.exitFullscreen();else if(el.webkitDisplayingFullscreen)el.webkitExitFullscreen()}catch(e){}};
  const show=p=>{leaveFull();p.hidden=false;const c=p.querySelector('.fm-c:not(:disabled)');if(c)c.focus({preventScroll:true});near(p)};
  const run=()=>{hush();const p=el.play();if(p&&p.catch)p.catch(()=>{})};   // a browser may want a tap on ▶ itself
  el.addEventListener('timeupdate',()=>{const t=el.currentTime;if(el.paused||el.seeking)return;
    if(P){if(!over&&t>=P[1]){over=true;el.pause();leaveFull();const b=$('.fm-try');if(b)b.focus({preventScroll:true})}return}
    if(!asked&&t>=v.pauseAt&&t<v.resumeAt){asked=true;el.pause();show(G)}});
  /* pressing play on the film itself skips the guess */
  el.addEventListener('play',()=>{hush();G.hidden=true});
  el.addEventListener('ended',()=>{if(P)return;said.textContent='';mark(v.id);if(o.onEnd)o.onEnd();show(A)});
  el.addEventListener('error',()=>{said.textContent='This film can’t be played right now.'+(o.try?' You can go on without it.':'')});
  G.querySelectorAll('.fm-c').forEach(b=>b.onclick=()=>{said.textContent=`You said “${b.textContent}”. Let’s find out!`;G.hidden=true;el.currentTime=v.resumeAt;run();el.focus({preventScroll:true});near(el)});
  A.querySelectorAll('.fm-c').forEach(b=>b.onclick=()=>{const[c,why]=v.after.choices[b.dataset.i];$('.fm-why').textContent=why;
    if(c===v.after.ans){b.classList.add('good');A.querySelectorAll('.fm-c').forEach(x=>x.disabled=true);const t=$('.fm-try')||$('a.fm-b');if(t){t.focus({preventScroll:true});near(t)}}else b.disabled=true});
  const start=()=>{asked=!!P;over=false;said.textContent='';G.hidden=A.hidden=true;$('.fm-why').textContent='';A.querySelectorAll('.fm-c').forEach(b=>{b.disabled=false;b.classList.remove('good')});el.currentTime=P?P[0]:0;run();near(el)};
  $('.fm-again').onclick=start;const t=$('.fm-try');if(t)t.onclick=()=>o.onTry&&o.onTry();
  return{start,el,stop(){try{el.pause();el.removeAttribute('src');el.load()}catch(e){}}}}

/* The film over the page. o.part: only the part that helps; o.done: words for the way back; o.onClose. */
let box=null;
function open(id,o={}){const v=get(id);if(!v||box)return false;dress();hush();const back=document.activeElement;
  const ov=document.createElement('div');ov.className='fm-ov fm';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label',v.title);
  const words=o.done||(o.part?'Back to the question':'Back to the lesson');
  ov.innerHTML=`<div><div class="fm-h"><h2>${v.title}</h2><button class="fm-b alt fm-x" aria-label="Close the film">✕</button></div><div class="fm-host"></div></div>`;
  const others=[...document.body.children].filter(e=>e.tagName!=='SCRIPT'&&!e.inert);others.forEach(e=>{e.inert=true});
  document.body.appendChild(ov);const flow=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';
  const p=mount(id,ov.querySelector('.fm-host'),{part:o.part,try:words,onTry:()=>close()});
  const key=e=>{if(e.key==='Escape'){e.preventDefault();close()}};document.addEventListener('keydown',key);
  /* the Back button, or a link to somewhere else in the room: the film goes away and the room draws its new page */
  const gone=()=>close(true);addEventListener('hashchange',gone);
  function close(quiet){if(!box)return;box=null;p.stop();document.removeEventListener('keydown',key);removeEventListener('hashchange',gone);others.forEach(e=>{e.inert=false});document.documentElement.style.overflow=flow;ov.remove();
    if(back&&back.isConnected&&back.focus)back.focus({preventScroll:true});if(o.onClose&&!quiet)o.onClose()}
  box={close};ov.querySelector('.fm-x').onclick=()=>close();p.start();p.el.focus({preventScroll:true});return true}
const close=()=>{if(box)box.close()};

/* Before a lesson. True if the film was offered; go() then runs once, after the film or the skip. */
function first(id,host,go){const v=get(id);if(!v||seen(id)){go();return false}
  dress();let left=false;const on=()=>{if(left)return;left=true;host.innerHTML='';go()};
  host.innerHTML=`<div class="fm fm-1"><h2>Watch first: ${v.title}</h2>
    <button class="fm-pic" aria-label="Watch the film ${v.title}, ${v.length}"><img src="${HOME}${v.id}/poster.jpg" alt=""><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 3 L21 12 L5 21Z" fill="#2e2300" stroke="#2e2300" stroke-width="2" stroke-linejoin="round"/></svg></i></button>
    <div class="fm-row"><button class="fm-b fm-yes">Watch the film</button><button class="fm-b alt fm-skip">Skip to the lesson</button></div></div>`;
  const play=()=>open(id,{done:'Start the lesson',onClose:on});
  host.querySelector('.fm-pic').onclick=play;host.querySelector('.fm-yes').onclick=play;host.querySelector('.fm-skip').onclick=on;return true}

/* When a child is stuck: the part of the film that shows the idea. Added once to host. */
function help(id,host,onClose){const v=get(id);if(!v||!v.part||!host||host.querySelector('.fm-help'))return false;dress();
  const b=document.createElement('button');b.className='fm-b alt fm fm-help';b.style.marginTop='14px';b.innerHTML='<span aria-hidden="true">🎬</span> See it in the film';
  b.onclick=()=>open(id,{part:true,onClose});host.appendChild(b);return true}
/* The film of the page and level we are on, if there is one */
const here=()=>{const n=location.hash.slice(1).split('-')[0];if(!n||!HOME)return null;const page=location.pathname.replace(/\/$/,'/index.html');
  return all().find(v=>{const u=new URL(v.lesson.href,HOME);return u.pathname===page&&u.hash==='#'+n})||null};
const passed=new Set(),slips={};
function lesson(host,go){const v=here();if(!v||passed.has(v.id)||seen(v.id))return false;passed.add(v.id);return first(v.id,host,go)}
function button(host){const v=here();if(!v||!host)return;dress();const b=document.createElement('button');b.className='fm-b alt fm fm-see';
  b.innerHTML='<span aria-hidden="true">🎬</span> Watch the film';b.onclick=()=>open(v.id);host.appendChild(b)}
function slip(host){const v=here();if(!v)return;slips[v.id]=(slips[v.id]||0)+1;if(slips[v.id]>1)help(v.id,host)}
return{get,seen,mark,mount,open,close,first,help,frac,here,lesson,button,slip}})();

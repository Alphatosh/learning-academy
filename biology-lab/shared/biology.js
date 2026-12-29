/* Biology Lab content and room engine. Load after shared/academy.js (and, on a module page, after the module's data file).
   Copied from the Physics Lab's shared/physics.js, with Dr. Wren in place of Professor Newt and bio. skill IDs.
   - Sfx: the lab's little sounds, made in the browser (Web Audio). Off when the sound switch is off.
   - Wren: Dr. Wren, the lab's guide. Our own character: a small brown wren in a green field vest, with a magnifying glass.
   - ROOMS: the modules on the world hub (open ones, and the ones coming later), and coach(): the Coach's pick.
   - room(): the shared Learn → Practice → Play → Stars frame every module page runs (levels, steps, finishing, free lab).
   Skill IDs start with bio. and each level has one (Habitats & Adaptations: bio.habitat, bio.features, bio.winter, bio.adapt).
   Tokens: 🍃 Leaf Tokens, one per level, kept under bio.<room>.<level>. */
window.Bio=(()=>{
const A=Academy;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- Sound ---------- */
const Sfx=(()=>{let ctx=null,hum=null;
  function ac(){if(!A.soundOn())return null;if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;try{ctx=new C()}catch(e){return null}}
    if(ctx.state==='suspended')ctx.resume();return ctx}
  function blip(f,t,dur,vol,type='sine',f2){const c=ac();if(!c)return;const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
    if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dur+.02)}
  function play(kind){const c=ac();if(!c)return;const t=c.currentTime+.02;
    if(kind==='go')blip(440,t,.18,.14,'triangle',660);
    else if(kind==='stop')blip(330,t,.25,.14,'triangle',220);
    else if(kind==='good'){blip(784,t,.12,.16,'triangle');blip(1046,t+.09,.18,.16,'triangle')}
    else if(kind==='oops')blip(260,t,.22,.14,'sine',200);
    else if(kind==='win')[523,659,784,1046].forEach((f,i)=>blip(f,t+i*.11,.22,.18,'triangle'));
    else if(kind==='tap')blip(700,t,.06,.08,'square');
    else if(kind==='chirp'){blip(2200,t,.07,.07,'sine',2800);blip(2400,t+.09,.07,.07,'sine',3000)}}
  /* A soft rolling hum while something moves; rate 0–1 sets its pitch. */
  function roll(rate){const c=ac();if(!c){return}
    if(rate<=0){if(hum){try{hum.g.gain.setTargetAtTime(0,c.currentTime,.05);hum.o.stop(c.currentTime+.3)}catch(e){}hum=null}return}
    if(!hum){const o=c.createOscillator(),g=c.createGain();o.type='triangle';g.gain.value=0;o.connect(g);g.connect(c.destination);o.start();hum={o,g}}
    hum.o.frequency.setTargetAtTime(90+rate*160,c.currentTime,.05);hum.g.gain.setTargetAtTime(.035+rate*.04,c.currentTime,.05)}
  return{play,roll}})();

/* ---------- Dr. Wren ----------
   Wren.svg({mood,label}): mood '' (ready), 'happy', 'think'. Moods switch with classes on any parent too. */
const Wren=(()=>{
const INNER=`<g class="wr">
  <path d="M74 56 Q94 40 94 16 Q84 30 70 46Z" fill="#9a6435" stroke="#5c3a1c" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M80 44 l8 -6 M84 34 l7 -6" stroke="#5c3a1c" stroke-width="2" stroke-linecap="round"/>
  <path d="M46 86 L43 97 M58 86 L60 97" stroke="#c7924f" stroke-width="3.5" stroke-linecap="round"/>
  <ellipse cx="52" cy="62" rx="28" ry="26" fill="#a8703f" stroke="#5c3a1c" stroke-width="2.5"/>
  <ellipse cx="50" cy="68" rx="15" ry="16" fill="#efd9b4"/>
  <path d="M26 54 Q26 80 42 88 L42 52 Q34 48 26 54Z" fill="#5f7a2e" stroke="#3b4d1c" stroke-width="2"/>
  <path d="M62 52 L62 88 Q78 80 78 56 Q70 48 62 52Z" fill="#5f7a2e" stroke="#3b4d1c" stroke-width="2"/>
  <rect x="30" y="66" width="9" height="8" rx="1.5" fill="none" stroke="#3b4d1c" stroke-width="2"/><rect x="65" y="66" width="9" height="8" rx="1.5" fill="none" stroke="#3b4d1c" stroke-width="2"/>
  <circle cx="44" cy="32" r="18" fill="#a8703f" stroke="#5c3a1c" stroke-width="2.5"/>
  <path d="M29 27 Q40 19 55 24" fill="none" stroke="#f6e7c8" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M28 31 Q18 34 11 40 Q20 38 28 37Z" fill="#3a2a1a" stroke="#3a2a1a" stroke-width="1.5" stroke-linejoin="round"/>
  <g class="w-ready"><circle cx="38" cy="32" r="3.8" fill="#1d1f24"/><circle cx="39.3" cy="30.7" r="1.2" fill="#fff"/></g>
  <g class="w-happy" fill="none" stroke="#1d1f24" stroke-width="3" stroke-linecap="round"><path d="M34 33 Q38 28 42 33"/></g>
  <g class="w-think"><circle cx="40" cy="29" r="3.8" fill="#1d1f24"/><path d="M33 23 Q39 21 44 24" fill="none" stroke="#5c3a1c" stroke-width="2.5" stroke-linecap="round"/></g>
  <circle cx="50" cy="40" r="3.5" fill="#e98b5a" opacity=".45"/>
  <g class="w-glass"><path d="M64 70 Q74 70 80 80" stroke="#8a5a32" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M81 82 L72 93" stroke="#6b4a2a" stroke-width="5" stroke-linecap="round"/>
    <circle cx="88" cy="74" r="10" fill="#d9f0ff" fill-opacity=".75" stroke="#3a3f4b" stroke-width="3"/><path d="M83 70 Q86 67 90 68" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></g>
</g>`;
const CSS=`.wr .w-happy,.wr .w-think{display:none}
.happy .wr .w-ready,.think .wr .w-ready{display:none}.happy .wr .w-happy{display:inline}.think .wr .w-think{display:inline}
.lvl .stk{display:block;width:48px;height:48px;margin-top:4px}.lvl .stk svg{width:100%;height:100%;display:block}
.newstk{width:min(140px,38vw);margin:8px auto;animation:stk-in .9s cubic-bezier(.2,1.4,.4,1)}.newstk svg{width:100%;height:auto;display:block}
@keyframes stk-in{0%{transform:scale(.2) rotate(-30deg);opacity:0}100%{transform:none;opacity:1}}
@media(prefers-reduced-motion:reduce){.newstk{animation:none}}
.happy .wr .w-glass{animation:wglass .6s 2}@keyframes wglass{50%{transform:rotate(-10deg)}}.wr .w-glass{transform-origin:66px 70px}
@media(prefers-reduced-motion:reduce){.happy .wr .w-glass{animation:none}}`;
function style(){if(typeof document==='undefined'||document.getElementById('wren-css'))return;const s=document.createElement('style');s.id='wren-css';s.textContent=CSS;document.head.appendChild(s)}
const inner=()=>{style();return INNER};
function svg(o={}){style();return`<svg class="wrenpic ${o.mood||''} ${o.cls||''}" viewBox="0 0 110 100" role="img" aria-label="${o.label||'Dr. Wren'}">${INNER}</svg>`}
/* A speech bubble from Dr. Wren: the mood shows on the face. */
function says(html,mood=''){return`<div class="wrensays ${mood}">${svg({mood,label:'Dr. Wren says'})}<div class="bubble">${html}</div></div>`}
return{inner,svg,says}})();

/* ---------- The world's modules (for the hub and the coach) ---------- */
const ROOMS={
  habitats:{id:'habitats',icon:'🦊',name:'Habitats & Adaptations',page:'habitats/index.html',ages:'8–11',skill:'Where animals live, body features that help, getting through winter, and how adaptations come about',
    levels:()=>window.Habitats?Habitats.LEVELS:[],playStars:lv=>lv.play.length*3}};
/* Modules still to come: [icon, name, what it's about, ages]. The hub hides "Coming later" when there are none. */
const LATER=[['🌿','Food Chains & Webs','Who makes food, who eats whom, and keeping a prairie slough in balance','8–11'],
  ['🔎','Sorting Living Things','Alive or not, life cycles, backbone groups and branching keys','8–11'],
  ['❤️','Body Systems','Bones and muscles, the heart and lungs, and the path of food','8–11'],
  ['🔬','Cells & Microbes','Cells, the microscope, yeast and helpful bacteria','8–11']];
/* Levels open in order: a level opens once the one before it has been practised (or a grown-up unlocked them all). */
function isOpen(room,n){return n===1||A.get('unlock',false)||!!A.get(room+'-done',{})[n-1]}
/* Stars a level's game has given so far: the best for each challenge. */
function levelStars(room,lv){const b=A.get(room+'-best',{});return lv.play.reduce((s,p)=>s+(b[p.id]||0),0)}
/* Coach's pick: the skill missed most (only: one room). href is for the world hub; local is for the module's own page. */
function coach(only){const w=A.weakest('bio.');if(!w)return null;
  for(const R of Object.values(ROOMS)){if(only&&R.id!==only)continue;const lv=R.levels().find(l=>l.skill===w);
    if(lv&&isOpen(R.id,lv.n))return{room:R,n:lv.n,what:`${lv.name} (${lv.sub.toLowerCase()})`,href:`${R.page}#${lv.n}`,local:`#${lv.n}`}}
  return null}

/* ---------- The room engine: Learn → Practice → Play → Stars ----------
   R: {id, levels, play:(lv)→'Ramp Rally', title, doneTitle, token:{icon,name,gives}}
   hooks: learnTabs(lv) → [{id,label}], learn(lv,tabId,api), practice(lv,api), play(lv,api), card(lv) → html, free(api) (the 🧪 Free lab, #free), stop(). */
function room(R,hooks){
  const $=s=>document.querySelector(s);let lv=null,mode='',timer=0;
  const tokenId=()=>`bio.${R.id}.${lv.n}`;
  const playName=L=>typeof R.play==='function'?R.play(L):R.play;
  function later(fn,ms){clearTimeout(timer);const n=lv&&lv.n,m=mode;timer=setTimeout(()=>{if(lv&&lv.n===n&&mode===m)fn()},ms)}
  /* A level mastered before its sticker existed (every game in it at 3 stars): its sticker goes quietly into the burrow's tray */
  function catchUp(){const B=window.Burrow,RM=ROOMS[R.id];if(!B||!RM||!RM.playStars)return;
    for(const L of R.levels){const id=R.id+'-'+L.n;if(B.STICKERS[id]&&!B.has(id)&&levelStars(R.id,L)>=RM.playStars(L))B.give(id)}}
  function levels(){catchUp();const tk=A.tokens();
    $('#levels').innerHTML=R.levels.map(L=>{const sub=`<span class="sub">${esc(L.sub)} · ages ${L.ages}</span>`,head=`<b><span aria-hidden="true">${L.icon||''}</span> Level ${L.n}: ${esc(L.name)}</b>`;
      if(!isOpen(R.id,L.n))return`<div class="lvl off"><span class="tag soon">🔒 Practise level ${L.n-1} first</span>${head}${sub}</div>`;
      const t=tk[`bio.${R.id}.${L.n}`]||0,done=A.get(R.id+'-done',{})[L.n];
      return`<a class="lvl" href="#${L.n}">${t?`<span class="tag tk">${R.token.icon} ${t} ${R.token.name}${t>1?'s':''}</span>`:done?'<span class="tag ok">✓ Practised</span>':''}${head}${sub}${hooks.card(L)}</a>`}).join('');
    const c=coach(R.id);$('#pick').innerHTML=c?`<p style="margin:0"><b>Coach's pick:</b> ${esc(c.what)} was tricky last time.</p><a class="btn" href="${c.local}">Learn it again</a>`:''}
  function steps(cur){const n=lv.n,s=[['learn','Learn','#'+n],['practice','Investigate','#'+n+'-practice'],['play',playName(lv),'#'+n+'-play']];
    $('#steps').innerHTML=s.map(([k,t,h],i)=>`<a href="${h}"${k===cur?' aria-current="step"':''}><i>${i+1}</i>${t}</a>`).join('')}
  function learn(arg){mode='learn';steps('learn');const tabs=hooks.learnTabs(lv),ids=tabs.map(t=>t.id),id=ids.includes(arg)?arg:ids[0],i=ids.indexOf(id);
    $('#stage').innerHTML=`<div class="card"><div class="ltabs">${tabs.map((t,k)=>`<a href="#${lv.n}-learn-${t.id}" aria-label="${esc(t.label)}"${t.id===id?' aria-current="true"':''}>${k+1}</a>`).join('')}</div>
      <div id="lbody"></div>
      <div class="row lnext">${i>0?`<a class="btn alt" href="#${lv.n}-learn-${ids[i-1]}">&larr; Back</a>`:''}${i<ids.length-1?`<a class="btn acc" href="#${lv.n}-learn-${ids[i+1]}">Next &rarr;</a>`:`<a class="btn" href="#${lv.n}-practice">Start investigating &rarr;</a>`}</div></div>`;
    hooks.learn(lv,id,api)}
  function finish(html,speak){const d=$('#done');$('#game').hidden=true;d.innerHTML=html;d.hidden=false;A.confetti();Sfx.play('win');A.say(speak);const f=d.querySelector('.btn');if(f)f.focus()}
  /* n of `of` explained right the first time. clear: skill IDs practised with no slips (their misses are cleared, as is the level's own).
     Finishing the investigations gives a star and, once, a token. */
  function finishPractice(n,of,clear=[]){const got1=A.trained(tokenId(),clear,1);A.addStars(1);
    const d=A.get(R.id+'-done',{});d[lv.n]=true;A.set(R.id+'-done',d);const T=R.token;
    finish(`<h2>Investigations done!</h2><p>You got ${n} of ${of} right the first time. You earned a ⭐ star${got1?` and a ${T.icon} <b>${T.name}</b>.<br>A ${T.name} ${T.gives}.`:`. You already have a ${T.icon} ${T.name} waiting.`}</p>
      <div class="row" style="justify-content:center"><a class="btn acc" href="#${lv.n}-play">${playName(lv)} &rarr;</a><button class="btn alt" id="again">Do them again</button></div>`,
      got1?`Investigations done! You earned a star and a ${T.name}.`:'Investigations done! You earned a star.');
    $('#again').onclick=()=>{route();$('#stage').scrollIntoView({block:'start'})}}
  /* s: stars for this round (shown), add: stars added to the total, extra: more html for the card. */
  /* 3 stars in a level's game (mastered): the first time, Dr. Wren gives the level's sticker for My Burrow (shared/burrow.js) */
  function finishPlay({s,add,extra='',say='',title}){if(add)A.addStars(add);const nx=R.levels[lv.n],open=nx&&isOpen(R.id,nx.n);
    const sid=R.id+'-'+lv.n,B=window.Burrow,stk=s===3&&B&&B.STICKERS[sid]&&B.give(sid),SK=stk&&B.STICKERS[sid];
    if(stk){setTimeout(()=>Sfx.play('good'),900);say+=` Dr. Wren gives you a sticker for your burrow: the ${SK.name}!`}
    const gift=stk?`<div class="newstk" role="img" aria-label="A new sticker: ${esc(SK.name)}">${B.svg(sid)}</div>${Wren.says(`<p><b>Here is a sticker for your burrow: the ${esc(SK.name)}!</b></p>`,'happy')}`
      :s<3&&B&&B.STICKERS[sid]&&!B.has(sid)?'<p>Get 3 stars to earn a sticker for your burrow.</p>':'';
    finish(`<h2>${title||R.doneTitle}</h2><div class="bigstars" role="img" aria-label="${s} of 3 stars">${'★'.repeat(s)}${'☆'.repeat(3-s)}</div>${extra}${gift}
      <div class="row" style="justify-content:center">${stk?'<a class="btn acc" href="../../burrow/index.html"><span aria-hidden="true">🏡</span> Put it in my burrow</a>':''}${open?`<a class="btn ${stk?'alt':'acc'}" href="#${nx.n}">Next: Level ${nx.n} &rarr;</a>`:nx?`<a class="btn ${stk?'alt':'acc'}" href="#${lv.n}-practice">Investigate to open level ${nx.n}</a>`:''}<button class="btn ${nx?'alt':'acc'}" id="again">Play again</button><a class="btn alt" href="#">All levels</a><a class="btn alt" href="../index.html">Biology Lab</a></div>`,say);
    $('#again').onclick=()=>{route();$('#stage').scrollIntoView({block:'start'})}}
  function frame(){$('#stage').innerHTML='<div id="game"></div><div class="done" id="done" hidden></div>'}
  function route(){A.hush();Sfx.roll(0);clearTimeout(timer);if(hooks.stop)hooks.stop();const [n,step,arg]=location.hash.slice(1).split('-');
    if(n==='free'&&hooks.free){lv=null;mode='free';$('#vLevels').hidden=true;$('#vLevel').hidden=false;$('#lvTitle').textContent='🧪 Free lab';$('#steps').innerHTML='';
      document.title=`Free lab · ${R.title}`;$('#stage').innerHTML='';hooks.free(api);scrollTo({top:0});return}
    const L=R.levels.find(x=>String(x.n)===n&&isOpen(R.id,x.n));
    if(!L){lv=null;mode='';$('#vLevel').hidden=true;$('#vLevels').hidden=false;levels();document.title=R.title;scrollTo({top:0});return}
    lv=L;$('#vLevels').hidden=true;$('#vLevel').hidden=false;$('#lvTitle').textContent=`Level ${L.n}: ${L.name}`;document.title=`Level ${L.n}: ${L.name} · ${R.title}`;
    if(step==='practice'){mode='practice';steps('practice');frame();hooks.practice(lv,api)}
    else if(step==='play'){mode='play';steps('play');frame();hooks.play(lv,api)}
    else learn(arg);
    if(step==='practice'||step==='play')$('#vLevel').scrollIntoView({block:'start'});else scrollTo({top:0})}
  const api={get lv(){return lv},get mode(){return mode},$,later,tokenId,finishPractice,finishPlay,route};
  addEventListener('hashchange',route);route();return api}

return{Sfx,Wren,ROOMS,LATER,isOpen,levelStars,coach,room,esc}})();

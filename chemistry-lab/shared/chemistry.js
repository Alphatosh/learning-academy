/* Chemistry Lab content and room engine. Load after shared/academy.js (and, on a module page, after the module's data file).
   - Sfx: the lab's little sounds, made in the browser (Web Audio). Off when the sound switch is off.
   - Ozzie: Ozzie the octopus, the lab's guide. Our own character: a purple octopus in safety goggles, a beaker in two of his arms.
   - RULES and rules(): the lab rules (plans/chemistry-lab-plan.md, "Safety first"). They are on the world hub, on every
     Try it at home card, and Ozzie reads them the first time a player opens the lab. simOnly(): the mark on anything that is
     dangerous for real, which the app only ever shows as a simulation, with no steps or amounts to follow.
   - ROOMS: the modules on the world hub (open ones, and the ones coming later), and coach(): the Coach's pick.
   - room(): the shared Learn → Practice → Play → Stars frame every module page runs (levels, steps, finishing, free lab).
     Copied from the Physics Lab's physics.js.
   Skill IDs start with chem. and each level has one (Solids, Liquids & Gases: chem.states, chem.melt-freeze, chem.particles,
   chem.water-cycle). Tokens: 🫧 Bubble Tokens, one per level, kept under chem.<room>.<level>. */
window.Chem=(()=>{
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
    else if(kind==='push')blip(150,t,.2,.2,'sawtooth',300);
    else if(kind==='bubble'){blip(520,t,.08,.1,'sine',900);blip(640,t+.07,.08,.08,'sine',1100)}}
  /* A soft rolling hum while something moves; rate 0–1 sets its pitch. */
  function roll(rate){const c=ac();if(!c){return}
    if(rate<=0){if(hum){try{hum.g.gain.setTargetAtTime(0,c.currentTime,.05);hum.o.stop(c.currentTime+.3)}catch(e){}hum=null}return}
    if(!hum){const o=c.createOscillator(),g=c.createGain();o.type='triangle';g.gain.value=0;o.connect(g);g.connect(c.destination);o.start();hum={o,g}}
    hum.o.frequency.setTargetAtTime(90+rate*160,c.currentTime,.05);hum.g.gain.setTargetAtTime(.035+rate*.04,c.currentTime,.05)}
  return{play,roll}})();

/* ---------- Ozzie the octopus ----------
   Ozzie.svg({mood,label}): mood '' (ready), 'happy', 'think'. Moods switch with classes on any parent too. */
const Ozzie=(()=>{
const ARM='#8a5ae0',DARK='#4b2a8f';
const INNER=`<g class="oz">
  <g fill="none" stroke="${ARM}" stroke-width="8" stroke-linecap="round">
    <path d="M36 60 Q24 74 12 72"/><path d="M42 64 Q36 82 24 90"/><path d="M50 66 Q50 84 42 94"/>
    <path d="M60 66 Q62 84 70 94"/><path d="M68 64 Q78 80 88 88"/><path class="o-wave" d="M74 60 Q88 66 96 56"/></g>
  <g fill="#d9c6ff"><circle cx="20" cy="73" r="2"/><circle cx="30" cy="85" r="2"/><circle cx="46" cy="86" r="2"/><circle cx="65" cy="86" r="2"/><circle cx="80" cy="83" r="2"/></g>
  <g transform="translate(4 52)"><path d="M6 0 h8 v8 l7 14 q1 4 -3 4 h-16 q-4 0 -3 -4 l7 -14z" fill="#fbfdff" stroke="#6b7480" stroke-width="2"/><path d="M2 18 h16 l2.4 4.4 q1 3.6 -3 3.6 h-14.8 q-4 0 -3 -3.6z" fill="#e07a1f"/></g>
  <g transform="translate(88 36)"><path d="M3 0 h10 v20 q0 5 -5 5 q-5 0 -5 -5z" fill="#fbfdff" stroke="#6b7480" stroke-width="2"/><path d="M3 12 h10 v8 q0 5 -5 5 q-5 0 -5 -5z" fill="#55c46a"/><circle cx="8" cy="-5" r="2.2" fill="#9fe3ad"/></g>
  <path d="M24 44 Q22 8 55 8 Q88 8 86 44 Q86 66 55 68 Q24 66 24 44Z" fill="${ARM}" stroke="${DARK}" stroke-width="3"/>
  <ellipse cx="44" cy="20" rx="9" ry="5" fill="#fff" opacity=".22"/>
  <path d="M24 36 H86" stroke="#24323f" stroke-width="5"/>
  <circle cx="43" cy="36" r="11" fill="#d9f2ff" stroke="#24323f" stroke-width="4"/><circle cx="67" cy="36" r="11" fill="#d9f2ff" stroke="#24323f" stroke-width="4"/>
  <g class="o-ready"><circle cx="44" cy="37" r="4" fill="#1d1f24"/><circle cx="66" cy="37" r="4" fill="#1d1f24"/><circle cx="45.5" cy="35.5" r="1.3" fill="#fff"/><circle cx="67.5" cy="35.5" r="1.3" fill="#fff"/></g>
  <g class="o-happy" fill="none" stroke="#1d1f24" stroke-width="3" stroke-linecap="round"><path d="M38 38 Q43 32 48 38M62 38 Q67 32 72 38"/></g>
  <g class="o-think"><circle cx="46" cy="33" r="4" fill="#1d1f24"/><circle cx="68" cy="33" r="4" fill="#1d1f24"/></g>
  <path class="o-smile" d="M46 54 Q55 61 64 54" fill="none" stroke="${DARK}" stroke-width="3" stroke-linecap="round"/>
  <path class="o-hmm" d="M49 56 H61" fill="none" stroke="${DARK}" stroke-width="3" stroke-linecap="round"/>
  <circle cx="32" cy="52" r="4" fill="#ff8fb8" opacity=".55"/><circle cx="78" cy="52" r="4" fill="#ff8fb8" opacity=".55"/>
</g>`;
const CSS=`.oz .o-happy,.oz .o-think,.oz .o-hmm{display:none}
.happy .oz .o-ready,.think .oz .o-ready{display:none}.happy .oz .o-happy{display:inline}
.think .oz .o-think,.think .oz .o-hmm{display:inline}.think .oz .o-smile{display:none}
.happy .oz .o-wave{animation:owave .6s 2}@keyframes owave{50%{transform:rotate(-14deg)}}.oz .o-wave{transform-origin:74px 60px}
@media(prefers-reduced-motion:reduce){.happy .oz .o-wave{animation:none}}
.lvl .stk{display:block;width:48px;height:48px;margin-top:4px}.lvl .stk svg{width:100%;height:100%;display:block}
.newstk{width:min(140px,38vw);margin:8px auto;animation:stk-in .9s cubic-bezier(.2,1.4,.4,1)}.newstk svg{width:100%;height:auto;display:block}
@keyframes stk-in{0%{transform:scale(.2) rotate(-30deg);opacity:0}100%{transform:none;opacity:1}}
@media(prefers-reduced-motion:reduce){.newstk{animation:none}}`;
function style(){if(typeof document==='undefined'||document.getElementById('ozzie-css'))return;const s=document.createElement('style');s.id='ozzie-css';s.textContent=CSS;document.head.appendChild(s)}
const inner=()=>{style();return INNER};
function svg(o={}){style();return`<svg class="ozpic ${o.mood||''} ${o.cls||''}" viewBox="0 0 110 100" role="img" aria-label="${o.label||'Ozzie the octopus'}">${INNER}</svg>`}
/* A speech bubble from Ozzie: the mood shows on his face. */
function says(html,mood=''){return`<div class="ozsays ${mood}">${svg({mood,label:'Ozzie says'})}<div class="bubble">${html}</div></div>`}
return{inner,svg,says}})();

/* ---------- The lab rules ---------- */
const RULES=[
  ['🧑‍🔬','A grown-up is with you for every Try it at home.'],
  ['📋','Use only things on the lab’s kitchen list: water, ice, salt, sugar, flour, sand, cooking oil, baking soda, vinegar, lemon juice, red cabbage, food colouring, drink crystals, coffee filters, a sieve, iron nails, a fridge magnet and paper clips.'],
  ['👃','Never taste anything in the lab, even kitchen things. To smell something, wave the air toward your nose. Never sniff straight from the cup.'],
  ['🥽','Wear safety glasses or swim goggles for anything that fizzes or splashes, and work on a tray or in the sink.'],
  ['🚫','Never open, mix or test cleaning products or anything from under the sink, the garage or the medicine cabinet. Some burn skin and eyes, and some make poisonous gas when mixed.'],
  ['♨️','Hot water, the kettle and the stove are a grown-up’s job. Nothing in the lab uses fire at home.'],
  ['🧼','Clean up and wash your hands when you’re done.']];
const RULES_SAY='Welcome to my lab! Before we start, here are the lab rules. '+RULES.map(([,t],i)=>`Rule ${i+1}. ${t}`).join(' ');
/* The rules as a list. o.title: the heading; o.id: for the hub's box. */
function rules(o={}){return`<section class="rules" aria-label="The lab rules"${o.id?` id="${o.id}"`:''}><h3>${o.title||'🥽 The lab rules'}</h3><ol>${RULES.map(([i,t])=>`<li><span aria-hidden="true">${i}</span> ${esc(t)}</li>`).join('')}</ol></section>`}
/* Has this player heard Ozzie read the rules? (Saved per player, like everything else.) */
const heardRules=()=>!!A.get('rules-heard',false);
const markRules=()=>A.set('rules-heard',true);
/* The mark on anything that's dangerous for real. */
const simOnly=(what='This')=>`<p class="simonly"><b>🔬 Only real scientists in a real lab do this.</b> ${esc(what)} is a simulation, so you can see it safely.</p>`;

/* ---------- The world's modules (for the hub and the coach) ---------- */
const ROOMS={
  states:{id:'states',icon:'🧊',name:'Solids, Liquids & Gases',page:'states/index.html',ages:'8–11',skill:'Melting, freezing, evaporating, the particle model and the water cycle',
    levels:()=>window.States?States.LEVELS:[],playStars:lv=>lv.play.length*3}};
/* Modules still to come: [icon, name, what it's about, ages]. The hub hides "Coming later" when there are none. */
const LATER=[
  ['🥤','Mixing & Dissolving','What dissolves, how to make it faster, and how to get it back out','8–11'],
  ['🫧','Changes','Changes that go back and changes that don’t, and the signs that something new was made','8–11'],
  ['🍋','Acids & Bases','Testing kitchen acids and bases with red cabbage juice, and the pH scale','8–11'],
  ['⚛️','Meet the Elements','Metals, atoms, compounds and the periodic table','8–11']];
/* Levels open in order: a level opens once the one before it has been practised (or a grown-up unlocked them all). */
function isOpen(room,n){return n===1||A.get('unlock',false)||!!A.get(room+'-done',{})[n-1]}
/* Stars a level's game has given so far: the best for each round. */
function levelStars(room,lv){const b=A.get(room+'-best',{});return lv.play.reduce((s,p)=>s+(b[p.id]||0),0)}
/* Coach's pick: the skill missed most (only: one room). href is for the world hub; local is for the module's own page. */
function coach(only){const w=A.weakest('chem.');if(!w)return null;
  for(const R of Object.values(ROOMS)){if(only&&R.id!==only)continue;const lv=R.levels().find(l=>l.skill===w);
    if(lv&&isOpen(R.id,lv.n))return{room:R,n:lv.n,what:`${lv.name} (${lv.sub.toLowerCase()})`,href:`${R.page}#${lv.n}`,local:`#${lv.n}`}}
  return null}

/* ---------- The room engine: Learn → Practice → Play → Stars ----------
   R: {id, levels, play:(lv)→'Ramp Rally', title, doneTitle, token:{icon,name,gives}}
   hooks: learnTabs(lv) → [{id,label}], learn(lv,tabId,api), practice(lv,api), play(lv,api), card(lv) → html, free(api) (the 🧪 Free lab, #free), stop(). */
function room(R,hooks){
  const $=s=>document.querySelector(s);let lv=null,mode='',timer=0;
  const tokenId=()=>`chem.${R.id}.${lv.n}`;
  const playName=L=>typeof R.play==='function'?R.play(L):R.play;
  function later(fn,ms){clearTimeout(timer);const n=lv&&lv.n,m=mode;timer=setTimeout(()=>{if(lv&&lv.n===n&&mode===m)fn()},ms)}
  /* A level mastered before its sticker existed (every game in it at 3 stars): its sticker goes quietly into the burrow's tray */
  function catchUp(){const B=window.Burrow,RM=ROOMS[R.id];if(!B||!RM||!RM.playStars)return;
    for(const L of R.levels){const id=R.id+'-'+L.n;if(B.STICKERS[id]&&!B.has(id)&&levelStars(R.id,L)>=RM.playStars(L))B.give(id)}}
  function levels(){catchUp();const tk=A.tokens();
    $('#levels').innerHTML=R.levels.map(L=>{const sub=`<span class="sub">${esc(L.sub)} · ages ${L.ages}</span>`,head=`<b><span aria-hidden="true">${L.icon||''}</span> Level ${L.n}: ${esc(L.name)}</b>`;
      if(!isOpen(R.id,L.n))return`<div class="lvl off"><span class="tag soon">🔒 Practise level ${L.n-1} first</span>${head}${sub}</div>`;
      const t=tk[`chem.${R.id}.${L.n}`]||0,done=A.get(R.id+'-done',{})[L.n];
      return`<a class="lvl" href="#${L.n}">${t?`<span class="tag tk">${R.token.icon} ${t} ${R.token.name}${t>1?'s':''}</span>`:done?'<span class="tag ok">✓ Practised</span>':''}${head}${sub}${hooks.card(L)}</a>`}).join('');
    const c=coach(R.id);$('#pick').innerHTML=c?`<p style="margin:0"><b>Coach's pick:</b> ${esc(c.what)} was tricky last time.</p><a class="btn" href="${c.local}">Learn it again</a>`:''}
  function steps(cur){const n=lv.n,s=[['learn','Learn','#'+n],['practice','Experiments','#'+n+'-practice'],['play',playName(lv),'#'+n+'-play']];
    $('#steps').innerHTML=s.map(([k,t,h],i)=>`<a href="${h}"${k===cur?' aria-current="step"':''}><i>${i+1}</i>${t}</a>`).join('')}
  function learn(arg){mode='learn';steps('learn');
    if(!arg&&window.Film&&Film.lesson($('#stage'),()=>learn()))return;   // its film first, the first time (shared/film.js)
    const tabs=hooks.learnTabs(lv),ids=tabs.map(t=>t.id),id=ids.includes(arg)?arg:ids[0],i=ids.indexOf(id);
    $('#stage').innerHTML=`<div class="card"><div class="ltabs">${tabs.map((t,k)=>`<a href="#${lv.n}-learn-${t.id}" aria-label="${esc(t.label)}"${t.id===id?' aria-current="true"':''}>${k+1}</a>`).join('')}</div>
      <div id="lbody"></div>
      <div class="row lnext">${i>0?`<a class="btn alt" href="#${lv.n}-learn-${ids[i-1]}">&larr; Back</a>`:''}${i<ids.length-1?`<a class="btn acc" href="#${lv.n}-learn-${ids[i+1]}">Next &rarr;</a>`:`<a class="btn" href="#${lv.n}-practice">Start the experiments &rarr;</a>`}</div></div>`;
    if(window.Film)Film.button($('.lnext'));
    hooks.learn(lv,id,api)}
  function finish(html,speak){const d=$('#done');$('#game').hidden=true;d.innerHTML=html;d.hidden=false;A.confetti();Sfx.play('win');A.say(speak);const f=d.querySelector('.btn');if(f)f.focus()}
  /* n of `of` explained right the first time. clear: skill IDs practised with no slips (their misses are cleared, as is the level's own).
     Finishing the experiments gives a star and, once, a token. */
  function finishPractice(n,of,clear=[]){const got1=A.trained(tokenId(),clear,1);A.addStars(1);
    const d=A.get(R.id+'-done',{});d[lv.n]=true;A.set(R.id+'-done',d);const T=R.token;
    finish(`<h2>Experiments done!</h2><p>You explained ${n} of ${of} right the first time. You earned a ⭐ star${got1?` and a ${T.icon} <b>${T.name}</b>.<br>A ${T.name} ${T.gives}.`:`. You already have a ${T.icon} ${T.name} waiting.`}</p>
      <div class="row" style="justify-content:center"><a class="btn acc" href="#${lv.n}-play">${playName(lv)} &rarr;</a><button class="btn alt" id="again">Do them again</button></div>`,
      got1?`Experiments done! You earned a star and a ${T.name}.`:'Experiments done! You earned a star.');
    $('#again').onclick=()=>{route();$('#stage').scrollIntoView({block:'start'})}}
  /* s: stars for this round (shown), add: stars added to the total, extra: more html for the card. */
  /* 3 stars in a level's game (mastered): the first time, Ozzie gives the level's sticker for My Burrow (shared/burrow.js) */
  function finishPlay({s,add,extra='',say='',title}){if(add)A.addStars(add);const nx=R.levels[lv.n],open=nx&&isOpen(R.id,nx.n);
    const sid=R.id+'-'+lv.n,B=window.Burrow,stk=s===3&&B&&B.STICKERS[sid]&&B.give(sid),SK=stk&&B.STICKERS[sid];
    if(stk){setTimeout(()=>Sfx.play('good'),900);say+=` Ozzie gives you a sticker for your burrow: the ${SK.name}!`}
    const gift=stk?`<div class="newstk" role="img" aria-label="A new sticker: ${esc(SK.name)}">${B.svg(sid)}</div>${Ozzie.says(`<p><b>Here is a sticker for your burrow: the ${esc(SK.name)}!</b></p>`,'happy')}`
      :s<3&&B&&B.STICKERS[sid]&&!B.has(sid)?'<p>Get 3 stars to earn a sticker for your burrow.</p>':'';
    finish(`<h2>${title||R.doneTitle}</h2><div class="bigstars" role="img" aria-label="${s} of 3 stars">${'★'.repeat(s)}${'☆'.repeat(3-s)}</div>${extra}${gift}
      <div class="row" style="justify-content:center">${stk?'<a class="btn acc" href="../../burrow/index.html"><span aria-hidden="true">🏡</span> Put it in my burrow</a>':''}${open?`<a class="btn ${stk?'alt':'acc'}" href="#${nx.n}">Next: Level ${nx.n} &rarr;</a>`:nx?`<a class="btn ${stk?'alt':'acc'}" href="#${lv.n}-practice">Do the experiments to open level ${nx.n}</a>`:''}<button class="btn ${nx?'alt':'acc'}" id="again">Play again</button><a class="btn alt" href="#">All levels</a><a class="btn alt" href="../index.html">Chemistry Lab</a></div>`,say);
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

return{Sfx,Ozzie,RULES,RULES_SAY,rules,heardRules,markRules,simOnly,ROOMS,LATER,isOpen,levelStars,coach,room,esc}})();

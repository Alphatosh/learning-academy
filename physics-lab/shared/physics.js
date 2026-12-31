/* Physics Lab content and room engine. Load after shared/academy.js (and, on a module page, after the module's data file).
   - Sfx: the lab's little sounds, made in the browser (Web Audio). Off when the sound switch is off.
   - Newt: Professor Newt, the lab's guide. Our own character: a green newt in a lab coat and blue safety goggles.
   - ROOMS: the modules on the world hub (open ones, and the ones coming later), and coach(): the Coach's pick.
   - room(): the shared Learn → Practice → Play → Stars frame every module page runs (levels, steps, finishing, free lab).
   Skill IDs start with phys. and each level has one (Ramps & Forces: phys.push-pull, phys.friction, phys.mass, phys.balanced;
   Magnets: phys.poles, phys.magnetic, phys.mag-distance, phys.compass;
   Light & Shadows: phys.light-path, phys.shadows, phys.sun-shadows, phys.reflect;
   Circuits: phys.loop, phys.switch, phys.conductors, phys.series-parallel;
   Simple Machines: phys.machines, phys.lever, phys.pulley, phys.trade).
   Tokens: ⚡ Spark Tokens, one per level, kept under phys.<room>.<level>. */
window.Phys=(()=>{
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
    else if(kind==='push')blip(150,t,.2,.2,'sawtooth',300)}
  /* A soft rolling hum while something moves; rate 0–1 sets its pitch. */
  function roll(rate){const c=ac();if(!c){return}
    if(rate<=0){if(hum){try{hum.g.gain.setTargetAtTime(0,c.currentTime,.05);hum.o.stop(c.currentTime+.3)}catch(e){}hum=null}return}
    if(!hum){const o=c.createOscillator(),g=c.createGain();o.type='triangle';g.gain.value=0;o.connect(g);g.connect(c.destination);o.start();hum={o,g}}
    hum.o.frequency.setTargetAtTime(90+rate*160,c.currentTime,.05);hum.g.gain.setTargetAtTime(.035+rate*.04,c.currentTime,.05)}
  return{play,roll}})();

/* ---------- Professor Newt ----------
   Newt.svg({mood,label}): mood '' (ready), 'happy', 'think'. Moods switch with classes on any parent too. */
const Newt=(()=>{
const INNER=`<g class="nw">
  <path d="M74 78 Q100 80 104 62 Q107 50 98 50 Q100 60 92 66 Q84 72 70 70Z" fill="#3f9b4a" stroke="#21602a" stroke-width="2.5" stroke-linejoin="round"/>
  <ellipse cx="34" cy="90" rx="9" ry="5" fill="#3f9b4a" stroke="#21602a" stroke-width="2.5"/><ellipse cx="66" cy="90" rx="9" ry="5" fill="#3f9b4a" stroke="#21602a" stroke-width="2.5"/>
  <path d="M28 52 Q26 88 50 89 Q74 88 72 52Z" fill="#fbfdff" stroke="#8a96a8" stroke-width="2.5"/>
  <path d="M50 54 V89" stroke="#8a96a8" stroke-width="2"/><circle cx="45" cy="64" r="2" fill="#8a96a8"/><circle cx="45" cy="76" r="2" fill="#8a96a8"/>
  <path d="M54 66 h10 v8 h-10z" fill="none" stroke="#8a96a8" stroke-width="2"/><path d="M58 66 V60" stroke="#1f6fc0" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M30 58 Q18 64 20 74" stroke="#3f9b4a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M70 58 Q82 62 84 52" stroke="#3f9b4a" stroke-width="7" fill="none" stroke-linecap="round" class="n-wave"/>
  <ellipse cx="50" cy="34" rx="30" ry="23" fill="#4caf57" stroke="#21602a" stroke-width="3"/>
  <circle cx="36" cy="16" r="3" fill="#f39a2c"/><circle cx="50" cy="12" r="3" fill="#f39a2c"/><circle cx="64" cy="16" r="3" fill="#f39a2c"/>
  <path d="M20 30 H80" stroke="#1d3557" stroke-width="5"/>
  <circle cx="37" cy="30" r="11" fill="#cfe8ff" stroke="#1d3557" stroke-width="4"/><circle cx="63" cy="30" r="11" fill="#cfe8ff" stroke="#1d3557" stroke-width="4"/>
  <g class="n-ready"><circle cx="38" cy="31" r="4" fill="#1d1f24"/><circle cx="62" cy="31" r="4" fill="#1d1f24"/><circle cx="39.5" cy="29.5" r="1.3" fill="#fff"/><circle cx="63.5" cy="29.5" r="1.3" fill="#fff"/></g>
  <g class="n-happy" fill="none" stroke="#1d1f24" stroke-width="3" stroke-linecap="round"><path d="M32 32 Q37 26 42 32M58 32 Q63 26 68 32"/></g>
  <g class="n-think"><circle cx="40" cy="27" r="4" fill="#1d1f24"/><circle cx="64" cy="27" r="4" fill="#1d1f24"/></g>
  <path class="n-smile" d="M40 46 Q50 53 60 46" fill="none" stroke="#21602a" stroke-width="3" stroke-linecap="round"/>
  <path class="n-hmm" d="M43 48 H57" fill="none" stroke="#21602a" stroke-width="3" stroke-linecap="round"/>
  <circle cx="26" cy="44" r="4" fill="#f39a2c" opacity=".45"/><circle cx="74" cy="44" r="4" fill="#f39a2c" opacity=".45"/>
</g>`;
const CSS=`.nw .n-happy,.nw .n-think,.nw .n-hmm{display:none}
.happy .nw .n-ready,.think .nw .n-ready{display:none}.happy .nw .n-happy{display:inline}
.think .nw .n-think,.think .nw .n-hmm{display:inline}.think .nw .n-smile{display:none}
.happy .nw .n-wave{animation:wave .6s 2}@keyframes wave{50%{transform:rotate(-12deg)}}.nw .n-wave{transform-origin:70px 58px}
@media(prefers-reduced-motion:reduce){.happy .nw .n-wave{animation:none}}
.lvl .stk{display:block;width:48px;height:48px;margin-top:4px}.lvl .stk svg{width:100%;height:100%;display:block}
.newstk{width:min(140px,38vw);margin:8px auto;animation:stk-in .9s cubic-bezier(.2,1.4,.4,1)}.newstk svg{width:100%;height:auto;display:block}
@keyframes stk-in{0%{transform:scale(.2) rotate(-30deg);opacity:0}100%{transform:none;opacity:1}}
@media(prefers-reduced-motion:reduce){.newstk{animation:none}}`;
function style(){if(typeof document==='undefined'||document.getElementById('newt-css'))return;const s=document.createElement('style');s.id='newt-css';s.textContent=CSS;document.head.appendChild(s)}
const inner=()=>{style();return INNER};
function svg(o={}){style();return`<svg class="newtpic ${o.mood||''} ${o.cls||''}" viewBox="0 0 110 100" role="img" aria-label="${o.label||'Professor Newt'}">${INNER}</svg>`}
/* A speech bubble from Newt: the mood shows on his face. */
function says(html,mood=''){return`<div class="newtsays ${mood}">${svg({mood,label:'Professor Newt says'})}<div class="bubble">${html}</div></div>`}
return{inner,svg,says}})();

/* ---------- The world's modules (for the hub and the coach) ---------- */
const ROOMS={
  forces:{id:'forces',icon:'🛝',name:'Ramps & Forces',page:'forces/index.html',ages:'8–11',skill:'Gravity, friction, pushes and tug-of-war forces',
    levels:()=>window.Forces?Forces.LEVELS:[],playStars:lv=>lv.play.length*3},
  magnets:{id:'magnets',icon:'🧲',name:'Magnets',page:'magnets/index.html',ages:'8–11',skill:'Poles, what sticks, pulling through things and the compass',
    levels:()=>window.Magnets?Magnets.LEVELS:[],playStars:lv=>lv.play.length*3},
  light:{id:'light',icon:'🔦',name:'Light & Shadows',page:'light/index.html',ages:'8–11',skill:'Straight lines, see-through things, shadows and mirrors',
    levels:()=>window.Light?Light.LEVELS:[],playStars:lv=>lv.play.length*3},
  circuits:{id:'circuits',icon:'💡',name:'Circuits',page:'circuits/index.html',ages:'8–11',skill:'Closed loops, switches, conductors, series and parallel',
    levels:()=>window.Circuits?Circuits.LEVELS:[],playStars:lv=>lv.play.length*3},
  machines:{id:'machines',icon:'⚙️',name:'Simple Machines',page:'machines/index.html',ages:'8–11',skill:'Levers, pulleys, ramps, and swapping force for distance',
    levels:()=>window.Machines?Machines.LEVELS:[],playStars:lv=>lv.play.length*3}};
/* Modules still to come: [icon, name, what it's about, ages]. The hub hides "Coming later" when there are none. */
const LATER=[];
/* Levels open in order: a level opens once the one before it has been practised (or a grown-up unlocked them all). */
function isOpen(room,n){return n===1||A.get('unlock',false)||!!A.get(room+'-done',{})[n-1]}
/* Stars a level's game has given so far: the best for each challenge. */
function levelStars(room,lv){const b=A.get(room+'-best',{});return lv.play.reduce((s,p)=>s+(b[p.id]||0),0)}
/* Coach's pick: the skill missed most (only: one room). href is for the world hub; local is for the module's own page. */
function coach(only){const w=A.weakest('phys.');if(!w)return null;
  for(const R of Object.values(ROOMS)){if(only&&R.id!==only)continue;const lv=R.levels().find(l=>l.skill===w);
    if(lv&&isOpen(R.id,lv.n))return{room:R,n:lv.n,what:`${lv.name} (${lv.sub.toLowerCase()})`,href:`${R.page}#${lv.n}`,local:`#${lv.n}`}}
  return null}

/* ---------- The room engine: Learn → Practice → Play → Stars ----------
   R: {id, levels, play:(lv)→'Ramp Rally', title, doneTitle, token:{icon,name,gives}}
   hooks: learnTabs(lv) → [{id,label}], learn(lv,tabId,api), practice(lv,api), play(lv,api), card(lv) → html, free(api) (the 🧪 Free lab, #free), stop(). */
function room(R,hooks){
  const $=s=>document.querySelector(s);let lv=null,mode='',timer=0;
  const tokenId=()=>`phys.${R.id}.${lv.n}`;
  const playName=L=>typeof R.play==='function'?R.play(L):R.play;
  function later(fn,ms){clearTimeout(timer);const n=lv&&lv.n,m=mode;timer=setTimeout(()=>{if(lv&&lv.n===n&&mode===m)fn()},ms)}
  /* A level mastered before its sticker existed (every game in it at 3 stars): its sticker goes quietly into the burrow's tray */
  function catchUp(){const B=window.Burrow,RM=ROOMS[R.id];if(!B||!RM||!RM.playStars)return;
    for(const L of R.levels){const id=R.id+'-'+L.n;if(B.STICKERS[id]&&!B.has(id)&&levelStars(R.id,L)>=RM.playStars(L))B.give(id)}}
  function levels(){catchUp();const tk=A.tokens();
    $('#levels').innerHTML=R.levels.map(L=>{const sub=`<span class="sub">${esc(L.sub)} · ages ${L.ages}</span>`,head=`<b><span aria-hidden="true">${L.icon||''}</span> Level ${L.n}: ${esc(L.name)}</b>`;
      if(!isOpen(R.id,L.n))return`<div class="lvl off"><span class="tag soon">🔒 Practise level ${L.n-1} first</span>${head}${sub}</div>`;
      const t=tk[`phys.${R.id}.${L.n}`]||0,done=A.get(R.id+'-done',{})[L.n];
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
  /* 3 stars in a level's game (mastered): the first time, Professor Newt gives the level's sticker for My Burrow (shared/burrow.js) */
  function finishPlay({s,add,extra='',say='',title}){if(add)A.addStars(add);const nx=R.levels[lv.n],open=nx&&isOpen(R.id,nx.n);
    const sid=R.id+'-'+lv.n,B=window.Burrow,stk=s===3&&B&&B.STICKERS[sid]&&B.give(sid),SK=stk&&B.STICKERS[sid];
    if(stk){setTimeout(()=>Sfx.play('good'),900);say+=` Professor Newt gives you a sticker for your burrow: the ${SK.name}!`}
    const gift=stk?`<div class="newstk" role="img" aria-label="A new sticker: ${esc(SK.name)}">${B.svg(sid)}</div>${Newt.says(`<p><b>Here is a sticker for your burrow: the ${esc(SK.name)}!</b></p>`,'happy')}`
      :s<3&&B&&B.STICKERS[sid]&&!B.has(sid)?'<p>Get 3 stars to earn a sticker for your burrow.</p>':'';
    finish(`<h2>${title||R.doneTitle}</h2><div class="bigstars" role="img" aria-label="${s} of 3 stars">${'★'.repeat(s)}${'☆'.repeat(3-s)}</div>${extra}${gift}
      <div class="row" style="justify-content:center">${stk?'<a class="btn acc" href="../../burrow/index.html"><span aria-hidden="true">🏡</span> Put it in my burrow</a>':''}${open?`<a class="btn ${stk?'alt':'acc'}" href="#${nx.n}">Next: Level ${nx.n} &rarr;</a>`:nx?`<a class="btn ${stk?'alt':'acc'}" href="#${lv.n}-practice">Do the experiments to open level ${nx.n}</a>`:''}<button class="btn ${nx?'alt':'acc'}" id="again">Play again</button><a class="btn alt" href="#">All levels</a><a class="btn alt" href="../index.html">Physics Lab</a></div>`,say);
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

return{Sfx,Newt,ROOMS,LATER,isOpen,levelStars,coach,room,esc}})();

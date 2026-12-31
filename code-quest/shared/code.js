/* Code Quest content and room engine. Load after shared/academy.js (and, on room pages, after the room's data file).
   - Sfx: Bolt's little beeps, made in the browser (Web Audio). Off when the sound switch is off.
   - arrow(): the arrow tile pictures. Each direction has its own colour and shape, so it never depends on colour alone.
   - ROOMS: the rooms on the world hub, and coach(): the Coach's pick for the whole world.
   - room(): the shared Learn → Practice → Play → Stars frame every room page runs (levels, steps, finishing).
   Skill IDs: code.path.<level> (Robot Path), code.loop.<level> (Loop Land), code.blocks.<level> (Block Builder), code.turtle.<level> (Turtle Art), code.game.<level> (Game Maker), code.python.<level> (Python Path), code.kitchen.<level> (Algorithm Kitchen), code.inside.<level> (Inside a Computer), code.safe.<level> (Safe Online), code.bin.make / code.bin.read / code.bin.code (Binary Bulbs). */
window.Code=(()=>{
const A=Academy;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- Sound ---------- */
const Sfx=(()=>{let ctx=null;
  function ac(){if(!A.soundOn())return null;if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;try{ctx=new C()}catch(e){return null}}
    if(ctx.state==='suspended')ctx.resume();return ctx}
  function blip(f,t,dur,vol,type='sine',f2){const c=ac();if(!c)return;const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
    if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dur+.02)}
  function play(kind){const c=ac();if(!c)return;const t=c.currentTime+.02;
    if(kind==='step')blip(520,t,.09,.12,'square');
    else if(kind==='bump')blip(160,t,.28,.35,'sawtooth',70);
    else if(kind==='gem'){blip(1046,t,.12,.18,'triangle');blip(1568,t+.09,.18,.18,'triangle')}
    else if(kind==='win')[523,659,784,1046].forEach((f,i)=>blip(f,t+i*.11,.22,.18,'triangle'));
    else if(kind==='stop')blip(330,t,.25,.16,'triangle',220);
    else if(kind==='on')blip(880,t,.08,.14,'square');
    else if(kind==='off')blip(440,t,.08,.1,'square');
    else if(kind==='turn')blip(600,t,.12,.1,'triangle',820);
    else if(kind==='rock')blip(300,t,.16,.16,'square');
    else if(kind==='clear')blip(760,t,.1,.1,'sine')}
  return{play}})();

/* ---------- Arrow tiles ---------- */
const DIR={up:{name:'Up',rot:-90,c:'#2f8a3d'},right:{name:'Right',rot:0,c:'#1f6fc0'},down:{name:'Down',rot:90,c:'#c4501b'},left:{name:'Left',rot:180,c:'#7a4fd0'}};
const arrow=d=>`<svg class="arw" viewBox="0 0 60 60" aria-hidden="true"><g transform="rotate(${DIR[d].rot} 30 30)"><path d="M10 24 H32 V12 L52 30 L32 48 V36 H10Z" fill="#fff" stroke="rgba(0,0,0,.25)" stroke-width="2" stroke-linejoin="round"/></g></svg>`;
const arrowWords=prog=>prog.map(d=>DIR[d]?DIR[d].name.toLowerCase():d).join(', ');

/* ---------- The world's rooms (for the hub and the coach) ---------- */
const ROOMS={
  path:{id:'path',icon:'🤖',name:'Robot Path',page:'robot-path/index.html',ages:'5–7',skill:'Tap arrows to make a program, then watch Bolt follow it',levels:()=>window.PathLevels||[],playStars:lv=>lv.play.length*3},
  loop:{id:'loop',icon:'🔁',name:'Loop Land',page:'loop-land/index.html',ages:'6–8',skill:'A repeat tile makes programs shorter',levels:()=>window.LoopLevels||[],playStars:lv=>lv.play.length*3},
  blocks:{id:'blocks',icon:'🧩',name:'Block Builder',page:'block-builder/index.html',ages:'7–10',skill:'Drag blocks together: repeat, and “if there’s a rock ahead, turn”',levels:()=>window.BlockLevels||[],playStars:lv=>lv.play.length*3},
  turtle:{id:'turtle',icon:'🐢',name:'Turtle Art',page:'turtle/index.html',ages:'8–11',skill:'Draw shapes with a pen: angles, loops in loops, your own blocks, then typed code',levels:()=>window.TurtleLevels||[],playStars:lv=>lv.play.length*3},
  game:{id:'game',icon:'🎮',name:'Game Maker',page:'game-maker/index.html',ages:'9–11',skill:'Make games with events, a score, “if touching” and a way to win, then your own game',levels:()=>window.GameLevels||[],playStars:lv=>lv.play.length*3},
  python:{id:'python',icon:'🐍',name:'Python Path',page:'python/index.html',ages:'10–11',skill:'Type real Python: steer Bolt, draw with the turtle, then variables and functions',levels:()=>window.PythonLevels||[],playStars:lv=>lv.play.length*3},
  kitchen:{id:'kitchen',icon:'🍳',name:'Algorithm Kitchen',page:'kitchen/index.html',ages:'6–9',skill:'Put recipe steps in order, and sort with the fewest swaps',levels:()=>window.Kitchen?Kitchen.LEVELS:[],playStars:lv=>lv.play.length*3},
  bin:{id:'bin',icon:'💡',name:'Binary Bulbs',page:'binary/index.html',ages:'6–10',skill:'Turn bulbs on and off to make numbers, like a computer',levels:()=>window.Bulbs?Bulbs.LEVELS:[],playStars:()=>3},
  inside:{id:'inside',icon:'🖥️',name:'Inside a Computer',page:'inside/index.html',ages:'6–10',skill:'Meet the parts, send signals between them, and find the one that isn’t working',levels:()=>window.Inside?Inside.LEVELS:[],playStars:lv=>lv.play.length*3},
  safe:{id:'safe',icon:'🛡️',name:'Safe Online',page:'safe/index.html',ages:'6–11',skill:'Help Bolt keep passwords secret, keep private things private, and stop and ask a grown-up',levels:()=>window.SafeOnline?SafeOnline.LEVELS:[],playStars:lv=>lv.play.length*3}};
/* Levels open in order: a level opens once the one before it has been practised (or a grown-up unlocked them all). */
function isOpen(room,n){return n===1||A.get('unlock',false)||!!A.get(room+'-done',{})[n-1]}
/* Stars a level's game has given so far: Robot Path, Loop Land, Block Builder, Turtle Art, Game Maker, Python Path, Inside a Computer, Safe Online and Algorithm Kitchen keep the best for each puzzle, Binary Bulbs the best round. */
function levelStars(room,lv){if(room==='path'||room==='loop'||room==='blocks'||room==='turtle'||room==='game'||room==='python'||room==='inside'||room==='safe'){const b=A.get(room+'-best',{});return lv.play.reduce((s,p)=>s+(b[p.id]||0),0)}
  if(room==='kitchen'){const b=A.get('kitchen-best',{});return lv.play.reduce((s,it)=>s+(b[`${lv.n}:${typeof it==='string'?it:it.id}`]||0),0)}return A.get('bin-best',{})[lv.n]||0}
const BINWHAT={'code.bin.make':['Making numbers with bulbs',1],'code.bin.read':['Adding up the lit bulbs',1],'code.bin.code':['Reading 1s and 0s',4]};
/* Coach's pick: the skill missed most (only: one room). href is for the world hub; local is for the room's own page. */
function coach(only){const w=A.weakest(only?`code.${only}.`:'code.');if(!w)return null;
  const [,room,id]=w.split('.');
  if(room==='path'||room==='loop'||room==='blocks'||room==='turtle'||room==='game'||room==='python'||room==='inside'||room==='safe'||room==='kitchen'){const R=ROOMS[room],lv=R.levels().find(l=>l.skill===w);if(!lv||!isOpen(room,lv.n))return null;
    return{room:R,n:lv.n,what:`${lv.name} (${lv.sub.toLowerCase()})`,href:`${R.page}#${lv.n}`,local:`#${lv.n}`}}
  if(room==='bin'){const [what,n0]=BINWHAT[w]||['Binary numbers',1],n=isOpen('bin',n0)?n0:1;
    return{room:ROOMS.bin,n,what,href:`${ROOMS.bin.page}#${n}`,local:`#${n}`}}
  return null}

/* ---------- The room engine: Learn → Practice → Play → Stars ----------
   R: {id, levels, play:'Gem quest', token:{icon,name,gives}}
   hooks: learnTabs(lv) → [{id,label,aria}], learn(lv,tabId,api), practice(lv,api), play(lv,api), card(lv) → html for stars, stop(). */
function room(R,hooks){
  const $=s=>document.querySelector(s);let lv=null,mode='',timer=0;
  const tokenId=()=>`code.${R.id}.${lv.n}`;
  function later(fn,ms){clearTimeout(timer);const n=lv&&lv.n,m=mode;timer=setTimeout(()=>{if(lv&&lv.n===n&&mode===m)fn()},ms)}
  /* A level mastered before its sticker existed (every game in it at 3 stars): its sticker goes quietly into the burrow's tray */
  function catchUp(){const B=window.Burrow,RM=ROOMS[R.id];if(!B||!RM||!RM.playStars)return;
    for(const L of R.levels){const id=R.id+'-'+L.n;if(B.STICKERS[id]&&!B.has(id)&&levelStars(R.id,L)>=RM.playStars(L))B.give(id)}}
  /* moves on, but only once the voice has finished (shared/voice.js) */ function afterTalk(fn,ms){clearTimeout(timer);const n=lv&&lv.n,m=mode;timer=Voice.after(()=>{if(lv&&lv.n===n&&mode===m)fn()},ms)}
  function levels(){catchUp();const tk=A.tokens();
    $('#levels').innerHTML=R.levels.map(L=>{const sub=`<span class="sub">${esc(L.sub)}</span>`,head=`<b><span aria-hidden="true">${L.icon||''}</span> Level ${L.n}: ${esc(L.name)}</b>`;
      if(!isOpen(R.id,L.n))return`<div class="lvl off"><span class="tag soon">🔒 Practise level ${L.n-1} first</span>${head}${sub}</div>`;
      const t=tk[`code.${R.id}.${L.n}`]||0,done=A.get(R.id+'-done',{})[L.n];
      return`<a class="lvl" href="#${L.n}">${t?`<span class="tag tk">${R.token.icon} ${t} ${R.token.name}${t>1?'s':''}</span>`:done?'<span class="tag ok">✓ Practised</span>':''}${head}${sub}${hooks.card(L)}${stkTag(L)}</a>`}).join('');
    const c=coach(R.id);$('#pick').innerHTML=c?`<p style="margin:0"><b>Coach's pick:</b> ${esc(c.what)} was tricky last time.</p><a class="btn" href="${c.local}">Learn it again</a>`:''}
  function steps(cur){const n=lv.n,s=[['learn','Learn','#'+n],['practice','Practice','#'+n+'-practice'],['play',R.play,'#'+n+'-play']];
    $('#steps').innerHTML=s.map(([k,t,h],i)=>`<a href="${h}"${k===cur?' aria-current="step"':''}><i>${i+1}</i>${t}</a>`).join('')}
  function learn(arg){mode='learn';steps('learn');
    if(!arg&&window.Film&&Film.lesson($('#stage'),()=>learn()))return;   // its film first, the first time (shared/film.js)
    const tabs=hooks.learnTabs(lv),ids=tabs.map(t=>t.id),id=ids.includes(arg)?arg:ids[0],i=ids.indexOf(id);
    $('#stage').innerHTML=`<div class="card"><div class="ltabs">${tabs.map((t,k)=>`<a href="#${lv.n}-learn-${t.id}" aria-label="${esc(t.aria||t.label)}"${t.id===id?' aria-current="true"':''}>${k+1}</a>`).join('')}</div>
      <div id="lbody"></div>
      <div class="row lnext">${i>0?`<a class="btn alt" href="#${lv.n}-learn-${ids[i-1]}">&larr; Back</a>`:''}${i<ids.length-1?`<a class="btn acc" href="#${lv.n}-learn-${ids[i+1]}">Next &rarr;</a>`:`<a class="btn" href="#${lv.n}-practice">Start practice &rarr;</a>`}</div></div>`;
    if(window.Film)Film.button($('.lnext'));
    hooks.learn(lv,id,api)}
  function finish(html,speak){const d=$('#done');$('#game').hidden=true;d.innerHTML=html;d.hidden=false;A.confetti();A.say(speak);const f=d.querySelector('.btn');if(f)f.focus()}
  /* n of `of` right first time. clear: skill IDs practised with no slips (their misses are cleared, as is the level's own).
     Finishing practice gives a star and, once, a token. */
  function finishPractice(n,of,clear=[]){const got1=A.trained(tokenId(),clear,1);A.addStars(1);
    const d=A.get(R.id+'-done',{});d[lv.n]=true;A.set(R.id+'-done',d);const T=R.token;
    finish(`<h2>Practice done!</h2><p>${n!=null?`You got ${n} of ${of} right the first time. `:''}You earned a ⭐ star${got1?` and a ${T.icon} <b>${T.name}</b>.<br>A ${T.name} ${T.gives}.`:`. You already have a ${T.icon} ${T.name} waiting.`}</p>
      <div class="row" style="justify-content:center"><a class="btn acc" href="#${lv.n}-play">${R.play} &rarr;</a><button class="btn alt" id="again">Practise again</button></div>`,
      got1?`Practice done! You earned a star and a ${T.name}.`:'Practice done! You earned a star.');
    $('#again').onclick=()=>{route();$('#stage').scrollIntoView({block:'start'})}}
  /* s: stars for this round (shown), add: stars added to the total, extra: more html for the card. */
  /* 3 stars in a level's game (mastered): the first time, Bolt gives the level's sticker for My Burrow (shared/burrow.js) */
  function stkTag(L){const B=window.Burrow,id=R.id+'-'+L.n;return B&&B.STICKERS[id]&&B.has(id)?`<span class="stk" role="img" aria-label="Sticker earned: ${esc(B.STICKERS[id].name)}">${B.svg(id)}</span>`:''}
  function finishPlay({s,add,extra='',say='',title}){if(add)A.addStars(add);const nx=R.levels[lv.n],open=nx&&isOpen(R.id,nx.n);
    const sid=R.id+'-'+lv.n,B=window.Burrow,stk=s===3&&B&&B.STICKERS[sid]&&B.give(sid),SK=stk&&B.STICKERS[sid];
    if(stk){setTimeout(()=>Sfx.play('gem'),900);say+=` Bolt gives you a sticker for your burrow: the ${SK.name}!`}
    const cheer=`<p><b>Here is a sticker for your burrow: the ${stk?esc(SK.name):''}!</b></p>`;
    const gift=stk?`<div class="newstk" role="img" aria-label="A new sticker: ${esc(SK.name)}">${B.svg(sid)}</div>${window.Bolt&&Bolt.says?Bolt.says(cheer,'happy'):cheer}`
      :s<3&&B&&B.STICKERS[sid]&&!B.has(sid)?'<p>Get 3 stars to earn a sticker for your burrow.</p>':'';
    finish(`<h2>${title||R.doneTitle}</h2><div class="bigstars" role="img" aria-label="${s} of 3 stars">${'★'.repeat(s)}${'☆'.repeat(3-s)}</div>${extra}${gift}
      <div class="row" style="justify-content:center">${stk?'<a class="btn acc" href="../../burrow/index.html"><span aria-hidden="true">🏡</span> Put it in my burrow</a>':''}${open?`<a class="btn ${stk?'alt':'acc'}" href="#${nx.n}">Next: Level ${nx.n} &rarr;</a>`:nx?`<a class="btn ${stk?'alt':'acc'}" href="#${lv.n}-practice">Practice to open level ${nx.n}</a>`:''}<button class="btn ${nx?'alt':'acc'}" id="again">Play again</button><a class="btn alt" href="#">All levels</a><a class="btn alt" href="../index.html">Code Quest</a></div>`,say);
    $('#again').onclick=()=>{route();$('#stage').scrollIntoView({block:'start'})}}
  function frame(){$('#stage').innerHTML='<div id="game"></div><div class="done" id="done" hidden></div>'}
  function route(){A.hush();clearTimeout(timer);if(hooks.stop)hooks.stop();const [n,step,arg]=location.hash.slice(1).split('-');
    const L=R.levels.find(x=>String(x.n)===n&&isOpen(R.id,x.n));
    if(!L){lv=null;mode='';$('#vLevel').hidden=true;$('#vLevels').hidden=false;levels();document.title=R.title;scrollTo({top:0});return}
    lv=L;$('#vLevels').hidden=true;$('#vLevel').hidden=false;$('#lvTitle').textContent=`Level ${L.n}: ${L.name}`;document.title=`Level ${L.n}: ${L.name} · ${R.title}`;
    if(step==='practice'){mode='practice';steps('practice');frame();hooks.practice(lv,api)}
    else if(step==='play'){mode='play';steps('play');frame();hooks.play(lv,api)}
    else learn(arg);
    if(step==='practice'||step==='play')$('#vLevel').scrollIntoView({block:'start'});else scrollTo({top:0})}
  const api={get lv(){return lv},get mode(){return mode},$,later,afterTalk,tokenId,finishPractice,finishPlay,route};
  addEventListener('hashchange',route);route();return api}

/* Say a line once the one before it has finished ("Watch me!" ... "Now you try!"), unless the child has left the page. */
const sayNext=t=>{const h=location.hash;Voice.after(()=>{if(location.hash===h)A.say(t)},0,{skip:false})};

return{sayNext,Sfx,DIR,arrow,arrowWords,ROOMS,isOpen,levelStars,coach,room,esc}})();

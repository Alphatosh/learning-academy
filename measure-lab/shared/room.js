/* The Measure Lab's room engine: every room has the same loop, Learn → Practice (5) → the room's game (8 right answers) → stars.
   A room page calls Room.start(cfg) with:
     X        the room's content (LEVELS, SKILLS, question(o), GOAL, HEAD, coachPick(miss), levelOf(n)); runs in Node too
     best     the save key for best game stars per level ('clock-best')
     token    level n → the token id that gives a head start in the game ('meas.head.clock.'+n)
     learn(card, el, L)   draws a Learn card's picture or tool into el; returns a line to say, or nothing
     ask(q, el, api)      draws a question's picture and answer controls into el; calls api.answer(value, button) once;
                          returns {reveal(ok, value)} to show the right answer afterwards
     game     {name, icon, how (one line: what a right answer does), start(el, head), step(el, ok, q) → true when won, result(misses) → [title, line]}
   Which levels are open comes from shared/milli.js: at or below the player's grade, or the level before it mastered (3 stars).
   Everything is read aloud; there's no clock or timer anywhere (the Clock Race moves on right answers, not on time). */
window.Room=(()=>{
const A=Academy,M=Measure,$=s=>document.querySelector(s),esc=M.esc,GOAL=5;
let cfg,X,lv=null,mode='',q=null,qa=null,busy=false,done=0,res=[],pr={},qi=0,last=null,timers=[],sayId=0,misses=0,won=false,head=false;
let kb=false;addEventListener('keydown',()=>kb=true,true);addEventListener('pointerdown',()=>kb=false,true);
const later=(fn,ms)=>{const n=lv&&lv.n,m=mode;timers.push(setTimeout(()=>{if(lv&&lv.n===n&&mode===m)fn()},ms))};
/* moves on, but only once the voice has finished (shared/voice.js) */ const afterTalk=(fn,ms)=>{const n=lv&&lv.n,m=mode;timers.push(Voice.after(()=>{if(lv&&lv.n===n&&mode===m)fn()},ms))};
const stopTimers=()=>{timers.forEach(clearTimeout);timers=[];sayId++};
const grade=()=>M.gradeNow(A.get('grade',null));
const bestOf=()=>A.get(cfg.best,{});
const isOpen=L=>M.levelOpen(X.LEVELS,L.n,bestOf(),grade(),A.get('unlock',false));
const tokenId=()=>cfg.token(lv.n);

/* Say the question, then each choice while it lights up, so every spoken name is tied to its button. */
/* The first question of a round starts with what this part is (first), and the first one that is answered by tapping a choice
   ends with "Tap your answer.", so a child who can't read yet always knows what to do. */
function speakQ(first){const id=++sayId;if(!A.soundOn()||!q)return;const btns=[...document.querySelectorAll('#qAns [data-v]')];
  const parts=[...(first?[[first,null]]:[]),[q.say,null],...(q.choices||[]).filter(o=>o.say).map(o=>[o.say,btns.find(b=>b.dataset.v===String(o.id))]),...(tapHint()&&!tapSaid?[[TAP,null]]:[])];let i=0;if(tapHint())tapSaid=true;
  const nx=()=>{btns.forEach(b=>b.classList.remove('saying'));if(id!==sayId||i>=parts.length)return;const [t,b]=parts[i++];if(b)b.classList.add('saying');
    let gone=false;const go=()=>{if(gone)return;gone=true;if(id===sayId)setTimeout(nx,150)};
    if(!A.say(t,{onend:go}))go();else Voice.guard(go)};nx()}
let tapSaid=false;const TAP='Tap your answer.',tapHint=()=>!!q&&!/\btap\b/i.test(q.say)&&!!document.querySelector('#qAns [data-v]');
const quiet=()=>{sayId++;document.querySelectorAll('.saying').forEach(b=>b.classList.remove('saying'))};

function levels(){const best=bestOf(),tk=A.tokens(),g=grade();
  $('#levels').innerHTML=X.LEVELS.map(L=>{const tag=`<span class="tag st">${esc(M.stageName(L.stage))}</span>`;
    if(!isOpen(L)){const nd=M.needFor(X.LEVELS,L.n);
      return`<div class="lvl off">${tag}<b>${L.n}. ${esc(L.name)}</b><span class="muted">${esc(L.blurb)}</span><span class="lock">🔒 Get 3 stars on level ${nd.n} to open it${g==null?'':`, or it opens in ${esc(M.stageName(L.stage))}`}.</span></div>`}
    const b=best[L.n]||0,t=tk[cfg.token(L.n)]||0;
    return`<a class="lvl" href="#${L.n}">${tag}${t?`<span class="tag">${cfg.game.icon} Head start ready</span>`:''}<b>${L.n}. ${esc(L.name)}</b><span class="muted">${esc(L.blurb)}</span><span class="stars" aria-label="Best: ${b} of 3 stars, ${M.word(b)}">${'★'.repeat(b)}${'☆'.repeat(3-b)} <small>${M.word(b)}</small></span></a>`}).join('');
  const w=X.coachPick(A.get('miss',{})),k=w&&X.SKILLS[w],L=k&&X.levelOf(k.level);
  $('#pick').innerHTML=k&&L&&isOpen(L)?`<button class="spk" id="coachSay" aria-label="Hear the coach's pick">🔊</button><p style="margin:0"><b>Coach's pick:</b> ${esc(k.name)} was tricky last time.</p><a class="btn" href="#${L.n}-learn-${k.card}">Look again</a>`:'';
  const cs=$('#coachSay');if(cs)cs.onclick=()=>A.say(`Coach's pick: ${k.name} was tricky last time. Look again.`)}

function steps(cur){const n=lv.n,s=[['learn','Learn','#'+n],['practice','Practice','#'+n+'-practice'],['play',cfg.game.name,'#'+n+'-play']];
  $('#steps').innerHTML=s.map(([k,t,h],i)=>`<a href="${h}"${k===cur?' aria-current="step"':''}><i>${i+1}</i>${esc(t)}</a>`).join('')}

/* ---------- Learn ---------- */
function learn(id){mode='learn';steps('learn');
  if(!id&&window.Film&&Film.lesson($('#stage'),()=>learn()))return;   // its film first, the first time (shared/film.js)
  const cards=lv.learn,c=cards.find(x=>x.id===id)||cards[0],i=cards.indexOf(c);
  $('#stage').innerHTML=`<div class="card">
    <div class="ltabs">${cards.map(x=>`<a href="#${lv.n}-learn-${x.id}"${x===c?' aria-current="true"':''}><span aria-hidden="true" class="emo">${x.e}</span>${esc(x.title)}</a>`).join('')}</div>
    <div class="lhead"><span class="milli-sm" aria-hidden="true">${M.milli(64,'')}</span><h2>${esc(c.title)}</h2></div>
    <div class="prompt" style="justify-content:start;margin-top:8px"><button class="spk" id="lSay" aria-label="Hear this card">🔊</button><p class="lsay">${esc(c.say)}</p></div>
    ${c.try?`<p class="ltry">${esc(c.try)}</p>`:''}
    <div id="lPic" class="lpic"></div>
    <div class="row lnext">${i>0?`<a class="btn alt" href="#${lv.n}-learn-${cards[i-1].id}">&larr; ${esc(cards[i-1].title)}</a>`:''}${i<cards.length-1?`<a class="btn acc" href="#${lv.n}-learn-${cards[i+1].id}">Next: ${esc(cards[i+1].title)} &rarr;</a>`:`<a class="btn" href="#${lv.n}-practice">Start practice &rarr;</a>`}</div></div>`;
  if(window.Film)Film.button($('.lnext'));
  cfg.learn(c,$('#lPic'),lv);
  const line=`${c.title}${/[?!]$/.test(c.title)?'':'.'} ${c.say}${c.try?' '+c.try:''}`;$('#lSay').onclick=()=>A.say(line);A.say(line)}

/* ---------- Practice and the game share one question card ---------- */
function frame(){$('#stage').innerHTML=`<div class="card qcard">
    ${mode==='practice'?'<div class="dots" id="dots" role="img"></div>':'<div id="game" class="game"></div>'}
    <p class="note" id="note"></p>
    <div class="prompt" id="qPrompt"><button class="spk" id="qSay" aria-label="Hear the question">🔊</button><p id="qText"></p></div>
    <div id="qAns" class="qans"></div>
    <p class="taph" id="tapH" hidden>👆 ${TAP}</p>
    <div class="fb" id="fb" aria-live="polite"></div>
    <div class="done" id="done" hidden></div></div>`;
  $('#qSay').onclick=()=>speakQ()}
function paintDots(){const d=$('#dots');if(!d)return;d.setAttribute('aria-label',`Question ${Math.min(done+1,GOAL)} of ${GOAL}`);
  d.innerHTML=Array.from({length:GOAL},(_,i)=>`<i class="${res[i]===1?'on':res[i]===0?'try':''}"></i>`).join('')}

const HOW='Practice time. Here are 5 questions.';let intro='';   // said before the first question of a round
function startPractice(){mode='practice';steps('practice');done=0;res=[];pr={};qi=Math.floor(Math.random()*lv.types.length);last=null;frame();paintDots();intro=HOW;tapSaid=false;$('#note').textContent=HOW;nextQ()}
/* The head start is used up only when the game is won, so leaving or reloading never wastes it. */
function startPlay(){mode='play';steps('play');misses=0;won=false;qi=0;last=null;frame();head=(A.tokens()[tokenId()]||0)>0;
  cfg.game.start($('#game'),head?X.HEAD:0);if(head)$('#note').textContent=`${cfg.game.icon} Head start: you begin ${X.HEAD} steps ahead!`;else $('#note').textContent=cfg.game.how;intro=cfg.game.how;tapSaid=false;nextQ()}

function nextQ(){busy=false;const ts=lv.types,type=mode==='practice'&&ts.length>1?ts[qi%ts.length]:A.pick(ts);qi++;
  q=X.question({type,level:lv.n,last});last=q.key;
  $('#qText').textContent=q.ask;$('#fb').innerHTML='';
  qa=cfg.ask(q,$('#qAns'),{answer});
  const f=$('#qAns [data-v],#qAns button');if(f&&kb)f.focus({preventScroll:true});$('#tapH').hidden=!tapHint();speakQ(intro);intro=''}

function answer(v,el){if(busy)return;quiet();busy=true;$('#tapH').hidden=true;
  document.querySelectorAll('#qAns button').forEach(x=>x.disabled=true);
  const ok=X.check(q,v);qa&&qa.reveal&&qa.reveal(ok,v);
  if(ok){const p=A.pick(['Yes!','Great job!','You got it!','Super!']);$('#fb').innerHTML=`<p class="yes">${p}</p>${q.good?`<p class="explain">${esc(q.good)}</p>`:''}`;A.say(p+(q.good?' '+q.good:''));
    if(mode==='practice'){res[done]=1;done++;if(pr[q.skill]!=='miss')pr[q.skill]='ok';paintDots();afterTalk(done>=GOAL?finishPractice:nextQ,q.good?2600:1500)}
    else{won=cfg.game.step($('#game'),true,q);afterTalk(won?finishPlay:nextQ,A.reduce?1300:(q.good?2600:1900))}}
  else{if(el&&el.tagName==='BUTTON')A.shake(el);const miss=X.missOf?X.missOf(q,v):q.skill;A.miss(miss);
    if(mode==='practice'){res[done]=0;done++;pr[q.skill]='miss';paintDots()}else{misses++;cfg.game.step($('#game'),false,q)}
    const why=X.explain(q,v);
    $('#fb').innerHTML=`<p class="explain">Not quite. ${esc(why)}</p><button class="btn acc" id="go">Next &rarr;</button>`;
    A.say('Not quite. '+(X.explainSay?X.explainSay(q,v):why)+' Tap Next.');
    if(window.Film)Film.slip($('#fb'));
    $('#go').onclick=()=>mode==='practice'&&done>=GOAL?finishPractice():nextQ();$('#go').focus({preventScroll:true})}}

function finish(html,speak){['#qPrompt','#qAns','#fb','#note','#tapH'].forEach(s=>$(s).hidden=true);
  const d=$('#done');d.innerHTML=html;d.hidden=false;A.confetti();A.say(speak);d.querySelector('.btn').focus()}
/* Misses are cleared only for skills answered right, with no slips, in this practice. */
function finishPractice(){const got=A.trained(tokenId(),Object.keys(pr).filter(k=>pr[k]==='ok'),1);A.addStars(1);const right=res.filter(x=>x===1).length;
  finish(`<h2>Practice done!</h2><p>You got ${right} of ${GOAL}. You earned a ⭐ star${got?` and a ${cfg.game.icon} <b>head start</b>: you begin ${X.HEAD} steps ahead in your next game.`:'. You already have a head start waiting.'}</p>
    <div class="row" style="justify-content:center"><a class="btn acc" href="#${lv.n}-play">${esc(cfg.game.name)} &rarr;</a><button class="btn alt" id="again">Practise again</button></div>`,
    (got?'Practice done! You earned a star and a head start.':'Practice done! You earned a star.')+` Tap ${cfg.game.name} to play.`);
  $('#again').onclick=()=>{startPractice();$('#stage').scrollIntoView({block:'start'})}}
function finishPlay(){if(head)A.useToken([tokenId()]);const s=misses<=1?3:misses<=3?2:1;A.addStars(s);
  const best=bestOf(),was=best[lv.n]||0;best[lv.n]=Math.max(was,s);A.set(cfg.best,best);
  const nx=X.LEVELS[X.LEVELS.indexOf(lv)+1],opened=nx&&s>=M.MASTERED&&was<M.MASTERED;
  const [title,line]=cfg.game.result(misses);
  const more=s===2?` Two stars means you're progressing. Get 3 stars, with one slip at most, and level ${lv.n} is mastered.`:s===1?` Play again for more stars. 3 stars, with one slip at most, means level ${lv.n} is mastered.`:` Level ${lv.n} is mastered!${opened?` Level ${nx.n} is open.`:''}`;
  finish(`<h2>${esc(title)}</h2><div class="bigstars" role="img" aria-label="${s} of 3 stars">${'★'.repeat(s)}${'☆'.repeat(3-s)}</div>
    <p>${esc(line)} You earned ${s} star${s>1?'s':''}.${esc(more)}</p>
    <div class="row" style="justify-content:center">${nx&&isOpen(nx)?`<a class="btn acc" href="#${nx.n}">Next: ${esc(nx.name)} &rarr;</a>`:''}<button class="btn ${nx&&isOpen(nx)?'alt':'acc'}" id="again">Play again</button><a class="btn alt" href="#">All levels</a><a class="btn alt" href="../index.html">Back to the Measure Lab</a></div>`,
    `${title} You earned ${s} star${s>1?'s':''}.`+(s>=3?` Level ${lv.n} is mastered!`:''));
  $('#again').onclick=()=>{startPlay();$('#stage').scrollIntoView({block:'start'})}}

function route(){stopTimers();A.hush();const [n,step,...more]=location.hash.slice(1).split('-'),arg=more.join('-');
  const L=X.LEVELS.find(x=>String(x.n)===n&&isOpen(x));
  if(!L){lv=null;mode='';$('#vLevel').hidden=true;$('#vLevels').hidden=false;levels()}
  else{lv=L;$('#vLevels').hidden=true;$('#vLevel').hidden=false;$('#lvTitle').textContent=`Level ${L.n}: ${L.name}`;
    if(step==='practice')startPractice();else if(step==='play')startPlay();else learn(arg)}
  if(lv&&(step==='practice'||step==='play'))$('#stage').scrollIntoView({block:'start'});else scrollTo({top:0})}
function gradeLine(){const g=grade(),el=$('#gradeNow');if(!el)return;
  el.innerHTML=g==null?'Grown-ups: set this player\'s grade on the <a href="../index.html#grade">Measure Lab page</a> to open the levels for their grade.':`Playing at <b>${esc(M.stageName(g))}</b>. Levels up to ${esc(M.stageName(g))} are open; harder ones open with 3 stars.`}
function start(c){cfg=c;X=c.X;addEventListener('hashchange',route);gradeLine();route()}
return{start,isOpen}})();

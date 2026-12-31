/* Hands-on Lab tutor engine. Pip the owl talks a child through a lesson, one short step at a time.
   A lesson is data (see ../lab/lessons.js): {id, title, blurb, concept, ages, icon, make()} where make()
   returns a fresh list of steps with new numbers each time. A step can be:
     talk   {say}                                      tutor messages, then a Next button
     build  {say, tool, setup, goal, hints, switchTo}  the child builds on a tool; "I'm done" checks it
     ask    {say, ask:{ans, choices}, hints, watch, switchTo, why}  tap an answer (the tool stays on screen)
   Any step may also have tool/setup (show a fresh tool), pic (a picture), quick:[n,of] (a quick check).
   When the child is stuck the tutor never moves on. It goes: hint -> smaller step -> "watch me" -> a different
   picture (switchTo), then keeps showing "watch me" until the child gets it.
   Saved for each player (Arcade.get('lab')): done {lesson id: times finished}, log {lesson id: {last, help, fewest}} where
   help is how many times Pip had to help in the last run (for the grown-ups' page), and games (see ../lab/game.js).
   Needs: arcade.js (saving, stars, tokens), tools/*.js (LabTools). Speech uses the browser's built-in voice. */
window.Lab=(()=>{
const A=window.Arcade;
const $=(s,r=document)=>r.querySelector(s);
const arr=x=>x==null?[]:Array.isArray(x)?x:[x];

/* ---------- speech (optional; everything is also on screen) ---------- */
const synth=window.speechSynthesis||null;
/* A browser can have speechSynthesis but no voices at all, and then it says nothing. Voices can arrive late,
   so wait for voiceschanged or about a second before deciding; if voices come later, speech comes back. */
let noVoices=false;
const voiceCheck=()=>{noVoices=!synth.getVoices().length};
if(synth&&synth.getVoices&&!synth.getVoices().length){setTimeout(voiceCheck,1000);if(synth.addEventListener)synth.addEventListener('voiceschanged',voiceCheck)}
const canSpeak=()=>!!synth&&typeof SpeechSynthesisUtterance!=='undefined'&&!noVoices;
const RATES={slow:.7,normal:.9,fast:1.1};
const voiceCfg=()=>Object.assign({on:true,rate:'normal'},A.get('lab-voice',{}));
const setVoice=o=>A.set('lab-voice',Object.assign(voiceCfg(),o));
const pl=(n,w)=>`${n} ${w}${+n===1?'':'s'}`;
function spoken(t){return String(t).replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ')
  /* money: $2.35 is "2 dollars and 35 cents", $1 is "1 dollar", 25¢ is "25 cents" (the Coin Shop Lab) */
  .replace(/\$(\d+)\.(\d\d)/g,(m,d,c)=>`${pl(d,'dollar')} and ${pl(+c,'cent')}`).replace(/\$(\d+)/g,(m,d)=>pl(d,'dollar')).replace(/(\d+)¢/g,(m,c)=>pl(c,'cent')).replace(/¢/g,'cent')
  .replace(/(\d+)\u2044(\d+)/g,(m,n,d)=>window.LabTools&&LabTools.fracWords?LabTools.fracWords(+n,+d):n+' over '+d)
  .replace(/÷ sign/g,'divide sign').replace(/× sign/g,'times sign').replace(/(\d)\/(\d)/g,'$1 of $2').replace(/ones → 1 ten/g,'ones for 1 ten').replace(/→/g,' into ').replace(/✕/g,' x ').replace(/＋/g,' plus ')
  .replace(/([+−=]\s*)\?(?!\s*[+−=])/g,'$1 what number?').replace(/([+−=]\s*)\?/g,'$1 what number ').replace(/\?(\s*[+−=])/g,' what number $1').replace(/≠/g,' is not equal to ').replace(/(\d)\s*r\s*(\d)/g,'$1 remainder $2').replace(/÷/g,' divided by ').replace(/×/g,' times ').replace(/=/g,' equals ')
  .replace(/−/g,' minus ').replace(/\p{Extended_Pictographic}|\uFE0F|[↻▲▼◀▶]/gu,'').replace(/\s+/g,' ').trim()}
function pickVoice(){const vs=synth.getVoices().filter(v=>/^en([-_]|$)/i.test(v.lang));
  /* a Canadian voice first, then American, then any English one, built-in before online */
  const f=re=>vs.find(v=>re.test(v.lang)&&v.localService)||vs.find(v=>re.test(v.lang));
  return f(/en[-_]CA/i)||f(/en[-_]US/i)||vs.find(v=>v.localService)||vs[0]||null}
/* The recorded voice (shared/voice.js): the page's clips when every piece of the line has one, else the built-in voice. */
const VO=window.Voice||null,clipsHere=()=>!!VO&&VO.ready(),canSound=()=>canSpeak()||clipsHere();
function say(text,force){const c=voiceCfg();if(!c.on&&!force)return;const t=spoken(text),r=(RATES[c.rate]||.9)/.9;
  if(VO&&VO.play(t,{rate:r,fallback:x=>speak(x,c)})){if(canSpeak())synth.cancel();return}
  speak(t,c)}
function speak(t,c){if(!canSpeak())return;if(VO)VO.stop();
  synth.cancel();const u=new SpeechSynthesisUtterance(t),v=pickVoice();if(v){u.voice=v;u.lang=v.lang}else u.lang='en-CA';
  u.rate=(RATES[c.rate]||.9)*(window.Voice?Voice.speed():1);u.pitch=1.05;synth.speak(u)}
const hush=()=>{if(VO)VO.stop();if(canSpeak())synth.cancel()};

const OWL0=`<svg viewBox="0 0 80 80" role="img" aria-label="Pip the owl"><ellipse cx="40" cy="48" rx="27" ry="28" fill="#8a5ae0"/><ellipse cx="40" cy="56" rx="16" ry="16" fill="#e7dcff"/>
<path d="M16 26 L22 10 L30 24Z M64 26 L58 10 L50 24Z" fill="#6c3fc4"/><circle cx="29" cy="34" r="11" fill="#fff"/><circle cx="51" cy="34" r="11" fill="#fff"/>
<circle cx="30" cy="35" r="5" fill="#1d1f24"/><circle cx="50" cy="35" r="5" fill="#1d1f24"/><circle cx="31.5" cy="33" r="1.6" fill="#fff"/><circle cx="51.5" cy="33" r="1.6" fill="#fff"/>
<path d="M36 42 L44 42 L40 49Z" fill="#ffb000"/><path d="M28 75 l-3 4 M33 76 l0 4 M47 76 l0 4 M52 75 l3 4" stroke="#ffb000" stroke-width="3" stroke-linecap="round"/></svg>`;
/* Pip who reacts (shared/buddy.js, math-arcade/shared/pip.js): happy for a right answer, thinking for a slip, a dance at
   the end. Pages that don't load them keep the still Pip. Little sounds (shared/fx.js) follow the read-aloud switch. */
const OWL=window.PIP&&window.Buddy?`<span class="buddy" data-face="idle" role="img" aria-label="Pip the owl">${window.PIP}</span>`:OWL0;
const pipMood=(root,m)=>{if(window.Buddy&&root)Buddy.mood(root.querySelector('.lp-owl .buddy'),m)};
const fx=(k,n)=>{if(window.Fx)Fx[k](n)};
if(window.Fx)Fx.use(()=>canSound()&&voiceCfg().on);
const PRAISE=['Yes!','Great job!','You got it!','Super!','Nice work!','Brilliant!'];

/* the read-aloud switch and speed buttons; lastSaid() gives the words to say again at the new speed */
function voiceBar(el,lastSaid){if(!canSound()){el.innerHTML='<span class="muted lp-nosnd">Read-aloud isn’t available in this browser. Everything is on screen.</span>';return}
  el.innerHTML=`<button class="btn alt lp-snd" aria-pressed="true"></button><div class="seg" role="group" aria-label="Talking speed">${Object.keys(RATES).map(r=>`<button data-rate="${r}">${r[0].toUpperCase()+r.slice(1)}</button>`).join('')}</div>`;
  const paint=()=>{const c=voiceCfg(),b=$('.lp-snd',el);b.setAttribute('aria-pressed',c.on);b.textContent=c.on?'🔊 Read aloud: on':'🔇 Read aloud: off';
    el.querySelectorAll('[data-rate]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.rate===c.rate))};
  $('.lp-snd',el).onclick=()=>{setVoice({on:!voiceCfg().on});if(!voiceCfg().on)hush();paint()};
  el.querySelectorAll('[data-rate]').forEach(b=>b.onclick=()=>{setVoice({rate:b.dataset.rate});paint();say(lastSaid())});paint()}

/* ---------- lessons and saved progress ---------- */
/* Number sets. Every line that Pip says is recorded, so a lesson or a game can't use just any numbers: it has SETS sets
   of them, and goes on to the next set each time it is played. A set is made by the lesson's own make() (or the game's
   rounds()) with a dice that always rolls the same for that set. lab/voice/lines.js lists the lines of every set.
   Changing a lesson's words or numbers changes its lines: record the room again (shared/voice-make/make.py). */
const SETS=6;
function numbers(id,set,make){let s=7;for(const c of id+'/'+set)s=(s*31+c.charCodeAt(0))>>>0;
  const real=Math.random;Math.random=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
  try{return make()}finally{Math.random=real}}
function nextSet(id,make){const s=A.get('lab',{}),n=((s.set||{})[id]||0)%SETS;s.set=Object.assign({},s.set,{[id]:n+1});A.set('lab',s);return numbers(id,n,make)}

const LESSONS=[];
function lesson(l){LESSONS.push(l);return l}
const doneMap=()=>A.get('lab',{}).done||{};
/* today as YYYY-MM-DD in the device's own time zone */
const today=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const lessonLog=()=>A.get('lab',{}).log||{};
function markDone(id,help){const s=A.get('lab',{});s.done=s.done||{};s.done[id]=(s.done[id]||0)+1;
  if(help!=null){s.log=s.log||{};const o=s.log[id]||{};s.log[id]={last:today(),help,fewest:o.fewest==null?help:Math.min(o.fewest,help)}}
  A.set('lab',s)}

/* ---------- the lesson player ---------- */
function play(L,mount,opts={}){
  /* a lesson with a film (video:'cookies') offers it first, and again when the child is stuck (shared/film.js) */
  const FILM=L.video&&window.Film&&Film.get(L.video)?L.video:null;
  let steps=nextSet(L.id,()=>L.make()),i=0,tool=null,misses=0,busy=false,stopped=false,helped=0;
  mount.innerHTML=`<div class="lp">
    <div class="lp-top"><button class="btn alt lp-exit">&larr; Lessons</button><h1 class="lp-title">${L.title}</h1>
      ${FILM?`<button class="btn alt lp-film">🎬 Watch the film</button>`:''}<div class="lp-voice"></div></div>
    <div class="lp-bar" role="progressbar" aria-label="Lesson progress" aria-valuemin="0" aria-valuemax="${steps.length}"><i></i></div>
    <div class="lp-tutor"><div class="lp-owl">${OWL}</div><div class="lp-msgs" aria-live="polite"></div></div>
    <div class="lp-stage" hidden><div class="lp-pic"></div><div class="lp-tool"></div></div>
    <div class="lp-ctl"></div></div>`;
  const msgs=$('.lp-msgs',mount),stage=$('.lp-stage',mount),toolEl=$('.lp-tool',mount),pic=$('.lp-pic',mount),ctl=$('.lp-ctl',mount);
  $('.lp-exit',mount).onclick=()=>{hush();opts.onExit&&opts.onExit()};
  if(FILM)$('.lp-film',mount).onclick=()=>Film.open(FILM);
  voiceBar($('.lp-voice',mount),()=>lastSaid);

  let lastSaid='';
  /* keep: say these after what was just said, instead of in its place */
  function post(texts,kind='',keep){texts=arr(texts);if(stopped||!texts.length)return;
    /* the newest nudge also shows next to the buttons, so it's seen even when the tutor is scrolled away */
    const tip=$('.lp-tip',ctl);if(tip)tip.innerHTML=kind==='nudge'?texts.join(' '):'';if(kind==='nudge')msgs.querySelectorAll('.lp-b.nudge').forEach(b=>b.remove());
    for(const t of texts){const b=document.createElement('div');b.className='lp-b '+kind;b.innerHTML=`<p>${t}</p>${canSound()?'<button class="lp-hear" aria-label="Hear it again">🔊</button>':''}`;
      const h=$('.lp-hear',b);if(h)h.onclick=()=>say(t,true);msgs.appendChild(b)}
    lastSaid=(keep?lastSaid+' ':'')+texts.join(' ');say(lastSaid)}
  function nudge(t,el){post(t,'nudge');if(el)A.shake(el)}
  const reveal=el=>{if(el&&!stopped)el.scrollIntoView({block:'nearest',behavior:A.reduce?'auto':'smooth'})};
  const setBar=()=>{const b=$('.lp-bar',mount);b.setAttribute('aria-valuenow',i);b.setAttribute('aria-valuetext',i<steps.length?`Step ${i+1} of ${steps.length}`:'Done');$('i',b).style.width=(100*i/steps.length)+'%'};
  const focusFirst=()=>{const t=ctl.querySelector('button:not(:disabled)');if(t)t.focus({preventScroll:true})};
  function next(label='Next ▶'){ctl.innerHTML=`<button class="btn lp-next">${label}</button>`;$('.lp-next',ctl).onclick=()=>{i++;i<steps.length?show():finish()};focusFirst()}

  function show(){const st=steps[i];misses=0;busy=false;msgs.innerHTML='';pic.innerHTML='';setBar();
    if(st.tool){tool&&tool.destroy();tool=window.LabTools[st.tool](toolEl,st.setup,{nudge,goal:()=>steps[i]&&steps[i].goal})}
    stage.hidden=!tool&&!st.pic;if(st.pic)pic.innerHTML=st.pic;
    if(tool)tool.lock(!st.goal);
    if(st.quick)msgs.insertAdjacentHTML('beforeend',`<span class="lp-tag">Quick check ${st.quick[0]} of ${st.quick[1]}</span>`);
    post(st.say);
    if(st.ask)ask(st);else if(st.goal)build(st);else next();
    $('.lp-tutor',mount).scrollIntoView({block:'nearest',behavior:A.reduce?'auto':'smooth'})}

  function build(st){ctl.innerHTML=`<p class="lp-tip" aria-hidden="true"></p><button class="btn lp-done">I’m done ✔</button>`;
    $('.lp-done',ctl).onclick=async()=>{if(busy)return;const r=tool.check(st.goal);
      if(r.ok){tool.lock(true);pipMood(mount,'happy');fx('right',i);post(`<b>${A.pick(PRAISE)}</b> ${st.done||''}`,'good');next();reveal(ctl);return}
      busy=true;await stuck(st,r.msg);busy=false};
    if(tool)tool.focus()}

  function ask(st){const q=st.ask;ctl.innerHTML=`<p class="lp-tip" aria-hidden="true"></p><div class="choices">${q.choices.map(v=>`<button class="choice" data-v="${v}">${v}</button>`).join('')}</div>`;
    ctl.querySelectorAll('.choice').forEach(b=>b.onclick=async()=>{if(busy)return;
      if(b.dataset.v===String(q.ans)){ctl.querySelectorAll('.choice').forEach(x=>x.disabled=true);b.classList.add('good');pipMood(mount,'happy');fx('right',i);
        post(`<b>${A.pick(PRAISE)}</b> ${st.why||''}`,'good');const n=document.createElement('div');n.className='row';n.style.marginTop='14px';ctl.appendChild(n);
        n.innerHTML='<button class="btn lp-next">Next ▶</button>';$('.lp-next',n).onclick=()=>{i++;i<steps.length?show():finish()};$('.lp-next',n).focus({preventScroll:true});reveal(n);return}
      A.shake(b);b.disabled=true;busy=true;await stuck(st);busy=false;focusFirst()});
    focusFirst()}

  /* The stuck ladder: hint, smaller step, watch me, different picture, then watch me again. */
  async function stuck(st,why){misses++;helped++;pipMood(mount,'think');fx('wrong');const H=arr(st.hints),k=misses;
    if(FILM&&k===2)Film.help(FILM,ctl);   // from the second slip on, the part of the film that shows it
    if(k<=2&&H.length){post((why?why+' ':'')+(H[k-1]||H[H.length-1]),'nudge');return}
    if(k===4&&st.switchTo){pic.innerHTML=st.switchTo.pic;stage.hidden=false;post(st.switchTo.say,'nudge');reveal(pic);return}
    if(st.goal){post(`${why?why+' ':''}Watch me help.`,'nudge');await tool.auto(st.goal);if(window.Voice&&Voice.after)await new Promise(r=>Voice.after(r,0,{skip:false}));if(stopped)return;tool.lock(false);
      post('Your turn! Press “I’m done” when it looks right.','nudge');tool.focus();return}
    if(st.watch){post(st.watch.say,'nudge');if(tool&&st.watch.show)await tool.highlight(st.watch.show);return}
    post(H[H.length-1]||'Try again.','nudge')}

  function finish(){hush();tool&&tool.lock(true);setBar();$('i',$('.lp-bar',mount)).style.width='100%';
    /* a skill with cup 'lab' (money, from the Coin Shop Lab) has no race: a star, but no Turbo Token and no "Race with it" */
    const c=A.CONCEPTS[L.concept],race=!c||c.cup!=='lab';A.addStars(1);pipMood(mount,'dance');fx('done');if(race)A.trained(L.concept);markDone(L.id,helped);A.confetti();
    msgs.innerHTML='';post([race?`<b>Lesson done!</b> You earned a star ⭐ and a Turbo Token for ${c?c.skill:'this skill'}.`:`<b>Lesson done!</b> You earned a star ⭐.`],'good');
    /* between lessons: the next bit of Pip's story, and the Lab's mini-game (see ../lab/labs.js and ../lab/game.js) */
    const ex=opts.after?opts.after(L)||{}:{};if(ex.story&&ex.story.length)post(ex.story,'story',true);
    const nx=opts.next&&opts.next(L);
    ctl.innerHTML=`<div class="row">${nx?`<button class="btn lp-nx">Next lesson: ${nx.title} ▶</button>`:''}${ex.game?`<button class="btn${nx?' alt':''} lp-game">🎮 Play ${ex.game.title}</button>`:''}<button class="btn alt lp-again">Do it again</button>
      ${race?`<a class="btn alt" href="../race/index.html#${c&&c.cup==="rookie"?"rookie":"pro"}">Race with it</a>`:''}<button class="btn alt lp-all">All lessons</button></div>`;
    if(nx)$('.lp-nx',ctl).onclick=()=>opts.onNext&&opts.onNext(nx);
    if(ex.game)$('.lp-game',ctl).onclick=()=>opts.onGame&&opts.onGame(ex.game);
    $('.lp-again',ctl).onclick=()=>{tool&&tool.destroy();tool=null;toolEl.innerHTML='';steps=nextSet(L.id,()=>L.make());i=0;helped=0;show()};$('.lp-all',ctl).onclick=()=>opts.onExit&&opts.onExit();
    focusFirst();opts.onDone&&opts.onDone(L)}

  if(FILM){const tutor=$('.lp-tutor',mount),off=$('.lp-film',mount);tutor.hidden=off.hidden=true;Film.first(FILM,ctl,()=>{if(stopped)return;tutor.hidden=off.hidden=false;show()})}else show();
  return{stop(){stopped=true;hush();if(window.Film)Film.close();tool&&tool.destroy()}};
}

/* ---------- helpers for writing lessons ---------- */
/* n answer choices around ans, never below lo, shuffled */
function near(ans,lo=0,n=4,hi=Infinity){const s=new Set([ans]);for(const d of A.shuffle([1,-1,2,-2,3,-3,4,5])){const v=ans+d;if(v>=lo&&v<=hi)s.add(v);if(s.size>=n)break}return A.shuffle([...s])}
const count=n=>Array.from({length:n},(_,k)=>k+1).join(', ');
const skip=(s,g)=>Array.from({length:g},(_,k)=>(k+1)*s).join(', ');

return{lesson,LESSONS,SETS,numbers,nextSet,play,doneMap,lessonLog,today,near,count,skip,say,hush,canSpeak,spoken,voiceBar,OWL,PRAISE,pipMood,fx,soundOn:()=>canSound()&&voiceCfg().on};
})();

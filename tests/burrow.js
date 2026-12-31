/* My Burrow and the game feel in ☀️ Weather & Seasons, played in a pretend browser (jsdom), so it runs without Chromium.
   Run from the repo root:  node tests/burrow.js     (needs jsdom: npm install jsdom, or in /tmp/hv/node_modules)
   Checks: a rainbow with no slips gives 3 stars and the level's sticker once; a rainbow with slips gives none and says how
   to get one; Bea hops for a right answer, thinks for a wrong one and dances at the end; the sticker shows on the level
   card; on the burrow page a sticker can be put on a spot, stays there after a reload, swaps with another, goes back to
   the tray; and each player has their own stickers. Every sticker draws, and every line both pages say is recorded. */
const fs=require('fs'),path=require('path');
function need(m){for(const p of [m,'/tmp/hv/node_modules/'+m])try{return require(p)}catch(e){}console.error('Needs '+m+': npm install '+m);process.exit(2)}
const {JSDOM,ResourceLoader,VirtualConsole}=need('jsdom');
const ROOT=path.join(__dirname,'..'),BASE='http://academy.test/learning-academy/';
class Loader extends ResourceLoader{fetch(url){if(!url.startsWith(BASE))return Promise.resolve(Buffer.from(''));
  try{return Promise.resolve(fs.readFileSync(path.join(ROOT,decodeURIComponent(url.slice(BASE.length).split(/[?#]/)[0]))))}catch(e){return Promise.resolve(Buffer.from(''))}}}
let fails=0;const ok=(c,m)=>{if(c)console.log('  ok  '+m);else{fails++;console.log('  FAIL '+m)}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const store={};   // one localStorage for every page, like one browser
function stubs(w,o){const fast=w.setTimeout.bind(w);w.setTimeout=(fn,ms,...a)=>fast(fn,Math.min(+ms||0,5),...a);
  /* waits measured with the clock (Voice.after) run fast too */
  const every=w.setInterval.bind(w),D0=Date.now();w.setInterval=(fn,ms,...a)=>every(fn,Math.min(+ms||0,5),...a);w.Date.now=()=>D0+(Date.now()-D0)*400;
  Object.defineProperty(w,'localStorage',{configurable:true,value:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]},key:i=>Object.keys(store)[i],get length(){return Object.keys(store).length}}});
  const ss={};Object.defineProperty(w,'sessionStorage',{configurable:true,value:{getItem:k=>k in ss?ss[k]:null,setItem:(k,v)=>{ss[k]=String(v)}}});
  ss['academy-player']=o.player||'p1';
  w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=function(){};
  w.requestAnimationFrame=fn=>fast(()=>fn(0),2);
  w.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};
  w.speechSynthesis={getVoices:()=>[{name:'t',lang:'en-US',localService:true}],cancel(){},speak(u){o.said.push({t:u.text,voice:'device'});fast(()=>u.onend&&u.onend(),2)},addEventListener(){}};
  const node=()=>new Proxy(function(){},{get:(t,k)=>k==='then'?undefined:k==='currentTime'?0:k==='state'?'running':node(),apply:()=>node()});
  w.AudioContext=function(){o.fx++;return node()};
  w.HTMLMediaElement.prototype.play=function(){fast(()=>this.dispatchEvent(new w.Event('ended')),2);return Promise.resolve()};
  w.HTMLMediaElement.prototype.pause=function(){};
  /* shared/voice.js fetches each clip before it plays it: hand back an empty clip for .mp3 files, and nothing else */
  w.fetch=u=>/\.mp3$/.test(String(u))?Promise.resolve({ok:true,blob:()=>Promise.resolve(new w.Blob([]))}):Promise.reject(new Error('offline'));
  w.URL.createObjectURL=()=>'blob:clip';w.URL.revokeObjectURL=()=>{};
  let VV;Object.defineProperty(w,'Voice',{configurable:true,get:()=>VV,set:v=>{VV=v;const p=v.play;v.play=(t,x)=>{const r=p(t,x);if(r)o.said.push({t,voice:'clip'});return r}}});
  /* see each question the page asks, to tap its right answer */
  const Wx={};let real;Object.defineProperty(Wx,'question',{configurable:true,enumerable:true,set:f=>{real=f},get:()=>a=>(o.q=real(a))});
  /* a room whose content file sets a whole object (window.Shapes = Shapes): wrap its question maker when it is set */
  if(o.whole){let V;Object.defineProperty(w,o.whole,{configurable:true,get:()=>V,set:v=>{const r=v.question;v.question=a=>(o.q=r(a));V=v}})}
  else w[o.global||'Weather']=Wx}
async function open(page,hash,o){o.said=o.said||[];o.fx=0;const html=fs.readFileSync(path.join(ROOT,page),'utf8');
  const dom=new JSDOM(html,{url:BASE+page+(hash||''),runScripts:'dangerously',resources:new Loader(),pretendToBeVisual:true,virtualConsole:new VirtualConsole(),beforeParse:w=>stubs(w,o)});
  await new Promise(r=>{dom.window.addEventListener('load',r);setTimeout(r,4000)});await sleep(40);
  /* timers run fast here, so note each mood Bea is given rather than look at her face later */
  const w=dom.window;o.moods=[];if(w.Buddy){const m=w.Buddy.mood;w.Buddy.mood=(el,x,ms)=>{o.moods.push(x);return m(el,x,ms)}}return w}
const tap=async(el,w)=>{el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));await sleep(30)};
const face=(w,sel)=>{const b=w.document.querySelector(sel);return b&&b.dataset.face};
const lastMood=o=>o.moods.filter(m=>m!=='idle').slice(-1)[0];
const stickers=p=>{try{return JSON.parse(store['burrow-'+p+'.stickers'])}catch(e){return null}};
store['academy-profiles']=JSON.stringify({v:1,list:[{id:'p1',avatar:'fox',name:''},{id:'p2',avatar:'owl',name:''}],current:'p1',next:3,adopted:{}});

(async()=>{
  console.log('Weather & Seasons, Bea\'s Rainbow');
  const o={};let w=await open('science-explorers/weather/index.html','#1-play',o);const d=()=>w.document;
  async function rainbow(slips){let s=slips;for(let i=0;i<40&&!d().querySelector('#done:not([hidden])');i++){const q=o.q,bs=[...d().querySelectorAll('#qCh button')];
      const pick=s>0?bs.find(b=>b.dataset.v!==q.ans):bs.find(b=>b.dataset.v===q.ans);await tap(pick,w);
      if(pick.dataset.v!==q.ans){s--;ok(lastMood(o)==='think','Bea thinks after a wrong answer');await tap(d().querySelector('#go'),w)}
      else if(i===0||slips===0&&i===1)ok(lastMood(o)==='happy','Bea hops after a right answer');
      await sleep(30)}}
  await rainbow(0);
  const done=d().querySelector('#done');ok(done&&!done.hidden,'the rainbow finishes');
  ok(/3 of 3 stars/.test(done.innerHTML),'no slips: 3 stars');
  ok(stickers('p1')&&stickers('p1').got['weather-1'],'3 stars gives the Smiling Sun sticker');
  ok(/Put it in my burrow/.test(done.innerHTML)&&done.querySelector('a[href="../../burrow/index.html"]'),'the card links to My Burrow');
  ok(face(w,'#rb .buddy')==='dance','Bea dances at the end');
  ok(o.fx>0,'little sounds play');
  const t1=stickers('p1').got['weather-1'];
  await tap(d().querySelector('#again'),w);await rainbow(2);
  const d2=d().querySelector('#done');ok(/2 of 3 stars/.test(d2.innerHTML),'two slips: 2 stars');
  ok(!/Put it in my burrow/.test(d2.innerHTML)&&stickers('p1').got['weather-1']===t1,'no second sticker, and the first is kept');
  ok(!/Get 3 stars and Bea gives/.test(d2.innerHTML),'no nudge for a sticker already earned');
  w.location.hash='#2-play';await sleep(60);await rainbow(3);
  ok(/Get 3 stars and Bea gives you a sticker/.test(d().querySelector('#done').innerHTML)&&!stickers('p1').got['weather-2'],'slips in a new level: no sticker, and it says how to get one');
  w.location.hash='';await sleep(60);
  ok(d().querySelector('.lvl .stk[aria-label*="Smiling Sun"]'),'the level card shows the sticker earned');
  ok(o.said.filter(x=>/sticker/i.test(x.t)).every(x=>x.voice==='clip'),'the sticker lines play in the recorded voice');

  console.log('Weather & Seasons, practice');
  w.location.hash='#1-practice';await sleep(60);
  ok(d().querySelector('#qBea'),'Bea sits by the practice question');
  let q=o.q;await tap([...d().querySelectorAll('#qCh button')].find(b=>b.dataset.v===q.ans),w);ok(lastMood(o)==='happy','right answer: Bea is happy');
  await sleep(40);q=o.q;await tap([...d().querySelectorAll('#qCh button')].find(b=>b.dataset.v!==q.ans),w);ok(lastMood(o)==='think','not quite: Bea thinks, kindly');
  await tap(d().querySelector('#go'),w);ok(face(w,'#qBea')==='idle','next question: Bea is ready again');
  w.close();

  console.log('Five Senses and How Plants Grow');
  for(const [page,global,id,name] of [['science-explorers/senses/index.html','Science','senses-1','Magnifying Glass'],['science-explorers/plants/index.html','Plants','plants-1','Watering Can']]){
    const r={global};w=await open(page,'#1-play',r);
    for(let i=0;i<40&&!d().querySelector('#done:not([hidden])');i++){const q=r.q;await tap([...d().querySelectorAll('#qCh button')].find(b=>b.dataset.v===q.ans),w);await sleep(30)}
    const dn=d().querySelector('#done');
    ok(dn&&!dn.hidden&&/3 of 3 stars/.test(dn.innerHTML),`${page.split('/')[1]}: a game with no slips gives 3 stars`);
    ok(stickers('p1').got[id]&&new RegExp(name).test(dn.innerHTML),`${page.split('/')[1]}: and the ${name} sticker`);
    ok(r.moods.includes('happy')&&r.moods.includes('dance'),`${page.split('/')[1]}: Bea hops and dances`);
    w.location.hash='#1-practice';await sleep(60);const q=r.q;
    await tap([...d().querySelectorAll('#qCh button')].find(b=>b.dataset.v!==q.ans),w);
    ok(r.moods.slice(-1)[0]==='think'&&d().querySelector('#qBea'),`${page.split('/')[1]}: Bea thinks after a wrong practice answer`);
    ok(r.said.filter(x=>/sticker/i.test(x.t)).every(x=>x.voice==='clip'),`${page.split('/')[1]}: the sticker lines play in the recorded voice`);
    w.close()}

  console.log('Sink or Float');
  {const r={};w=await open('science-explorers/float/index.html','#1-play',r);const F=w.Float;
    for(let i=0;i<20&&!d().querySelector('#done:not([hidden])');i++){const it=d().querySelector('#heap .it');if(!it)break;
      await tap(it,w);await tap(d().querySelector(`.bin[data-bin="${F.outcome(it.dataset.id)}"]`),w);
      if(i===0)ok(d().querySelector('#gFb .buddy[data-face="happy"]'),'Bea smiles in her bubble after a right sort');await sleep(30)}
    await sleep(80);const dn=d().querySelector('#done');
    ok(dn&&!dn.hidden&&/3 of 3 stars/.test(dn.innerHTML)&&stickers('p1').got['float-1'],'Bath-time Sort with no slips gives 3 stars and the Rubber Duck');
    ok(dn.querySelector('#doneBea')&&r.moods.includes('dance'),'Bea dances on the finished card');
    ok(r.said.filter(x=>/sticker/i.test(x.t)).every(x=>x.voice==='clip'),'the sticker lines play in the recorded voice');
    w.close()}

  console.log('Math Arcade: Pip in the Shape Lab and the Hands-on Lab');
  {const r={whole:'Shapes'};w=await open('math-arcade/shapes/index.html','#1-play',r);
    ok(d().querySelector('#qPip.buddy'),'Pip sits by the question');
    for(let i=0;i<40&&!d().querySelector('#done:not([hidden])');i++){const q=r.q;await tap([...d().querySelectorAll('#qCh button')].find(b=>b.dataset.v===q.ans),w);await sleep(30)}
    const dn=d().querySelector('#done');
    ok(dn&&!dn.hidden&&/3 of 3 stars/.test(dn.innerHTML)&&stickers('p1').got['shapes-1']&&/Happy Triangle/.test(dn.innerHTML),"Pip's Block Castle with no slips: 3 stars and the Happy Triangle");
    ok(r.moods.includes('happy')&&r.moods.includes('dance')&&dn.querySelector('#doneBuddy'),'Pip hops and dances');
    ok(r.said.filter(x=>/sticker/i.test(x.t)).every(x=>x.voice==='clip'),'the sticker line plays in the recorded voice');
    w.location.hash='#1-practice';await sleep(60);const q=r.q;await tap([...d().querySelectorAll('#qCh button')].find(b=>b.dataset.v!==q.ans),w);
    ok(r.moods.slice(-1)[0]==='think','a slip: Pip thinks');
    w.location.hash='';await sleep(60);ok(d().querySelector('.lvl .stk')&&d().querySelector('#hello .buddy'),'the level card shows the sticker, and Pip says hello');
    w.close()}
  {const r={};w=await open('math-arcade/lab/index.html','',r);const L=w.Lab,mount=d().querySelector('#player');mount.hidden=false;
    ok(L.OWL.includes('class="buddy"'),'the Hands-on Lab draws Pip as a buddy');
    const ask=k=>({say:'Pick '+k+'.',ask:{choices:['1','2','3'],ans:'2'},why:'Two it is.',hints:['Try again.']});
    const G={id:'groups',title:'Test game',icon:'🐟',item:'🐟',intro:'Hi!',rounds:()=>Array.from({length:8},(_,k)=>ask(k))};
    L.playGame(G,mount,{});await sleep(40);
    await tap(mount.querySelector('.choice[data-v="1"]'),w);ok(r.moods.slice(-1)[0]==='think','a wrong answer in a mini-game: Pip thinks');
    await tap(mount.querySelector('.choice[data-v="2"]'),w);await tap(mount.querySelector('.lp-next'),w);
    for(let k=1;k<8;k++){await tap(mount.querySelector('.choice[data-v="2"]'),w);await tap(mount.querySelector('.lp-next'),w)}
    ok(stickers('p1').got['lab-groups']&&mount.querySelector('.newstk')&&mount.querySelector('a[href="../../burrow/index.html"]'),'7 right first time: 3 stars, the Cookie Plate, and a way to the burrow');
    ok(r.moods.includes('dance'),'Pip dances at the end of the game');
    w.close()}

  console.log('Math Arcade: Tally in the Graph Lab');
  {const r={whole:'Graphs'};w=await open('math-arcade/graphs/index.html','#1-practice',r);
    ok(d().querySelector('#qTally.buddy')&&d().querySelector('#vLevels .buddy'),'Tally sits by the question and says hello on the level list');
    const pick=()=>{const q=r.q;return[...d().querySelectorAll('#qCh button,#qShow button.sthing')].find(b=>b.dataset.v===q.ans)};
    await tap([...d().querySelectorAll('#qCh button,#qShow button.sthing')].find(b=>b.dataset.v!==r.q.ans),w);
    ok(r.moods.slice(-1)[0]==='think','a slip: Tally thinks');
    w.location.hash='#1-play';await sleep(60);
    for(let i=0;i<40&&d().querySelector('#done').hidden;i++){const b=pick();if(b)await tap(b,w);await sleep(30)}
    const dn=d().querySelector('#done');
    ok(!dn.hidden&&/3 of 3 stars/.test(dn.innerHTML)&&stickers('p1').got['graphs-1']&&/Sorting Buttons/.test(dn.innerHTML)&&dn.querySelector('a[href="../../burrow/index.html"]'),
      'a Grand Prix with no slips: 3 stars, the Sorting Buttons and a way to the burrow');
    ok(r.moods.includes('happy')&&r.moods.includes('dance')&&dn.querySelector('#doneBuddy'),'Tally hops and dances');
    ok(r.said.filter(x=>/sticker/i.test(x.t)).every(x=>x.voice==='clip')&&r.said.some(x=>/sticker/i.test(x.t)),'the sticker line plays in the recorded voice');
    w.location.hash='';await sleep(60);ok(d().querySelector('.lvl .stk'),'the level card shows the sticker');
    w.close()}

  console.log('Globe Trotters: Skye in Continents & Oceans and Canada');
  for(const [room,glob,sid,name] of [['continents','Continents','cont-1','Little Globe'],['canada','Canada','can-1','Canadian Flag']]){
    const r={};w=await open(`globe-trotters/${room}/index.html`,'',r);
    ok(!!d().querySelector('#levels a.lvl'),`${room}: the level list shows`);
    /* the content file adds to one shared object, so wrap its question maker once the page has loaded */
    const X=w[glob],real=X.question;X.question=o=>(r.q=real(o));
    const pick=()=>{const q=r.q;return q.mode==='tap'?d().querySelector(`#qMap .rg[data-r="${q.ans}"]`):[...d().querySelectorAll('#qCh button')].find(b=>b.dataset.v===q.ans)};
    w.location.hash='#1-practice';await sleep(80);
    ok(d().querySelector('#qSkye.buddy'),`${room}: Skye sits by the question`);
    const q0=r.q,wrong=q0.mode==='tap'?[...d().querySelectorAll('#qMap .rg')].find(e=>e.dataset.r!==q0.ans):[...d().querySelectorAll('#qCh button')].find(b=>b.dataset.v!==q0.ans);
    await tap(wrong,w);ok(r.moods.slice(-1)[0]==='think',`${room}: a slip: Skye thinks`);
    w.location.hash='#1-play';await sleep(80);
    for(let i=0;i<40&&d().querySelector('#done').hidden;i++){const b=pick();if(b)await tap(b,w);await sleep(40)}
    const dn=d().querySelector('#done');
    ok(!dn.hidden&&/3 of 3 stars/.test(dn.innerHTML)&&stickers('p1').got[sid]&&dn.innerHTML.includes(name)&&dn.querySelector('a[href="../../burrow/index.html"]'),
      `${room}: a game with no slips: 3 stars, the ${name} and a way to the burrow`);
    ok(r.moods.includes('happy')&&r.moods.includes('dance')&&dn.querySelector('#doneBuddy'),`${room}: Skye hops and dances`);
    ok(r.said.some(x=>/sticker/i.test(x.t))&&r.said.filter(x=>/sticker/i.test(x.t)).every(x=>x.voice==='clip'),`${room}: the sticker line plays in the recorded voice`);
    w.location.hash='';await sleep(60);ok(d().querySelector('.lvl .stk'),`${room}: the level card shows the sticker`);
    w.close()}

  console.log('Biology Lab: Dr. Wren gives stickers');
  {const r={};w=await open('biology-lab/habitats/index.html','#1-play',r);const H=w.Habitats;
    for(let k=0;k<30&&d().querySelector('#done').hidden;k++){
      const h=d().querySelector('#game h2'),dots=[...d().querySelectorAll('#game .dots i')];if(!h){await sleep(40);continue}
      const rr=+h.textContent.match(/(\d+) of/)[1]-1,c=dots.findIndex(x=>x.classList.contains('now')),cd=H.LEVELS[0].play[rr].cards[c];
      await tap([...d().querySelectorAll('#hopts .hopt')].find(b=>H.cardRight(cd,b.dataset.id)),w);await tap(d().querySelector('#hNext'),w)}
    const dn=d().querySelector('#done');
    ok(!dn.hidden&&/3 of 3 stars/.test(dn.innerHTML)&&stickers('p1').got['habitats-1']&&/Bird Nest/.test(dn.innerHTML)&&dn.querySelector('.wrensays.happy')&&dn.querySelector('a[href="../../burrow/index.html"]'),
      'Habitat Hop with no slips: 3 stars, Dr. Wren cheers, the Bird Nest and a way to the burrow');
    ok(r.said.some(x=>/sticker/i.test(x.t))&&r.said.filter(x=>/sticker/i.test(x.t)).every(x=>x.voice==='clip'),'the sticker line plays in the recorded voice');
    w.location.hash='';await sleep(80);ok(d().querySelector('.stk'),'the level card shows the sticker');
    w.close()}

  console.log('Chemistry Lab: Ozzie gives stickers');
  {const r={};w=await open('chemistry-lab/states/index.html','#1-play',r);const S=w.States;
    for(let k=0;k<20&&d().querySelector('#done').hidden;k++){
      const items=[...d().querySelectorAll('#heap .titem:not(:disabled)')];
      for(const b of items){await tap(b,w);await tap(d().querySelector(`.bin[data-b="${S.THINGS[b.dataset.t].state}"]`),w)}
      const nx=d().querySelector('#gNext');if(nx)await tap(nx,w);else await sleep(40)}
    const dn=d().querySelector('#done');
    ok(!dn.hidden&&/3 of 3 stars/.test(dn.innerHTML)&&stickers('p1').got['states-1']&&/Ice Cube/.test(dn.innerHTML)&&dn.querySelector('.ozsays.happy, [class*="says"].happy')&&dn.querySelector('a[href="../../burrow/index.html"]'),
      'State Sort with no wrong sorts: 3 stars, Ozzie cheers, the Ice Cube and a way to the burrow');
    ok(r.said.some(x=>/sticker/i.test(x.t))&&r.said.filter(x=>/sticker/i.test(x.t)).every(x=>x.voice==='clip'),'the sticker line plays in the recorded voice');
    w.location.hash='';await sleep(80);ok(d().querySelector('.stk'),'the level card shows the sticker');
    w.close()}

  console.log('Physics Lab: Professor Newt gives stickers');
  {const r={};w=await open('physics-lab/circuits/index.html','#1',r);
    /* each town is lit on the first try: the game itself is tested in physics-lab/tests; here only the end of the round */
    w.Games.town=(el,ch,cb)=>{setTimeout(()=>cb.onWin(1),0);return{focus(){},stop(){},hint:()=>({text:''}),busy:false}};
    w.location.hash='#1-play';await sleep(80);
    for(let k=0;k<8&&d().querySelector('#done').hidden;k++){const nx=d().querySelector('#gNext');if(nx)await tap(nx,w);else await sleep(40)}
    const dn=d().querySelector('#done');
    ok(!dn.hidden&&/3 of 3 stars/.test(dn.innerHTML)&&stickers('p1').got['circuits-1']&&/Light Bulb/.test(dn.innerHTML)&&dn.querySelector('.newtsays.happy')&&dn.querySelector('a[href="../../burrow/index.html"]'),
      'Light the Town with every town lit first try: 3 stars, Professor Newt cheers, the Light Bulb and a way to the burrow');
    ok(r.said.some(x=>/sticker/i.test(x.t))&&r.said.filter(x=>/sticker/i.test(x.t)).every(x=>x.voice==='clip'),'the sticker line plays in the recorded voice');
    await tap(dn.querySelector('a[href="#"]'),w);await sleep(120);ok(d().querySelector('.lvl .stk'),'the level card shows the sticker');
    w.close()}

  console.log('Code Quest: Bolt gives stickers');
  {const r={};w=await open('code-quest/binary/index.html','#1',r);
    /* every question is a "read the bulbs" one here, answered right: the questions themselves are tested in code-quest/tests */
    const orig=w.Bulbs.question;let q=null;w.Bulbs.question=(lv,type,last)=>(q=orig(lv,'read',last));
    w.location.hash='#1-play';await sleep(80);
    for(let k=0;k<40&&d().querySelector('#done').hidden;k++){const b=q&&d().querySelector(`#qCh button[data-v="${q.ans}"]:not(:disabled)`);if(b)await tap(b,w);await sleep(1400)}
    const dn=d().querySelector('#done');
    ok(!dn.hidden&&/3 of 3 stars/.test(dn.innerHTML)&&stickers('p1').got['bin-1']&&/Zero and One/.test(dn.innerHTML)&&dn.querySelector('.boltsays.happy')&&dn.querySelector('a[href="../../burrow/index.html"]'),
      'Light the city with no misses: 3 stars, Bolt cheers, the Zero and One sticker and a way to the burrow');
    ok(r.said.some(x=>/sticker/i.test(x.t))&&r.said.filter(x=>/sticker/i.test(x.t)).every(x=>x.voice==='clip'),'the sticker line plays in the recorded voice');
    await tap(dn.querySelector('a[href="#"]'),w);await sleep(120);ok(d().querySelector('.lvl .stk'),'the level card shows the sticker');
    w.close()}

  console.log('My Burrow');
  const b={};w=await open('burrow/index.html','',b);
  let tray=[...d().querySelectorAll('#tray .stk')];const sun=d().querySelector('.stk[data-id="weather-1"]');
  ok(tray.length===13&&tray.every(t=>t.classList.contains('new')),'the 13 new stickers wait in the tray');
  ok(/new sticker/.test(d().querySelector('#msg').textContent),'the page says there is a new sticker');
  await tap(sun,w);ok(d().querySelector('#home').classList.contains('holding'),'tapping a sticker picks it up');
  await tap(d().querySelector('.spot[data-i="1"]'),w);
  ok(stickers('p1').at['weather-1']===1&&d().querySelector('.spot[data-i="1"] svg'),'tapping a spot puts it there');
  ok(/on the shelf/.test(d().querySelector('#msg').textContent),'and says where it went');
  w.close();w=await open('burrow/index.html','',b);
  ok(d().querySelector('.spot[data-i="1"] svg'),'it is still there after a reload');
  /* a second sticker, and a swap */
  const v=stickers('p1');v.got['weather-3']=Date.now();store['burrow-p1.stickers']=JSON.stringify(v);w.close();w=await open('burrow/index.html','',b);
  await tap(d().querySelector('.stk[data-id="weather-3"]'),w);await tap(d().querySelector('.spot[data-i="4"]'),w);
  await tap(d().querySelector('.spot[data-i="4"]'),w);await tap(d().querySelector('.spot[data-i="1"]'),w);
  ok(stickers('p1').at['weather-3']===1&&stickers('p1').at['weather-1']===4,'putting a sticker on a taken spot swaps the two');
  await tap(d().querySelector('.spot[data-i="4"]'),w);ok(!d().querySelector('#toTray').hidden,'a sticker in the burrow can go back to the tray');
  await tap(d().querySelector('#toTray'),w);ok(!('weather-1' in stickers('p1').at)&&!d().querySelector('.spot[data-i="4"] svg'),'and it does');
  ok(b.said.every(x=>x.voice==='clip'),'every line the burrow said is recorded');
  w.close();
  const c={};w=await open('burrow/index.html','',Object.assign(c,{player:'p2'}));
  ok(!d().querySelector('#tray .stk')&&/empty/.test(d().querySelector('#msg').textContent),'another player has their own, empty burrow');
  w.close();

  console.log('Stickers and lines');
  const vm=require('vm'),box={window:{},localStorage:{getItem:()=>null,setItem(){}}};vm.createContext(box);
  vm.runInContext(fs.readFileSync(path.join(ROOT,'shared/burrow.js'),'utf8'),box);const BR=box.window.Burrow;
  for(const [id,s] of Object.entries(BR.STICKERS)){ok(/^<svg[\s\S]*<\/svg>$/.test(s.svg)&&!/NaN|undefined/.test(s.svg),`${id} (${s.name}) draws`);
    ok(fs.existsSync(path.join(ROOT,s.room,'index.html')),`${id} comes from a room that exists`)}
  /* spots are 11% of the 400-unit picture wide (44 units): no two may overlap, and each sits inside the room */
  const SP=BR.SPOTS,close=[];for(let i=0;i<SP.length;i++)for(let j=i+1;j<SP.length;j++)if(Math.hypot(SP[i].x-SP[j].x,SP[i].y-SP[j].y)<48)close.push(i+'-'+j);
  ok(!close.length,`the ${SP.length} burrow spots don't overlap${close.length?' ('+close.join(', ')+')':''}`);
  ok(SP.every(s=>s.x-22>=28&&s.x+22<=372&&s.y-22>=46&&s.y+22<=250),'every spot is inside the burrow');
  const V=require(path.join(ROOT,'shared/voice.js'));
  for(const room of ['burrow','science-explorers/weather','science-explorers/senses','science-explorers/plants','science-explorers/float','math-arcade/lab','math-arcade/shapes','math-arcade/graphs','globe-trotters/continents','globe-trotters/canada','globe-trotters/countries','globe-trotters/flags','globe-trotters/quest','biology-lab/habitats','chemistry-lab/states','physics-lab/forces','physics-lab/machines','physics-lab/magnets','physics-lab/light','physics-lab/circuits','code-quest/robot-path','code-quest/loop-land','code-quest/block-builder','code-quest/turtle','code-quest/game-maker','code-quest/python','code-quest/kitchen','code-quest/binary','code-quest/inside','code-quest/safe']){const clips=require(path.join(ROOT,room,'voice/clips.js')),lines=require(path.join(ROOT,room,'voice/lines.js'));
    const packed=require(path.join(ROOT,'shared/voice-make/pack.js')).read(path.join(ROOT,room,'voice')).at;
    const miss=lines.flatMap(l=>V.split(l)).filter(p=>!clips[V.key(p)]||!packed.has(clips[V.key(p)]));
    ok(!miss.length,`${room}: every listed line has its clips${miss.length?' (missing: '+miss.slice(0,3).join(' | ')+')':''}`)}
  console.log(fails?`${fails} problem(s)`:'All good');process.exit(fails?1:0)})();

/* The grown-ups' page and what it works out (shared/progress.js), in jsdom (no Chromium). Run from the repo root:
     node tests/progress.js     (needs jsdom: npm install jsdom@26, or in /tmp/hv/node_modules)
   Checks: mastered, progressing, started and not tried yet from real saves; more practice only after 3 misses or a 1-star game,
   never for a mastered level or a miss or two; suggestions that suit the grade, say why, and open a room that exists; a brand-new
   child, one doing well and one who's stuck; days played and mastery dates noted by a real world's core and cleared by a reset;
   something to do together for every level, matched to the child; minutes counted only while a room is in use;
   each child kept apart; setting a grade and resetting a world ask the grown-up check; opening a room picks that child. */
const fs=require('fs'),path=require('path');
function need(m){for(const p of [m,'/tmp/hv/node_modules/'+m])try{return require(p)}catch(e){}console.error('Needs '+m+': npm install '+m);process.exit(2)}
const {JSDOM,ResourceLoader,VirtualConsole}=need('jsdom');const family=require('./sample/family.js');
const ROOT=path.join(__dirname,'..'),BASE='http://academy.test/learning-academy/';
class Loader extends ResourceLoader{fetch(url){if(!url.startsWith(BASE))return Promise.resolve(Buffer.from(''));
  try{return Promise.resolve(fs.readFileSync(path.join(ROOT,decodeURIComponent(url.slice(BASE.length).split(/[?#]/)[0]))))}catch(e){return Promise.resolve(Buffer.from(''))}}}
let fails=0;const ok=(c,m)=>{if(c)console.log('  ok  '+m);else{fails++;console.log('  FAIL '+m)}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let store={},errors=[];
async function open(page,html,player='p1'){const vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/navigation/i.test(e.message))errors.push(page+': '+(e.detail&&e.detail.message||e.message))});
  const ss={'academy-player':player};
  const dom=new JSDOM(html||fs.readFileSync(path.join(ROOT,page),'utf8'),{url:BASE+page,runScripts:'dangerously',resources:new Loader(),pretendToBeVisual:true,virtualConsole:vc,beforeParse:w=>{
    const box=s=>({getItem:k=>k in s?s[k]:null,setItem:(k,v)=>{s[k]=String(v)},removeItem:k=>{delete s[k]},key:i=>Object.keys(s)[i],get length(){return Object.keys(s).length}});
    Object.defineProperty(w,'localStorage',{configurable:true,value:new Proxy(box(store),{ownKeys:()=>Object.keys(store),getOwnPropertyDescriptor:(t,k)=>k in store?{enumerable:true,configurable:true,value:store[k]}:undefined})});
    Object.defineProperty(w,'sessionStorage',{configurable:true,value:box(ss)});w.SS=ss;w.matchMedia=()=>({matches:false,addEventListener(){}});w.scrollTo=()=>{};w.HTMLMediaElement.prototype.play=()=>Promise.resolve();w.HTMLMediaElement.prototype.pause=()=>{};w.HTMLMediaElement.prototype.load=()=>{};w.fetch=()=>Promise.reject(new Error('offline'));
    /* jsdom has no form.fieldname */
    Object.defineProperty(w.HTMLFormElement.prototype,'ans',{configurable:true,get(){return this.querySelector('[name=ans]')}});w.Element.prototype.scrollIntoView=function(){}}});
  await new Promise(r=>{dom.window.addEventListener('load',r);setTimeout(r,4000)});await sleep(60);return dom.window}
const text=(w,q)=>(w.document.querySelector(q)||{textContent:''}).textContent.replace(/\s+/g,' ').trim();
const fresh=(list,o={})=>{store={'academy-profiles':JSON.stringify({v:1,next:9,current:'p1',adopted:Object.fromEntries(['arcade-','academy-','music-','write-','code-','sci-','phys-','bio-','chem-','geo-','meas-','burrow-'].map(k=>[k,true])),list})};for(const k in o)store[k]=JSON.stringify(o[k])};
const FOX=[{id:'p1',avatar:'fox',name:''}];
const level=(c,room,k)=>c.rooms.find(r=>r.room.path===room).levels.find(l=>l.key===k);
/* answer the grown-up check on the page */
function sum(w){const q=w.document.querySelector('.pf-gate .pf-nick').textContent.match(/(\d+) × (\d+)/);const f=w.document.querySelector('.pf-gate'),i=f.querySelector('input');i.value=String(q[1]*q[2]);
  f.dispatchEvent(new w.Event('submit',{cancelable:true,bubbles:true}))}

(async()=>{
  console.log('The made-up family');
  store=family();let w=await open('grown-ups.html');const c=id=>w.Progress.child(id);
  let m=c('p1'),l=c('p2'),a=c('p3'),s=c('p4');
  ok(m.mood==='mixed'&&/^Going well, with one thing/.test(m.headline)&&/4 of the last 7 days/.test(m.line),`Maya: "${m.headline}. ${m.line}"`);
  ok(m.practise.length===1&&m.practise[0].href==='reading-town/yard/index.html#5'&&/5 times/.test(m.practise[0].why),'her one thing opens Builder’s Yard level 5; one miss on -an rhymes is not mentioned');
  ok(l.mood==='stuck'&&l.practise.length===2&&/“d” sound/.test(l.practise[0].why),`Leo: "${l.headline}", the most missed first`);
  ok(a.mood==='well'&&!a.practise.length,`Ava: "${a.headline}", and 2 misses on conductors are not mentioned`);
  ok(s.mood==='new'&&!s.tried&&s.next.length===3&&!s.practise.length&&/hasn’t played yet/.test(s.headline),`Sam: "${s.headline}", with three first rooms`);
  for(const[id,n]of[['p1',1],['p2',0],['p3',4]]){const f=c(id).next.filter(x=>x.fresh);ok(f.length&&f.every(x=>x.r.room.grades[0]<=n&&x.r.room.grades[1]>=n&&!x.r.tried),`${c(id).name}: something new that suits the grade (${f.map(x=>x.title)})`)}
  for(const x of[m,l,a,s])for(const y of[...x.next,...x.practise]){if(!y.why||/undefined|null|NaN/.test(y.why+y.title)||!fs.existsSync(path.join(ROOT,y.href.split('#')[0])))ok(false,`${x.name}: ${y.title} → ${y.href}: ${y.why}`)}
  ok(true,'every suggestion says why and opens a page that exists');
  for(const id of['p1','p2','p3','p4']){w.document.querySelector('#t-'+id).click();const v=text(w,'#view');if(/undefined|null|NaN|\[object/.test(v))ok(false,id+' page text: '+v)}
  ok(w.SS['academy-player']==='p1','looking at each child does not change who is playing');
  w.document.querySelector('#t-p2').click();const go=w.document.querySelector('.practise [data-play]');go.addEventListener('click',e=>e.preventDefault());go.click();ok(w.SS['academy-player']==='p2','opening a room from Leo’s page makes Leo the one playing');
  ok(!w.document.querySelector('#settings').open,'settings and resets start folded away');w.close();

  console.log('Something to do together');
  w=await open('grown-ups.html');const TG=w.TOGETHER,gone=[],odd=[];
  for(const[r,ls]of Object.entries(w.LEVELS)){for(const L of ls)if(!(TG[r]||{})[L.k])gone.push(r+L.k);for(const k in TG[r])if(!ls.some(L=>L.k===k))odd.push(r+k)}
  for(const[id,x]of Object.entries(w.SKILL_NAMES))if(x[0]==='math-arcade/arena/'&&!TG['math-arcade/arena/'][id])gone.push(id);
  for(const r in TG)for(const k in TG[r]){const t=TG[r][k];if(t.length>200||/[—–]|\{(?!n\})|undefined/.test(t))odd.push(r+k+': '+t)}
  ok(!gone.length,'every level and every Training Arena skill has one'+(gone.length?': missing '+gone:''));ok(!odd.length,'each is short and belongs to a real level'+(odd.length?': '+odd.join(' | '):''));
  const tg=id=>w.Progress.child(id).together;
  ok(tg('p1')[0].about==='Building words with e'&&/Ask Maya/.test(tg('p1')[0].text)&&tg('p2')[0].about.startsWith('Letter sounds m'),'it starts with what needs practice, by the child’s name');
  ok(tg('p3')[0].about==='Pen up, loops in loops'&&tg('p4')[0].about==='Sound Garden','then the level they’re on; for a new child, a first room');
  const was=text(w,'#tgText');w.document.querySelector('#tgNext').click();ok(was&&text(w,'#tgText')!==was,'“Another idea” shows a different one');
  ok(/Minutes played each day\. 1 hr 20 min in the last 7 days\./.test(text(w,'#view'))&&w.document.querySelectorAll('.week i')[6].textContent==='14','minutes show for each day, with the week’s total');w.close();

  console.log('What counts');
  fresh(FOX,{'academy-p1.read-best':{1:3,2:2,3:1},'academy-p1.miss':{'read.letter.s':9,'read.letter.m':2,'read.build.a':3},'academy-p1.tokens':{'read.crane.2':0},'burrow-p1.stickers':{got:{'path-1':1},at:{}}});
  w=await open('grown-ups.html');let k=w.Progress.child('p1');
  ok(['1','2','3','4'].map(n=>level(k,'reading-town/garden/',n).state).join()==='mastered,progressing,started,new','3, 2, 1 and no stars: mastered, progressing, started, not tried yet');
  ok(level(k,'code-quest/robot-path/','1').state==='mastered','a sticker counts as mastered');ok(level(k,'reading-town/yard/','2').state==='started','practised but not played yet: started');
  const pr=k.practise.map(x=>x.href);ok(!pr.some(h=>h.endsWith('garden/index.html#1')),'old misses on a level that is mastered are not brought up');
  ok(!pr.some(h=>h.endsWith('garden/index.html#2')),'two misses are not brought up');ok(pr.some(h=>h.endsWith('garden/index.html#3')),'a best game of 1 star is');ok(pr.some(h=>h.endsWith('yard/index.html#1')),'three misses are');
  ok(/last 7 days/.test(text(w,'#view'))===false&&!/0 of the last/.test(k.line),'days played are not claimed before they were noted');w.close();
  fresh(FOX,{'burrow-p1.stickers':{got:{'path-1':1},at:{}}});w=await open('grown-ups.html');k=w.Progress.child('p1');
  ok(k.next.some(x=>x.href==='code-quest/robot-path/index.html#1-practice'&&/to open “Rocks in the way”/.test(x.why)),'the next level is still locked (its game was won without practising): it points to what opens it');w.close();
  /* everything mastered */
  fresh(FOX);const all={};w=await open('grown-ups.html');for(const r of w.AcademyMap.ROOMS)if(r.best){const pre=w.AcademyMap.world(r.world).prefix+'p1.';all[pre+r.best]=Object.fromEntries(w.LEVELS[r.path].map(L=>[L.k,3]))}
  all['burrow-p1.stickers']={got:Object.fromEntries(Object.keys(w.Burrow.STICKERS).map(x=>[x,1])),at:{}};w.close();fresh(FOX,all);w=await open('grown-ups.html');k=w.Progress.child('p1');
  ok(k.mastered.length===k.levels&&!k.next.length&&!k.practise.length&&/has mastered every level/.test(text(w,'#view')),`every one of the ${k.levels} levels mastered: nothing left to suggest, and it says so`);w.close();
  /* a world not opened since kid profiles: the first child's */
  store={'academy-profiles':JSON.stringify({v:1,next:3,current:'p1',adopted:{},list:[{id:'p1',avatar:'fox',name:''},{id:'p2',avatar:'owl',name:''}]}),'academy-read-best':'{"1":3}'};w=await open('grown-ups.html');
  ok(w.Progress.child('p1').mastered.length===1&&!w.Progress.child('p2').tried,'saves from before kid profiles belong to the first child only');w.close();

  console.log('Noting days and mastery');
  fresh([...FOX,{id:'p2',avatar:'owl',name:'Mia'}]);const bare=`<!doctype html><html data-world="read"><body><script src="../../shared/profiles.js"></script><script src="../../shared/academy.js"></script></body></html>`;
  w=await open('reading-town/garden/index.html',bare,'p2');w.Academy.set('read-best',{1:2});ok(!store['hub-p2.won'],'2 stars is not noted as mastered');
  w.Academy.set('read-best',{1:3});const t1=JSON.parse(store['hub-p2.won'])['reading-town/garden/'][1];w.Academy.set('read-best',{1:3,2:3});const won=JSON.parse(store['hub-p2.won'])['reading-town/garden/'];
  ok(won[1]===t1&&won[2]>=t1,'the first 3 stars in a level is dated once');const today=w.Profiles.dayOf(Date.now()),D=JSON.parse(store['hub-p2.days']);
  ok(D.since===today&&D.d[today].join()==='reading-town/garden/'&&!store['hub-p1.days'],'today is noted for the child who played, once per room');w.Academy.set('sound',false);w.close();
  w=await open('grown-ups.html',null,'p2');k=w.Progress.child('p2');ok(k.masteredWeek.length===2&&k.week[6].played&&!k.weekKnown&&/2 levels mastered so far, all this week/.test(k.line),`"${k.line}"`);

  console.log('Counting time');
  {const keep=store;fresh([...FOX,{id:'p2',avatar:'owl',name:'Mia'}]);const page=`<!doctype html><html data-world="read"><body><script src="../../shared/profiles.js"></script></body></html>`;
    const r=await open('reading-town/garden/index.html',page,'p2');let now=+new Date(2026,11,30,10),beat=null;r.Date.now=()=>now;r.setInterval=f=>{beat=f;return 7};r.clearInterval=()=>{beat=null};
    const run=s=>{for(let i=0;i<s;i+=10){now+=10000;if(beat)beat()}},tap=()=>r.dispatchEvent(new r.Event('pointerdown')),secs=()=>{const t=JSON.parse(store['hub-p2.time']||'{"d":{}}').d['2026-12-30'];return t?t['reading-town']:0};
    run(60);ok(!secs(),'nothing counts before the first tap');tap();run(60);tap();run(60);ok(secs()===120,'two minutes of play count as two minutes');
    run(600);const idle=secs();ok(idle<=210&&!beat,`a tablet put down stops counting after a minute and a half (${idle} seconds)`);
    tap();now+=3600000;if(beat)beat();ok(secs()===idle,'an hour asleep isn’t playing');
    r.Voice={busy:()=>true};tap();run(300);ok(secs()===idle+300,'listening to a guide counts');r.Profiles.select('p1');r.Voice=null;tap();run(60);
    ok(JSON.parse(store['hub-p1.time']).d['2026-12-30']['reading-town']>=60&&secs()===idle+300,'each child’s time is their own');
    r.Profiles.resetWorld('p1','academy-','reading-town/');ok(!JSON.parse(store['hub-p1.time']).d['2026-12-30']['reading-town']&&secs(),'a reset clears that world’s time, for that child only');r.close();
    fresh(FOX);const g=await open('grown-ups.html');g.dispatchEvent(new g.Event('pointerdown'));g.dispatchEvent(new g.Event('pagehide'));ok(!store['hub-p1.time'],'the grown-ups’ page doesn’t count as playing');g.close();
    const day=n=>{const d=new Date();d.setDate(d.getDate()-n);return g.Profiles.dayOf(d)};fresh(FOX,{'hub-p1.played':{'reading-town/garden/':Date.now()},'hub-p1.days':{since:day(2),d:{[day(2)]:['reading-town/garden/'],[day(0)]:['reading-town/garden/']}},'hub-p1.time':{since:day(0),d:{[day(0)]:{'reading-town':70}}}});
    const h=await open('grown-ups.html'),v=text(h,'#view');ok(/Ticks and blank days may be from before we started counting/.test(v)&&!/A blank day may be/.test(v)&&!/min in the last 7 days/.test(v)&&h.document.querySelectorAll('.week i')[6].textContent==='1','days from before minutes were counted show a tick, and no total is claimed');h.close();
    fresh(FOX,{'hub-p1.played':{'reading-town/garden/':Date.now()-864e5},'hub-p1.days':{since:day(1),d:{[day(1)]:['reading-town/garden/']}},'hub-p1.time':{since:day(0),d:{[day(0)]:{'reading-town':70}}}});
    const j=await open('grown-ups.html');ok(/^Last played today/.test(j.Progress.child('p1').line),'a day with minutes but nothing saved is still the last day played');j.close();
    let hub=await open('index.html');ok(/Last played today, in 📚 Reading Town/.test(text(hub,'#players')),'and the home page says the same');hub.close();
    fresh(FOX,{'hub-p1.played':{'reading-town/garden/':Date.now()-864e5},'hub-p1.days':{since:day(1),d:{[day(1)]:['reading-town/garden/']}},'hub-p1.time':{since:day(0),d:{[day(0)]:{'reading-town':20,'measure-lab':15}}}});
    const l=await open('grown-ups.html'),lc=l.Progress.child('p1');ok(/^Last played yesterday/.test(lc.line)&&!lc.week[6].played,'opening rooms and leaving within a minute is not playing');l.close();
    hub=await open('index.html');ok(/Last played yesterday, in 🌻 Sound Garden/.test(text(hub,'#players')),'on the home page too');hub.close();store=keep}

  console.log('Changes ask a grown-up');
  w.document.querySelector('#t-p2').click();w.document.querySelector('#gradeBtn').click();w.document.querySelector('[data-g="1"]').click();await sleep(20);ok(!store['meas-p2.grade']&&w.document.querySelector('.pf-gate'),'setting a grade asks the sum first');
  sum(w);await sleep(20);ok(JSON.parse(store['meas-p2.grade']).g===1&&text(w,'#gradeBtn')==='Grade 1'&&w.Progress.child('p1').grade==null,'then it is set, for that child only');
  w.document.querySelector('[data-reset="reading"]').click();await sleep(20);ok(store['academy-p2.read-best'],'a reset asks the sum first');sum(w);await sleep(20);
  ok(!store['academy-p2.read-best']&&!JSON.parse(store['hub-p2.won'])['reading-town/garden/']&&!Object.keys(JSON.parse(store['hub-p2.days']).d).length&&/is reset for Mia/.test(text(w,'#said')),'then the world’s saves, days and mastery dates are gone');w.close();
  ok(!errors.length,'no script errors'+(errors.length?': '+errors.join(' | '):''));
  /* the made-up family stays out of the site */
  const site=[];(function walk(d){for(const f of fs.readdirSync(d)){if(f.startsWith('.')||f==='tests'||f==='node_modules')continue;const p=path.join(d,f);if(fs.statSync(p).isDirectory())walk(p);else if(/\.(html|js)$/.test(f)&&/tests\/sample|sampleFamily/.test(fs.readFileSync(p,'utf8')))site.push(p)}})(ROOT);
  ok(!site.length,'no page of the site loads the made-up family'+(site.length?': '+site:''));
  console.log(fails?`\n${fails} problem(s).`:'\n✓ The grown-ups\' page says only what the saves can carry.');process.exit(fails?1:0)})();

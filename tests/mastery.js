/* Wickhollow mastery (shared/mastery.js) and the room list it reads (shared/academy-map.js), in jsdom (no Chromium).
   Run from the repo root:  node tests/mastery.js     (needs jsdom: npm install jsdom, or in /tmp/hv/node_modules)
   Checks: every room in the map says how many levels it has, and that matches the level cards on its own page; every
   best-stars save the map names is one the room really keeps; levels count as mastered from that save (3 stars) or from a
   sticker, each player has their own, rooms move from dark to started, glow and lit, and the suggestion is the room played
   last that isn't lit; a Physics, Chemistry, Biology or Code Quest level mastered before its sticker existed gets it. */
const fs=require('fs'),path=require('path'),vm=require('vm');
function need(m){for(const p of [m,'/tmp/hv/node_modules/'+m])try{return require(p)}catch(e){}console.error('Needs '+m+': npm install '+m);process.exit(2)}
const {JSDOM,ResourceLoader,VirtualConsole}=need('jsdom');
const ROOT=path.join(__dirname,'..'),BASE='http://academy.test/learning-academy/';
class Loader extends ResourceLoader{fetch(url){if(!url.startsWith(BASE))return Promise.resolve(Buffer.from(''));
  try{return Promise.resolve(fs.readFileSync(path.join(ROOT,decodeURIComponent(url.slice(BASE.length).split(/[?#]/)[0]))))}catch(e){return Promise.resolve(Buffer.from(''))}}}
let fails=0;const ok=(c,m)=>{if(c)console.log('  ok  '+m);else{fails++;console.log('  FAIL '+m)}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let store={};
function stubs(w,player){Object.defineProperty(w,'localStorage',{configurable:true,value:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]},key:i=>Object.keys(store)[i],get length(){return Object.keys(store).length}}});
  const ss={'academy-player':player||'p1'};Object.defineProperty(w,'sessionStorage',{configurable:true,value:{getItem:k=>k in ss?ss[k]:null,setItem:(k,v)=>{ss[k]=String(v)}}});
  w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=function(){};
  w.speechSynthesis={getVoices:()=>[],cancel(){},speak(){},addEventListener(){}};w.SpeechSynthesisUtterance=class{};
  w.fetch=()=>Promise.reject(new Error('offline'));w.HTMLMediaElement.prototype.play=()=>Promise.resolve();w.HTMLMediaElement.prototype.pause=()=>{};
  const node=()=>new Proxy(function(){},{get:(t,k)=>k==='then'?undefined:node(),apply:()=>node()});w.AudioContext=function(){return node()}}
async function open(page,html,player){html=html||fs.readFileSync(path.join(ROOT,page),'utf8');
  const dom=new JSDOM(html,{url:BASE+page,runScripts:'dangerously',resources:new Loader(),pretendToBeVisual:true,virtualConsole:new VirtualConsole(),beforeParse:w=>stubs(w,player)});
  await new Promise(r=>{dom.window.addEventListener('load',r);setTimeout(r,4000)});await sleep(60);return dom.window}
/* a bare page with just the shared files the town map loads */
const bare=`<!doctype html><html><body><script src="shared/profiles.js"></script><script src="shared/academy-map.js"></script><script src="shared/burrow.js"></script><script src="shared/mastery.js"></script></body></html>`;
const two=()=>JSON.stringify({list:[{id:'p1',avatar:'fox',name:''},{id:'p2',avatar:'owl',name:''}],current:'p1',next:3,adopted:{}});

(async()=>{
  const box={window:{}};vm.createContext(box);vm.runInContext(fs.readFileSync(path.join(ROOT,'shared/academy-map.js'),'utf8'),box);
  const M=box.window.AcademyMap;
  const sbox={window:{},localStorage:{getItem:()=>null,setItem(){}}};vm.createContext(sbox);vm.runInContext(fs.readFileSync(path.join(ROOT,'shared/burrow.js'),'utf8'),sbox);
  const STK=sbox.window.Burrow.STICKERS;

  console.log('The room list: levels and saves');
  const src=fs.readFileSync(path.join(ROOT,'shared/academy-map.js'),'utf8');
  for(const r of M.ROOMS){
    ok(new RegExp(`'${r.path.replace(/[/]/g,'\\/')}':\\{levels:`).test(src),`${r.path} has its own line in TRACK`);
    const stickers=Object.values(STK).filter(s=>s.room===r.path).length;
    if(r.levels&&!r.best)ok(stickers===r.levels,`${r.path}: no best-stars save, so its ${r.levels} levels each have a sticker (${stickers})`);
    if(r.best){const w=M.world(r.world),dirs=[path.join(ROOT,r.path),path.join(ROOT,w.folder,'shared')];
      const text=dirs.flatMap(d=>fs.readdirSync(d).filter(f=>/\.(js|html)$/.test(f)).map(f=>fs.readFileSync(path.join(d,f),'utf8'))).join('\n');
      const lit=text.includes(`'${r.best}'`),byId=/R\.id\+'-best'/.test(text)&&text.includes(`id:'${r.best.replace(/-best$/,'')}'`);
      ok(lit||byId,`${r.path} really saves ${r.best}`)}}
  /* every room page shows as many level cards as the map says (rooms with no levels show none, or modes that aren't levels) */
  for(const r of M.ROOMS){if(!r.levels)continue;store={'academy-profiles':two()};
    const w=await open(r.path+'index.html');const cards=[...w.document.querySelectorAll('.lvl')].filter(e=>!['#free','#puzzle'].includes(e.getAttribute('href'))).length;
    if(r.path==='math-arcade/lab/')ok(cards===0&&r.levels===7,'Hands-on Lab: 7 mini-games, counted by their stickers');
    else ok(cards===r.levels,`${r.path}: ${r.levels} levels on the map, ${cards} level cards on the page`);w.close()}

  console.log('Reading mastery');
  store={'academy-profiles':two()};
  let w=await open('index.html',bare);const X=()=>w.Mastery;
  ok(X().all().length===M.ROOMS.length&&X().all().every(x=>x.state==='dark'),'a new player: every room is dark');
  ok(X().suggest()===null,'and there is nothing to go back to');
  /* played Binary Bulbs, mastered level 1 there (best stars), level 2 of Robot Path (sticker), all of Canada */
  const now=Date.now();
  store['hub-p1.played']=JSON.stringify({'code-quest/binary/':now-5000,'code-quest/robot-path/':now-9000,'globe-trotters/canada/':now-1000,'math-arcade/race/':now-2000,'reading-town/garden/':now-100});
  store['code-p1.bin-best']=JSON.stringify({1:3,2:2});
  store['burrow-p1.stickers']=JSON.stringify({got:{'path-2':now},at:{}});
  store['geo-p1.can-best']=JSON.stringify({1:3,2:3,3:3,4:3});
  store['academy-p1.read-best']=JSON.stringify({1:2});
  /* the worlds keep their saves per player once they have adopted profiles */
  const P=JSON.parse(store['academy-profiles']);P.adopted={'code-':1,'geo-':1,'academy-':1,'burrow-':1};store['academy-profiles']=JSON.stringify(P);
  w.close();w=await open('index.html',bare);
  const bin=X().room('code-quest/binary/'),path_=X().room('code-quest/robot-path/'),can=X().room('globe-trotters/canada/'),race=X().room('math-arcade/race/'),garden=X().room('reading-town/garden/');
  ok(bin.done===1&&bin.total===4&&bin.state==='glow','a best-stars save of 3 masters a level, 2 stars does not (Binary Bulbs 1 of 4, glowing)');
  ok(path_.done===1&&path_.state==='glow','a sticker masters a level too (Robot Path level 2)');
  ok(can.done===4&&can.state==='lit','every level mastered: the room is lit (Canada)');
  ok(race.state==='lit'&&race.total===0,'a room with no levels is lit once played (Kart Cup)');
  ok(garden.state==='started'&&garden.done===0,'played with nothing mastered yet: started (Sound Garden)');
  ok(X().room('physics-lab/forces/').state==='dark','not played: dark (Ramps & Forces)');
  ok(X().suggest()&&X().suggest().room.path==='reading-town/garden/','the suggestion is the room played last that is not lit (Sound Garden)');
  const cw=X().world('code');ok(cw.done===2&&cw.total===44&&cw.rooms.length===10,'a world adds up its rooms (Code Quest: 2 of 44 levels)');
  ok(X().room('nowhere/')===null,'a room that is not on the map gives nothing');
  w.close();w=await open('index.html',bare,'p2');
  ok(X().all().every(x=>x.state==='dark'),'another player has their own town: all dark for them');
  w.close();

  console.log('Stickers for levels mastered before stickers existed');
  for(const [page,glob,room,prefix] of [['physics-lab/forces/index.html','Forces','forces','phys-'],['code-quest/robot-path/index.html','PathLevels','path','code-'],
    ['chemistry-lab/states/index.html','States','states','chem-'],['biology-lab/habitats/index.html','Habitats','habitats','bio-']]){
    store={'academy-profiles':JSON.stringify({list:[{id:'p1',avatar:'fox',name:''}],current:'p1',next:2,adopted:{}})};
    w=await open(page);const LV=w[glob].LEVELS||w[glob];const ids=LV[0].play.map(p=>p.id);w.close();
    const best=Object.fromEntries(ids.map(id=>[id,3]));best[LV[1].play[0].id]=3;   /* all of level 1, part of level 2 */
    const P2=JSON.parse(store['academy-profiles']);store[(P2.adopted[prefix]?prefix+'p1.':prefix)+room+'-best']=JSON.stringify(best);
    w=await open(page);const got=(()=>{try{return JSON.parse(store['burrow-p1.stickers']).got}catch(e){return{}}})();
    ok(got[room+'-1']&&!got[room+'-2'],`${page.split('/')[0]}: level 1 at 3 stars in every game gets its sticker, level 2 (not all at 3) does not`);
    ok(w.document.querySelector('.lvl .stk'),'and the level card shows it');w.close()}

  console.log('The town on the home page');
  {const P3={list:[{id:'p1',avatar:'fox',name:''},{id:'p2',avatar:'owl',name:''}],current:'p1',next:3,adopted:{'code-':1,'geo-':1,'sci-':1}};
    store={'academy-profiles':JSON.stringify(P3),'sci-p1.senses-best':JSON.stringify({1:3}),'geo-p1.can-best':JSON.stringify({1:3,2:3,3:3,4:3}),'code-p1.bin-best':JSON.stringify({1:3}),
      'hub-p1.played':JSON.stringify({'code-quest/binary/':Date.now()-500,'globe-trotters/canada/':Date.now()})};
    w=await open('index.html');const d=w.document,T=d.getElementById('town');
    ok(T.querySelectorAll('.bld').length===M.WORLDS.length,`one building per world (${M.WORLDS.length})`);
    ok(T.querySelectorAll('.win').length===M.ROOMS.length,`one window per room (${M.ROOMS.length})`);
    const gt=[...T.querySelectorAll('.bld')].find(a=>a.getAttribute('href')==='globe-trotters/index.html'),cq=[...T.querySelectorAll('.bld')].find(a=>a.getAttribute('href')==='code-quest/index.html');
    ok(gt&&gt.querySelectorAll('.win.lit').length===1&&/1 lit, 4 of 13 levels mastered/.test(gt.getAttribute('aria-label')),'Globe Trotters: Canada\'s window is lit, and the building says so');
    const bw=[...cq.querySelectorAll('.win')].find(r=>/Binary Bulbs/.test(r.textContent));
    ok(bw&&!bw.classList.contains('lit')&&+bw.getAttribute('fill-opacity')>.4&&/1 of 4 levels mastered/.test(bw.textContent),'Code Quest: the Binary Bulbs window glows a little (1 of 4)');
    const se=[...T.querySelectorAll('.bld')].find(a=>a.getAttribute('href')==='science-explorers/index.html');
    ok(se&&/Lights coming on/.test(se.querySelector('small').textContent),'a world with a mastered level but no recent visit says its lights are coming on, not "Not visited yet"');
    const dark=[...cq.querySelectorAll('.win')].find(r=>/Robot Path/.test(r.textContent));ok(dark&&dark.getAttribute('fill')==='#22304d','a room not played yet is dark');
    const go=T.querySelector('.bubble a');ok(/Binary Bulbs/.test(T.querySelector('.bubble').textContent)&&go&&go.getAttribute('href')==='code-quest/binary/index.html','Wick suggests Binary Bulbs (played, not lit), with a way there');
    const said=[];const V=w.Voice;V.play=(t,o)=>{said.push(t);return true};T.querySelector('#wickSay').click();
    ok(said[0]==="Let's go back to Binary Bulbs! You've mastered 1 of 4 levels there.",'the speaker button reads Wick\'s words');
    /* every line Wick can say has a recording */
    const clips={};const vb={window:{},VOICE_CLIPS:null};vm.createContext(vb);vm.runInContext(fs.readFileSync(path.join(ROOT,'voice/clips.js'),'utf8'),vb);
    const VV=require(path.join(ROOT,'shared/voice.js')),C=vb.VOICE_CLIPS||{},lines=require(path.join(ROOT,'voice/lines.js'));
    const miss=lines.flatMap(l=>VV.split(l)).filter(p=>!C[VV.key(p)]);ok(!miss.length,`every line Wick can say is recorded (${lines.length} lines)${miss.length?': missing '+miss.slice(0,3).join(' | '):''}`);
    /* another player: their own town */
    w.Profiles.select('p2');await sleep(30);
    ok(T.querySelectorAll('.win.lit').length===0&&/Pick any place to start/.test(T.querySelector('.bubble').textContent),'switching player shows their own town (nothing lit, Wick says to pick a place)');
    ok(d.querySelector('.worlds')&&d.querySelectorAll('.worlds .world').length>=M.WORLDS.length,'the plain list of worlds is still below the town');
    w.close()}

  console.log(fails?`${fails} problem(s)`:'All good');process.exit(fails?1:0)})();

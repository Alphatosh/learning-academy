/* The films and the lessons they belong to, played in a pretend browser (jsdom), so it runs without Chromium.
   Run from the repo root:  node videos/tests/films.js [film id, to play just that lesson]     (needs jsdom: npm install jsdom@26, or in /tmp/hv/node_modules)
   Checks: every film's guess, end question, times and files agree; its lesson exists and names it; a lesson offers its film the
   first time and not again; the film stops for the guess and asks its question at the end; a child who slips twice is offered
   the part that helps, and comes back to the same question; the library shows every film. */
const fs=require('fs'),path=require('path');
function need(m){for(const p of [m,'/tmp/hv/node_modules/'+m])try{return require(p)}catch(e){}console.error('Needs '+m+': npm install '+m);process.exit(2)}
const {JSDOM,ResourceLoader,VirtualConsole}=need('jsdom');
const ROOT=path.join(__dirname,'../..'),BASE='http://academy.test/learning-academy/';
class Loader extends ResourceLoader{fetch(url){if(!url.startsWith(BASE)||/\.(mp4|jpg|png)/.test(url))return Promise.resolve(Buffer.from(''));
  try{return Promise.resolve(fs.readFileSync(path.join(ROOT,decodeURIComponent(url.slice(BASE.length).split(/[?#]/)[0]))))}catch(e){return Promise.resolve(Buffer.from(''))}}}
let fails=0;const only=process.argv[2],mine=v=>!only||v.id===only;const ok=(c,m)=>{if(c)console.log('  ok  '+m);else{fails++;console.log('  FAIL '+m)}},sleep=ms=>new Promise(r=>setTimeout(r,ms));
global.window={};const V=require('../videos.js');delete global.window;
const store={'academy-profiles':JSON.stringify({v:1,list:[{id:'p1',avatar:'fox',name:''},{id:'p2',avatar:'owl',name:''}],current:'p1',next:3,adopted:{}})};
async function open(page,hash,player,said=[]){const html=fs.readFileSync(path.join(ROOT,page),'utf8'),vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/Not implemented/.test(e.message)){fails++;console.log('  FAIL '+page+': '+(e.detail||e))}});
  const dom=new JSDOM(html,{url:BASE+page+(hash||''),runScripts:'dangerously',resources:new Loader(),pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){const fast=w.setTimeout.bind(w);w.setTimeout=(fn,ms,...a)=>fast(fn,Math.min(+ms||0,5),...a);
    Object.defineProperty(w,'localStorage',{configurable:true,value:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]},key:i=>Object.keys(store)[i],get length(){return Object.keys(store).length}}});
    const ss={'academy-player':player};Object.defineProperty(w,'sessionStorage',{configurable:true,value:{getItem:k=>k in ss?ss[k]:null,setItem:(k,v)=>{ss[k]=String(v)}}});
    w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=function(){};
    w.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};w.speechSynthesis={getVoices:()=>[{name:'t',lang:'en-US',localService:true}],cancel(){},speak(u){said.push(u.text)},addEventListener(){}};
    const node=()=>new Proxy(function(){},{get:(t,k)=>k==='then'?undefined:k==='currentTime'?0:k==='state'?'running':node(),apply:()=>node()});w.AudioContext=function(){return node()};
    w.fetch=u=>{said.push(String(u));return Promise.reject(new Error('offline'))};
    /* a film whose time the test moves by hand */
    const M=w.HTMLMediaElement.prototype;M.play=function(){this._on=true;this.dispatchEvent(new w.Event('play'));return Promise.resolve()};M.pause=function(){this._on=false};M.load=function(){};
    Object.defineProperties(M,{paused:{get(){return !this._on}},currentTime:{get(){return this._t||0},set(t){this._t=t}},seeking:{get:()=>false}})}});
  await new Promise(r=>{dom.window.addEventListener('load',r);setTimeout(r,8000)});await sleep(60);return dom.window}
const at=(w,t)=>{const e=w.document.querySelector('.fm video');e.currentTime=t;e.dispatchEvent(new w.Event('timeupdate'));return e};
const click=async e=>{e.click();await sleep(40)};
(async()=>{
  console.log('The list');
  const F=require('../make/files.js'),bad=F.check();ok(!bad.length,'films.json, videos.js and the film files agree '+bad.join('; '));
  const src=d=>fs.readFileSync(path.join(ROOT,d),'utf8');
  for(const v of V){const T=JSON.parse(src(`videos/make/${v.id}/timeline.js`).slice(9,-1)),[m,s]=v.length.match(/\d+/g).map(Number);
    ok(Math.abs(m*60+s-T.dur)<1.01,`${v.id}: the length fits the film`);
    ok(T.ev.ask<v.pauseAt&&v.pauseAt<v.resumeAt&&Math.abs(v.resumeAt-T.ev.askEnd)<.2,`${v.id}: stops while the guess is on the screen`);
    const talking=t=>T.cues.some(c=>t>c.a+.02&&t<c.b-.02);ok(!talking(v.pauseAt)&&v.part.length===2&&v.part[0]>=v.resumeAt-.6&&v.part[1]<T.dur&&!talking(v.part[0])&&!talking(v.part[1]),`${v.id}: no line is cut in two by the guess or by the part that helps`);
    ok(v.after.choices.filter(c=>c[0]===v.after.ans).length===1&&v.after.choices.every(c=>c[1].length>20),`${v.id}: one right answer, and a reason for each`);
    ok(!/\bPip\b/.test(JSON.stringify(v)+src(`videos/make/${v.id}/film.py`)),`${v.id}: Wick is in it, not Pip`);
    const page=path.join('videos',v.lesson.href.split('#')[0]);ok(fs.existsSync(path.join(ROOT,page)),`${v.id}: its lesson's page exists`)}

  for(const v of V.filter(v=>mine(v)&&/math-arcade\/lab/.test(v.lesson.href))){const id=v.lesson.href.split('#')[1],page='math-arcade/lab/index.html';console.log(`${v.title} in ${id}`);
    const said=[];let w=await open(page,'#'+id,'p1',said),d=w.document,$=s=>d.querySelector(s);
    ok((w.Lab.LESSONS.find(l=>l.id===id)||{}).video===v.id,'the lesson names its film');
    ok($('.fm-pic')&&$('.lp-tutor').hidden&&!said.length,'offers the film first, and nobody talks over it');
    await click($('.fm-yes'));ok($('.fm-ov')&&!$('.fm video').paused,'the film plays over the lesson');ok($('main').inert,'the lesson waits underneath');
    let e=at(w,v.pauseAt+.1);ok(e.paused&&!$('.fm-guess').hidden,'stops for the guess');
    await click($('.fm-guess .fm-c'));ok(!e.paused&&e.currentTime===v.resumeAt&&$('.fm-guess').hidden,'carries on after a guess');
    e.dispatchEvent(new w.Event('ended'));ok(!$('.fm-after').hidden,'asks its question at the end');
    for(const b of [...d.querySelectorAll('.fm-after .fm-c')].filter(b=>v.after.choices[b.dataset.i][0]!==v.after.ans)){await click(b);ok($('.fm-why').textContent.length>20&&b.disabled,'a reason for a wrong answer')}
    await click([...d.querySelectorAll('.fm-after .fm-c')].find(b=>v.after.choices[b.dataset.i][0]===v.after.ans));ok($('.fm-after .good'),'takes the right answer');
    ok(!said.length,'the room’s voice is quiet during the film');
    await click($('.fm-try'));ok(!$('.fm-ov')&&!$('main').inert&&!$('.lp-tutor').hidden&&$('.lp-b'),'then the lesson starts');
    ok(JSON.parse(store['films-p1.seen'])[v.id]===1,'the film is marked as seen');w.close();

    w=await open(page,'#'+id,'p1');d=w.document;ok(!$('.fm-pic')&&$('.lp-b'),'the next time, the lesson starts at once');ok($('.lp-film'),'and the film is still a tap away');
    /* go on to the first thing to do, then get it wrong twice */
    for(let k=0;k<6&&!$('.lp-done')&&!$('.lp-ctl .choice');k++)await click($('.lp-next'));
    const slip=async()=>{if($('.lp-done'))return click($('.lp-done'));const s=[...d.querySelectorAll('.lp-ctl .choice:not(:disabled)')];for(const b of s){if($('.lp-next'))break;return click(b)}};
    await slip();ok(!$('.fm-help'),'one slip: a hint, and no film yet');await slip();ok($('.fm-help'),'two slips: the part of the film that helps');
    const words=$('.lp-b').textContent;await click($('.fm-help'));e=$('.fm video');ok(!e.paused&&e.currentTime===v.part[0],'plays from the part that shows the idea');
    e=at(w,v.pauseAt);ok(!e.paused,'no guess in that part');e=at(w,v.part[1]+.05);ok(e.paused,'and stops where it ends');
    await click($('.fm-try'));ok(!$('.fm-ov')&&$('.lp-b').textContent===words&&($('.lp-done')||$('.lp-ctl .choice')),'back to the same question');w.close();

    w=await open(page,'#'+id,'p2');d=w.document;ok($('.fm-pic'),'another player is offered the film');await click($('.fm-skip'));ok(!$('.fm-pic')&&$('.lp-b')&&!(store['films-p2.seen']||'').includes(v.id),'and can skip it');w.close()}

  /* the rooms with levels: the film comes before the level's first Learn card, and again after two wrong answers */
  const LVLS={'physics-lab':'phys','chemistry-lab':'chem','code-quest':'code','science-explorers':'sci','measure-lab':'meas'};
  for(const v of V.filter(v=>mine(v)&&!/math-arcade/.test(v.lesson.href))){const [page,n]=path.join('videos',v.lesson.href).split('#'),save=LVLS[page.split('/')[0]];console.log(`${v.title} in ${page.split('/').slice(0,2).join(', ')}, level ${n}`);
    store[`${save}-p1.unlock`]=store[`${save}-p2.unlock`]='true';
    const said=[];let w=await open(page,'#'+n,'p1',said),d=w.document,$=s=>d.querySelector(s);
    ok(w.Film.here()&&w.Film.here().id===v.id&&$('#stage .fm-pic'),'offers the film before the level');ok(!said.length,'and nobody talks over it');
    await click($('.fm-yes'));ok($('.fm-ov'),'the film plays');const e=at(w,v.pauseAt+.1);ok(e.paused&&!$('.fm-guess').hidden,'stops for the guess');await click($('.fm-guess .fm-c'));e.dispatchEvent(new w.Event('ended'));
    await click($('.fm-try'));ok(!$('.fm-ov')&&!$('#stage .fm-pic')&&$('#stage .ltabs'),'then the level starts');ok($('.lnext .fm-see'),'with the film a tap away');
    w.location.hash='#1x';await sleep(30);w.location.hash='#'+n;await sleep(60);ok(!$('.fm-pic')&&$('#stage .ltabs'),'and it isn’t offered again');
    await click($('.lnext .fm-see'));ok($('.fm-ov'),'the button opens it');w.location.hash=`#${n}-practice`;await sleep(80);ok(!$('.fm-ov')&&!$('main').inert&&$('#stage .prompt,#game .prompt'),'going to the practice puts the film away');
    const until=async(f,ms=9000)=>{for(const t=Date.now();Date.now()-t<ms;await sleep(25)){const x=f();if(x)return x}return null};
    /* one wrong answer, whatever the room asks */
    const wrong=async()=>{const s=q=>[...d.querySelectorAll('#stage '+q)].filter(b=>!b.disabled&&!b.closest('[hidden]'));
      if($('#pad')){await click($('#clear'));await click(s('[data-d="up"]')[0]||s('[data-d="down"]')[0]);await click($('#run'));return!!await until(()=>$('.msg.oops'))}
      for(let k=0;k<40;k++){const before=$('#stage').textContent;
        if($('#done')&&!$('#done').hidden){await click($('#again'));continue}   // the reasons are shuffled, so every tap can be lucky: practise again
        const c=s('[data-v]'),chk=$('#chk');   // chk: a plank to make the right length, answered as it stands
        if(c.length||chk){await click(chk||c[k%c.length]);await until(()=>$('#go')||$('.yes'));if($('#go'))return true;await until(()=>$('#stage').textContent!==before&&!$('.yes'));continue}
        const g=s('.gpick')[0];if(!g)return false;await click(g);if($('#xTest')){await click($('#xTest'));await until(()=>s('.why').length);const y=s('.why');await click(y[k%y.length])}
        if($('.why.miss')||$('.sorts .miss'))return true;const nx=$('#wNext')||$('#sNext');if(!nx)return false;await click(nx);await sleep(40)}return false};
    const on=async()=>{const b=$('#go')||$('#wNext')||$('#sNext');if(b)await click(b);await sleep(40)};
    ok(await wrong()&&!$('.fm-help'),'one slip: no film yet');await on();ok(await wrong()&&await until(()=>$('.fm-help'),1000),'two slips: the part of the film that helps');
    if($('.fm-help')){const q=$('#stage').textContent;await click($('.fm-help'));let e=$('.fm video');ok(e&&!e.paused&&e.currentTime===v.part[0],'plays from the part that shows the idea');e=at(w,v.part[1]+.05);ok(e.paused,'and stops where it ends');
      await click($('.fm-try'));ok(!$('.fm-ov')&&$('#stage').textContent===q,'back to the same question')}w.close();
    w=await open(page,'#'+n,'p2');d=w.document;ok($('.fm-pic'),'another player is offered the film');await click($('.fm-skip'));ok(!$('.fm-pic')&&$('#stage .ltabs'),'and can skip it');
    w.location.hash='#1x';await sleep(30);const other=n==='1'?'2':'1';w.location.hash='#'+other;await sleep(60);ok(!w.Film.here()&&!$('.fm-pic')&&!$('.fm-see'),'a level without a film is as it was');w.close()}

  console.log('The library');const w=await open('videos/index.html','','p1'),d=w.document;
  ok(d.querySelectorAll('.film').length===V.length,'shows every film');ok(d.querySelectorAll('.seen').length===Object.keys(JSON.parse(store['films-p1.seen'])).length,'and which ones were watched');
  w.location.hash='#'+V[0].id;await sleep(60);ok(d.querySelector('.fm video')&&d.querySelector('a.fm-b').getAttribute('href')===V[0].lesson.href,'a film leads to its lesson');w.close();
  console.log(fails?`${fails} failed`:'All good');process.exit(fails?1:0)})();

/* Play-through check for 🎙️ Sing Studio. Run from the repo root:  node music-studio/tests/singplay.js
   Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium, or a global install;
   set CHROME=/path/to/chrome to use another Chrome). It takes about 6 minutes, because the singing is in real time.
   The browser's microphone is replaced by a pretend singer: a tone made in the page that goes through the real
   listening engine and judging. It sings what the question wants, or sings it badly, or stays silent.
   On a phone (390 px, light, Rookies) and a computer (1100 px, dark, reduced motion, Pros) it checks that:
   - level 3 is locked until level 2's lanterns are lit
   - every Learn card opens, and "Try it" works for right and wrong singing and saves nothing
   - every level's Practice can be finished; a wrong answer shows advice; silence is never a miss
   - turning the sound or the mic off in the middle, then on again, starts the question again
   - tapping 🔊 while the child sings starts the question again, with no miss, and guide sounds never overlap
   - the lantern game can be finished on the new levels, with stars and the Firefly token
   - the page never scrolls sideways and there are no script errors.
   SHOTS=folder saves pictures. Exits with code 1 if anything fails. */
const path=require('path'),http=require('http'),fs=require('fs');
function load(){try{return require('playwright')}catch(e){}
  try{return require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright')}catch(e){}
  console.log('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');process.exit(2)}
const {chromium}=load();
const ROOT=path.join(__dirname,'..','..'),fails=[],SHOTS=process.env.SHOTS;
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const server=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const VIEWS=[{name:'phone',width:390,height:844,scheme:'light',motion:'no-preference',band:'rookie',practice:[1,3,5],play:[3]},
  {name:'computer',width:1100,height:800,scheme:'dark',motion:'reduce',band:'pro',practice:[2,4,5],play:[4,5]}];

/* Runs in the page before its scripts: no real voice, and a singer in place of the microphone. */
function fakes(){const fake={speaking:false,speak(u){setTimeout(()=>u.onend&&u.onend(),5)},cancel(){},getVoices:()=>[{name:'Test voice',lang:'en-CA',localService:true}]};
  Object.defineProperty(window,'speechSynthesis',{value:fake,configurable:true});window.SpeechSynthesisUtterance=function(t){this.text=t};
  window.__sing='good';window.__J=null;
  navigator.mediaDevices.getUserMedia=async()=>{const c=new AudioContext();await c.resume();const d=c.createMediaStreamDestination(),g=c.createGain();g.gain.value=0;g.connect(d);
    const os=[1,2,3].map((h,i)=>{const o=c.createOscillator(),a=c.createGain();a.gain.value=[1,.45,.2][i];o.connect(a);a.connect(g);o.start();return[o,h]});let on=false;
    setInterval(()=>{const J=window.__J,go=J&&!J.done&&window.__sing!=='silent';
      if(go){let m=J.want?J.want():J.target;if(window.__sing==='low')m-=1.6;const f=440*Math.pow(2,(m-69)/12);os.forEach(([o,h])=>on?o.frequency.setTargetAtTime(f*h,c.currentTime,.03):o.frequency.setValueAtTime(f*h,c.currentTime))}
      if(go!==on){on=go;g.gain.setTargetAtTime(go?.2:0,c.currentTime,.02)}},20);
    return d.stream}}
const spy=()=>{const j=Sing.Judge;Sing.Judge=o=>(window.__J=j(o))};

async function run(browser,v){const bad=m=>{fails.push(`${v.name}: ${m}`);console.log(`  ✗ ${v.name}: ${m}`)},ok=(c,m)=>{if(!c)bad(m)};
  const ctx=await browser.newContext({viewport:{width:v.width,height:v.height},colorScheme:v.scheme,reducedMotion:v.motion});await ctx.addInitScript(fakes);
  const page=await ctx.newPage();page.on('pageerror',e=>bad('script error: '+e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|ERR_/.test(m.text()))bad('console: '+m.text())});
  const URL=`http://localhost:${server.address().port}/music-studio/sing/index.html`;
  const save=k=>page.evaluate(k=>Academy.get(k,null),k),put=(k,x)=>page.evaluate(([k,x])=>Academy.set(k,x),[k,x]);
  const voice=x=>page.evaluate(x=>{window.__sing=x},x);
  const wide=async w=>{const o=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(o<=1,`${w}: scrolls sideways by ${o}px`)};
  const shot=async n=>{if(SHOTS)await page.screenshot({path:`${SHOTS}/${v.name}-${n}.png`,fullPage:true})};
  const until=async(f,what,arg,ms=40000)=>{try{await page.waitForFunction(f,arg,{timeout:ms,polling:50})}catch(e){bad('waited too long for '+what+' ('+page.url().split('#')[1]+')');await shot('stuck');throw new Error('stuck: '+what)}};
  const go=async h=>{await page.evaluate(h=>{window.__J=null;location.hash=h},h);await page.waitForTimeout(80)};
  await page.goto(URL);await put('band',v.band);await page.reload();await page.evaluate(spy);
  ok(await page.locator('.lvl').count()===5,'five levels on the list');
  await put('sing-best',{1:2});await go('#1');await go('#');ok(await page.locator('.lvl.off').count()===3,'levels 3 to 5 locked');
  await go('#3-practice');ok(await page.locator('#vLevel').isHidden(),'a locked level opened by its link');
  await put('sing-best',{1:2,2:1,3:1,4:1});await go('#1');await go('#');ok(await page.locator('.lvl.off').count()===0,'every level open');
  await wide('level list');await shot('levels');
  await page.click('#micOn');await until(()=>Listen.mic.on,'the mic');

  /* Learn: every card, and Try it, right and wrong */
  for(const n of [1,2,3,4,5]){const ids=await page.evaluate(n=>Music.ROOMS.sing.levels[n-1].tabs,n);
    for(const id of ids){await go(`#${n}-learn-${id}`);ok((await page.locator('.ltitle').textContent()).length>3,`learn ${id} has a title`);ok(await page.locator('.lnext a').count()>=1,`learn ${id} leads on`);await wide('learn '+id);
      const t=page.locator('#lMount button',{hasText:'Try it'});if(n<3||!await t.count())continue;
      await voice('good');await t.click();await until(()=>document.querySelector('#tryFb .yes'),'a right try in '+id);await shot('learn-'+id);
      if(id==='slide'||id==='tune'){await voice('low');await page.click('#tryFb button');await until(()=>document.querySelector('#tryFb .explain'),'a wrong try in '+id)}}}
  ok(await save('miss')==null&&await save('singTol')==null,'Try it saved something');

  const next=()=>page.evaluate(()=>{const b=document.querySelector('#go');if(b)b.click()});
  for(const n of v.practice){await voice('good');await page.evaluate(()=>{window.__J=null});await go(`#${n}-practice`);await wide('practice '+n);
    for(let i=0;i<5;i++){
      if(i===1){await voice('low');await until(()=>document.querySelector('#fb .explain'),`advice in level ${n}`);ok(!/undefined|NaN/.test(await page.textContent('#fb')),'advice text: '+await page.textContent('#fb'));await shot(`wrong-${n}`);
        ok(await page.locator('#again2').count()===1,'▶ Hear it after a wrong answer');await page.click('#again2');await page.waitForTimeout(200);await voice('good');await next();continue}
      if(i===2&&n===v.practice[1]){ /* silence, then the sound and the mic off and on */
        await voice('silent');await until(()=>/Try again/.test((document.querySelector('#vAgain')||{}).textContent),'Try again after silence');
        ok((await save('miss')||{})&&await page.locator('#fb .explain').count()===0,'silence was marked wrong');
        await page.click('[data-sound]');await page.waitForTimeout(150);await page.click('#vAgain');ok(await page.locator('#vSound').count()===1,'sound off offers to turn it on');
        await voice('good');await page.click('#vSound');await page.waitForTimeout(600);await page.click('#micOff');ok(/Turn on listening/.test(await page.textContent('#vsay')),'mic off says so');
        ok(await page.locator('#vSelf').count()===1,'mic off offers "I sang it" in practice');await page.click('#micOn')}
      await until(i=>{const d=document.querySelectorAll('#dots i.on').length+document.querySelectorAll('#dots i.try').length;return d>i||!document.querySelector('#done').hidden},`answer ${i+1} in level ${n}`,i);
      if(i===0){await until(()=>window.__J&&!window.__J.done&&window.__J.progress>.45,`question 2 in level ${n}`,null,20000).catch(()=>{});await shot(`sing-${n}`)}
      ok(await page.locator('#fb .explain').count()===0,`good singing marked wrong in level ${n}: ${await page.textContent('#fb')}`);if(await page.locator('#go').count())await next()}
    await until(()=>!document.querySelector('#done').hidden,'the end of practice '+n);await shot('done-'+n)}

  /* 🔊 in the middle of a slide, and quick taps on Hear it again: one guide at a time, and no miss */
  await put('miss',{});await voice('good');await page.evaluate(()=>{window.__J=null;const s=Music.Sound,g=s.glide,x=s.stop;window.__live=0;window.__over=0;
    s.glide=p=>{const n=performance.now();if(n<window.__live)window.__over++;const d=g(p);window.__live=n+d*1000;return d};s.stop=()=>{window.__live=0;x()}});
  await go('#3-practice');await until(()=>window.__J&&window.__J.at>.4,'a slide under way');
  await page.evaluate(()=>{window.__old=window.__J;speechSynthesis.speaking=true;setTimeout(()=>{speechSynthesis.speaking=false},700)});
  await until(()=>window.__J!==window.__old,'a fresh try after 🔊');
  for(let i=0;i<4;i++){await page.click('#vAgain');await page.waitForTimeout(500)}
  await until(()=>document.querySelector('#dots i.on')||document.querySelector('#dots i.try'),'the answer after 🔊');
  ok(await page.locator('#dots i.on').count()===1&&!Object.keys(await save('miss')).length,'🔊 while singing cost a miss');ok(await page.evaluate(()=>window.__over)===0,'guide slides overlapped');

  for(const n of v.play){await voice('good');const had=(await save('tokens')||{})[`music.sing.${n}`]||0,stars=await save('stars')||0;await go(`#${n}-play`);
    if(had)ok(await page.locator('.lantern.on').count()===2,'Firefly lights 2 lanterns');
    await until(()=>!document.querySelector('#done').hidden||document.querySelector('#fb .explain'),'the lantern game '+n,null,240000);
    ok(await page.locator('#fb .explain').count()===0,`good singing marked wrong in play ${n}: ${await page.textContent('#fb')}`);
    await shot('play-'+n);ok((await save('sing-best'))[n]===3,'3 stars for no misses in '+n);ok(await save('stars')===stars+3,'stars added');
    ok(((await save('tokens')||{})[`music.sing.${n}`]||0)===Math.max(0,had-1),'Firefly spent')}
  await ctx.close();console.log(`${v.name}: done`)}

server.listen(0,async()=>{const browser=await chromium.launch(Object.assign({args:['--autoplay-policy=no-user-gesture-required']},process.env.CHROME?{executablePath:process.env.CHROME}:{}));
  await Promise.all(VIEWS.map(v=>run(browser,v).catch(e=>{fails.push(`${v.name}: ${e.message.split('\n')[0]}`)})));
  await browser.close();server.close();console.log(fails.length?`${fails.length} problem(s):\n${fails.join('\n')}`:'Sing Studio play-through: no problems.');process.exit(fails.length?1:0)});

/* Play-through check for 🎤 Play Along's two ways to play a song. Run from the repo root:
     node music-studio/tests/beatplay.js
   Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium, or a global install;
   set CHROME=/path/to/chrome to use another Chrome). It takes about 8 minutes, because the songs are in real time.
   The microphone is replaced by a pretend piano made in the page, which goes through the real listening engine. It
   plays each line on the beat, early, late, with a wrong key, or not at all, and it "arrives" 90 ms late on purpose.
   On a phone (light, Rookies) and a computer (dark, reduced motion, Pros) it checks that:
   - the song still waits for each note by default, and the steady beat is a choice that's remembered per player
   - the timing check runs once for the mic and once for the screen keys, is saved for the device, can be skipped,
     and says so when it hears nothing or uneven notes
   - on time, early, late, a different key and missed are marked as played; silence is never marked wrong
   - a line can be tried again, the better try counts, stars and the Balloon are saved
   - nothing keeps running after leaving, switching the way to play, or turning the mic on or off
   - the page never scrolls sideways (320 px too) and there are no script errors.
   SHOTS=folder saves pictures. Exits with code 1 if anything fails. */
const path=require('path'),http=require('http'),fs=require('fs');
function load(){try{return require('playwright')}catch(e){}
  try{return require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright')}catch(e){}
  console.log('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');process.exit(2)}
const {chromium}=load();
const ROOT=path.join(__dirname,'..','..'),fails=[],SHOTS=process.env.SHOTS;let checks=0;
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const server=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const VIEWS=[{name:'phone',width:390,height:844,scheme:'light',motion:'no-preference',band:'rookie'},{name:'computer',width:1100,height:800,scheme:'dark',motion:'reduce',band:'pro'}];

/* Runs in the page before its scripts: no real voice, and a piano in place of the microphone. */
function fakes(){const fake={speaking:false,speak(u){setTimeout(()=>u.onend&&u.onend(),5)},cancel(){},getVoices:()=>[{name:'Test voice',lang:'en-CA',localService:true}]};
  Object.defineProperty(window,'speechSynthesis',{value:fake,configurable:true});window.SpeechSynthesisUtterance=function(t){this.text=t};
  window.__late=.09;let c=null,d=null;
  navigator.mediaDevices.getUserMedia=async()=>{c=new AudioContext();await c.resume();d=c.createMediaStreamDestination();return d.stream};
  /* one key press that reaches the "mic" at performance time t (seconds), plus the device's delay */
  window.__strike=(m,t,len)=>{const at=Math.max(c.currentTime,c.currentTime+t+window.__late-performance.now()/1000),g=c.createGain();g.connect(d);
    g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.3,at+.004);g.gain.setTargetAtTime(.12,at+.01,.25);g.gain.setTargetAtTime(0,at+len,.02);
    [1,2,3,4].forEach((h,i)=>{const o=c.createOscillator(),a=c.createGain();o.frequency.value=440*Math.pow(2,(m-69)/12)*h;a.gain.value=[1,.6,.35,.2][i];o.connect(a);a.connect(g);o.start(at);o.stop(at+len+.2)})};
  window.__how='on';window.__runs=0;window.__live=0}
/* Watches the conductor, and plays the line (or the 8 beats of the timing check) as __how says. */
const spy=()=>{const real=Beat.conduct;Beat.conduct=o=>{window.__runs++;window.__live++;const how=window.__how,ready=o.onReady,end=o.onEnd,run=real(Object.assign({},o,{onEnd(){window.__live--;end()},onReady(r){if(ready)ready(r);if(how==='none')return;
    const line=document.querySelector('#heard8')?null:+/Line (\d+)/.exec(document.querySelector('#next').textContent)[1]-1,lv=+location.hash[1];
    const notes=line==null?Array.from({length:8},(_,i)=>({m:60,at:i,beats:1})):Beat.phrases(Music.SONGS[Music.ROOMS.play.levels[lv-1].song])[line].notes;
    const shift=({early:-.24,late:.24,bitlate:o.beat>.9?.2:.165}[how]||0)+(o.tick?window.__tapLate||0:0);
    setTimeout(()=>notes.forEach((n,i)=>{let m=n.m,t=r.T+n.at*o.beat+shift;if(how==='wrong'&&i===1)m=n.m===65?67:65;if(how==='miss'&&i===1)return;if(how==='far')t+=o.beat*.5;if(how==='high'&&i===2)m=72;if(how==='uneven')t+=[0,.3,-.2,.25,.02,-.25,.33,-.1][i%8];
      if(!r.on)return;
      if(o.tick)setTimeout(()=>{if(!r.on)return;const k=document.querySelector(`#kbBox [data-m="${m}"]`);k.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}))},t*1000-performance.now());
      else window.__strike(m,t,Math.max(.12,n.beats*o.beat-.12))}),2.6*o.beat*1000)}})),stop=run.stop;
  run.stop=()=>{if(run.on)window.__live--;stop.call(run)};return window.__run=run}};

async function view(browser,v){const bad=m=>{fails.push(`${v.name}: ${m}`);console.log(`  ✗ ${v.name}: ${m}`)},ok=(c,m)=>{checks++;if(!c)bad(m)};
  const ctx=await browser.newContext({viewport:{width:v.width,height:v.height},colorScheme:v.scheme,reducedMotion:v.motion});await ctx.addInitScript(fakes);
  const page=await ctx.newPage();page.on('pageerror',e=>bad('script error: '+e.message));page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|ERR_/.test(m.text()))bad('console: '+m.text())});
  const URL=`http://localhost:${server.address().port}/music-studio/play/index.html`;
  const save=k=>page.evaluate(k=>Academy.get(k,null),k),put=(k,x)=>page.evaluate(([k,x])=>Academy.set(k,x),[k,x]),how=x=>page.evaluate(x=>{window.__how=x},x);
  const wide=async w=>{const o=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(o<=1,`${w}: scrolls sideways by ${o}px`)};
  const shot=async n=>{if(SHOTS)await page.screenshot({path:`${SHOTS}/${v.name}-${n}.png`,fullPage:true})};
  const until=async(f,what,arg,ms=30000)=>{try{await page.waitForFunction(f,arg,{timeout:ms,polling:50})}catch(e){await shot('stuck');bad('waited too long for '+what);throw new Error('stuck: '+what)}};
  const go=async h=>{await page.evaluate(h=>{location.hash='';location.hash=h},h);await page.waitForTimeout(120)};
  const text=s=>page.locator(s).innerText(),timing=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('academy-music-timing')||'{}'));
  const idle=()=>until(()=>!document.querySelector('#bCard.running')&&window.__live===0,'the line to end');
  const marks=()=>page.$$eval('#lane .blk',b=>b.map(e=>['on','early','late','wrong','missed'].find(c=>e.classList.contains(c))||'-').join(' '));
  const line=async(h,btn='#go')=>{await how(h);await page.click(btn);await idle();return marks()};
  const same=(m,w)=>m.split(' ').every(x=>x===w);
  await page.goto(URL);await put('band',v.band);await put('unlock',true);await page.reload();await page.evaluate(spy);

  /* 1. Wait mode is what you get, and it works as before */
  await go('#1-play');ok(await page.locator('#modes [data-m=wait]').getAttribute('aria-pressed')==='true','wait mode is the default');ok(await page.locator('#restart').count()===1,'wait mode shows its own buttons');await wide('wait mode');await shot('wait');
  await page.evaluate(()=>[64,62,60,64,62,60,60,60,60,60,62,62,62,62,64,62,60].forEach(m=>document.querySelector(`#kbBox [data-m="${m}"]`).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))));
  ok(await page.locator('#done .bigstars').getAttribute('aria-label')==='3 of 3 stars','wait mode: 3 stars for no wrong notes');ok(await page.locator('#modes').isHidden(),'the mode buttons hide at the end');

  /* 2. Steady beat with the keys on the screen: the timing check comes first */
  await go('#1-play');await page.click('#modes [data-m=beat]');ok(await save('playMode')==='beat','the way to play is remembered');ok(/Timing check/.test(await text('#stage')),'the timing check comes first');await wide('timing check');await shot('check');
  await line('none');ok(/heard 0 of the 8/.test(await text('#fb')),'silence in the timing check: '+await text('#fb'));ok((await timing()).tap===undefined,'nothing saved after silence');
  await line('uneven');ok(/not steady enough|heard \d of the 8/.test(await text('#fb')),'uneven notes in the timing check: '+await text('#fb'));ok((await timing()).tap===undefined,'nothing saved after uneven notes');
  await page.click('#skip');ok(/Line 1 of 4/.test(await text('#next')),'Skip for now goes to the song');
  await page.click('#timing');await line('on');ok(/All set/.test(await text('#fb')),'timing check: '+await text('#fb'));let t=await timing();ok(Math.abs(t.tap)<.05&&t.mic===undefined,'tap timing saved: '+JSON.stringify(t));
  await page.click('#go');await wide('steady beat');await shot('ready');
  let m=await line('on');ok(same(m,'on'),'taps on the beat: '+m);m=await line('late','#redo');ok(same(m,'late'),'late taps: '+m);
  /* leaving in the middle of a line stops it */
  await how('none');await page.click('#redo');await page.waitForTimeout(700);const wasRunning=await page.locator('#bCard.running').count();await go('#1');ok(wasRunning===1&&await page.evaluate(()=>window.__live)===0,'leaving stops the line');
  await go('#1-play');await page.click('#go');await page.waitForTimeout(500);await page.evaluate(()=>document.querySelector('#modes [data-m=wait]').click());ok(await page.evaluate(()=>window.__live)===0&&await page.locator('#restart').count()===1,'switching to wait mode stops the line');
  await page.click('#modes [data-m=beat]');

  /* the saved delay is taken off the right way round: taps 0.2 s late on a device that is 0.2 s late are on time */
  await page.evaluate(()=>{localStorage.setItem('academy-music-timing','{"tap":0.2}');window.__tapLate=.2});m=await line('on');ok(same(m,'on'),'a slow device, on the beat: '+m);
  await page.evaluate(()=>{window.__tapLate=0;localStorage.setItem('academy-music-timing','{"tap":0}')});
  /* playing half a beat behind is not silence, and there's a way on */
  m=await line('far','#redo');ok(/heard you play|late/.test(await text('#fb'))&&!/didn't hear/.test(await text('#fb')),'half a beat behind: '+m+' / '+await text('#fb'));ok(await page.locator('#nextLine').isVisible(),'a way on after playing far from the beat');
  /* silence on another try keeps the finished line; the timing check comes back to the same line */
  await line('none','#redo');ok(await page.locator('#nextLine').isVisible(),'Next is still there after a silent second try');await page.click('#nextLine');
  await page.click('#timing');await page.click('#skip');ok(/Line 2 of 4/.test(await text('#next')),'back to line 2 after the timing check: '+await text('#next'));
  await how('none');await page.click('#go');await page.waitForTimeout(400);await page.click('#halt');ok(await page.evaluate(()=>window.__live)===0&&/Stopped/.test(await text('#fb')),'the Stop button');
  /* eighth notes: the marks fit inside their narrow blocks */
  for(const w of [v.width,320]){await page.setViewportSize({width:w,height:v.height});await go('#1-play');for(let i=0;i<2;i++){await line('on');await page.click('#nextLine')}m=await line('bitlate'); /* only just late: quick notes any later than this are nearer the next one */
    const cut=await page.$$eval('#lane .blk',b=>b.filter(e=>{const s=e.querySelector('small'),g=document.createRange();g.selectNodeContents(s);return g.getBoundingClientRect().width>e.clientWidth}).length);ok(cut===0,`${cut} marks cut off at ${w} px`);ok(same(m,'late')&&await page.locator('#key').isVisible(),'late eighth notes and the key: '+m)}
  await shot('eighths');await page.setViewportSize({width:v.width,height:v.height});await put('anyOct',false);await go('#1-play');m=await line('high');ok(/but a higher one/.test(await text('#fb')),'high C for middle C: '+await text('#fb'));

  await put('anyOct',v.band==='rookie');await go('#1-play');

  /* 3. With the mic: its own check, once, then a whole song */
  await page.click('#micOn');await until(()=>Listen.mic.on,'the mic');await how('on');
  await page.click('#go');ok(/Timing check/.test(await text('#stage')),'the mic needs its own timing check');
  await line('on');ok(/All set/.test(await text('#fb')),'mic timing check: '+await text('#fb'));t=await timing();ok(t.mic>.07&&t.mic<.17,'mic timing saved: '+JSON.stringify(t));await shot('check-done');
  await page.reload();await page.evaluate(spy);await page.click('#micOn');await until(()=>Listen.mic.on,'the mic');ok(/Line 1 of 4/.test(await text('#next')),'after a reload the check is not asked for again');
  /* a family that only ever uses the piano: only the mic's timing is saved */
  await page.evaluate(()=>{const t=JSON.parse(localStorage.getItem('academy-music-timing'));localStorage.setItem('academy-music-timing',JSON.stringify({mic:t.mic}))});await page.reload();await page.evaluate(spy);await page.click('#micOn');await until(()=>Listen.mic.on,'the mic');ok(await page.locator('#next').count()===1&&/Line 1 of 4/.test(await text('#next')),'only the mic check saved: not asked again');
  /* an open tuning box doesn't swallow the song */
  await page.click('#tuneBtn');m=await line('on');ok(same(m,'on'),'started with the tuning box open: '+m);await how('none');await page.click('#redo');await page.waitForTimeout(400);await page.click('#tuneBtn');ok(await page.evaluate(()=>window.__live)===0,'Tune stops the line');await page.click('#tuneEnd');
  await page.evaluate(()=>{const k=Object.assign({},Academy.tokens());k['music.play.1']=1;Academy.set('tokens',k)});await go('#1-play');ok(/Balloon/.test(await text('#note')),'the Balloon is offered');
  const s0=await save('stars')||0;
  m=await line('none');ok(/didn't hear any notes/.test(await text('#fb'))&&!/wrong|missed/.test(m),'silence is not marked: '+m);
  m=await line('late');ok(same(m,'late'),'mic, late: '+m);await shot('late');
  m=await line('early','#redo');ok(same(m,'early'),'mic, early: '+m);
  m=await line('on','#redo');ok(same(m,'on'),'mic, on the beat: '+m);await shot('on');
  /* the mic goes off in the middle: the try doesn't count */
  await how('none');await page.click('#nextLine');await page.click('#go');await page.waitForTimeout(500);await page.evaluate(()=>Listen.mic.stop());await page.waitForTimeout(100);ok(await page.evaluate(()=>window.__live)===0&&/didn't count/.test(await text('#fb')),'mic off stops the line: '+await text('#fb'));
  await page.click('#micOn');await until(()=>Listen.mic.on,'the mic again');
  m=await line('wrong');ok(m==='on wrong on','one different key: '+m);ok(/You played F/.test(await text('#fb')),'the key is named: '+await text('#fb'));ok((await save('miss')||{})['music.play.D']===1,'the missed letter is kept for Coach\'s pick');
  m=await line('miss','#redo');ok(m==='on missed on','one missed: '+m);await page.click('#nextLine');
  await how('on');await page.click('#go');await page.waitForTimeout(v.band==='pro'?4500:6000);await shot('playing');await idle();m=await marks();ok(same(m,'on'),'eighth notes: '+m);await page.click('#nextLine');m=await line('on');ok(same(m,'on'),'last line: '+m);
  await page.click('#nextLine');ok(await page.locator('#done .bigstars').getAttribute('aria-label')==='3 of 3 stars','3 stars: '+await text('#done'));ok(await save('stars')===s0+3,'stars saved');ok(!(await save('tokens'))['music.play.1'],'the Balloon is used up');await shot('done');
  await page.click('#again');ok(/Line 1 of 4/.test(await text('#next')),'Play again starts at line 1');

  /* 4. The longer songs, one line each, and a small phone */
  for(const [n,k] of [[2,3],[3,1]]){await go(`#${n}-play`);for(let i=1;i<k;i++){await line('on');await page.click('#nextLine')}m=await line('on');ok(same(m,'on'),`level ${n} line ${k}: ${m}`);await wide('level '+n)}
  await shot('ode');
  await page.setViewportSize({width:320,height:640});for(const n of [1,2,3]){await go(`#${n}-play`);await wide(`level ${n} at 320 px`)}await shot('small');
  await go('#1');await go('');await wide('level list');await ctx.close()}

(async()=>{await new Promise(r=>server.listen(0,r));if(SHOTS)fs.mkdirSync(SHOTS,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--autoplay-policy=no-user-gesture-required']});
  for(const v of VIEWS)try{console.log('Playing on a '+v.name+'...');await view(browser,v)}catch(e){fails.push(v.name+': '+e.message)}
  await browser.close();server.close();console.log(`${checks} steady-beat checks. ${fails.length?fails.length+' problem(s):\n'+fails.join('\n'):'No problems.'}`);process.exit(fails.length?1:0)})();

/* Play-through check for 🔧 Punctuation Fix-It. Run from the repo root:  node writing-workshop/tests/fixitplay.js
   Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium, or a global install).
   It opens fixit/index.html from a folder copy served by a tiny local server, on a phone (390 px, light, Rookies,
   real taps) and a computer (1100 px, dark, reduced motion, Pros, keyboard only for one question), and checks that:
   - the bench is locked until a Sentence Builder game is done, then opens with only level 1
   - Learn's worked examples, "Watch one being fixed" and "Your turn" work
   - every level's Practice (5) and Fix-It Bot (8) can be finished, with one question where the wrong word is tapped
     twice and the wrong fix picked twice (so the spot and then the answer are shown), ending with stars, the Spare
     Battery given and then spent, misses counted and cleared, and the best stars saved
   - a whole question can be answered with only the keyboard
   - the workshop hub shows the bench as open, and the coach's pick appears after misses
   - in comma levels, tapping the word before "and" gives a hint and doesn't count as a miss
   - the page never scrolls sideways, and there are no script errors.
   Exits with code 1 if anything fails. */
const path=require('path'),http=require('http'),fs=require('fs');
function load(){for(const p of['playwright','/opt/node22/lib/node_modules/playwright'])try{return require(p)}catch(e){}
  try{return require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright')}catch(e){}
  console.log('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');process.exit(2)}
const {chromium}=load();
const ROOT=path.join(__dirname,'..','..'),FX=require('../shared/writing.js').FIXIT;
const fails=[];const bad=(w,m)=>{fails.push(`${w}: ${m}`);console.log('  ✗ '+m)};
const VIEWS=[{name:'phone 390px, light, Rookies',width:390,height:844,scheme:'light',motion:'no-preference',band:'rookie'},
  {name:'computer 1100px, dark, reduced motion, Pros',width:1100,height:800,scheme:'dark',motion:'reduce',band:'pro'}];
const ALL=FX.LEVELS.flatMap(L=>[...L.list,...L.learn]);
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const server=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});

(async()=>{await new Promise(r=>server.listen(0,r));const BASE=`http://localhost:${server.address().port}/writing-workshop/`;
const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
for(const v of VIEWS){console.log(`\n${v.name}`);const W=v.name,touch=v.width<500;
  const ctx=await browser.newContext({viewport:{width:v.width,height:v.height},colorScheme:v.scheme,reducedMotion:v.motion,hasTouch:touch});
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const go=async h=>{await p.goto(BASE+'fixit/index.html'+h);await p.waitForTimeout(250)};
  const press=async sel=>touch?p.tap(sel):p.click(sel);
  await go('');await p.evaluate(()=>{localStorage.clear()});await go('');
  if(!(await p.isVisible('#shut')))bad(W,'the bench should be locked before any Sentence Builder game');
  if(await p.$('#levels a.lvl'))bad(W,'a level is open before any Sentence Builder game');
  await p.evaluate(b=>{Academy.set('sentence-best',{1:2});Academy.set('band',b)},v.band);await go('');
  if(await p.isVisible('#shut'))bad(W,'the bench is still locked after a Sentence Builder game');
  if((await p.$$('#levels a.lvl')).length!==1)bad(W,'only level 1 should be open at first');
  const sideways=async w=>{if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))bad(W,`${w}: the page scrolls sideways`)};

  /* which item is showing? the one whose words are on screen */
  async function current(){const ws=(await p.$$eval('#qBox .fxline .fw',e=>e.map(x=>x.textContent))).join(' ');return ALL.find(x=>FX.pretty(x.b)===ws)}
  /* answer the question in #qBox. wrong=true: tap two wrong words, then pick two wrong fixes */
  async function solve(w,wrong){await p.waitForSelector('#qBox .fxline button.fw:not(:disabled)',{state:'visible',timeout:6000});
    const it=await current();if(!it){bad(w,'unknown sentence on screen');return}
    const sp=FX.spot(it),n=FX.words(it.b).length;
    const ws=FX.words(it.b),comma=FX.LEVELS.find(L=>L.list.includes(it)||L.learn.includes(it)).kind==='comma';
    /* commas: the word before "and" is a hint, not a miss; check that once, then leave it out of the wrong taps */
    if(wrong&&comma){const k=ws.findIndex((x,i)=>(ws[i+1]||'').toLowerCase()==='and');if(k>=0&&(k<sp.i||k>sp.j)){await press(`#qBox [data-w="${k}"]`);
      if(!/fine either way/.test(await p.textContent('#qBox .fb')))bad(w,'tapping the word before "and" did not give the comma hint');
      if(await p.isVisible('#qBox .fxchoices'))bad(w,'the comma hint counted as a wrong tap')}}
    if(wrong){const others=[...Array(n).keys()].filter(k=>(k<sp.i||k>sp.j)&&!(comma&&(ws[k+1]||'').toLowerCase()==='and'));
      if(others.length){for(const k of others.slice(0,2))await press(`#qBox [data-w="${k}"]`);
        if(others.length>1&&!(await p.isVisible('#qBox .fxchoices')))bad(w,'two wrong taps did not show the spot');
        if(others.length===1)await press(`#qBox [data-w="${sp.i}"]`)}
      else await press(`#qBox [data-w="${sp.i}"]`)}
    else await press(`#qBox [data-w="${sp.i+(sp.j>sp.i?1:0)}"]`);   /* any word of the spot counts */
    if(!(await p.isVisible('#qBox .fxchoices')))return bad(w,`tapping the spot did not show the fixes (${it.b})`);
    const right=FX.pretty(FX.choices(it).find(c=>c.ok).text);
    const bs=await p.$$('#qBox .fxchoices .choice');
    if(bs.length!==(v.band==='rookie'&&FX.LEVELS.find(L=>L.list.includes(it)||L.learn.includes(it)).n<=4?4:bs.length))bad(w,'Rookies should see 4 fixes');
    if(wrong){let k=0;for(const b of bs){if(k===2)break;if((await b.textContent())!==right){touch?await b.tap():await b.click();k++;await p.waitForTimeout(80)}}
      const nx=await p.$('#qBox [data-next]');if(!nx)return bad(w,'no Next after two wrong fixes');
      if(await p.$eval('#qBox .fxline',e=>e.getAttribute('aria-label'))!==FX.pretty(it.s))bad(w,'the fixed sentence is not shown after two wrong fixes');
      await nx.click();return}
    for(const b of bs)if((await b.textContent())===right){touch?await b.tap():await b.click();break}
    if(!(await p.$('#qBox .fxline.good')))bad(w,`the right fix was not accepted (${it.b} → ${right})`)}

  /* Learn */
  await go('#1');await sideways('learn');
  if((await p.$$('.fxex')).length!==2)bad(W,'Learn should show two worked examples');
  await p.click('#watch');await p.waitForTimeout(3600);
  if(!(await p.$('#watchBox .fw.fix')))bad(W,'Watch did not show the fix');
  await solve('learn your turn',false);await p.waitForTimeout(700);if(!(await p.$('#another')))bad(W,'no "Try another" after Your turn');

  /* keyboard only: Tab to the spot word, Enter; Tab to the right fix, Enter */
  if(!touch){await p.click('#another');await p.waitForTimeout(200);const it=await current(),sp=FX.spot(it),right=FX.pretty(FX.choices(it).find(c=>c.ok).text);
    await p.focus('#qBox [data-w="0"]');let ok=false;
    for(let k=0;k<14&&!ok;k++){if(await p.evaluate(()=>document.activeElement.dataset.w)===String(sp.i)){await p.keyboard.press('Enter');ok=true}else await p.keyboard.press('Tab')}
    if(!ok)bad(W,'keyboard could not reach the spot word');
    if(await p.evaluate(()=>!document.activeElement.classList.contains('choice')))bad(W,'focus did not move to the fixes');
    ok=false;for(let k=0;k<6&&!ok;k++){if(await p.evaluate(()=>document.activeElement.textContent)===right){await p.keyboard.press('Enter');ok=true}else await p.keyboard.press('Tab')}
    if(!ok||!(await p.$('#qBox .fxline.good')))bad(W,'a question answered with only the keyboard was not accepted')}

  for(const L of FX.LEVELS){const w=`level ${L.n}`;await p.evaluate(()=>Academy.set('unlock',true));
    await go(`#${L.n}-practice`);const starsBefore=await p.evaluate(()=>Academy.get('stars',0));
    for(let q=0;q<5;q++){await solve(`${w} practice`,q===1);await p.waitForTimeout(600);await p.waitForFunction(()=>{const d=document.querySelector('#done');return(d&&!d.hidden)||document.querySelector('#qBox .fxline button.fw:not(:disabled)')},null,{timeout:8000}).catch(()=>{})}
    if(!(await p.isVisible('#done')))bad(w,'practice did not finish');
    if(await p.evaluate(()=>Academy.get('stars',0))!==starsBefore+1)bad(w,'practice did not give 1 star');
    if(!(await p.evaluate(n=>Academy.tokens()['write.battery.'+n],L.n)))bad(w,'no Spare Battery after practice');
    if(!(await p.evaluate(id=>(Academy.get('miss',{})['write.punct.'+id]||0)===0,L.id)))bad(w,'misses not cleared after 4 of 5');
    await sideways(w+' practice');
    await go(`#${L.n}-play`);if(await p.$$eval('#bot i.on',e=>e.length)!==2)bad(w,'the Spare Battery did not start with 2 parts fixed');
    const settle=()=>p.waitForFunction(()=>{const d=document.querySelector('#done');return(d&&!d.hidden)||document.querySelector('#qBox .fxline button.fw:not(:disabled)')},null,{timeout:8000}).catch(()=>{});
    let k=0;while(!(await p.isVisible('#done'))&&k<12){await solve(`${w} game`,k===1);await p.waitForTimeout(600);await settle();k++}
    if(!(await p.isVisible('#done'))){bad(w,'Fix-It Bot did not finish');continue}
    if(k!==6)bad(w,`Fix-It Bot took ${k} sentences (6 expected with the battery)`);
    const best=await p.evaluate(n=>Academy.get('fixit-best',{})[n],L.n);if(best!==3)bad(w,`best stars ${best}, expected 3 (one miss)`);
    if(await p.evaluate(n=>Academy.tokens()['write.battery.'+n],L.n))bad(w,'the Spare Battery was not spent');
    if(!(await p.evaluate(id=>(Academy.get('miss',{})['write.punct.'+id]||0)===1,L.id)))bad(w,'the game miss was not counted');
    if(!(await p.$('#done a[href="#"], #done a[href="../index.html"]')))bad(w,'no way back from the finish screen');
    await sideways(w+' game');
    console.log(`  ✓ level ${L.n}: practice and Fix-It Bot finished`)}
  await go('');if(!(await p.$('#pick .btn')))bad(W,"no coach's pick after misses");
  await p.goto(BASE+'index.html');await p.waitForTimeout(300);
  if(!(await p.$('a.rm[href="fixit/index.html"]:not(.shut)')))bad(W,'the workshop hub does not show Punctuation Fix-It as open');
  if(!(await p.$('#coach a[href^="fixit/index.html#"]')))bad(W,"the hub's coach's pick does not point to Fix-It after its misses");
  await sideways('hub');
  if(errs.length)bad(W,'script errors: '+errs.join(' | '));
  await ctx.close()}
await browser.close();server.close();
if(fails.length){console.log(`\n✗ ${fails.length} problem(s)`);process.exit(1)}
console.log('\n✓ Punctuation Fix-It play-through: no problems.')})().catch(e=>{console.log(e);process.exit(1)});

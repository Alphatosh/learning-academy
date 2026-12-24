/* Play-through check for 🌱 How Plants Grow. Run from the repo root:  node science-explorers/tests/plantplay.js
   Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium, or a global install;
   set CHROME=/path/to/chrome to use another Chrome).
   It serves the repo from a tiny local server and, on a phone (390 px, light, Sprouts) and a computer (1100 px, dark,
   reduced motion, Rookies), checks that:
   - the world page shows the How Plants Grow card (no longer "being built")
   - level 2 is locked until level 1's sunflower is done
   - every Learn card's pictures can be tapped, the Grow window grows a seed into a flower with water and sunshine, and Next leads on to practice
   - every level's Practice (5) and Bea's Sunflower (8) can be finished, getting one question wrong so the reason shows,
     ending with stars, Sunshine given and then spent (the sunflower starts 2 steps grown), and the best stars saved
   - the coach's pick appears after a miss and opens a Learn card
   - Sprouts get 3 choices and Rookies 4; the keyboard alone can answer
   - the page never scrolls sideways, every picture has a label, and there are no script errors.
   Exits with code 1 if anything fails. */
const path=require('path'),http=require('http'),fs=require('fs');
function load(){for(const p of['playwright','/opt/node22/lib/node_modules/playwright'])try{return require(p)}catch(e){}
  try{return require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright')}catch(e){}
  console.log('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');process.exit(2)}
const {chromium}=load();
const ROOT=path.join(__dirname,'..','..'),X=require('../plants/plants.js');
const fails=[];const bad=(w,m)=>{fails.push(`${w}: ${m}`);console.log('  ✗ '+m)};
const VIEWS=[{name:'phone 390px, light, Sprouts',width:390,height:844,scheme:'light',motion:'no-preference',band:'sprout',n:3},
  {name:'computer 1100px, dark, reduced motion, Rookies',width:1100,height:800,scheme:'dark',motion:'reduce',band:'rookie',n:4}];
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2'};
const server=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});

(async()=>{await new Promise(r=>server.listen(0,r));const HOST=`http://localhost:${server.address().port}/`,BASE=HOST+'science-explorers/';
const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
for(const v of VIEWS){console.log(`\n${v.name}`);const W=v.name;
  const ctx=await browser.newContext({viewport:{width:v.width,height:v.height},colorScheme:v.scheme,reducedMotion:v.motion});
  /* No real voice in the test browser: speechSynthesis is replaced by one with one pretend voice that finishes at once. */
  await ctx.addInitScript(()=>{const fake={speak(u){try{sessionStorage.said=(sessionStorage.said||'')+u.text+'\n'}catch(e){}setTimeout(()=>u.onend&&u.onend(),5)},cancel(){},getVoices:()=>[{name:'Test voice',lang:'en-CA',localService:true}]};
    Object.defineProperty(window,'speechSynthesis',{value:fake,configurable:true});
    window.SpeechSynthesisUtterance=function(t){this.text=t}});
  const page=await ctx.newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/fonts|Failed to load resource/.test(m.text()))errs.push(m.text())});
  const wide=async where=>{const o=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>1)bad(W,`${where}: scrolls sideways by ${o}px`)};
  const unlabelled=async where=>{const n=await page.evaluate(()=>[...document.querySelectorAll('.emo[role=img],svg[role=img]')].filter(e=>!e.getAttribute('aria-label')).length);if(n)bad(W,`${where}: ${n} pictures without a label`)};

  /* Academy hub card */
  await page.goto(HOST+'index.html');if(!await page.locator('a.world[href="science-explorers/index.html"]').count())bad(W,'no Science Explorers card on the Academy hub');
  /* World page: the picker, then the card */
  await page.goto(BASE+'index.html');
  if(!await page.locator('.pf-ov').count())bad(W,'the "Who\'s playing?" picker did not open');
  else{await page.locator('.pf-ov button').filter({hasText:/play|fox|^/i}).first().click().catch(()=>{});await page.waitForTimeout(300)}
  await page.evaluate(()=>{try{Profiles.select(Profiles.current().id)}catch(e){}});
  await page.goto(BASE+'index.html');await page.locator(`#band button[data-b=${v.band}]`).click();
  if(!await page.locator('a.rm[href="plants/index.html"]').count())bad(W,'no How Plants Grow card');
  if(/Plants/.test(await page.locator('.rm.shut').allTextContents().then(t=>t.join())))bad(W,'How Plants Grow is still "being built"');
  await wide('world page');

  await page.goto(BASE+'plants/index.html');
  if(await page.locator('a.lvl[href="#2"]').count())bad(W,'level 2 is open before level 1 is done');
  for(const L of X.LEVELS){const where=`level ${L.n}`;
    if(!await page.locator(`a.lvl[href="#${L.n}"]`).count()){bad(W,`${where} did not open`);break}
    await page.goto(BASE+`plants/index.html#${L.n}`);
    if(L.n<4){await page.waitForSelector('.ltabs');
      for(let i=0;i<8;i++){const pc=await page.locator('.pcard').count();if(!pc)bad(W,`${where}: a Learn card has no pictures`);else await page.locator('.pcard').first().click();
        await wide(where+' learn');const nx=page.locator('.lnext a.btn').last();const t=await nx.textContent();await nx.click();await page.waitForTimeout(50);if(/practice/i.test(t))break}}
    else{await page.waitForSelector('.gbtns');const seen=[await page.locator('#gStage').textContent()];
      /* sunshine alone doesn't sprout the seed; water does; then each stage needs both */
      await page.locator('.gbtns [data-g=light]').click();if(await page.locator('#gStage').textContent()!==seen[0])bad(W,'the seed sprouted with sunshine alone');
      await page.locator('.gbtns [data-g=water]').click();const sprout=await page.locator('#gStage').textContent();
      await page.locator('.gbtns [data-g=water]').click();if(await page.locator('#gStage').textContent()!==sprout)bad(W,'the sprout grew with water alone (it needs sunshine too)');
      await page.locator('#gAgain').click();
      for(let i=0;i<4;i++){await page.locator('.gbtns [data-g=water]').click();await page.locator('.gbtns [data-g=light]').click();seen.push(await page.locator('#gStage').textContent())}
      if(new Set(seen).size!==4||!/flower/i.test(seen[seen.length-1]))bad(W,`the Grow window should go seed, sprout, young plant, flower (saw ${seen})`);
      await page.locator('#gAgain').click();if(!/seed/i.test(await page.locator('#gStage').textContent()))bad(W,'"Plant a new seed" should start again');await wide(where+' grow window');
      await page.locator('.lnext a.btn').click()}
    await page.waitForSelector('#qCh button');await unlabelled(where+' learn/practice');
    /* Practice: get the first one wrong */
    let first=true,ticks=0;
    while(!(await page.locator('#done').isVisible())&&ticks++<30){
      const nb=await page.locator('#qCh button').count();if(nb!==v.n)bad(W,`${where} practice: ${nb} choices, want ${v.n}`);
      if(first){first=false;const w=await wrongButton(page);await w.click();
        if(!await page.locator('.explain').count())bad(W,`${where}: no reason shown after a wrong answer`);await page.locator('#go').click()}
      else{await answerRight(page);await page.waitForTimeout(1700)}
      await wide(where+' practice');await page.waitForTimeout(50)}
    if(!await page.locator('#done').isVisible()){bad(W,`${where}: practice never finished`);continue}
    const ptxt=await page.locator('#done').textContent();if(!/Sunshine/.test(ptxt))bad(W,`${where}: no Sunshine given`);
    await page.locator('#done a.btn.acc').click();await page.waitForSelector('#gd');
    if(!/grown 2 of 8/.test(await page.locator('#gdArt').getAttribute('aria-label')))bad(W,`${where}: the sunflower should start 2 steps grown (Sunshine)`);
    ticks=0;let wrongOnce=true;
    while(!(await page.locator('#done').isVisible())&&ticks++<30){
      if(wrongOnce){wrongOnce=false;const w=await wrongButton(page);if(w){await w.click();await page.locator('#go').click()}}
      await answerRight(page);await page.waitForTimeout(v.motion==='reduce'?1400:2000)}
    if(!await page.locator('#done').isVisible()){bad(W,`${where}: the sunflower never finished`);continue}
    if(!/all grown/.test(await page.locator('#gdArt').getAttribute('aria-label')))bad(W,`${where}: the sunflower didn't finish growing`);
    const st=await page.evaluate(()=>Academy.get('plants-best',{}));if(!(st[L.n]>=1))bad(W,`${where}: best stars not saved`);
    const tk=await page.evaluate(n=>Academy.tokens()['sci.sun.plants.'+n]||0,L.n);if(tk)bad(W,`${where}: Sunshine was not spent`);
    await wide(where);await page.goto(BASE+'plants/index.html')}
  /* Coach's pick after a miss */
  await page.goto(BASE+'plants/index.html');if(!await page.locator('#pick .btn').count())bad(W,'no coach\'s pick after a miss');
  else{await page.locator('#pick .btn').click();await page.waitForSelector('.ltabs a[aria-current]',{timeout:3000}).catch(()=>{});if(!await page.locator('.ltabs a[aria-current]').count())bad(W,'coach\'s pick did not open a Learn card')}
  await page.goto(BASE+'index.html');if(!await page.locator('#coach .btn').count())bad(W,'no coach\'s pick on the world page');
  if(!/★/.test(await page.locator('a.rm[href="plants/index.html"] .stars').textContent()))bad(W,'world page shows no stars');
  const stars=await page.evaluate(()=>Academy.get('stars',0));if(stars<X.LEVELS.length*2)bad(W,`only ${stars} stars saved`);
  /* picture choices are never read aloud: their labels say which part is lit up */
  const said=await page.evaluate(()=>(sessionStorage.said||'').split('\n'));if(said.some(t=>/ lit up$/.test(t)))bad(W,'a part picture\'s label was read aloud (that tells the answer)');
  if(errs.length)bad(W,'script errors: '+errs.slice(0,3).join(' | '));
  console.log(`  played ${X.LEVELS.length} levels, ${stars} stars`);await ctx.close()}
await browser.close();server.close();
if(fails.length){console.log('\n✗ '+fails.length+' problem(s)');process.exit(1)}else console.log('\n✓ every level plays through');
})().catch(e=>{console.log(e);process.exit(1)});

/* The right answer, worked out from the question on screen with the same content tables. */
async function rightId(page){return page.evaluate(()=>{const X=Plants,t=document.querySelector('#qText').textContent,ids=[...document.querySelectorAll('#qCh button')].map(b=>b.dataset.v);
  const lbl=()=>document.querySelector('.target .lbl').textContent;let m;
  if(t==='Which one helps a plant grow?')return ids.find(id=>X.NEED[id]);
  if(t==='What is this plant missing?')return X.MISSING.find(x=>x.w===lbl()).ans;
  const f=X.FOOD.find(x=>x.ask===t);if(f)return f.ans;
  if((m=t.match(/^What comes right (after|before) (.+)\?$/))){const s=X.STAGES.find(x=>x.w===m[2]).id;return m[1]==='after'?X.after(s):X.before(s)}
  if((m=t.match(/^If you plant (.+), what will grow\?$/)))return X.SEEDS.find(x=>x.w===m[1]).grows;
  if((m=t.match(/^Which sunflower has the (\w+) lit up\?$/)))return m[1];
  return X.JOBS.find(j=>j.ask===t).ans})}
async function answerRight(page){const id=await rightId(page);
  /* keyboard: focus starts on the first choice; Tab across, then Enter */
  const ids=await page.locator('#qCh button').evaluateAll(bs=>bs.map(b=>b.dataset.v));const k=ids.indexOf(id);
  await page.locator('#qCh button').first().focus();for(let i=0;i<k;i++)await page.keyboard.press('Tab');await page.keyboard.press('Enter')}
async function wrongButton(page){const id=await rightId(page);return page.locator(`#qCh button:not([data-v="${id}"])`).first()}

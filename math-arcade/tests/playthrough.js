/* Play-through check for the Hands-on Lab. Run from the repo root:
     node math-arcade/tests/playthrough.js              every lesson, on a phone (390 px, light) and a computer (1100 px, dark)
     node math-arcade/tests/playthrough.js array-turn   only lessons whose id has this in it (coins- plays the Coin Shop Lab)
   Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium, or a global install).
   It opens lab/index.html straight from the folder, picks the first player, and finishes every lesson the hard way:
   on a build it presses "I'm done" before building, so Pip goes hint → smaller step → "watch me" and builds it;
   on a question it taps every wrong answer first (it reads the answer from the lesson's steps), so Pip's hints and
   "watch me" run on every step. It checks that:
   - every lesson can be finished this way (no dead end), and ends with "Lesson done!" and a way back
   - a star is added for each lesson and the lesson is saved as done
   - Pip tells the next bit of the Lab's story after each lesson, and offers that Lab's mini-game
   - every mini-game can be played to the end (8 rounds, wrong answers first), gives 1 to 3 stars and saves its best
   - the grown-ups' progress page shows every lesson and game as done
   - the page never scrolls sideways, every picture has a label, and there are no script errors
   Exits with code 1 if anything fails. */
const path=require('path'),fs=require('fs');
function load(){for(const p of ['playwright','/opt/node22/lib/node_modules/playwright'])try{return require(p)}catch(e){}
  try{return require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright')}catch(e){}
  console.log('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');process.exit(2)}
const {chromium}=load();
const ROOT=path.join(__dirname,'..'),LAB='file://'+path.join(ROOT,'lab/index.html');
const only=process.argv[2]||'';
const fails=[];const bad=(w,m)=>{fails.push(`${w}: ${m}`);console.log('  ✗ '+m)};

const VIEWS=[{name:'phone 390px, light',width:390,height:844,scheme:'light',motion:'no-preference'},
  {name:'computer 1100px, dark, reduced motion',width:1100,height:800,scheme:'dark',motion:'reduce'}];

async function newPage(browser,v){
  const ctx=await browser.newContext({viewport:{width:v.width,height:v.height},colorScheme:v.scheme,reducedMotion:v.motion,hasTouch:v.width<500});
  /* fonts come from the internet; the page must work without them */
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  const page=await ctx.newPage(),errors=[];page._slow=v.motion!=='reduce';
  page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/net::ERR_FAILED|fonts/.test(m.text()))errors.push(m.text())});
  return{ctx,page,errors}}

/* "Who's playing?" appears first: pick the first animal */
async function pickPlayer(page){const c=page.locator('.pf-ov .pf-card').first();if(await c.count()){await c.click();await page.waitForTimeout(150)}}

async function stars(page){return+(await page.locator('[data-stars]').first().textContent()||0)}

async function playLesson(page,id,w){
  /* keep each run's steps, so the script knows which answer is right */
  await page.evaluate(()=>{for(const l of Lab.LESSONS)if(!l.__wrapped){const mk=l.make;l.make=function(){const s=mk.call(this);window.__steps=s;return s};l.__wrapped=true}});
  await page.evaluate(h=>{location.hash=h},id);await page.waitForSelector('#player .lp',{timeout:5000});
  const film=page.locator('#player .fm-skip');if(await film.count())await film.click();   // a lesson with a film offers it first (videos/tests/watch.js plays those)
  let guard=0,lastStep='',seen='';const t0=Date.now();
  for(;;){if(++guard>400){bad(w,'too many clicks: stuck');return false}
    if(Date.now()-t0>180000){bad(w,'took more than 3 minutes');return false}
    const ctl=page.locator('#player .lp-ctl');
    if(await ctl.locator('.lp-again').count())break;
    /* each new step: the screen checks, with the tool on screen */
    const stepNow=await page.locator('#player .lp-bar').getAttribute('aria-valuenow');
    if(stepNow!==seen){seen=stepNow;await checkScreen(page,w,'step '+(+stepNow+1))}
    const nextB=ctl.locator('.lp-next');
    if(await nextB.count()&&await nextB.first().isEnabled()){await nextB.first().click();await page.waitForTimeout(40);continue}
    const done=ctl.locator('.lp-done');
    if(await done.count()){
      /* how many times "I'm done" was pressed on this step: after "watch me" (the 3rd miss) it must pass */
      const step=await page.locator('#player .lp-bar').getAttribute('aria-valuetext');
      if(step!==lastStep){lastStep=step;page._tries=0}
      page._tries=(page._tries||0)+1;if(page._tries>12){bad(w,`${step}: "watch me" didn't build it`);return false}
      await done.click();
      await waitIdle(page);continue}
    const choice=ctl.locator('.choice:not([disabled])');
    if(await choice.count()){
      /* tap a wrong answer while there is one, then the right one */
      const ans=await page.evaluate(()=>{const k=+document.querySelector('#player .lp-bar').getAttribute('aria-valuenow'),st=window.__steps&&window.__steps[k];return st&&st.ask?String(st.ask.ans):null});
      if(ans==null){bad(w,'can’t read the answer of this question');return false}
      const vals=await choice.evaluateAll(bs=>bs.map(b=>b.dataset.v)),k=vals.findIndex(v=>v!==ans);
      await choice.nth(k<0?0:k).click();await waitIdle(page);continue}
    await page.waitForTimeout(100)}
  return true}

/* a mini-game: press "I'm done" before building, and tap a wrong answer first */
async function playGame(page,gid,w){
  await page.evaluate(g=>{const G=Lab.GAMES[g];if(!G.__wrapped){const mk=G.rounds;G.rounds=function(){const s=mk.call(this);window.__rounds=s;return s};G.__wrapped=true}},gid);
  await page.evaluate(h=>{location.hash=h},'game-'+gid);await page.waitForSelector('#player .lg',{timeout:5000});
  let guard=0,seen='';const t0=Date.now();
  for(;;){if(++guard>200){bad(w,'too many clicks: stuck');return false}
    if(Date.now()-t0>180000){bad(w,'took more than 3 minutes');return false}
    const ctl=page.locator('#player .lp-ctl');
    if(await ctl.locator('.lg-again').count())break;
    const round=await page.evaluate(()=>{const t=document.querySelector('#player .lp-tag');return t?+t.textContent.match(/\d+/)[0]-1:-1});
    if(String(round)!==seen){seen=String(round);await checkScreen(page,w,'round '+(round+1))}
    const nextB=ctl.locator('.lp-next');
    if(await nextB.count()){await nextB.first().click();await page.waitForTimeout(40);continue}
    const done=ctl.locator('.lp-done');
    if(await done.count()){await done.click();await waitIdle(page);continue}
    const choice=ctl.locator('.choice:not([disabled])');
    if(await choice.count()){const ans=await page.evaluate(k=>String(window.__rounds[k].ask.ans),round);
      const vals=await choice.evaluateAll(bs=>bs.map(b=>b.dataset.v)),k=vals.findIndex(v=>v!==ans);
      await choice.nth(k<0?0:k).click();await waitIdle(page);continue}
    await page.waitForTimeout(100)}
  const txt=await page.locator('#player .lp-msgs').innerText();
  if(!/done!/.test(txt))bad(w,'no end message');
  const slots=await page.locator('#player .lg-slot').count();if(slots!==8)bad(w,slots+' rounds on the track');
  return true}

/* the engine ignores taps while busy; wait until any "watch me" animation or count-along has finished */
async function waitIdle(page){let last='',same=0;
  /* "watch me" on a build ends with "Your turn!" */
  await page.waitForFunction(()=>{const b=[...document.querySelectorAll('#player .lp-b')].pop();return !b||!/Watch me help/.test(b.textContent)},null,{timeout:30000}).catch(()=>{});
  for(let k=0;k<400;k++){await page.waitForTimeout(60);
    const s=await page.evaluate(()=>{const p=document.querySelector('#player');return p?p.querySelector('.lp-msgs').innerHTML.length+'|'+(p.querySelector('.lp-tool')||{}).innerHTML?.length+'|'+p.querySelector('.lp-ctl').innerHTML.length:''});
    if(s===last){if(++same>=(page._slow?15:4))return}else{same=0;last=s}}}

async function checkScreen(page,w,where){
  const over=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  if(over>1)bad(w,`${where}: the page scrolls sideways by ${over}px`);
  const unl=await page.evaluate(()=>[...document.querySelectorAll('#player [role=img]')].filter(e=>!e.getAttribute('aria-label')).length);
  if(unl)bad(w,`${where}: ${unl} picture(s) with no label`)}

(async()=>{
  const browser=await chromium.launch();let lessons=0;
  for(const v of VIEWS){console.log(`\n${v.name}`);
    const {ctx,page,errors}=await newPage(browser,v);
    await page.goto(LAB);await pickPlayer(page);
    const ids=await page.evaluate(()=>Lab.LESSONS.map(l=>l.id));
    if(ids.length<25)bad(v.name,`only ${ids.length} lessons on the list`);
    await checkScreen(page,v.name,'lesson list');
    for(const id of ids.filter(x=>x.includes(only))){const w=`${v.name} · ${id}`,before=await stars(page),t=Date.now();
      const ok=await playLesson(page,id,w);
      if(ok){
        const txt=await page.locator('#player .lp-msgs').innerText();
        if(!/Lesson done!/.test(txt))bad(w,'no "Lesson done!" at the end');
        if(await stars(page)!==before+1)bad(w,`stars went from ${before} to ${await stars(page)}`);
        const doneN=await page.evaluate(i=>Lab.doneMap()[i]||0,id);if(!doneN)bad(w,'not saved as done');
        if(!await page.locator('#player .lp-all').count())bad(w,'no way back to the lessons at the end');
        if(!await page.locator('#player .lp-b.story').count())bad(w,'no story bit from Pip after the lesson');
        if(!await page.locator('#player .lp-game').count())bad(w,'no button for the Lab’s mini-game');
        await checkScreen(page,w,'end of lesson')}
      if(errors.length){bad(w,'script errors: '+errors.splice(0).join(' | '))}
      console.log(`  ${ok?'✓':'✗'} ${id} (${((Date.now()-t)/1000).toFixed(1)} s)`);lessons++;
      await page.evaluate(()=>{location.hash=''});await page.waitForSelector('#list:not([hidden])')}
    /* the list shows every lesson as done */
    const notDone=await page.evaluate(o=>Lab.LESSONS.filter(l=>l.id.includes(o)).filter(l=>!document.querySelector(`.labc[data-id="${l.id}"] .tag.ok`)).map(l=>l.id),only);
    if(notDone.length)bad(v.name,'not ticked on the list: '+notDone.join(', '));
    /* the mini-games */
    if(!only)for(const gid of await page.evaluate(()=>Object.keys(Lab.GAMES))){const w=`${v.name} · game ${gid}`,before=await stars(page),t=Date.now();
      const ok=await playGame(page,gid,w);
      if(ok){const r=await page.evaluate(g=>Lab.gameResults()[g],gid),gain=await stars(page)-before;
        if(!r||r.plays!==1||!(r.best>=1&&r.best<=3))bad(w,'result not saved: '+JSON.stringify(r));
        if(!(gain>=1&&gain<=3))bad(w,`stars went up by ${gain}`);
        await checkScreen(page,w,'end of game')}
      if(errors.length)bad(w,'script errors: '+errors.splice(0).join(' | '));
      console.log(`  ${ok?'✓':'✗'} game ${gid} (${((Date.now()-t)/1000).toFixed(1)} s)`);
      await page.evaluate(()=>{location.hash=''});await page.waitForSelector('#list:not([hidden])')}
    /* the grown-ups' page */
    if(!only){await page.goto(LAB.replace('index.html','progress.html'));await page.waitForSelector('.tiles');
      const t=await page.locator('main').innerText();
      if(!new RegExp(`${ids.length} of ${ids.length}\\s*lessons done`,'i').test(t))bad(v.name,`progress page doesn’t show ${ids.length} of ${ids.length} lessons done`);
      if(/Not done yet|Not played yet/.test(t))bad(v.name,'progress page shows something as not done');
      await checkScreen(page,v.name,'progress page');
      if(errors.length)bad(v.name+' · progress page','script errors: '+errors.splice(0).join(' | '));
      console.log('  ✓ progress page')}
    await ctx.close()}
  await browser.close();
  console.log(`\nPlayed ${lessons} lessons${only?'':' and every mini-game'}.`);
  if(!lessons)bad('lessons',`no lesson id has “${only}” in it`);
  if(fails.length){console.log(`${fails.length} problem${fails.length===1?'':'s'}:\n- `+fails.join('\n- '));process.exit(1)}
  console.log('Every lesson can be finished, with no dead ends or script errors.');
})().catch(e=>{console.error(e);process.exit(1)});

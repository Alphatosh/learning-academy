/* Play-through check for 🛝 Ramps & Forces. Run from the repo root:
     node physics-lab/tests/playthrough.js
   Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium, or a global install).
   On a phone (390 px, light) and a computer (1100 px, dark, reduced motion), straight from the folder, it:
   - opens the Physics Lab hub, picks the first player, and goes into Ramps & Forces;
   - checks that levels 2–4 are locked until the level before is practised;
   - for every level: opens every Learn tab and presses its ▶ (and changes a setting first, where there is one);
     does all 5 experiments the hard way (a wrong prediction every time, and a wrong "why" on the first one) and checks
     that the right answers are marked, a star and a ⚡ Spark Token are given, and the level is saved as practised;
     plays every game challenge, missing first and then using the right settings (and spending the Spark Token on the
     first challenge), and checks the stars saved and shown on the level card;
   - checks that a missed "why" puts the level in Coach's pick on the hub, and that the hub card shows the game stars;
   - runs every tab of the Free lab;
   - and, on every screen, that the page never scrolls sideways, every picture has a label, and there are no script errors.
   Exits with code 1 if anything fails. */
const path=require('path');
function load(){for(const p of ['playwright','/opt/node22/lib/node_modules/playwright'])try{return require(p)}catch(e){}
  try{return require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright')}catch(e){}
  console.log('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');process.exit(2)}
const {chromium}=load();
const ROOT=path.join(__dirname,'..'),HUB='file://'+path.join(ROOT,'index.html'),PAGE='file://'+path.join(ROOT,'forces/index.html');
const fails=[];const bad=(w,m)=>{fails.push(`${w}: ${m}`);console.log('  ✗ '+m)};
const VIEWS=[{name:'phone 390px, light',width:390,height:844,scheme:'light',motion:'no-preference'},
  {name:'computer 1100px, dark, reduced motion',width:1100,height:800,scheme:'dark',motion:'reduce'}];

async function check(page,w,where){const r=await page.evaluate(()=>({side:document.documentElement.scrollWidth>innerWidth+1,
    nolabel:[...document.querySelectorAll('svg')].filter(s=>s.getAttribute('aria-hidden')!=='true'&&!s.closest('[aria-hidden="true"]')&&!s.getAttribute('aria-label')&&!s.closest('button,a')).length}));
  if(r.side)bad(w,`${where}: the page scrolls sideways`);if(r.nolabel)bad(w,`${where}: ${r.nolabel} picture(s) without a label`)}
const get=(page,k)=>page.evaluate(k=>Academy.get(k,null),k);

async function run(browser,v){console.log(`\n${v.name}`);
  const ctx=await browser.newContext({viewport:{width:v.width,height:v.height},colorScheme:v.scheme,reducedMotion:v.motion,hasTouch:v.width<500});
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  /* the phone run plays the animations at full speed once, then skips them so the check is quick */
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/net::ERR_FAILED|fonts/.test(m.text()))errors.push(m.text())});
  await page.goto(HUB);const pick=page.locator('.pf-ov .pf-tile, .pf-ov .pf-card').first();if(await pick.count()){await pick.click();await page.waitForTimeout(200)}
  await check(page,v.name,'hub');
  if(!await page.locator('a.rm[href="forces/index.html"]').count())bad(v.name,'the hub has no Ramps & Forces card');
  await page.click('a.rm[href="forces/index.html"]');await page.waitForSelector('#levels .lvl');await check(page,v.name,'level list');
  const locked=await page.locator('#levels .lvl.off').count();if(locked!==3)bad(v.name,`${locked} levels locked at the start, not 3`);
  const levels=await page.evaluate(()=>Forces.LEVELS.map(L=>({n:L.n,learn:L.learn,practice:L.practice.length,play:L.play.map(c=>({id:c.id,kind:Forces.gameKind(c),controls:c.controls,pool:c.pool,sol:Forces.solutions(c)[0],zone:c.zone}))})));
  let slow=v.motion!=='reduce';
  for(const L of levels){const w=`${v.name}, level ${L.n}`;console.log(`  level ${L.n}`);
    if(!slow)await page.evaluate(()=>{window.__simFast=true});
    /* Learn */
    for(const id of L.learn){await page.evaluate(h=>{location.hash=h},`#${L.n}-learn-${id}`);await page.waitForSelector('#lbody h2');
      const seg=page.locator('#lpic .ctrls .seg button[aria-pressed="false"], #lpic .helper[aria-pressed="false"]');if(await seg.count())await seg.last().click();
      const go=page.locator('#lpic .rgo, #lpic #pgo');if(await go.count()){await go.first().click();await page.waitForFunction(()=>{const b=document.querySelector('#lpic .rgo, #lpic #pgo');return b&&!b.disabled},null,{timeout:15000}).catch(()=>bad(w,`learn ${id}: ▶ never finished`))}
      await check(page,w,`learn ${id}`)}
    if(!await page.locator('.lnext a[href$="-practice"]').count())bad(w,'the last Learn tab has no way on to the experiments');
    /* Experiments: always predict wrong; get the first "why" wrong */
    const s0=+(await page.locator('[data-stars]').first().textContent());
    await page.evaluate(h=>{location.hash=h},`#${L.n}-practice`);
    for(let k=0;k<L.practice;k++){await page.waitForSelector('.exp .guess .gpick:not([disabled])');
      const key=await page.evaluate(k=>Forces.outcome(Forces.LEVELS.find(l=>l.n===+location.hash.slice(1,2)).practice[k]),k);
      await page.locator(`.guess .gpick:not([data-id="${key}"])`).first().click();
      await page.click('#xTest');await page.waitForSelector('#xWhy:not([hidden]) .why',{timeout:20000});
      if(!await page.locator(`.guess .gpick.good[data-id="${key}"]`).count())bad(w,`experiment ${k+1}: the right prediction isn't marked`);
      if(await page.locator('.lane .lres:empty').count())bad(w,`experiment ${k+1}: a lane shows no result`);
      const right=await page.evaluate(k=>{const it=Forces.LEVELS.find(l=>l.n===+location.hash.slice(1,2)).practice[k];return it.why.opts[it.why.a]},k);
      const whys=page.locator('.why');const n=await whys.count();let target=-1;
      for(let i=0;i<n;i++){const t=(await whys.nth(i).textContent()).trim();if(k===0?t!==right:t===right){target=i;break}}
      await whys.nth(target).click();
      if(k===0&&!await page.locator('.why.good').count())bad(w,'a wrong "why" doesn’t show the right reason');
      await check(page,w,`experiment ${k+1}`);
      await page.click('#wNext')}
    await page.waitForSelector('#done:not([hidden])');
    const s1=+(await page.locator('[data-stars]').first().textContent());if(s1!==s0+1)bad(w,`finishing the experiments gave ${s1-s0} stars, not 1`);
    const tk=(await get(page,'tokens'))||{};if(!tk[`phys.forces.${L.n}`])bad(w,'no Spark Token after the experiments');
    const done=(await get(page,'forces-done'))||{};if(!done[L.n])bad(w,'the level isn’t saved as practised');
    await check(page,w,'experiments done');
    /* The game */
    await page.click('#done a[href$="-play"]');
    for(let c=0;c<L.play.length;c++){const ch=L.play[c];await page.waitForSelector('#grig .rgo:not([disabled])');
      /* miss first: the starting settings are never a win (forceskeys.js checks that) */
      await page.click('#grig .rgo');await page.waitForSelector('#grig .rmsg.oops',{timeout:20000}).catch(()=>bad(w,`${ch.id}: missing showed no advice`));
      await page.waitForSelector('#grig .rgo:not([disabled])');
      if(c===0){if(!await page.locator('#useTok').count())bad(w,'no Spark Token button in the game');else{await page.click('#useTok');if(!await page.locator('#hint .newtsays').count())bad(w,'the Spark Token gave no hint')}}
      /* now the right settings */
      if(ch.kind==='tug'){const on=await page.locator('#grig .helper[aria-pressed="true"]').count();for(let i=0;i<on;i++)await page.locator('#grig .helper[aria-pressed="true"]').first().click();
        for(const n of ch.sol.right)await page.click(`#grig .helper[data-h="${ch.pool.indexOf(n)}"]`)}
      else for(const ctl of ch.controls)await page.click(`#grig [data-c="${ctl}"][data-v="${ch.sol[ctl]}"]`);
      await page.click('#grig .rgo');await page.waitForSelector('#gNext',{timeout:20000}).catch(()=>bad(w,`${ch.id}: the right settings didn't win`));
      await check(page,w,`game ${ch.id}`);
      const runs=+(await page.locator('#tries').textContent()).replace(/\D/g,'');if(runs!==2)bad(w,`${ch.id}: counted ${runs} runs, not 2`);
      await page.click('#gNext')}
    await page.waitForSelector('#done:not([hidden])');
    const best=(await get(page,'forces-best'))||{};for(const ch of L.play)if(best[ch.id]!==3)bad(w,`${ch.id}: best is ${best[ch.id]}, expected 3 (won on the 2nd run)`);
    await page.evaluate(()=>{location.hash='#'});await page.waitForSelector('#levels .lvl');
    const card=await page.locator(`#levels a.lvl[href="#${L.n}"] .stars`).textContent();if(!card.includes(`${L.play.length*3} of ${L.play.length*3}`))bad(w,`level card shows "${card}"`);
    slow=false}
  /* Coach's pick (a "why" was missed on every level; the last one missed is still in the list) */
  await page.goto(HUB);await page.waitForSelector('#rooms .rm');
  if(!await page.locator('#coach .btn').count())bad(v.name,'Coach\'s pick doesn’t show after a missed "why"');
  if(!(await page.locator('#rooms .stars').first().textContent()).includes('48 of 48'))bad(v.name,'the hub card doesn’t show 48 of 48 game stars');
  /* Free lab */
  await page.goto(PAGE+'#free');await page.evaluate(()=>{window.__simFast=true});await page.waitForSelector('.freetabs');
  for(const k of ['ramp','push','tug']){await page.click(`.freetabs [data-k="${k}"]`);const seg=page.locator('#fbox .seg button[aria-pressed="false"], #fbox .helper[aria-pressed="false"]');if(await seg.count())await seg.first().click();
    await page.click('#fbox .rgo');await page.waitForFunction(()=>{const m=document.querySelector('#fbox .rmsg');return m&&m.textContent.trim()},null,{timeout:15000}).catch(()=>bad(v.name,`free lab ${k}: no result`));
    await check(page,v.name,`free lab ${k}`)}
  if(errors.length)errors.forEach(e=>bad(v.name,'script error: '+e));
  await ctx.close()}

(async()=>{const browser=await chromium.launch();try{for(const v of VIEWS)await run(browser,v)}catch(e){bad('run',e.message)}await browser.close();
  console.log(fails.length?`\n${fails.length} problem(s).`:'\nEverything played through.');process.exit(fails.length?1:0)})();

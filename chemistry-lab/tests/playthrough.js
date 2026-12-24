/* Play-through check for the Chemistry Lab hub and 🧊 Solids, Liquids & Gases. Run from the repo root:
     node chemistry-lab/tests/playthrough.js
   Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium, or a global install).
   On a phone (390 px, light) and a computer (1100 px, dark, reduced motion), straight from the folder, it:
   - opens the Chemistry Lab hub, picks the first player, checks Ozzie's welcome with the lab rules shows once and stays
     gone after "Got it", that the lab rules are on the hub, and that the module card and the 4 "Coming later" cards show;
   - goes into Solids, Liquids & Gases, checks levels 2–4 are locked until the level before is practised, and that the
     Try it at home card shows the lab rules;
   - for every level: opens every Learn tab and presses its ▶ (or Warmer, where it has a thermometer); does all 5 experiments
     with a wrong prediction every time and a wrong "why" on the first one, and checks the right answers are marked, a star and a
     🫧 Bubble Token are given and the level is saved as practised; plays the game: every State Sort heap (one wrong sort first,
     and the Bubble Token on the first heap) or every Particle Party round (one try that misses first, checking Ozzie's advice
     shows, then the right setting found with the Cooler, Warmer and salt buttons), and checks stars are saved and shown;
   - checks a missed "why" puts the level in Coach's pick on the hub, and that every particle is drawn the same size in every state;
   - runs every tab of the Free lab, including salt on and off;
   - and, on every screen, that the page never scrolls sideways, every picture has a label, and there are no script errors.
   Exits with code 1 if anything fails. */
const path=require('path');
function load(){for(const p of ['playwright','/opt/node22/lib/node_modules/playwright'])try{return require(p)}catch(e){}
  try{return require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright')}catch(e){}
  console.log('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');process.exit(2)}
const {chromium}=load();
const ROOT=path.join(__dirname,'..'),HUB='file://'+path.join(ROOT,'index.html'),PAGE='file://'+path.join(ROOT,'states/index.html');
const fails=[];const bad=(w,m)=>{fails.push(`${w}: ${m}`);console.log('  ✗ '+m)};
const VIEWS=[{name:'phone 390px, light',width:390,height:844,scheme:'light',motion:'no-preference'},
  {name:'computer 1100px, dark, reduced motion',width:1100,height:800,scheme:'dark',motion:'reduce'}];
async function check(page,w,where){const r=await page.evaluate(()=>({side:document.documentElement.scrollWidth>innerWidth+1,
    nolabel:[...document.querySelectorAll('svg')].filter(s=>s.getAttribute('aria-hidden')!=='true'&&!s.closest('[aria-hidden="true"]')&&!s.getAttribute('aria-label')&&!s.closest('button,a')).length}));
  if(r.side)bad(w,`${where}: the page scrolls sideways`);if(r.nolabel)bad(w,`${where}: ${r.nolabel} picture(s) without a label`)}
const get=(page,k)=>page.evaluate(k=>Academy.get(k,null),k);
const hash=(page,h)=>page.evaluate(h=>{location.hash=h},h);

async function run(browser,v){console.log(`\n${v.name}`);
  const ctx=await browser.newContext({viewport:{width:v.width,height:v.height},colorScheme:v.scheme,reducedMotion:v.motion,hasTouch:v.width<500});
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/net::ERR_FAILED|fonts/.test(m.text()))errors.push(m.text())});
  /* ---------- Hub ---------- */
  await page.goto(HUB);const pick=page.locator('.pf-ov .pf-tile, .pf-ov .pf-card').first();if(await pick.count()){await pick.click();await page.waitForTimeout(300)}
  await page.waitForSelector('#rooms .rm');await check(page,v.name,'hub');
  if(!await page.locator('#welcome .rules').isVisible())bad(v.name,'Ozzie’s welcome with the lab rules isn’t shown on the first visit');
  if(await page.locator('#rules .rules li').count()!==7)bad(v.name,'the hub doesn’t show the 7 lab rules');
  if(await page.locator('.rm.shut').count()!==4)bad(v.name,'the hub should show 4 "Coming later" modules');
  await page.click('#wOk');await page.reload();await page.waitForSelector('#rooms .rm');
  if(await page.locator('#welcome').isVisible())bad(v.name,'the welcome came back after "Got it"');
  await page.click('a.rm[href="states/index.html"]');await page.waitForSelector('#levels .lvl');await check(page,v.name,'level list');
  if((await page.locator('#levels .lvl.off').count())!==3)bad(v.name,'levels 2–4 should be locked at the start');
  if(await page.locator('#home .rules li').count()!==7)bad(v.name,'Try it at home doesn’t show the lab rules');
  if(v.motion==='reduce')await page.evaluate(()=>{window.__simFast=true});
  const levels=await page.evaluate(()=>States.LEVELS.map(L=>({n:L.n,learn:L.learn,game:L.game,practice:L.practice.length,
    play:L.play.map(r=>r.things?{id:r.id,things:r.things.map(t=>({t,st:States.THINGS[t].state}))}:{id:r.id,temps:States.ladder(r),start:r.start,controls:r.controls,steps:r.targets.map((_,k)=>States.solutions(r,k)[0]),wrong:States.setups(r).find(s=>States.stateOf(r,s)!==r.targets[0])})})));
  for(const L of levels){const w=`${v.name}, level ${L.n}`;console.log(`  level ${L.n}`);
    /* Learn */
    for(const id of L.learn){await hash(page,`#${L.n}-learn-${id}`);await page.waitForSelector('#lbody h2');
      const go=page.locator('#ggo, #cyNext').first();if(await go.count()){await go.click();await page.waitForFunction(()=>{const b=document.querySelector('#ggo, #cyNext');return !b||!b.disabled||document.querySelector('.lres:not(:empty)')},null,{timeout:15000})}
      const up=page.locator('#lpic [data-t=up]');if(await up.count()&&await up.isEnabled()){await up.click();await page.waitForFunction(()=>{const m=document.querySelector('#lpic .rmsg');return m&&m.textContent},null,{timeout:4000}).catch(()=>{});if(!await page.locator('#lpic .rmsg').textContent())bad(w,`learn ${id}: no message after changing the temperature`);await page.waitForTimeout(v.motion==='reduce'?50:2800)}
      await check(page,w,`learn ${id}`)}
    /* Experiments */
    await hash(page,`#${L.n}-practice`);await page.waitForSelector('#xbox .gpick');
    for(let k=0;k<L.practice;k++){await page.waitForSelector('#xbox .gpick:not([disabled])');
      const key=await page.evaluate(k=>{const lv=States.LEVELS.find(x=>location.hash.startsWith('#'+x.n));return lv.practice[k].key},k);
      await page.locator(`#xbox .gpick:not([data-id="${key}"])`).first().click();await page.click('#xTest');
      await page.waitForSelector('#xWhy .why',{timeout:20000});
      if(!await page.locator(`#xbox .gpick.good[data-id="${key}"]`).count())bad(w,`experiment ${k+1}: the right prediction isn't marked`);
      const whys=page.locator('#xWhy .why');const good=await page.evaluate(k=>{const lv=States.LEVELS.find(x=>location.hash.startsWith('#'+x.n)),it=lv.practice[k];return it.why.opts[it.why.a]},k);
      const n=await whys.count();let idx=0;for(let j=0;j<n;j++){const t=(await whys.nth(j).textContent()).trim();if((k===0)!==(t===good)){idx=j;break}}
      await whys.nth(idx).click();if(!await page.locator('#xWhy .why.good').count())bad(w,`experiment ${k+1}: the right reason isn't marked`);
      await page.click('#wNext')}
    await page.waitForSelector('#done:not([hidden])');
    if(!(await get(page,'states-done')||{})[L.n])bad(w,'the level is not saved as practised');
    if(!((await page.evaluate(()=>Academy.tokens()))[`chem.states.${L.n}`]>0))bad(w,'no Bubble Token after the experiments');
    /* Game */
    await hash(page,`#${L.n}-play`);await page.waitForSelector('#game .card');
    for(const [ri,r] of L.play.entries()){
      if(L.game==='sort'){if(ri===0&&await page.locator('#useTok').count()){await page.click('#useTok')}
        let first=true;for(const {t,st} of r.things){const it=page.locator(`.titem[data-t="${t}"]`);if(await it.isDisabled())continue;await it.click();
          const bin=first?['solid','liquid','gas'].find(b=>b!==st):st;first=false;await page.click(`.bin[data-b="${bin}"]`)}
        await page.waitForSelector('#gNext');if(!/★/.test(await page.locator('#sMsg').textContent()))bad(w,`heap ${r.id}: no stars`);await page.click('#gNext')}
      else{const setTo=async s=>{if(r.controls.includes('temp')){for(let g=0;g<12;g++){const now=await page.evaluate(()=>document.querySelector('#pc .thermo .now').textContent);
              const want=(s.temp<0?'−':'')+Math.abs(s.temp)+' °C';if(now===want)break;const cur=parseFloat(now.replace('−','-'));await page.click(`#pc [data-t=${s.temp>cur?'up':'down'}]`)}}
            if(r.controls.includes('salt'))await page.click(`#pc [data-s="${s.salt?1:0}"]`)};
        const tryIt=async()=>{await page.click('#pGo');await page.waitForFunction(()=>!document.querySelector('#pGo')||!document.querySelector('#pGo').disabled||document.querySelector('#gNext'),null,{timeout:15000})};
        await setTo(r.wrong);await tryIt();if(!/./.test(await page.locator('#pMsg').textContent()))bad(w,`round ${r.id}: no advice after a miss`);
        for(const s of r.steps){await setTo(s);await tryIt()}
        if(!await page.locator('#gNext').count()){bad(w,`round ${r.id}: couldn't be finished`);break}
        const sizes=await page.evaluate(()=>[...new Set([...document.querySelectorAll('#pbox .pt')].map(c=>c.getAttribute('r')))]);if(sizes.length!==1||sizes[0]!=='7')bad(w,`round ${r.id}: particles aren't all the same size (${sizes})`);
        await page.click('#gNext')}}
    await page.waitForSelector('#done:not([hidden])');await check(page,w,'game done');
    const best=await get(page,'states-best')||{};for(const r of L.play)if(!(best[r.id]>=1))bad(w,`no stars saved for ${r.id}`);
    await hash(page,'#');await page.waitForSelector('#levels .lvl');
    if(!/★/.test(await page.locator(`#levels a.lvl[href="#${L.n}"]`).textContent()))bad(w,'the level card shows no game stars')}
  /* Coach's pick: experiment 1 of every level was missed on purpose */
  await page.goto(HUB);await page.waitForSelector('#rooms .rm');if(!/Coach/.test(await page.locator('#coach').textContent()))bad(v.name,'no Coach’s pick on the hub after a missed "why"');
  if(!/★/.test(await page.locator('a.rm').first().textContent()))bad(v.name,'the hub card shows no game stars');
  /* Free lab */
  await page.goto(PAGE+'#free');await page.waitForSelector('.freetabs');
  for(const k of ['box','move','dry']){await page.click(`.freetabs [data-k="${k}"]`);await page.waitForTimeout(100);
    if(k==='box'){await page.click('#frig [data-s="1"]');await page.waitForTimeout(v.motion==='reduce'?50:2000);
      const top=await page.evaluate(()=>[...document.querySelectorAll('#frig .ladder span')].map(s=>s.textContent).pop());if(top!=='20 °C')bad(v.name,`free lab: with salt the ladder should stop at 20 °C, not ${top}`);
      for(const s of ['iron','nitrogen']){await page.click(`[data-sub="${s}"]`);if(!await page.locator('#frig .simonly').count())bad(v.name,`free lab: ${s} isn't marked simulation only`)}}
    else{await page.click('#ggo');await page.waitForTimeout(v.motion==='reduce'?50:9500)}
    await check(page,v.name,`free lab ${k}`)}
  if(errors.length)bad(v.name,'script errors: '+errors.slice(0,3).join(' | '));
  await ctx.close()}

(async()=>{const browser=await chromium.launch();for(const v of VIEWS)await run(browser,v);await browser.close();
  console.log(fails.length?`\n${fails.length} problem(s).`:'\nAll play-through checks passed.');process.exit(fails.length?1:0)})();

/* Play-through check for 🛝 Ramps & Forces, 🧲 Magnets, 🔦 Light & Shadows, 💡 Circuits and ⚙️ Simple Machines. Run from the repo root:
     node physics-lab/tests/playthrough.js            # every module; add forces, magnets, light, circuits or machines to play just one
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
   - in Magnets, does the same for Learn, the experiments and the Free lab, then plays every Junk Sort heap (all wrong first on
     one, then right, with the Spark Token) and every Magnet Maze: with the arrow keys, the buttons and by dragging the magnet,
     losing the ball or being pushed off on purpose first, and checks slips, stars, advice and "Back to the start";
   - in Light & Shadows, does the same for Learn, the experiments and the Free lab, then plays every Laser Mirrors board (tapping and
     with the keyboard) and every Shadow Match round (slider, buttons and keys), firing once at the starting settings first, and
     checks tries, advice, stars, the Spark Token, and that the safety note shows;
   - in Circuits, does the same for Learn, the experiments and the Free lab, then wires every Light the Town board (sliding a finger or
     the mouse, tapping between dots, and with the keyboard), pressing Power on too early first, and checks the wire count, rubbing out,
     running out of wire, a short circuit, tries, advice, stars, the Spark Token, the switches after a win and the safety card;
   - in Simple Machines, does the same for Learn, the experiments and the Free lab, then plays every Lift It! round: too weak first, then a lift
     with too much rope where there is one, then "Try for the extra star", with the mouse and the keyboard, and checks tries, advice, stars,
     the Spark Token and that the extra star is only for the least rope;
   - and, on every screen, that the page never scrolls sideways, every picture has a label, and there are no script errors.
   Exits with code 1 if anything fails. */
const path=require('path');
function load(){for(const p of ['playwright','/opt/node22/lib/node_modules/playwright'])try{return require(p)}catch(e){}
  try{return require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright')}catch(e){}
  console.log('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');process.exit(2)}
const {chromium}=load();
const ROOT=path.join(__dirname,'..'),HUB='file://'+path.join(ROOT,'index.html'),PAGE='file://'+path.join(ROOT,'forces/index.html'),MPAGE='file://'+path.join(ROOT,'magnets/index.html'),LPAGE='file://'+path.join(ROOT,'light/index.html'),CPAGE='file://'+path.join(ROOT,'circuits/index.html'),SPAGE='file://'+path.join(ROOT,'machines/index.html');
const ONLY=process.argv[2];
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

/* ---------- 🧲 Magnets ---------- */
async function magnets(browser,v){console.log(`\n${v.name}: Magnets`);
  const ctx=await browser.newContext({viewport:{width:v.width,height:v.height},colorScheme:v.scheme,reducedMotion:v.motion,hasTouch:v.width<500});
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/net::ERR_FAILED|fonts/.test(m.text()))errors.push(m.text())});
  await page.goto(HUB);const pick=page.locator('.pf-ov .pf-tile, .pf-ov .pf-card').first();if(await pick.count()){await pick.click();await page.waitForTimeout(200)}
  if(await page.locator('#later').getByText('Magnets',{exact:true}).count())bad(v.name,'Magnets is still under "Coming later"');
  await page.click('a.rm[href="magnets/index.html"]');await page.waitForSelector('#levels .lvl');await check(page,v.name,'Magnets level list');
  const locked=await page.locator('#levels .lvl.off').count();if(locked!==3)bad(v.name,`Magnets: ${locked} levels locked at the start, not 3`);
  const levels=await page.evaluate(()=>Magnets.LEVELS.map(L=>({n:L.n,game:L.game,learn:L.learn,skill:L.skill,practice:L.practice.length,
    play:L.play.map(c=>L.game==='junk'?{id:c.id,items:c.items,up:c.items.filter(Magnets.magnetic)}:{id:c.id,what:c.what,locked:!!c.locked,sol:Magnets.solve(c,Magnets.begin(c),{clean:true}),drags:c.what==='ball'&&!c.swap})})));
  const cur=(fn,k)=>page.evaluate(([fn,k])=>{const it=Magnets.LEVELS.find(l=>l.n===+location.hash.slice(1,2)).practice[k];return fn==='key'?Magnets.outcome(it):it.why.opts[it.why.a]},[fn,k]);
  const small=async(w,where)=>{const n=await page.evaluate(()=>[...document.querySelectorAll('#stage button,#stage select')].filter(b=>b.offsetParent&&(b.offsetHeight<44||b.offsetWidth<44)).map(b=>b.textContent.trim()||b.dataset.m));if(n.length)bad(w,`${where}: tap targets under 44 px: ${n.join(', ')}`)};
  let slow=v.motion!=='reduce';
  for(const L of levels){const w=`${v.name}, Magnets level ${L.n}`;console.log(`  level ${L.n}`);if(!slow)await page.evaluate(()=>{window.__simFast=true});
    for(const id of L.learn){await page.evaluate(h=>{location.hash=h},`#${L.n}-learn-${id}`);await page.waitForFunction(id=>document.querySelector('.ltabs [aria-current]')?.getAttribute('href').endsWith('-'+id),id);
      const seg=page.locator('#lpic .ctrls .seg button[aria-pressed="false"]');if(await seg.count())await seg.last().click();
      const sel=page.locator('#lpic select');if(await sel.count())for(const o of ['key','nickel']){await sel.selectOption(o);await page.click('#lpic .rgo');await page.waitForFunction(()=>document.querySelector('#lpic .rmsg').textContent,null,{timeout:15000})}
      const go=page.locator('#lpic .rgo');if(await go.count()){await go.click();await page.waitForFunction(()=>document.querySelector('#lpic .rmsg').textContent&&!document.querySelector('#lpic .rgo').disabled,null,{timeout:15000}).catch(()=>bad(w,`learn ${id}: ▶ never finished`))}
      await check(page,w,`learn ${id}`);await small(w,`learn ${id}`)}
    const s0=+(await page.locator('[data-stars]').first().textContent());
    await page.evaluate(h=>{location.hash=h},`#${L.n}-practice`);
    for(let k=0;k<L.practice;k++){await page.waitForSelector('.exp .guess .gpick:not([disabled])');const key=await cur('key',k);await check(page,w,`experiment ${k+1}, before`);
      await page.locator(`.guess .gpick:not([data-id="${key}"])`).first().click();await page.click('#xTest');await page.waitForSelector('#xWhy:not([hidden]) .why',{timeout:20000});
      if(!await page.locator(`.guess .gpick.good[data-id="${key}"]`).count())bad(w,`experiment ${k+1}: the right prediction isn't marked`);
      if(await page.locator('.lane .lres:empty').count())bad(w,`experiment ${k+1}: a lane shows no result`);
      const right=await cur('why',k),whys=page.locator('.why'),all=(await whys.allTextContents()).map(t=>t.trim());
      await whys.nth(all.findIndex(t=>k===0?t!==right:t===right)).click();if(!await page.locator('.why.good').count())bad(w,`experiment ${k+1}: the right reason isn't marked`);
      await check(page,w,`experiment ${k+1}`);await page.click('#wNext')}
    await page.waitForSelector('#done:not([hidden])');
    const s1=+(await page.locator('[data-stars]').first().textContent());if(s1!==s0+1)bad(w,`finishing the experiments gave ${s1-s0} stars, not 1`);
    if(!((await get(page,'tokens'))||{})[`phys.magnets.${L.n}`])bad(w,'no Spark Token after the experiments');
    if(!((await get(page,'magnets-done'))||{})[L.n])bad(w,'the level isn’t saved as practised');
    if(!((await get(page,'miss'))||{})[L.skill])bad(w,'the missed "why" isn’t recorded');
    /* The game */
    await page.click('#done a[href$="-play"]');const want={};
    for(let c=0;c<L.play.length;c++){const ch=L.play[c];await page.waitForSelector('#grig .rmsg',{state:'attached'});await small(w,ch.id);
      if(L.game==='junk'){want[ch.id]=3;
        if(c===0){await page.click('#useTok');if(await page.locator('.junk:disabled').count()!==2)bad(w,'the Spark Token should sort two things');if(await page.evaluate(()=>document.activeElement===document.body))bad(w,'keyboard focus is lost after the Spark Token')}
        if(c===1){await page.click('#jGo');if(!await page.locator('#grig .rmsg.oops').count())bad(w,'lowering the magnet with nothing picked says nothing')}
        const pickIt=c===3?ch.items.filter(i=>!ch.up.includes(i)):ch.up;if(c===3)want[ch.id]=1;
        for(const id of pickIt){const b=page.locator(`.junk[data-id="${id}"]`);if(await b.isEnabled())await b.click()}
        await page.click('#jGo');await page.waitForSelector('#gNext');
        if(c===3&&await page.locator('#gEnd li').count()!==6)bad(w,'all six wrong should give six explanations')}
      else{want[ch.id]=3;
        const slips=async()=>+(await page.locator('#tries').textContent()).replace(/\D/g,'');
        if(c===0){await page.click('#useTok');if(!await page.locator('#hint .newtsays').count()||!await page.locator('.mz-hint').getAttribute('d'))bad(w,'the Spark Token drew no way');if(await page.evaluate(()=>document.activeElement.id)!=='mzB')bad(w,'keyboard focus isn’t on the board after the Spark Token')}
        if(c===1){/* go wrong on purpose: slide the magnet to the far side, then start again */
          for(let k=0;k<6;k++)await page.click('.dpad [data-m="R"]');for(let k=0;k<6;k++)await page.click('.dpad [data-m="D"]');
          if(ch.what==='ball'&&!await slips())bad(w,`${ch.id}: sliding off made no slip`);
          if(ch.what==='car'){await page.click('[data-m="reset"]');await page.click('.dpad [data-m="R"]');if(!await page.locator('#grig .rmsg').textContent())bad(w,`${ch.id}: the same poles pushed against a wall and nothing says why`)}await page.click('[data-m="reset"]');
          if((await page.locator('#grig .rmsg').textContent()))bad(w,`${ch.id}: the old message stayed after starting again`)}
        const before=await slips(),keys={U:'ArrowUp',D:'ArrowDown',L:'ArrowLeft',R:'ArrowRight',flip:'f'};
        if(ch.drags&&c!==0){/* drag the magnet along the solution with the pointer */
          await page.locator('#mzB').scrollIntoViewIfNeeded();const bb=await page.locator('#mzB svg').boundingBox(),info=await page.evaluate(id=>{const m=Magnets.LEVELS.flatMap(l=>l.play).find(p=>p.id===id);return{m:Magnets.begin(m).m,w:m.rows[0].length}},ch.id),q=bb.width/info.w;
          let [x,y]=info.m;const go=()=>page.mouse.move(bb.x+(x+.5)*q,bb.y+(y+.5)*q,{steps:3});await go();await page.mouse.down();
          for(const m of ch.sol){x+=m==='L'?-1:m==='R'?1:0;y+=m==='U'?-1:m==='D'?1:0;await go()}await page.mouse.up()}
        else if(c===0){await page.focus('#mzB');for(const m of ch.sol){if(keys[m])await page.keyboard.press(keys[m]);else await page.click(`[data-m="${m}"]`)}}
        else for(const m of ch.sol)await page.click(`#grig [data-m="${m}"]`);
        await page.waitForSelector('#gNext',{timeout:20000}).catch(()=>bad(w,`${ch.id}: the solution didn't win`));
        if(await slips()!==before)bad(w,`${ch.id}: a clean solution made ${await slips()-before} slips`);
        want[ch.id]=before<=2?3:before<=5?2:1}
      await check(page,w,`game ${ch.id}`);await page.click('#gNext')}
    await page.waitForSelector('#done:not([hidden])');
    const best=(await get(page,'magnets-best'))||{};for(const id in want)if(best[id]!==want[id])bad(w,`${id}: best is ${best[id]}, expected ${want[id]}`);
    await page.evaluate(()=>{location.hash='#'});await page.waitForSelector('#levels .lvl');
    const sum=Object.values(want).reduce((a,b)=>a+b),card=await page.locator(`#levels a.lvl[href="#${L.n}"] .stars`).textContent();if(!card.includes(`${sum} of 12`))bad(w,`level card shows "${card}", expected ${sum} of 12`);
    slow=false}
  await page.goto(HUB);await page.waitForSelector('#rooms .rm');if(!(await page.locator('#coach .btn').getAttribute('href').catch(()=>'')||'').startsWith('magnets/'))bad(v.name,'Coach\'s pick doesn’t point to Magnets after a missed "why"');
  if(!/of 48/.test(await page.locator('a.rm[href="magnets/index.html"] .stars').textContent()))bad(v.name,'the hub card shows no Magnets stars');
  await page.goto(MPAGE+'#free');await page.evaluate(()=>{window.__simFast=true});await page.waitForSelector('.freetabs');
  for(const k of ['poles','stick','pull','compass']){await page.click(`.freetabs [data-k="${k}"]`);const seg=page.locator('#fbox .seg button[aria-pressed="false"]');if(await seg.count())await seg.first().click();
    await page.click('#fbox .rgo');await page.waitForFunction(()=>document.querySelector('#fbox .rmsg').textContent.trim(),null,{timeout:15000}).catch(()=>bad(v.name,`Magnets free lab ${k}: no result`));await check(page,v.name,`Magnets free lab ${k}`)}
  errors.forEach(e=>bad(v.name,'script error: '+e));await ctx.close()}

/* ---------- 🔦 Light & Shadows ---------- */
async function light(browser,v){console.log(`\n${v.name}: Light & Shadows`);
  const ctx=await browser.newContext({viewport:{width:v.width,height:v.height},colorScheme:v.scheme,reducedMotion:v.motion,hasTouch:v.width<500});
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/net::ERR_FAILED|fonts/.test(m.text()))errors.push(m.text())});
  await page.goto(HUB);const pick=page.locator('.pf-ov .pf-tile, .pf-ov .pf-card').first();if(await pick.count()){await pick.click();await page.waitForTimeout(200)}
  if(await page.locator('#later').getByText('Light & Shadows',{exact:true}).count())bad(v.name,'Light & Shadows is still under "Coming later"');
  await page.click('a.rm[href="light/index.html"]');await page.waitForSelector('#levels .lvl');await check(page,v.name,'Light level list');
  if(!await page.locator('#safety').isVisible())bad(v.name,'the safety note isn’t showing');
  const locked=await page.locator('#levels .lvl.off').count();if(locked!==3)bad(v.name,`Light: ${locked} levels locked at the start, not 3`);
  const levels=await page.evaluate(()=>Light.LEVELS.map(L=>({n:L.n,game:L.game,learn:L.learn,skill:L.skill,practice:L.practice.length,
    play:L.play.map(c=>L.game==='laser'?{id:c.id,start:c.start,sol:Light.solutions(c)[0]}:{id:c.id,from:Light.matchOpts(c).indexOf(Light.matchStart(c)),to:Light.matchOpts(c).indexOf(Light.matchWins(c)[0])})})));
  const cur=(fn,k)=>page.evaluate(([fn,k])=>{const it=Light.LEVELS.find(l=>l.n===+location.hash.slice(1,2)).practice[k];return fn==='key'?Light.outcome(it):it.why.opts[it.why.a]},[fn,k]);
  const small=async(w,where)=>{const n=await page.evaluate(()=>[...document.querySelectorAll('#stage button,#stage select,#stage input')].filter(b=>b.offsetParent&&(b.offsetHeight<44||b.offsetWidth<44)).map(b=>(b.textContent.trim()||b.className)+' '+b.offsetWidth+'×'+b.offsetHeight));if(n.length)bad(w,`${where}: tap targets under 44 px: ${n.join(', ')}`)};
  let slow=v.motion!=='reduce';
  for(const L of levels){const w=`${v.name}, Light level ${L.n}`;console.log(`  level ${L.n}`);if(!slow)await page.evaluate(()=>{window.__simFast=true});
    for(const id of L.learn){await page.evaluate(h=>{location.hash=h},`#${L.n}-learn-${id}`);await page.waitForFunction(id=>document.querySelector('.ltabs [aria-current]')?.getAttribute('href').endsWith('-'+id),id);
      if(L.n>2&&!await page.locator('#lbody .safe').count())bad(w,`learn ${id}: no safety note`);
      const go=page.locator('#lpic .rgo'),runs=async()=>{await go.click();await page.waitForFunction(()=>document.querySelector('#lpic .rmsg').textContent&&!document.querySelector('#lpic .rgo').disabled,null,{timeout:15000}).catch(()=>bad(w,`learn ${id}: ▶ never finished`))};
      if(await go.count()){await runs();const said=await page.locator('#lpic .rmsg').textContent(),seg=page.locator('#lpic .ctrls .seg button[aria-pressed="false"]'),sel=page.locator('#lpic select');
        if(await sel.count())for(const o of ['frost','foil']){await sel.selectOption(o);await runs()}else if(await seg.count()){await seg.last().click();await runs()}
        if(await page.locator('#lpic .rmsg').textContent()===said&&!/cat|rabbit/.test(said))bad(w,`learn ${id}: changing the setting changed nothing`)}
      await check(page,w,`learn ${id}`);await small(w,`learn ${id}`)}
    const s0=+(await page.locator('[data-stars]').first().textContent());
    await page.evaluate(h=>{location.hash=h},`#${L.n}-practice`);
    for(let k=0;k<L.practice;k++){await page.waitForSelector('.exp .guess .gpick:not([disabled])');const key=await cur('key',k);await check(page,w,`experiment ${k+1}, before`);
      await page.locator(`.guess .gpick:not([data-id="${key}"])`).first().click();await page.click('#xTest');await page.waitForSelector('#xWhy:not([hidden]) .why',{timeout:20000});
      if(!await page.locator(`.guess .gpick.good[data-id="${key}"]`).count())bad(w,`experiment ${k+1}: the right prediction isn't marked`);
      if(await page.locator('.lane .lres:empty').count())bad(w,`experiment ${k+1}: a lane shows no result`);
      const right=await cur('why',k),whys=page.locator('.why'),all=(await whys.allTextContents()).map(t=>t.trim());
      await whys.nth(all.findIndex(t=>k===0?t!==right:t===right)).click();if(!await page.locator('.why.good').count())bad(w,`experiment ${k+1}: the right reason isn't marked`);
      await check(page,w,`experiment ${k+1}`);if(process.env.SHOTS)await page.locator('.lanes').screenshot({path:`${process.env.SHOTS}/${v.width}-x${L.n}${k+1}.png`});await page.click('#wNext')}
    await page.waitForSelector('#done:not([hidden])');
    const s1=+(await page.locator('[data-stars]').first().textContent());if(s1!==s0+1)bad(w,`finishing the experiments gave ${s1-s0} stars, not 1`);
    if(!((await get(page,'tokens'))||{})[`phys.light.${L.n}`])bad(w,'no Spark Token after the experiments');
    if(!((await get(page,'light-done'))||{})[L.n])bad(w,'the level isn’t saved as practised');
    if(!((await get(page,'miss'))||{})[L.skill])bad(w,'the missed "why" isn’t recorded');
    /* The game */
    await page.click('#done a[href$="-play"]');const want={};
    for(let c=0;c<L.play.length;c++){const ch=L.play[c],goB=L.game==='laser'?'#lzGo':'#smGo';await page.waitForSelector(goB);await small(w,ch.id);
      const tries=async()=>+(await page.locator('#tries').textContent()).replace(/\D/g,'');
      /* the starting settings never win (lightkeys.js checks that); on the last round miss 3 times, for 2 stars */
      const misses=c===3?3:1;want[ch.id]=c===3?2:3;
      for(let m=0;m<misses;m++){await page.click(goB);await page.waitForSelector('#grig .rmsg.oops',{timeout:20000}).catch(()=>bad(w,`${ch.id}: missing showed no advice`));await page.waitForSelector(goB+':not([disabled])')}
      if(await page.evaluate(()=>document.activeElement===document.body))bad(w,`${ch.id}: keyboard focus is lost after a miss`);
      if(process.env.SHOTS)await page.locator('#game').screenshot({path:`${process.env.SHOTS}/${v.width}-${ch.id}-miss.png`});
      let left=ch.sol&&[...ch.start];
      if(ch.id==='l1a'){const b=page.locator('.mbtn');for(let t=0;t<((ch.start[0]-ch.sol[0]+180)%180)/45;t++)await b.click();await page.click('#useTok');if(!((await get(page,'tokens'))||{})['phys.light.1'])bad(w,'a Spark Token was spent when every mirror was already right')}
      else if(c===0){await page.click('#useTok');if(!await page.locator('#hint .newtsays').count())bad(w,'the Spark Token gave no help');if(await page.evaluate(()=>document.activeElement===document.body))bad(w,'keyboard focus is lost after the Spark Token')}
      if(L.game==='laser'){for(let k=0;k<ch.sol.length;k++){const b=page.locator(`.mbtn[data-k="${k}"]`);if(await b.isDisabled()||ch.id==='l1a')continue;const taps=((ch.start[k]-ch.sol[k]+180)%180)/45;
          for(let t=0;t<taps;t++){if(c%2){await b.focus();await page.keyboard.press('Enter')}else await b.click()}}}
      else if(c===0)for(let k=0;k<Math.abs(ch.to-ch.from);k++)await page.click(`.smslide [data-d="${ch.to>ch.from?1:-1}"]`);
      else if(c===1){await page.focus('#smR');for(let k=0;k<Math.abs(ch.to-ch.from);k++)await page.keyboard.press(ch.to>ch.from?'ArrowRight':'ArrowLeft')}
      else await page.locator('#smR').fill(String(ch.to));
      await page.click(goB);await page.waitForSelector('#gNext',{timeout:20000}).catch(()=>bad(w,`${ch.id}: the solution didn't win`));
      if(await tries()!==misses+1)bad(w,`${ch.id}: counted ${await tries()} tries, not ${misses+1}`);
      await check(page,w,`game ${ch.id}`);if(process.env.SHOTS)await page.locator('#game').screenshot({path:`${process.env.SHOTS}/${v.width}-${ch.id}-win.png`});await page.click('#gNext')}
    await page.waitForSelector('#done:not([hidden])');
    const best=(await get(page,'light-best'))||{};for(const id in want)if(best[id]!==want[id])bad(w,`${id}: best is ${best[id]}, expected ${want[id]}`);
    await page.evaluate(()=>{location.hash='#'});await page.waitForSelector('#levels .lvl');
    const card=await page.locator(`#levels a.lvl[href="#${L.n}"] .stars`).textContent();if(!card.includes('11 of 12'))bad(w,`level card shows "${card}", expected 11 of 12`);
    slow=false}
  await page.goto(HUB);await page.waitForSelector('#rooms .rm');if(!(await page.locator('#coach .btn').getAttribute('href').catch(()=>'')||'').startsWith('light/'))bad(v.name,'Coach\'s pick doesn’t point to Light & Shadows after a missed "why"');
  if(!/44 of 48/.test(await page.locator('a.rm[href="light/index.html"] .stars').textContent()))bad(v.name,'the hub card doesn’t show 44 of 48 Light stars');
  await page.goto(LPAGE+'#free');await page.evaluate(()=>{window.__simFast=true});await page.waitForSelector('.freetabs');
  for(const k of ['through','shadow','sun','mirror']){await page.click(`.freetabs [data-k="${k}"]`);const seg=page.locator('#fbox .seg button[aria-pressed="false"]');if(await seg.count())await seg.first().click();
    await page.click('#fbox .rgo');await page.waitForFunction(()=>document.querySelector('#fbox .rmsg').textContent.trim(),null,{timeout:15000}).catch(()=>bad(v.name,`Light free lab ${k}: no result`));await check(page,v.name,`Light free lab ${k}`);await small(v.name,`Light free lab ${k}`)}
  errors.forEach(e=>bad(v.name,'script error: '+e));await ctx.close()}

/* ---------- 💡 Circuits ---------- */
async function circuits(browser,v){console.log(`\n${v.name}: Circuits`);
  const ctx=await browser.newContext({viewport:{width:v.width,height:v.height},colorScheme:v.scheme,reducedMotion:v.motion,hasTouch:v.width<500});
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/net::ERR_FAILED|fonts/.test(m.text()))errors.push(m.text())});
  await page.goto(HUB);const pick=page.locator('.pf-ov .pf-tile, .pf-ov .pf-card').first();if(await pick.count()){await pick.click();await page.waitForTimeout(200)}
  if(await page.locator('#later').getByText('Circuits',{exact:true}).count())bad(v.name,'Circuits is still under "Coming later"');
  await page.click('a.rm[href="circuits/index.html"]');await page.waitForSelector('#levels .lvl');await check(page,v.name,'Circuits level list');
  if(!await page.locator('#safety').isVisible()||!/1\.5 V/.test(await page.locator('#safety').textContent()))bad(v.name,'the safety card isn’t showing');
  const locked=await page.locator('#levels .lvl.off').count();if(locked!==3)bad(v.name,`Circuits: ${locked} levels locked at the start, not 3`);
  const levels=await page.evaluate(()=>Circuits.LEVELS.map(L=>({n:L.n,learn:L.learn,skill:L.skill,practice:L.practice.length,play:L.play.map(b=>{const o=Circuits.read(b);return{id:b.id,wire:b.wire,sol:b.sol.split(' '),free:[...o.free],batt:o.batt.a,dots:o.dots,sw:o.switches.map(s=>s.id),off:b.sw||{},houses:o.houses.map(h=>h.id)}})})));
  const cur=(fn,k)=>page.evaluate(([fn,k])=>{const it=Circuits.LEVELS.find(l=>l.n===+location.hash.slice(1,2)).practice[k];return fn==='key'?Circuits.outcome(it):it.why.opts[it.why.a]},[fn,k]);
  const small=async(w,where)=>{const n=await page.evaluate(()=>[...document.querySelectorAll('#stage button,#stage select,#stage input')].filter(b=>b.offsetParent&&(b.offsetHeight<44||b.offsetWidth<44)).map(b=>(b.textContent.trim()||b.className)+' '+b.offsetWidth+'×'+b.offsetHeight));if(n.length)bad(w,`${where}: tap targets under 44 px: ${n.join(', ')}`)};
  const shot=async(sel,name)=>{if(process.env.SHOTS)await page.locator(sel).screenshot({path:`${process.env.SHOTS}/${v.width}-${name}.png`})};
  const xy=k=>k.split(',').map(Number),ends=k=>{const [x,y]=xy(k);return x%2?[[x-1,y],[x+1,y]]:[[x,y-1],[x,y+1]]};
  /* where a dot, or the middle of a wire place, is on the screen */
  const spot=async p=>page.evaluate(([x,y])=>{const s=document.querySelector('#twB svg'),r=s.getBoundingClientRect(),k=r.width/s.viewBox.baseVal.width;return[r.left+s.clientLeft+(Scenes.PAD+x*Scenes.U)*k,r.top+s.clientTop+(Scenes.PAD+y*Scenes.U)*k]},p);
  const wires=()=>page.evaluate(()=>[...document.querySelectorAll('#twB .wire')].map(w=>w.dataset.k)),left=async()=>+(await page.locator('#twL').textContent()).match(/: (\d+) of/)[1];
  const slide=async l=>{for(const k of l){const [a,b]=ends(k),p=await spot(a),q=await spot(b);await page.mouse.move(...p);await page.mouse.down();await page.mouse.move(...q,{steps:4});await page.mouse.up()}};
  const tap=async l=>{for(const k of l)await page.mouse.click(...await spot(xy(k)))};
  /* the keyboard: walk the pen (up) to one end of each piece by any way through the dots, put it down, draw, lift it */
  const keys=async(bd,l)=>{await page.locator('#twB').focus();let at=xy(bd.batt);const D={ArrowUp:[0,-2],ArrowDown:[0,2],ArrowLeft:[-2,0],ArrowRight:[2,0]},id=p=>p.join();await page.keyboard.press(' ');await page.keyboard.press(' ');
    const walk=async to=>{const from={[id(at)]:null},q=[at];while(q.length&&!(id(to) in from)){const p=q.shift();for(const [k,d] of Object.entries(D)){const n=[p[0]+d[0],p[1]+d[1]];if(bd.dots.includes(id(n))&&!(id(n) in from)){from[id(n)]=[p,k];q.push(n)}}}const way=[];for(let p=to;from[id(p)];p=from[id(p)][0])way.unshift(from[id(p)][1]);for(const k of way)await page.keyboard.press(k);at=to};
    for(const k of l){const [a,b]=ends(k);await walk(a);await page.keyboard.press(' ');await page.keyboard.press(b[0]>a[0]?'ArrowRight':'ArrowDown');await page.keyboard.press(' ');at=b}};
  let slow=v.motion!=='reduce';
  for(const L of levels){const w=`${v.name}, Circuits level ${L.n}`;console.log(`  level ${L.n}`);if(!slow)await page.evaluate(()=>{window.__simFast=true});
    for(const id of L.learn){await page.evaluate(h=>{location.hash=h},`#${L.n}-learn-${id}`);await page.waitForFunction(id=>document.querySelector('.ltabs [aria-current]')?.getAttribute('href').endsWith('-'+id),id);
      if(!await page.locator('#lbody .safe').count())bad(w,`learn ${id}: no safety card`);
      const go=page.locator('#lpic .rgo'),runs=async()=>{await go.click();await page.waitForFunction(()=>document.querySelector('#lpic .rmsg').textContent&&!document.querySelector('#lpic .rgo').disabled,null,{timeout:15000}).catch(()=>bad(w,`learn ${id}: ▶ never finished`))};
      if(await go.count()){await runs();const said=await page.locator('#lpic .rmsg').textContent(),seg=page.locator('#lpic .ctrls .ctrl:last-child .seg button[aria-pressed="false"]'),sel=page.locator('#lpic select');
        if(await sel.count())for(const o of await sel.locator('option').evaluateAll(l=>l.map(x=>x.value))){await sel.selectOption(o);await runs()}else if(await seg.count()){await seg.last().click();await runs()}
        if(await page.locator('#lpic .rmsg').textContent()===said&&id!=='switch')bad(w,`learn ${id}: changing the setting changed nothing`)}
      await check(page,w,`learn ${id}`);await small(w,`learn ${id}`);await shot('#stage',`learn-${id}`)}
    const s0=+(await page.locator('[data-stars]').first().textContent());
    await page.evaluate(h=>{location.hash=h},`#${L.n}-practice`);
    for(let k=0;k<L.practice;k++){await page.waitForSelector('.exp .guess .gpick:not([disabled])');const key=await cur('key',k);await check(page,w,`experiment ${k+1}, before`);await shot('#stage',`x${L.n}${k+1}-before`);
      await page.locator(`.guess .gpick:not([data-id="${key}"])`).first().click();await page.click('#xTest');await page.waitForSelector('#xWhy:not([hidden]) .why',{timeout:20000});
      if(!await page.locator(`.guess .gpick.good[data-id="${key}"]`).count())bad(w,`experiment ${k+1}: the right prediction isn't marked`);
      if(await page.locator('.lane .lres:empty').count())bad(w,`experiment ${k+1}: a lane shows no result`);
      const right=await cur('why',k),whys=page.locator('.why'),all=(await whys.allTextContents()).map(t=>t.trim());
      await whys.nth(all.findIndex(t=>k===0?t!==right:t===right)).click();if(!await page.locator('.why.good').count())bad(w,`experiment ${k+1}: the right reason isn't marked`);
      await check(page,w,`experiment ${k+1}`);await shot('#stage',`x${L.n}${k+1}`);await page.click('#wNext')}
    await page.waitForSelector('#done:not([hidden])');
    const s1=+(await page.locator('[data-stars]').first().textContent());if(s1!==s0+1)bad(w,`finishing the experiments gave ${s1-s0} stars, not 1`);
    if(!((await get(page,'tokens'))||{})[`phys.circuits.${L.n}`])bad(w,'no Spark Token after the experiments');
    if(!((await get(page,'circuits-done'))||{})[L.n])bad(w,'the level isn’t saved as practised');
    if(!((await get(page,'miss'))||{})[L.skill])bad(w,'the missed "why" isn’t recorded');
    /* The game */
    await page.click('#done a[href$="-play"]');const want={};
    for(let c=0;c<L.play.length;c++){const bd=L.play[c];await page.waitForSelector('#twGo');await small(w,bd.id);await page.locator('#twB').scrollIntoViewIfNeeded();
      /* too early: no wire at all; on the last board 3 times, for 2 stars */
      const misses=c===3?3:1;want[bd.id]=c===3?2:3;let extra=0;
      for(let m=0;m<misses;m++){await page.click('#twGo');await page.waitForSelector('#grig .rmsg.oops',{timeout:20000}).catch(()=>bad(w,`${bd.id}: missing showed no advice`));await page.waitForSelector('#twGo:not([disabled])')}
      if(await page.evaluate(()=>document.activeElement===document.body))bad(w,`${bd.id}: keyboard focus is lost after a miss`);
      if(bd.id==='c1a'){/* a short circuit, wire that runs out, sliding straight back, rubbing out and Clear all */
        const loop=['2,5','3,4','4,5'];await slide(loop);await page.click('#twGo');await page.waitForFunction(()=>/Short circuit/.test(document.querySelector('#grig .rmsg').textContent),null,{timeout:20000}).catch(()=>bad(w,'no short circuit warning'));await shot('#game','c1a-short');extra=1;want.c1a=3-0;
        const p=await spot([0,0]),q=await spot([0,2]);await page.mouse.move(...p);await page.mouse.down();await page.mouse.move(...q,{steps:4});if(!(await wires()).includes('0,1'))bad(w,'sliding laid no wire');await page.mouse.move(...p,{steps:4});await page.mouse.up();if((await wires()).includes('0,1'))bad(w,'sliding straight back didn’t take the wire up');
        await page.click('[data-t="rub"]');await slide(['3,4']);if((await wires()).length!==2)bad(w,'rubbing out didn’t work');await page.click('[data-t="draw"]');
        await tap(['0,1','0,3','0,5','6,1','6,3','6,5','1,0']);if((await wires()).length!==bd.wire||await left()!==0)bad(w,`the wire didn't stop at ${bd.wire}`);if(!/No wire left/.test(await page.locator('#grig .rmsg').textContent()))bad(w,'nothing says the wire has run out');
        /* a second finger is ignored, and Newt's advice stays while the child draws */
        await page.click('#twC');await page.click('#twGo');await page.waitForSelector('#grig .rmsg.oops');extra++;const adv=await page.locator('#grig .rmsg').textContent();
        const pt=async(t,id,p)=>{const [clientX,clientY]=await spot(p);await page.locator('#twB').dispatchEvent(t,{pointerId:id,clientX,clientY,bubbles:true})};await pt('pointerdown',5,[0,0]);await pt('pointerdown',6,[6,4]);await pt('pointermove',5,[0,2]);await pt('pointermove',6,[6,2]);await pt('pointermove',6,[4,2]);await pt('pointerup',6,[4,2]);await pt('pointerup',5,[0,2]);
        if((await wires()).join()!=='0,1')bad(w,`two fingers drew ${(await wires()).join(' ')}`);if(await page.locator('#grig .rmsg').textContent()!==adv)bad(w,'the advice went away while drawing');
        if((await page.locator('#tries').textContent()).replace(/\D/g,'')!=='3')bad(w,'drawing counted as a try');await page.click('#twC');if((await wires()).length||await left()!==bd.wire)bad(w,'Clear all left some wire')}
      if(c===0){await page.click('#useTok');if(!await page.locator('#hint .newtsays').count()||(await wires()).length!==3)bad(w,'the Spark Token laid no wire');if(await page.evaluate(()=>document.activeElement===document.body))bad(w,'keyboard focus is lost after the Spark Token');if(((await get(page,'tokens'))||{})[`phys.circuits.${L.n}`])bad(w,'the Spark Token wasn’t spent')}
      const have=await wires(),todo=bd.sol.filter(k=>!have.includes(k));
      if(c===1)await tap(todo);else if(c===2)await keys(bd,todo);else await slide(todo);
      const got=(await wires()).sort().join(' ');if(got!==[...bd.sol].sort().join(' '))bad(w,`${bd.id}: drew ${got}, not ${bd.sol.join(' ')}`);if(await left()!==bd.wire-bd.sol.length)bad(w,`${bd.id}: the wire count is wrong`);
      await page.click('#twGo');await page.waitForSelector('#gNext',{timeout:20000}).catch(()=>bad(w,`${bd.id}: the solution didn't win`));
      const tries=+(await page.locator('#tries').textContent()).replace(/\D/g,'');if(tries!==misses+extra+1)bad(w,`${bd.id}: counted ${tries} tries, not ${misses+extra+1}`);if(tries>2)want[bd.id]=2;
      await check(page,w,`game ${bd.id}`);await shot('#game',bd.id);
      for(const s of bd.sw){const b=page.locator(`[data-s="${s}"]`);await b.click();const stay=bd.houses.filter(h=>!bd.off[s].includes(h)),t=await page.locator('#twS').textContent();if(stay.length?!stay.every(h=>t.includes(h))||bd.off[s].some(h=>t.includes(h)):!/dark/.test(t))bad(w,`${bd.id}: after the win, switch ${s} gives "${t}"`);await b.click()}
      await page.click('#gNext')}
    await page.waitForSelector('#done:not([hidden])');
    const best=(await get(page,'circuits-best'))||{};for(const id in want)if(best[id]!==want[id])bad(w,`${id}: best is ${best[id]}, expected ${want[id]}`);
    await page.evaluate(()=>{location.hash='#'});await page.waitForSelector('#levels .lvl');
    const sum=Object.values(want).reduce((a,b)=>a+b),card=await page.locator(`#levels a.lvl[href="#${L.n}"] .stars`).textContent();if(!card.includes(`${sum} of 12`))bad(w,`level card shows "${card}", expected ${sum} of 12`);
    slow=false}
  await page.goto(HUB);await page.waitForSelector('#rooms .rm');if(!(await page.locator('#coach .btn').getAttribute('href').catch(()=>'')||'').startsWith('circuits/'))bad(v.name,'Coach\'s pick doesn’t point to Circuits after a missed "why"');
  if(!/of 48/.test(await page.locator('a.rm[href="circuits/index.html"] .stars').textContent()))bad(v.name,'the hub card shows no Circuits stars');
  await page.goto(CPAGE+'#free');await page.evaluate(()=>{window.__simFast=true});await page.waitForSelector('.freetabs');
  for(const k of ['gap','two','mat','bulbs']){await page.click(`.freetabs [data-k="${k}"]`);const seg=page.locator('#fbox .seg button[aria-pressed="false"]');if(await seg.count())await seg.first().click();
    await page.click('#fbox .rgo');await page.waitForFunction(()=>document.querySelector('#fbox .rmsg').textContent.trim(),null,{timeout:15000}).catch(()=>bad(v.name,`Circuits free lab ${k}: no result`));await check(page,v.name,`Circuits free lab ${k}`);await small(v.name,`Circuits free lab ${k}`)}
  errors.forEach(e=>bad(v.name,'script error: '+e));await ctx.close()}

/* ---------- ⚙️ Simple Machines ---------- */
async function machines(browser,v){console.log(`\n${v.name}: Simple Machines`);
  const ctx=await browser.newContext({viewport:{width:v.width,height:v.height},colorScheme:v.scheme,reducedMotion:v.motion,hasTouch:v.width<500});
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/net::ERR_FAILED|fonts/.test(m.text()))errors.push(m.text())});
  await page.goto(HUB);const pick=page.locator('.pf-ov .pf-tile, .pf-ov .pf-card').first();if(await pick.count()){await pick.click();await page.waitForTimeout(200)}
  if(await page.locator('#later .rm').count()===0&&await page.locator('#laterHead').isVisible())bad(v.name,'the hub shows an empty "Coming later"');
  const shot=async(sel,name)=>{if(process.env.SHOTS)await page.locator(sel).screenshot({path:`${process.env.SHOTS}/${v.width}-${name}.png`})};await check(page,v.name,'hub');await shot('main','hub');
  await page.click('a.rm[href="machines/index.html"]');await page.waitForSelector('#levels .lvl');await check(page,v.name,'Machines level list');await shot('body','list');
  const locked=await page.locator('#levels .lvl.off').count();if(locked!==3)bad(v.name,`Machines: ${locked} levels locked at the start, not 3`);
  const levels=await page.evaluate(()=>Machines.LEVELS.map(L=>({n:L.n,learn:L.learn,skill:L.skill,practice:L.practice.length,play:L.play.map(c=>({id:c.id,kinds:Object.keys(c.sets),tie:!!c.tie,start:c.start,best:Machines.best(c),over:Machines.wins(c).find(x=>!Machines.least(c,x))||null}))})));
  const cur=(fn,k)=>page.evaluate(([fn,k])=>{const it=Machines.LEVELS.find(l=>l.n===+location.hash.slice(1,2)).practice[k];return fn==='key'?Machines.outcome(it):it.why.opts[it.why.a]},[fn,k]);
  const small=async(w,where)=>{const n=await page.evaluate(()=>[...document.querySelectorAll('#stage button,#stage select,#stage input')].filter(b=>b.offsetParent&&(b.offsetHeight<44||b.offsetWidth<44)).map(b=>(b.textContent.trim()||b.className)+' '+b.offsetWidth+'×'+b.offsetHeight));if(n.length)bad(w,`${where}: tap targets under 44 px: ${n.join(', ')}`)};
  const focusLost=()=>page.evaluate(()=>document.activeElement===document.body);
  /* choose a setup, by mouse or keyboard */
  const choose=async(ch,c,keys)=>{const hit=async(d,val)=>{const b=page.locator(`#grig [data-d="${d}"][data-v="${val}"]`);if(await b.getAttribute('aria-pressed')==='true')return;if(keys){await b.focus();await page.keyboard.press('Enter');if(await focusLost())bad(v.name,`${ch.id}: keyboard focus is lost after choosing`)}else await b.click()};
    if(ch.kinds.length>1)await hit('m',c.kind);await hit('v',c.v);if(ch.tie)await hit('t',c.tie||'end')};
  const lift=async()=>{await page.click('#lfGo');await page.waitForFunction(()=>document.querySelector('#gNext')||(!document.querySelector('#lfGo').disabled&&document.querySelector('#grig .rmsg.oops')),null,{timeout:20000})};
  let slow=v.motion!=='reduce';
  for(const L of levels){const w=`${v.name}, Machines level ${L.n}`;console.log(`  level ${L.n}`);if(!slow)await page.evaluate(()=>{window.__simFast=true});
    for(const id of L.learn){await page.evaluate(h=>{location.hash=h},`#${L.n}-learn-${id}`);await page.waitForFunction(id=>document.querySelector('.ltabs [aria-current]')?.getAttribute('href').endsWith('-'+id),id);
      const go=page.locator('#lpic .rgo'),runs=async()=>{await go.click();await page.waitForFunction(()=>document.querySelector('#lpic .rmsg').textContent&&!document.querySelector('#lpic .rgo').disabled,null,{timeout:15000}).catch(()=>bad(w,`learn ${id}: ▶ never finished`));return page.locator('#lpic .rmsg').textContent()};
      if(await go.count()){const said=[await runs()],sel=page.locator('#lpic select'),btn=page.locator('#lpic .ctrls .seg button');
        if(await sel.count())for(const o of (await sel.locator('option').evaluateAll(l=>l.map(x=>x.value))).slice(1)){await sel.selectOption(o);said.push(await runs())}
        else{const n=await btn.count(),on=await btn.evaluateAll(l=>l.findIndex(b=>b.getAttribute('aria-pressed')==='true'));for(let k=0;k<n;k++)if(k!==on){await btn.nth(k).click();said.push(await runs())}}
        if(new Set(said).size!==said.length&&id!=='one')bad(w,`learn ${id}: two settings say the same thing`);await page.evaluate(()=>{window.__simFast=true})}
      await check(page,w,`learn ${id}`);await small(w,`learn ${id}`);await shot('#stage',`learn-${id}`)}
    if(slow)await page.evaluate(()=>{window.__simFast=false});
    const s0=+(await page.locator('[data-stars]').first().textContent());
    await page.evaluate(h=>{location.hash=h},`#${L.n}-practice`);
    for(let k=0;k<L.practice;k++){await page.waitForSelector('.exp .guess .gpick:not([disabled])');const key=await cur('key',k);await check(page,w,`experiment ${k+1}, before`);await shot('#stage',`x${L.n}${k+1}-before`);
      if(/metres? of rope/.test(await page.locator('.lanes').textContent()))bad(w,`experiment ${k+1}: the picture gives the answer away`);
      await page.locator(`.guess .gpick:not([data-id="${key}"])`).first().click();await page.click('#xTest');await page.waitForSelector('#xWhy:not([hidden]) .why',{timeout:20000});
      if(!await page.locator(`.guess .gpick.good[data-id="${key}"]`).count())bad(w,`experiment ${k+1}: the right prediction isn't marked`);
      if(await page.locator('.lane .lres:empty').count())bad(w,`experiment ${k+1}: a lane shows no result`);
      const right=await cur('why',k),whys=page.locator('.why'),all=(await whys.allTextContents()).map(t=>t.trim());
      await whys.nth(all.findIndex(t=>k===0?t!==right:t===right)).click();if(!await page.locator('.why.good').count())bad(w,`experiment ${k+1}: the right reason isn't marked`);
      await check(page,w,`experiment ${k+1}`);await shot('#stage',`x${L.n}${k+1}`);await page.click('#wNext')}
    await page.waitForSelector('#done:not([hidden])');
    const s1=+(await page.locator('[data-stars]').first().textContent());if(s1!==s0+1)bad(w,`finishing the experiments gave ${s1-s0} stars, not 1`);
    if(!((await get(page,'tokens'))||{})[`phys.machines.${L.n}`])bad(w,'no Spark Token after the experiments');
    if(!((await get(page,'machines-done'))||{})[L.n])bad(w,'the level isn’t saved as practised');
    if(!((await get(page,'miss'))||{})[L.skill])bad(w,'the missed "why" isn’t recorded');
    /* The game */
    await page.click('#done a[href$="-play"]');const want={};
    for(let c=0;c<L.play.length;c++){const ch=L.play[c];await page.waitForSelector('#lfGo');await small(w,ch.id);await check(page,w,`${ch.id}, before`);
      const misses=c===3?2:1;want[ch.id]=c===3?2:3; /* on the last round lift on the 3rd try, for 2 stars */
      for(let m=0;m<misses;m++){await lift();if(!await page.locator('#grig .rmsg.oops').count())bad(w,`${ch.id}: too weak a pull showed no advice`)}
      if(await focusLost())bad(w,`${ch.id}: keyboard focus is lost after a miss`);await shot('#game',`${ch.id}-miss`);
      if(c===0){/* at the best setup the token isn't spent, and its button comes back when the setup changes */
        await choose(ch,ch.best);await page.click('#useTok');if(!((await get(page,'tokens'))||{})[`phys.machines.${L.n}`])bad(w,'a Spark Token was spent at the best setup');await choose(ch,ch.start);if(await page.locator('#hint .newtsays').count()||!await page.locator('#useTok').count())bad(w,'old advice stays, or the Spark Token button is gone, after the setup changed');
        await page.click('#useTok');if(!await page.locator('#hint .newtsays').count())bad(w,'the Spark Token gave no help');if(await focusLost())bad(w,'keyboard focus is lost after the Spark Token');if(((await get(page,'tokens'))||{})[`phys.machines.${L.n}`])bad(w,'the Spark Token wasn’t spent')}
      let extra=0;
      if(ch.over){await choose(ch,ch.over,c%2);await lift();extra=1;if(!await page.locator('#gMore').count())bad(w,`${ch.id}: more rope than it needs still got the extra star`);
        const st=await page.locator('#gEnd [role="img"]').getAttribute('aria-label');if(st!==`${c===3?1:2} of 3 stars`)bad(w,`${ch.id}: lifting with too much rope gave ${st}`);
        await check(page,w,`${ch.id}, lifted`);await shot('#game',`${ch.id}-over`);await page.click('#gMore');if(await focusLost())bad(w,`${ch.id}: keyboard focus is lost after "Try for the extra star"`)}
      await choose(ch,ch.best,c%2===1);await lift();if(await page.locator('#gMore').count()||!await page.locator('#gNext').count())bad(w,`${ch.id}: the best setup didn't get the extra star`);
      const tries=+(await page.locator('#tries').textContent()).replace(/\D/g,'');if(tries!==misses+extra+1)bad(w,`${ch.id}: counted ${tries} tries, not ${misses+extra+1}`);
      await check(page,w,`game ${ch.id}`);await shot('#game',`${ch.id}-win`);await page.click('#gNext')}
    await page.waitForSelector('#done:not([hidden])');await shot('#stage',`done${L.n}`);
    const best=(await get(page,'machines-best'))||{};for(const id in want)if(best[id]!==want[id])bad(w,`${id}: best is ${best[id]}, expected ${want[id]}`);
    await page.evaluate(()=>{location.hash='#'});await page.waitForSelector('#levels .lvl');
    const card=await page.locator(`#levels a.lvl[href="#${L.n}"] .stars`).textContent();if(!card.includes('11 of 12'))bad(w,`level card shows "${card}", expected 11 of 12`);
    slow=false}
  await page.goto(HUB);await page.waitForSelector('#rooms .rm');if(!(await page.locator('#coach .btn').getAttribute('href').catch(()=>'')||'').startsWith('machines/'))bad(v.name,'Coach\'s pick doesn’t point to Simple Machines after a missed "why"');
  if(!/44 of 48/.test(await page.locator('a.rm[href="machines/index.html"] .stars').textContent()))bad(v.name,'the hub card doesn’t show 44 of 48 Machines stars');
  await page.goto(SPAGE+'#free');await page.evaluate(()=>{window.__simFast=true});await page.waitForSelector('.freetabs');
  for(const k of ['lever','pulley','ramp','wheel']){await page.click(`.freetabs [data-k="${k}"]`);await page.locator('#fbox .seg button[aria-pressed="false"]').last().click();await page.locator('#fbox [data-c="load"]').last().click();
    await page.click('#fbox .rgo');await page.waitForFunction(()=>document.querySelector('#fbox .rmsg').textContent.trim(),null,{timeout:15000}).catch(()=>bad(v.name,`Machines free lab ${k}: no result`));await check(page,v.name,`Machines free lab ${k}`);await small(v.name,`Machines free lab ${k}`);await shot('#stage',`free-${k}`)}
  errors.forEach(e=>bad(v.name,'script error: '+e));await ctx.close()}

(async()=>{const browser=await chromium.launch();try{for(const v of VIEWS){if(!ONLY||ONLY==='forces')await run(browser,v);if(!ONLY||ONLY==='magnets')await magnets(browser,v);if(!ONLY||ONLY==='light')await light(browser,v);if(!ONLY||ONLY==='circuits')await circuits(browser,v);if(!ONLY||ONLY==='machines')await machines(browser,v)}}catch(e){bad('run',e.message)}await browser.close();
  console.log(fails.length?`\n${fails.length} problem(s).`:'\nEverything played through.');process.exit(fails.length?1:0)})();

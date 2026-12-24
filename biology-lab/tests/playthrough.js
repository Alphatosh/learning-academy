/* Play-through check for 🦊 Habitats & Adaptations. Run from the repo root:
     node biology-lab/tests/playthrough.js
   Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium, or a global install).
   On a phone (390 px, light), a tablet (820 px, touch) and a computer (1100 px, dark, reduced motion), straight from the folder, it:
   - opens the Academy hub and checks it has a Biology Lab card, then opens the Biology Lab hub, picks the first player and
     checks the Habitats & Adaptations card and the four "Coming later" modules;
   - goes into Habitats & Adaptations and runs tests/play-core.js in the page: every level's Learn tabs, all 5 questions
     (the first one wrong on purpose), the star, the 🍃 Leaf Token, Coach's pick, every Habitat Hop and Beak Buffet round
     (spending the token, one wrong answer, then the right one), the stars saved and shown, and every Free lab tab;
   - and, on the level list, a Learn tab, a question, each game and the Free lab, that the page never scrolls sideways,
     every picture has a label, and there are no script errors.
   Exits with code 1 if anything fails. */
const path=require('path');
function load(){for(const p of ['playwright','/opt/node22/lib/node_modules/playwright'])try{return require(p)}catch(e){}
  try{return require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright')}catch(e){}
  console.log('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');process.exit(2)}
const {chromium}=load();
const ROOT=path.join(__dirname,'..'),ACADEMY='file://'+path.join(ROOT,'..','index.html'),HUB='file://'+path.join(ROOT,'index.html'),PAGE='file://'+path.join(ROOT,'habitats/index.html');
const fails=[];const bad=(w,m)=>{fails.push(`${w}: ${m}`);console.log('  ✗ '+m)};
const VIEWS=[{name:'phone 390px, light',width:390,height:844,scheme:'light',motion:'no-preference',touch:true},
  {name:'tablet 820px, touch',width:820,height:1180,scheme:'light',motion:'no-preference',touch:true},
  {name:'computer 1100px, dark, reduced motion',width:1100,height:800,scheme:'dark',motion:'reduce',touch:false}];

async function check(page,w,where){const r=await page.evaluate(()=>({side:document.documentElement.scrollWidth>innerWidth+1,
    nolabel:[...document.querySelectorAll('svg')].filter(s=>s.getAttribute('aria-hidden')!=='true'&&!s.closest('[aria-hidden="true"]')&&!s.getAttribute('aria-label')&&!s.closest('button,a')).length}));
  if(r.side)bad(w,`${where}: the page scrolls sideways`);if(r.nolabel)bad(w,`${where}: ${r.nolabel} picture(s) without a label`)}
async function hash(page,h,sel){await page.evaluate(h=>{location.hash=h},h);if(sel)await page.waitForSelector(sel)}

async function run(browser,v){console.log(`\n${v.name}`);
  const ctx=await browser.newContext({viewport:{width:v.width,height:v.height},colorScheme:v.scheme,reducedMotion:v.motion,hasTouch:v.touch});
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/net::ERR_FAILED|fonts/.test(m.text()))errors.push(m.text())});
  await page.goto(ACADEMY);if(!await page.locator('a.world[href="biology-lab/index.html"]').count())bad(v.name,'the Academy hub has no Biology Lab card');
  await page.goto(HUB);const pick=page.locator('.pf-ov .pf-tile, .pf-ov .pf-card').first();if(await pick.count()){await pick.click();await page.waitForTimeout(200)}
  await check(page,v.name,'Biology Lab hub');
  if(!await page.locator('a.rm[href="habitats/index.html"]').count())bad(v.name,'the hub has no Habitats & Adaptations card');
  if(await page.locator('#later .rm').count()!==4)bad(v.name,'the hub should show 4 modules coming later');
  await page.click('a.rm[href="habitats/index.html"]');await page.waitForSelector('#levels .lvl');await check(page,v.name,'level list');
  /* A look at each kind of screen before the fast run */
  await page.evaluate(()=>Academy.set('unlock',true));
  for(const [h,sel,where] of [['#1-learn-habitats','#lpic .hab','Learn: habitats'],['#2-learn-beaks','#lpic .rgo','Learn: beaks'],['#4-learn-generations','#lpic #pgo','Learn: generations'],
    ['#1-practice','#xbox .ask','a sort question'],['#2-practice','#xbox .lanes','an experiment'],['#1-play','#hopts .hopt','Habitat Hop'],['#3-play','#hcard .dial','Habitat Hop with the season dial'],
    ['#4-play','#game .beaks button','Beak Buffet with mixed food'],['#free','#fbox .rgo','Free lab']]){
    await hash(page,h,sel);await page.waitForTimeout(v.motion==='reduce'?50:300);await check(page,v.name,where)}
  if(v.touch){await hash(page,'#2-learn-beaks','#lpic .rgo');await page.tap('#lpic .rgo');await page.waitForSelector('#lpic .rmsg:not(:empty)',{timeout:8000}).catch(()=>bad(v.name,'tapping ▶ at full speed gave no result'))}
  await page.evaluate(()=>{Academy.set('unlock',false);location.hash='#'});await page.waitForTimeout(100);
  /* The full run, in the page */
  await page.addScriptTag({path:path.join(__dirname,'play-core.js')});
  const probs=await page.evaluate(()=>window.__bioPlay());probs.forEach(p=>bad(v.name,p));
  await check(page,v.name,'after the play-through');
  await page.goto(HUB);const stars=await page.locator('#rooms .rm .stars').first().textContent();if(!/★ 24 of 36/.test(stars))bad(v.name,`the hub card shows "${stars}", not ★ 24 of 36 game stars`);
  if(errors.length)bad(v.name,'script errors: '+errors.join(' | '));
  console.log(`  ${probs.length?probs.length+' problem(s)':'played every level'}`);
  await ctx.close()}

(async()=>{const browser=await chromium.launch();try{for(const v of VIEWS)await run(browser,v)}finally{await browser.close()}
  console.log(fails.length?`\n${fails.length} problem(s).`:'\nEverything passed.');process.exit(fails.length?1:0)})();

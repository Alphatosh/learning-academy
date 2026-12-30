/* Academy hub and grown-ups' page play-through. Run from the repo root:  node tests/academy.js
   Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium, or a global install;
   CHROME=<path> uses another Chrome). SHOTS=<folder> saves pictures.
   Checks, on a phone (390 px, touch), a tablet (820 px, touch) and a computer (1280 px, dark, keyboard):
   - a first visit asks "Who's playing?" once on the hub, and the worlds then don't ask again in that tab;
   - saves from before kid profiles (old shared keys) count for the first player on the hub, and still do after a
     world moves them into that player (nothing is lost or counted twice);
   - every player's stars from every world show on the hub, and "last played" appears once a room saves something;
   - the grown-ups' page shows how each player is doing, what to practise (only after 3 misses), what to try next, and their rooms;
   - "Reset this world" asks a grown-up first, then deletes one player's saves in one world and nothing else;
   - removing a player deletes their "last played" too;
   - the app manifest and its icons load, and every page links them with a path that works;
   - no page throws, scrolls sideways or loses the player. */
const path=require('path'),http=require('http'),fs=require('fs'),cp=require('child_process');
function load(){for(const p of['playwright','/opt/node22/lib/node_modules/playwright'])try{return require(p)}catch(e){}
  try{return require(cp.execSync('npm root -g').toString().trim()+'/playwright')}catch(e){}
  console.log('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');process.exit(2)}
const {chromium}=load(),ROOT=path.join(__dirname,'..'),SHOTS=process.env.SHOTS;
const fails=[];const bad=(w,m)=>{fails.push(`${w}: ${m}`);console.log('  ✗ '+m)};const ok=m=>console.log('  ✓ '+m);
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.json':'application/json'};
const server=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const VIEWS=[{name:'phone 390px',width:390,height:844,scheme:'light',touch:true},{name:'tablet 820px',width:820,height:1180,scheme:'light',touch:true},
  {name:'computer 1280px, dark',width:1280,height:800,scheme:'dark',touch:false}];

/* Every page, for the manifest check */
const pages=[];(function walk(d){for(const f of fs.readdirSync(d)){const p=path.join(d,f);if(['.git','node_modules','make','tests'].includes(f))continue;
  if(fs.statSync(p).isDirectory())walk(p);else if(f.endsWith('.html'))pages.push(path.relative(ROOT,p))}})(ROOT);

(async()=>{await new Promise(r=>server.listen(0,r));const BASE=`http://localhost:${server.address().port}/`;
console.log('\nManifest and icons');
{const m=JSON.parse(fs.readFileSync(path.join(ROOT,'manifest.webmanifest'),'utf8'));
  for(const k of['name','short_name','start_url','display','icons'])if(!m[k])bad('manifest',`no ${k}`);
  if(m.display!=='standalone')bad('manifest','display is not standalone');
  for(const i of m.icons){const f=path.join(ROOT,i.src);if(!fs.existsSync(f)){bad('manifest',`icon missing: ${i.src}`);continue}
    if(i.type==='image/png'){const b=fs.readFileSync(f),w=b.readUInt32BE(16),h=b.readUInt32BE(20);if(`${w}x${h}`!==i.sizes)bad('manifest',`${i.src} is ${w}x${h}, not ${i.sizes}`)}}
  if(!m.icons.some(i=>i.sizes==='192x192'))bad('manifest','no 192 px icon');if(!m.icons.some(i=>i.sizes==='512x512'&&i.purpose==='maskable'))bad('manifest','no maskable 512 px icon');
  let missing=0;for(const p of pages){const s=fs.readFileSync(path.join(ROOT,p),'utf8'),dir=path.dirname(path.join(ROOT,p));
    for(const[re,what]of[[/<link rel="manifest" href="([^"]+)"/,'manifest'],[/<link rel="apple-touch-icon" href="([^"]+)"/,'touch icon'],[/<link rel="icon" href="([^"]+)"/,'icon']]){
      const m2=s.match(re);if(!m2){bad('manifest',`${p} has no ${what} link`);missing++;continue}
      if(!fs.existsSync(path.join(dir,m2[1]))){bad('manifest',`${p}: ${what} link ${m2[1]} doesn't lead to a file`);missing++}}}
  if(!missing)ok(`manifest, ${m.icons.length} icons, and links on all ${pages.length} pages`)}

const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
for(const v of VIEWS){console.log('\n'+v.name);const W=v.name;
  const ctx=await browser.newContext({viewport:{width:v.width,height:v.height},colorScheme:v.scheme,hasTouch:v.touch,isMobile:v.touch&&v.width<500});
  await ctx.addInitScript(()=>{const fake={speaking:false,speak(){},cancel(){},getVoices:()=>[]};Object.defineProperty(window,'speechSynthesis',{value:fake,configurable:true});window.SpeechSynthesisUtterance=function(t){this.text=t}});
  const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(8000);
  const shot=async n=>{if(SHOTS){fs.mkdirSync(SHOTS,{recursive:true});await p.screenshot({path:path.join(SHOTS,`${v.width}-${n}.png`),fullPage:true})}};
  const press=async s=>{if(v.touch)await p.tap(s);else{await p.focus(s);await p.keyboard.press('Enter')}};
  const sideways=async w=>{const x=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);if(x>1)bad(W,`${w} scrolls sideways by ${x}px`)};
  const ls=(o)=>p.evaluate(o=>{localStorage.clear();sessionStorage.clear();for(const[k,v]of Object.entries(o))localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v))},o);

  /* 1. A brand-new device: the hub asks once, and a world doesn't ask again */
  await p.goto(BASE+'index.html');await ls({});await p.reload();
  if(!await p.isVisible('.pf-ov'))bad(W,'first visit: the hub did not ask who is playing');
  else{await press('.pf-tile[data-a=pick]');await p.waitForTimeout(150);
    if(await p.isVisible('.pf-ov'))bad(W,'picker still open after picking');
    const chip=await p.textContent('[data-player]');if(!/Fox/.test(chip))bad(W,`chip says "${chip}"`);
    await p.goto(BASE+'math-arcade/index.html');await p.waitForTimeout(150);
    if(await p.isVisible('.pf-ov'))bad(W,'the Math Arcade asked again after the hub');else ok('picked once on the hub; the Math Arcade used it')}
  await sideways('hub');
  /* 1b. With one player who has played before, a new visit picks them without asking */
  await p.evaluate(()=>sessionStorage.clear());await p.goto(BASE+'index.html');await p.waitForTimeout(150);
  if(await p.isVisible('.pf-ov'))bad(W,'one player: the hub asked again');else if(!await p.evaluate(()=>sessionStorage.getItem('academy-player')))bad(W,'one player: not picked');else ok('one player: picked without asking on a new visit');
  /* 1c. The grown-ups' page opened first on a brand-new device */
  await ls({});await p.goto(BASE+'grown-ups.html');await p.waitForTimeout(150);
  if(!/hasn’t played yet[\s\S]*Good first rooms/.test(await p.textContent('#view')))bad(W,'grown-ups\' page is empty on a brand-new device');else ok('grown-ups\' page works on a brand-new device');

  /* 2. Old saves: from before kid profiles, plus two players, one world already on profiles */
  const OLD={'arcade-stars':5,'music-stars':3,'academy-stars':2,'academy-read-best':{1:3},'music-miss':{'music.note.64':4},
    'academy-profiles':{v:1,list:[{id:'p1',avatar:'fox',name:''},{id:'p2',avatar:'owl',name:'Mia'}],current:'p2',next:3,adopted:{'code-':true}},
    'code-p2.stars':4,'code-p2.miss':{'code.path.2':2,'code.loop.1':1},'code-p2.tokens':{'code.path.1':1,'code.path.3':0},'code-p1.stars':1};
  await p.goto(BASE+'index.html');await ls(OLD);await p.evaluate(()=>sessionStorage.setItem('academy-player','p1'));await p.reload();await p.waitForTimeout(150);
  const tot=async()=>p.$$eval('.player',ps=>ps.map(x=>x.querySelector('.total').textContent.replace(/\D/g,'')));
  let t=await tot();if(t.join()!=='11,4')bad(W,`hub totals before moving old saves: ${t} (want Fox 11, Mia 4)`);else ok('old saves count for the first player on the hub (Fox 11, Mia 4)');
  const arcadeCard=await p.textContent('[data-world="arcade-"]');if(!/5 stars/.test(arcadeCard))bad(W,`Math Arcade card says "${arcadeCard}"`);
  await shot('hub-players');
  /* opening the worlds moves the old saves into the Fox; the hub must show the same numbers after */
  for(const w of['math-arcade/index.html','music-studio/index.html','reading-town/index.html']){await p.goto(BASE+w);await p.waitForTimeout(120)}
  const moved=await p.evaluate(()=>[localStorage.getItem('arcade-p1.stars'),localStorage.getItem('music-p1.stars'),localStorage.getItem('academy-p1.stars'),localStorage.getItem('arcade-stars')]);
  if(moved.slice(0,3).join()!=='5,3,2'||moved[3]!==null)bad(W,`old saves not moved into the Fox: ${moved}`);
  await p.goto(BASE+'index.html');await p.waitForTimeout(120);t=await tot();if(t.join()!=='11,4')bad(W,`hub totals after moving: ${t}`);else ok('after each world moved its old saves, the hub still shows Fox 11, Mia 4');

  /* 3. Last played: a room saves something for Mia, and the hub and grown-ups' page say so */
  await p.evaluate(()=>sessionStorage.setItem('academy-player','p2'));
  await p.goto(BASE+'code-quest/robot-path/index.html');await p.waitForTimeout(150);
  await p.evaluate(()=>{Academy.set('sound',false);Academy.set('path-best',{a:3})});
  const pl=await p.evaluate(()=>JSON.parse(localStorage.getItem('hub-p2.played')||'{}'));
  if(!pl['code-quest/robot-path/'])bad(W,`last played not noted: ${JSON.stringify(pl)}`);
  await p.goto(BASE+'index.html');await p.waitForTimeout(120);
  const mia=await p.textContent('.player:nth-child(2)');if(!/Last played today, in 🤖 Robot Path/.test(mia))bad(W,`Mia's card: "${mia.replace(/\s+/g,' ')}"`);else ok('a save in Robot Path shows as "last played today" on the hub');
  const fox=await p.textContent('.player:nth-child(1)');if(/Last played/.test(fox))bad(W,'the Fox shows a last played without playing');
  await sideways('hub with players');

  /* 4. Grown-ups' page */
  await press('a[href="grown-ups.html"]');await p.waitForURL(/grown-ups/);await p.waitForTimeout(120);
  const tabs=await p.$$eval('.tab',b=>b.map(x=>x.getAttribute('aria-selected')));if(tabs.join()!=='false,true')bad(W,`tabs ${tabs}: Mia (playing) should be shown first`);
  let view=(await p.textContent('#view')).replace(/\s+/g,' ');
  for(const want of['Mia is just getting started','No levels mastered yet','Nothing needs extra practice right now','Try next','Go, Bolt, go!','🤖 Robot Path last played today'])
    if(!view.includes(want))bad(W,`grown-ups' page for Mia lacks "${want}"`);
  if(/Missed/.test(view))bad(W,'a miss or two was brought up for Mia');
  await shot('grown-ups-mia');await sideways('grown-ups page');
  await press('#t-p1');view=(await p.textContent('#view')).replace(/\s+/g,' ');
  for(const want of['Getting started','Middle C, D, E','Missed 4 times, mostly reading E on the staff','Every subject'])if(!view.includes(want))bad(W,`grown-ups' page for Fox lacks "${want}"`);
  if(!fails.some(f=>f.startsWith(W)&&/grown-ups/.test(f)))ok('grown-ups\' page: a headline, more practice only after 3 misses, what to try next, rooms and dates');
  const pick=await p.evaluate(()=>sessionStorage.getItem('academy-player'));if(pick!=='p2')bad(W,'looking at the Fox on the grown-ups\' page changed who is playing');
  const link=await p.getAttribute('.practise a','href');if(!link||!fs.existsSync(path.join(ROOT,link.split('#')[0])))bad(W,`"Practise" link ${link} goes nowhere`);
  await shot('grown-ups-fox');

  /* 4b. Resetting one world for the Fox: only Music Studio's saves go, after the grown-up check */
  if(await p.isVisible('[data-reset="music"]'))bad(W,'the resets are not folded away');await press('#settings > summary');
  await press('[data-reset="music"]');await p.waitForSelector('.pf-gate');
  if(!/Reset Music Studio for Fox\?/.test(await p.textContent('.pf-ov h2')))bad(W,'the reset check does not name the world and the player');
  const [ra,rb]=(await p.textContent('.pf-gate label')).match(/(\d+) × (\d+)/).slice(1).map(Number);
  await p.fill('.pf-gate input',String(ra*rb));await press('.pf-gate button[type=submit]');await p.waitForTimeout(150);
  const rs=await p.evaluate(()=>['music-p1.stars','music-p1.miss','arcade-p1.stars','academy-p1.stars','code-p1.stars','code-p2.stars'].map(k=>localStorage.getItem(k)));
  if(rs[0]!==null||rs[1]!==null)bad(W,`resetting Music Studio left the Fox's saves: ${rs.slice(0,2)}`);
  if(rs.slice(2).join()!=='5,2,1,4')bad(W,`resetting Music Studio touched another world or player: ${rs.slice(2)}`);
  view=(await p.textContent('#view')).replace(/\s+/g,' ');if(/Middle C, D, E/.test(view))bad(W,'the Fox still shows Music Studio practice after the reset');
  if(!/Music Studio is reset for Fox/.test(await p.textContent('#said')))bad(W,'no message after resetting a world');
  else if(!fails.some(f=>f.startsWith(W)&&/reset/.test(f)))ok('"Reset this world" asks a grown-up, then deletes one world for one player only');
  await shot('grown-ups-reset');await sideways('grown-ups page after a reset');

  /* 5. Removing a player deletes their last played too */
  await p.evaluate(()=>Profiles.remove('p2'));const left=await p.evaluate(()=>Object.keys(localStorage).filter(k=>/p2\./.test(k)));
  if(left.length)bad(W,`removing Mia left ${left}`);else ok('removing a player deletes every save of theirs, last played included');
  if(errs.length)bad(W,'page errors: '+[...new Set(errs)].join(' | '));
  await ctx.close()}
await browser.close();server.close();
if(fails.length){console.log(`\n${fails.length} problem(s):\n`+fails.map(f=>'  - '+f).join('\n'));process.exit(1)}
console.log('\n✓ Academy hub and grown-ups\' page: no problems.')})();

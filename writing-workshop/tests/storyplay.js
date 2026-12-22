/* Play-through check for 📖 Make Your Own Story. Run from the repo root:  node writing-workshop/tests/storyplay.js
   Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium, or a global install).
   It opens story/index.html from a folder copy served by a tiny local server, on a phone (390 px, light, Rookies,
   real taps) and a computer (1100 px, dark, reduced motion, Pros, keyboard only), with the browser's voice and
   print replaced by recorders, and checks that:
   - the bench is locked until a Fix-It Bot game is done, then opens; the workshop hub card follows
   - the example story opens as a book, turns pages and is read aloud
   - a whole story can be made: 4 rows of picture cards (one by 🎲 Surprise me), then 5 pages. Rookies can't go on
     until a word card is tapped, the word fills the blank and the page is read aloud; going back keeps the words.
     Pros' box starts with the frame's words, the word bank adds words, and the checklist ticks follow the typing
     (a small first letter, a missing end mark, no describing word)
   - finishing gives exactly 1 ⭐, saves the story for this player only (another player doesn't see it), and the
     book shows every page, cover to The end., and reads the whole book aloud in order
   - a story with typed words is never read with an online voice: with only online voices nothing is spoken and a
     note says why; with a built-in voice every line uses it
   - Print calls the browser's print, and in print every page of the book is shown
   - a half-made story is kept after a reload (Carry on), and Delete my stories (after "No, keep them") removes the
     player's stories and the story being written
   - typed words never leave the page: no request carries them, and nothing is fetched except the page's own files
   - keyboard only works for the Pros' whole story, the page never scrolls sideways, and there are no script errors.
   Exits with code 1 if anything fails. */
const path=require('path'),http=require('http'),fs=require('fs');
function load(){for(const p of['playwright','/opt/node22/lib/node_modules/playwright'])try{return require(p)}catch(e){}
  try{return require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright')}catch(e){}
  console.log('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');process.exit(2)}
const {chromium}=load();
const ROOT=path.join(__dirname,'..','..'),S=require('../shared/writing.js').STORY;
const fails=[];const bad=(w,m)=>{fails.push(`${w}: ${m}`);console.log('  ✗ '+m)};
const VIEWS=[{name:'phone 390px, light, Rookies',width:390,height:844,scheme:'light',motion:'no-preference',band:'rookie'},
  {name:'computer 1100px, dark, reduced motion, Pros',width:1100,height:800,scheme:'dark',motion:'reduce',band:'pro'}];
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const server=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const SECRET='Zorblax';   /* a made-up word typed by the Pro: it must never leave the page */

/* the browser's voice and print, replaced by recorders. window.__voices picks which voices the device has. */
const STUB=()=>{window.__said=[];window.__prints=0;window.__voices=[{name:'Online Voice',lang:'en-US',localService:false}];
  const synth={speaking:false,getVoices:()=>window.__voices,cancel(){clearTimeout(window.__t)},
    speak(u){window.__said.push({text:u.text,voice:u.voice&&u.voice.name});window.__t=setTimeout(()=>u.onend&&u.onend(),15)},addEventListener(){}};
  Object.defineProperty(window,'speechSynthesis',{value:synth,configurable:true});
  window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};window.print=()=>{window.__prints++}};

(async()=>{await new Promise(r=>server.listen(0,r));const PORT=server.address().port,BASE=`http://localhost:${PORT}/writing-workshop/`;
const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
for(const v of VIEWS){console.log(`\n${v.name}`);const W=v.name,touch=v.width<500,pro=v.band==='pro';
  const ctx=await browser.newContext({viewport:{width:v.width,height:v.height},colorScheme:v.scheme,reducedMotion:v.motion,hasTouch:touch});
  const leaks=[],outside=[];
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  ctx.on('request',q=>{const u=q.url(),body=q.postData()||'';if(u.includes(SECRET)||body.includes(SECRET))leaks.push(u);
    if(!u.startsWith(`http://localhost:${PORT}/`)&&!/fonts\.(googleapis|gstatic)\.com/.test(u)&&!u.startsWith('data:'))outside.push(u)});
  await ctx.addInitScript(STUB);
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const go=async h=>{await p.goto(BASE+'story/index.html'+h);await p.waitForTimeout(250)};
  /* taps on the phone; the keyboard (focus + Enter) on the computer */
  const press=async sel=>{if(touch)return p.tap(sel);await p.focus(sel);await p.keyboard.press('Enter')};
  const sideways=async w=>{if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))bad(W,`${w}: the page scrolls sideways`)};
  const said=()=>p.evaluate(()=>window.__said.map(x=>x.text));
  const ls=()=>p.evaluate(()=>Object.entries(localStorage).filter(([k])=>/stor/.test(k)).map(([k,v])=>k+'='+v).join(' | '));

  /* ---- the lock ---- */
  await go('');await p.evaluate(()=>localStorage.clear());await go('');
  if(!(await p.isVisible('#shut')))bad(W,'the bench should be locked before any Fix-It Bot game');
  if(await p.$('#go a'))bad(W,'"Make a new story" shows before the bench is open');
  await go('#new');if(!(await p.isVisible('#vHome')))bad(W,'#new should not open while the bench is locked');
  await p.evaluate(b=>{Academy.set('fixit-best',{1:2});Academy.set('band',b)},v.band);await go('');
  if(await p.isVisible('#shut'))bad(W,'the bench is still locked after a Fix-It Bot game');

  /* ---- the example book ---- */
  await press('a[href="#example"]');await p.waitForTimeout(200);
  const ex=await p.$$('#book .bpage');if(ex.length!==7)bad(W,`the example book has ${ex.length} pages (7 wanted)`);
  if((await p.$$('#book .bpage.cur')).length!==1)bad(W,'the book should show one page at a time');
  await press('#bNext');if(!/Page 1 of 6/.test(await p.textContent('#bPos')))bad(W,'▶ did not turn to page 1');
  await press('#bPrev');await press('#bRead');await p.waitForTimeout(v.motion==='reduce'?2500:5000);
  {const s=await said(),picks={hero:'rafi',place:'woods',problem:'kite',ending:'owl'},want=S.pages(picks).map(g=>S.fill(g,picks,g.choices[0]));
    if(!want.every(t=>s.includes(t))||!s.includes('The end.'))bad(W,'Read my book did not read every page of the example')}
  await sideways('example book');

  /* ---- making a story ---- */
  await go('');await press('#go a[href="#new"]');await p.waitForTimeout(250);
  if(!(await p.isVisible('#vPick')))bad(W,'"Make a new story" did not open the hero cards');
  const PICK=pro?['tobi','pond','storm',null]:['rafi','woods','kite','owl'];   /* null: 🎲 Surprise me */
  for(let i=0;i<4;i++){await p.waitForSelector('#pCards .scard',{state:'visible'});
    if(!(await p.isVisible(`#pSteps a[href="#pick-${i}"][aria-current]`)))bad(W,`step ${i+1} is not marked as the current step`);
    if(PICK[i])await press(`#pCards .scard[data-id="${PICK[i]}"]`);else await press('#pRandom');
    await p.waitForTimeout(v.motion==='reduce'?450:850);await sideways(`pick ${i+1}`)}
  if(!(await p.isVisible('#vWrite')))bad(W,'after the 4th card the first page did not open');
  const picks=await p.evaluate(()=>Academy.get('story-draft').picks);
  if(!picks.ending)bad(W,'Surprise me did not pick an ending');
  const pgs=S.pages(picks),texts=[];
  const typed=['Once there was a brave turtle called Tobi. Tobi lived by a pond.','One day, a big storm came and the rain went everywhere.',
    'Tobi felt so cold and wet.','Then the sun came out. it was warm',`At last ${SECRET} the frog came to visit!`];
  for(let n=0;n<pgs.length;n++){const pg=pgs[n],w=`page ${n+1}`;await p.waitForSelector('#wCard .pnum',{state:'visible'});
    if(!(await p.isDisabled('#wNext'))&&n<pgs.length-1)bad(W,`${w}: Next is open before the page has words`);
    if(!pro){
      if(!(await said()).some(t=>t.includes(S.sayFrame(pg,picks))))bad(W,`${w}: the page was not read aloud with its blank`);
      const word=pg.choices[n%pg.choices.length];await press(`.swords .choice[data-w="${word}"]`);await p.waitForTimeout(150);
      if((await p.textContent('#sline .sblank'))!==word)bad(W,`${w}: the word card did not fill the blank`);
      const t=S.fill(pg,picks,word);if(!(await said()).includes(t))bad(W,`${w}: the finished sentence was not read aloud`);texts.push(t)}
    else{const start=S.start(pg,picks);
      if((await p.inputValue('#tx'))!==start)bad(W,`${w}: the box should start with "${start}"`);
      for(const a of ['spellcheck','autocorrect','autocapitalize'])if(!/false|off/.test(await p.getAttribute('#tx',a)||''))bad(W,`${w}: ${a} should be off`);
      if(n===0){/* the checklist follows the typing */
        await p.fill('#tx','once there was a turtle');await p.dispatchEvent('#tx','input');
        const li=await p.$$eval('#check li',e=>e.map(x=>x.classList.contains('ok')));
        if(li.join()!=='false,false,false')bad(W,`checklist for "once there was a turtle" ticked ${li}`);
        await p.fill('#tx','Once there was a turtle.');await p.dispatchEvent('#tx','input');
        if((await p.$$eval('#check li',e=>e.map(x=>x.classList.contains('ok')))).join()!=='true,true,false')bad(W,'checklist did not tick capital and end mark');
        /* the word bank adds a word at the cursor (keyboard: focus the chip, Enter) */
        await p.fill('#tx','Once there was a');await p.dispatchEvent('#tx','input');
        const chip=await p.$('#wbank .wb.hot');await chip.focus();await p.keyboard.press('Enter');
        if(!/^Once there was a brave $/.test(await p.inputValue('#tx'))&&!/^Once there was a \w+ $/.test(await p.inputValue('#tx')))bad(W,`the word bank did not add a word: "${await p.inputValue('#tx')}"`);
        if((await p.$$eval('#check li',e=>e.map(x=>x.classList.contains('ok'))))[2]!==true)bad(W,'checklist did not tick the describing word from the word bank')}
      await p.focus('#tx');await p.keyboard.press('ControlOrMeta+a');await p.keyboard.type(typed[n]);texts.push(typed[n])}
    if(await p.isDisabled('#wNext'))bad(W,`${w}: Next stays shut after the page has words`);
    await sideways(w);
    if(n===2){/* back and forward keeps the words */
      await press('#wBack');await p.waitForTimeout(150);
      const kept=pro?await p.inputValue('#tx'):await p.textContent('#sline');if(!kept.includes(pro?typed[1]:texts[1].replace(/\.$/,'').split(' ').pop()))bad(W,'going back lost page 2');
      await press('#wNext');await p.waitForTimeout(150)}
    if(n<pgs.length-1){await press('#wNext');await p.waitForTimeout(200)}}
  /* page 4 has "it was warm" with no capital and no end mark: the checklist says so, but the story can still be finished */
  if(pro){const cl=await p.$$eval('#check li',e=>e.map(x=>x.classList.contains('ok')));if(cl.join()!=='false,false,true')bad(W,`whole-story checklist ${cl}, wanted false,false,true`);
    if(!/page 4/.test(await p.textContent('#check')))bad(W,'the checklist does not say which page to look at')}
  const stars0=await p.evaluate(()=>Academy.get('stars',0));
  if(!/Make my book/.test(await p.textContent('#wNext')))bad(W,'the last page should offer "Make my book"');
  await press('#wNext');await p.waitForTimeout(400);
  if(!(await p.isVisible('#vBook'))||!(await p.isVisible('#bDone')))bad(W,'finishing did not show the book and "Your book is ready"');
  if(await p.evaluate(()=>Academy.get('stars',0))!==stars0+1)bad(W,'finishing a story did not give exactly 1 star');
  const saved=await p.evaluate(()=>Academy.get('stories',[]));
  if(saved.length!==1)bad(W,`${saved.length} stories saved (1 wanted)`);
  else{if(JSON.stringify(saved[0].texts)!==JSON.stringify(texts))bad(W,'the saved pages are not what was written');if(saved[0].typed!==pro)bad(W,'the story is not marked typed for Pros');}
  if(await p.evaluate(()=>Academy.get('story-draft',null))!==null)bad(W,'the draft was not cleared after finishing');
  const pagesOnScreen=await p.$$eval('#book .bpage .btext',e=>e.map(x=>x.textContent));
  if(JSON.stringify(pagesOnScreen)!==JSON.stringify([...texts,'The end.']))bad(W,'the book does not show every page in order');
  if(pro&&!(await p.$('#bCheck .scheck')))bad(W,"the Pros' book has no checklist");
  if(!pro&&await p.$('#bCheck .scheck'))bad(W,"a Rookie book should not show the checklist");
  /* reading aloud */
  await p.evaluate(()=>{window.__said=[]});await press('#bRead');await p.waitForTimeout(v.motion==='reduce'?2500:5000);
  if(!pro){const s=await said();if(JSON.stringify(s.slice(0,8))!==JSON.stringify([S.title(picks),...texts,'The end.']))bad(W,`Read my book read ${JSON.stringify(s)}`);
    if(!/Page 6 of 6|The last/.test(await p.textContent('#bPos'))&&!(await p.textContent('#bPos')).includes('6'))bad(W,'reading did not turn the pages to the end')}
  else{if((await said()).length)bad(W,'a typed story was read with an online voice');
    if(!(await p.isVisible('#voiceNote')))bad(W,'no note saying why a typed story is not read aloud');
    await p.evaluate(()=>{window.__voices=[{name:'Online Voice',lang:'en-US',localService:false},{name:'Device Voice',lang:'en-US',localService:true}];window.__said=[]});
    await press('#bRead');await p.waitForTimeout(2500);
    const s=await p.evaluate(()=>window.__said);if(s.length<7)bad(W,`with a built-in voice only ${s.length} lines were read`);
    if(s.some(x=>x.voice!=='Device Voice'))bad(W,'a typed story was read with a voice that is not built into the device')}
  /* sound off: a note instead of silence */
  await p.evaluate(()=>Academy.set('sound',false));await press('#bRead');
  if(!/sound is off/i.test(await p.textContent('#voiceNote'))||!(await p.isVisible('#voiceNote')))bad(W,'with the sound off, Read my book gives no note');
  await p.evaluate(()=>Academy.set('sound',true));
  /* printing */
  await press('#bPrint');if(await p.evaluate(()=>window.__prints)!==1)bad(W,'Print did not call the browser print');
  await p.emulateMedia({media:'print'});
  const shown=await p.$$eval('#book .bpage',e=>e.filter(x=>getComputedStyle(x).display!=='none').length);
  if(shown!==7)bad(W,`in print ${shown} of 7 book pages show`);
  if(await p.isVisible('.topbar'))bad(W,'the top bar is printed');
  await p.emulateMedia({media:'screen'});await sideways('book');

  /* ---- the shelf, the hub, another player ---- */
  await go('');const shelf=await p.$$('#shelf .sbook');if(shelf.length!==1)bad(W,`the shelf shows ${shelf.length} stories`);
  await press('#shelf .sbook');await p.waitForTimeout(200);if((await p.$$('#book .bpage')).length!==7)bad(W,'a saved story did not open as a book');
  if(await p.isVisible('#bDone'))bad(W,'"Your book is ready" shows again when opening a saved story');
  await p.goto(BASE+'index.html');await p.waitForTimeout(300);
  if(!(await p.$('a.rm[href="story/index.html"]:not(.shut)')))bad(W,'the workshop hub does not show Make Your Own Story as open');
  if(!/1 story made/.test(await p.textContent('a.rm[href="story/index.html"]')))bad(W,'the hub card does not count the story');
  await sideways('hub');
  await p.evaluate(()=>{const q=Profiles.add('owl','Second');Profiles.select(q.id)});await go('');
  if((await p.$$('#shelf .sbook')).length)bad(W,"another player can see this player's story");
  await p.evaluate(()=>Profiles.select(Profiles.list()[0].id));await go('');

  /* ---- a half-made story is kept; Delete my stories ---- */
  await press('#go a[href="#new"]');await p.waitForTimeout(250);await press('#pCards .scard[data-id="nina"]');await p.waitForTimeout(900);
  await press('#pCards .scard[data-id="farm"]');await p.waitForTimeout(900);
  await go('');if(!(await p.$('#go a[href="#continue"]')))bad(W,'no "Carry on with my story" after leaving half-way');
  else{await press('#go a[href="#continue"]');await p.waitForTimeout(250);if(!/pick-2/.test(p.url()))bad(W,`Carry on went to ${p.url().split('#')[1]}, not the problem cards`)}
  /* a story being written isn't wiped by "new" without asking (found in review) */
  await go('');if(await p.$('#go a[href="#new"]'))bad(W,'"Make a new story" shows while a story is being written');
  await press('#newBtn');if(!(await p.isVisible('#newYes')))bad(W,'"Start a new story" did not ask first');
  await press('#newNo');await p.waitForTimeout(250);if(!/pick-2/.test(p.url()))bad(W,'"No, carry on with it" did not go back to the story');
  await go('#new');if(!(await p.isVisible('#newYes')))bad(W,'#new did not ask while a story is being written');
  if(!(await p.evaluate(()=>Academy.get('story-draft').picks.hero)))bad(W,'#new wiped the story being written');
  await press('#newYes');await p.waitForTimeout(250);
  if(!/pick-0/.test(p.url())||Object.keys(await p.evaluate(()=>Academy.get('story-draft').picks)).length)bad(W,'"Yes, start a new one" did not start afresh');
  /* the story keeps the band it was started in; a Pro's typed pages follow a new hero */
  for(const id of ['mimi','hill','bird','party']){await press(`#pCards .scard[data-id="${id}"]`);await p.waitForTimeout(v.motion==='reduce'?450:850)}
  if(pro){await p.focus('#tx');await p.keyboard.press('ControlOrMeta+a');await p.keyboard.type('Once there was a sad hen called Mimi. Mimi lived on a hill.');
    await go('#pick-0');await press('#pCards .scard[data-id="bodo"]');await p.waitForTimeout(450);
    const t=await p.evaluate(()=>Academy.get('story-draft').typed.begin);
    if(t!=='Once there was a sad bear called Bodo. Bodo lived on a hill.')bad(W,`after picking a new hero page 1 says "${t}"`)}
  await p.evaluate(b=>Academy.set('band',b),pro?'rookie':'pro');await go('');await go('#write-0');
  if(!(await p.$(pro?'#tx':'.swords .choice')))bad(W,'switching Rookies/Pros changed the story being written');
  if(!/started as/.test(await p.textContent('#wCard')))bad(W,'no note that the story carries on in the band it was started in');
  await p.evaluate(b=>Academy.set('band',b),v.band);
  await go('');await press('#delAsk');if(!(await p.isVisible('#delYes')))bad(W,'Delete my stories did not ask first');
  await press('#delNo');if((await p.$$('#shelf .sbook')).length!==1)bad(W,'"No, keep them" deleted something');
  await press('#delAsk');await press('#delYes');await p.waitForTimeout(150);
  if((await p.$$('#shelf .sbook')).length)bad(W,'Delete my stories left stories on the shelf');
  if(await p.evaluate(()=>Academy.get('stories',[]).length||Academy.get('story-draft',null)))bad(W,'Delete my stories left saved stories or the draft');
  const left=await ls();if(left.includes(SECRET)||(left.match(/"texts"/)&&!left.includes('p2')))bad(W,`saved story text is still in this browser: ${left.slice(0,200)}`);
  if(await p.$('#go a[href="#continue"]'))bad(W,'"Carry on" still shows after deleting');
  if(await p.isVisible('#delYes'))bad(W,'the delete question is still open');

  /* ---- privacy and errors ---- */
  if(leaks.length)bad(W,`typed words were sent: ${leaks.join(' ')}`);
  if(outside.length)bad(W,`the page fetched from outside: ${[...new Set(outside)].join(' ')}`);
  if(errs.length)bad(W,'script errors: '+errs.join(' | '));
  if(!fails.some(f=>f.startsWith(W)))console.log('  ✓ locked, example, picked, wrote 5 pages, book, read aloud, sound off, printed, shelf, hub, players, carry on, new story asks, band kept, delete');
  await ctx.close()}
/* a browser that won't keep stories (storage full or blocked): the story still works and the page says so */
{const W='storage failing';console.log('\n'+W);
  const ctx=await browser.newContext({viewport:{width:390,height:844}});await ctx.route(/fonts/,r=>r.abort());await ctx.addInitScript(STUB);
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(BASE+'story/index.html');await p.evaluate(()=>{localStorage.clear();Academy.set('unlock',true)});
  await p.addInitScript(()=>{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(/stor/.test(k))throw new DOMException('full','QuotaExceededError');return set.call(this,k,v)}});
  await p.goto(BASE+'story/index.html?blocked#new');await p.waitForTimeout(250);   /* ?blocked: a real reload, so the stub loads */
  for(const id of ['rafi','woods','kite','owl']){await p.click(`#pCards .scard[data-id="${id}"]`);await p.waitForTimeout(900)}
  if(!/write-0/.test(p.url()))bad(W,`picking cards got stuck at ${p.url().split('#')[1]}`);
  for(let n=0;n<5;n++){await p.click('.swords .choice');await p.click('#wNext');await p.waitForTimeout(300)}
  if(!(await p.isVisible('#vBook'))||(await p.$$('#book .bpage')).length!==7)bad(W,'the book was not made');
  await p.click('#vBook a[href="#"]');await p.waitForTimeout(200);
  if(!(await p.isVisible('#noSave')))bad(W,'no note that this browser is not keeping stories');
  if((await p.$$('#shelf .sbook')).length!==1)bad(W,'the story is not on the shelf for this visit');
  if(errs.length)bad(W,'script errors: '+errs.join(' | '));
  if(!fails.some(f=>f.startsWith(W)))console.log('  ✓ picked, wrote, made the book and showed the note without saving');
  await ctx.close()}
await browser.close();server.close();
if(fails.length){console.log(`\n✗ ${fails.length} problem(s)`);process.exit(1)}
console.log('\n✓ Make Your Own Story play-through: no problems.')})().catch(e=>{console.log(e);process.exit(1)});

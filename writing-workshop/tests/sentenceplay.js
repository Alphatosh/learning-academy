/* Play-through check for 🧩 Sentence Builder. Run from the repo root:  node writing-workshop/tests/sentenceplay.js
   Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium, or a global install).
   It opens sentence/index.html from a folder copy served by a tiny local server, on a phone (390 px, light, Rookies)
   and a computer (1100 px, dark, reduced motion, Pros), and checks that:
   - the bench is locked until a Trace a Letter game is done, then opens
   - Learn's "Your turn" and "Watch one being built" work
   - every level's Practice (5) and Word Train (8) can be finished, getting one question wrong twice so the answer is
     shown, ending with stars, the Train Ticket given and then spent, and the best stars saved
   - tiles can be dragged onto slots, words swapped by tapping, and a whole sentence built with only the keyboard
   - the page never scrolls sideways, every picture has a label, and there are no script errors.
   Exits with code 1 if anything fails. */
const path=require('path'),http=require('http'),fs=require('fs');
function load(){for(const p of['playwright','/opt/node22/lib/node_modules/playwright'])try{return require(p)}catch(e){}
  try{return require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright')}catch(e){}
  console.log('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');process.exit(2)}
const {chromium}=load();
const ROOT=path.join(__dirname,'..','..'),SB=require('../shared/writing.js').SENTENCE;
const fails=[];const bad=(w,m)=>{fails.push(`${w}: ${m}`);console.log('  ✗ '+m)};
const VIEWS=[{name:'phone 390px, light, Rookies',width:390,height:844,scheme:'light',motion:'no-preference',band:'rookie'},
  {name:'computer 1100px, dark, reduced motion, Pros',width:1100,height:800,scheme:'dark',motion:'reduce',band:'pro'}];
const ALL=SB.LEVELS.filter(l=>l.n<7).flatMap(l=>l.list);
/* a tiny static server, so localStorage is shared between pages */
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const server=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});

(async()=>{await new Promise(r=>server.listen(0,r));const BASE=`http://localhost:${server.address().port}/writing-workshop/`;
const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
for(const v of VIEWS){console.log(`\n${v.name}`);const W=v.name;
  const ctx=await browser.newContext({viewport:{width:v.width,height:v.height},colorScheme:v.scheme,reducedMotion:v.motion,hasTouch:v.width<500});
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const go=async h=>{await p.goto(BASE+'sentence/index.html'+h);await p.waitForTimeout(250)};
  await go('');await p.evaluate(()=>{localStorage.clear()});await go('');
  if(!(await p.isVisible('#shut')))bad(W,'the bench should be locked before any Trace a Letter game');
  if(await p.$('#levels a.lvl'))bad(W,'a level is open before any Trace a Letter game');
  await p.evaluate(b=>{Academy.set('trace-best',{1:1});Academy.set('band',b)},v.band);await go('');
  if(await p.isVisible('#shut'))bad(W,'the bench is still locked after a Trace a Letter game');
  if((await p.$$('#levels a.lvl')).length!==1)bad(W,'only level 1 should be open at first');
  const sideways=async w=>{if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))bad(W,`${w}: the page scrolls sideways`)};
  const unlabelled=async w=>{const n=await p.$$eval('.sbpic',es=>es.filter(e=>!e.getAttribute('aria-label')).length);if(n)bad(W,`${w}: a picture has no label`)};

  /* answer the question showing in #qBox. wrong=true: get it wrong twice (or once for a missing word) */
  async function solve(w,wrong,list){await p.waitForSelector('#qBox .bbox .sb, #qBox .mchoices',{state:'visible',timeout:6000});await unlabelled(w);
    if(await p.$('#qBox .mchoices')){const lab=await p.$eval('#qBox .line',e=>e.getAttribute('aria-label'));
      const m=SB.LEVELS[6].missing.find(x=>x.s.replace('_','blank')===lab);if(!m){bad(w,'unknown missing-word question '+lab);return}
      for(const b of await p.$$('#qBox .choice'))if(((await b.textContent())===m.a)!==!!wrong){await b.click();break}
      if(wrong){await p.click('#qBox [data-next]')}return 'miss'}
    /* which sentence is it? the one whose tiles these are (and whose picture this is) */
    const fix=!(await p.isVisible('#qBox .tray')),pic=await p.$eval('#qBox .sbpic',e=>e.textContent);
    const tl=(await p.$$eval(fix?'#qBox .slot[data-s]':'#qBox .tray .tile',e=>e.map(x=>x.textContent))).sort().join(' ');
    const it=(list||ALL).find(x=>x.pic===pic&&[...SB.words(x.s),...(!fix&&v.band==='pro'&&x.x?[x.x]:[])].sort().join(' ')===tl);
    if(!it){bad(w,'unknown sentence for tiles '+tl);return}
    const ws=SB.words(it.s),m=SB.markOf(it.s);
    if(fix){if(wrong){for(let t=0;t<2;t++){await p.click('#qBox [data-check]');await p.waitForTimeout(150)}
        if(!(await p.$('#qBox [data-next]')))bad(w,'no Next after two wrong fixes');else await p.click('#qBox [data-next]');return 'fix'}
      for(let k=0;k<4;k++){const cur=await p.$$eval('#qBox .line .slot[data-s]',es=>es.map(e=>e.textContent));const i=cur.findIndex((x,j)=>x!==ws[j]);if(i<0)break;
        const j=cur.findIndex((x,jj)=>jj>i&&x===ws[i]&&cur[jj]!==ws[jj]);await p.click(`#qBox [data-s="${i}"]`);await p.click(`#qBox [data-s="${j}"]`)}
      await p.click('#qBox [data-check]');return 'fix'}
    if(wrong){for(let t=0;t<2;t++){while(await p.$$eval('#qBox .slot.empty[data-s]',e=>e.length)>0){const tl=await p.$$('#qBox .tray .tile:not(.used)');await tl[tl.length-1].click()}
        if(!(await p.$eval('#qBox [data-mark]',e=>e.textContent)))await p.click(`#qBox .mk[data-m="${m==='.'?'?':'.'}"]`);
        await p.click('#qBox [data-check]');await p.waitForTimeout(150);const nx=await p.$('#qBox [data-next]');if(nx){await nx.click();return 'build'}}
      bad(w,'no Next after two wrong tries');return}
    for(const word of ws){for(const tl of await p.$$('#qBox .tray .tile:not(.used)'))if((await tl.textContent())===word){await tl.click();break}}
    await p.click(`#qBox .mk[data-m="${m}"]`);await p.click('#qBox [data-check]');return 'build'}
  const waitNext=async()=>{await p.waitForTimeout(v.motion==='reduce'?1700:1700)};

  /* Learn */
  await go('#1');await sideways('learn');await p.click('#watch');await p.waitForTimeout(3500);
  if(await p.$$eval('#watchBox .slot.full',e=>e.length)!==SB.parts(SB.LEVELS[0].learn[0]).length)bad(W,'Watch did not build the whole example');
  await solve('learn your turn',false,SB.LEVELS[0].list);await p.waitForTimeout(800);if(!(await p.$('#another')))bad(W,'no "Try another" after Your turn');

  /* drag, swap by tapping, keyboard only */
  {const box='#qBox';await p.click('#another');await p.waitForTimeout(200);
   const t=await p.$(`${box} .tray .tile`),s=await p.$(`${box} [data-s="1"]`);const a=await t.boundingBox(),b=await s.boundingBox(),word=await t.textContent();
   await p.mouse.move(a.x+a.width/2,a.y+a.height/2);await p.mouse.down();await p.mouse.move(a.x+30,a.y+20,{steps:4});await p.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:8});await p.mouse.up();await p.waitForTimeout(100);
   if(await p.$eval(`${box} [data-s="1"]`,e=>e.textContent)!==word)bad(W,'dragging a tile onto space 2 did not place it');
   if(await p.$('.tile.ghost'))bad(W,'the dragged tile was left on screen');
   /* on the phone: drag a word along the sentence with a real finger (touch events) */
   if(v.width<500){const t3=await p.$(`${box} .tray .tile:not(.used)`);const w3=await t3.textContent();await t3.click();   /* goes in space 1 */
     const s0=await (await p.$(`${box} [data-s="0"]`)).boundingBox(),s2=await (await p.$(`${box} [data-s="2"]`)).boundingBox();
     const cdp=await ctx.newCDPSession(p),tp=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
     const x0=s0.x+s0.width/2,y0=s0.y+s0.height/2,x1=s2.x+s2.width/2,y1=s2.y+s2.height/2;await tp('touchStart',x0,y0);
     for(let k=1;k<=10;k++)await tp('touchMove',x0+(x1-x0)*k/10,y0+(y1-y0)*k/10);await tp('touchEnd');await p.waitForTimeout(150);
     if(await p.$eval(`${box} [data-s="2"]`,e=>e.textContent)!==w3)bad(W,'dragging a word along the sentence with a finger did not move it');
     /* put things back: words in spaces 1 and 3 go back to the tray */
     for(const i of [2,0])if(await p.$eval(`${box} [data-s="${i}"]`,e=>e.textContent)){await p.click(`${box} [data-s="${i}"]`);await p.click(`${box} [data-s="${i}"]`)}
     const t4=await p.$(`${box} .tray .tile:not(.used)`);const w4=await t4.textContent();await t4.click();await t4.click().catch(()=>{});
     await p.click(`${box} [data-s="0"]`);await p.click(`${box} [data-s="0"]`);
     /* re-place the dragged word into space 2 by tapping the empty space then the tile */
     await p.click(`${box} [data-s="1"]`);for(const tl of await p.$$(`${box} .tray .tile:not(.used)`))if((await tl.textContent())===word){await tl.click();break}}
   const t2=await p.$(`${box} .tray .tile:not(.used)`);const w2=await t2.textContent();await t2.click();
   await p.click(`${box} [data-s="0"]`);await p.click(`${box} [data-s="1"]`);
   const now=await p.$$eval(`${box} .slot[data-s]`,e=>e.map(x=>x.textContent));if(now[0]!==word||now[1]!==w2)bad(W,`tapping two words did not swap them (${now})`);
   await p.click(`${box} [data-s="0"]`);await p.click(`${box} [data-s="0"]`);if(await p.$eval(`${box} [data-s="0"]`,e=>e.textContent))bad(W,'tapping a picked-up word again did not send it back');
   /* keyboard: clear, then Tab to tiles and press Enter in the right order */
   await p.click(`${box} [data-s="1"]`);await p.click(`${box} [data-s="1"]`);
   const see=(await p.$eval(`${box} .sbpic`,e=>e.getAttribute('aria-label'))).replace('Picture: ','');const it=ALL.find(x=>x.see===see&&SB.LEVELS[0].list.includes(x));
   for(const word of SB.words(it.s)){let ok=false;await p.focus(`${box} .tray .tile:not(.used)`);
     for(let k=0;k<8&&!ok;k++){if(await p.evaluate(()=>document.activeElement.textContent)===word){await p.keyboard.press('Enter');ok=true}else await p.keyboard.press('Tab')}
     if(!ok)bad(W,`keyboard could not reach the tile "${word}"`)}
   await p.focus(`${box} .mk[data-m="."]`);await p.keyboard.press('Enter');await p.focus(`${box} [data-check]`);await p.keyboard.press('Enter');await p.waitForTimeout(300);
   if(!(await p.$(`${box} .line.good`)))bad(W,'a sentence built with the keyboard was not accepted')}

  for(const L of SB.LEVELS){const w=`level ${L.n}`;await p.evaluate(()=>Academy.set('unlock',true));
    await go(`#${L.n}-practice`);let starsBefore=await p.evaluate(()=>Academy.get('stars',0));
    for(let q=0;q<5;q++){await solve(`${w} practice`,q===1,L.list);await waitNext()}
    if(!(await p.isVisible('#done')))bad(w,'practice did not finish');
    if(await p.evaluate(()=>Academy.get('stars',0))!==starsBefore+1)bad(w,'practice did not give 1 star');
    if(!(await p.evaluate(n=>Academy.tokens()['write.ticket.'+n],L.n)))bad(w,'no Train Ticket after practice');
    if(!(await p.evaluate(n=>(Academy.get('miss',{})['write.sentence.'+n]||0)===0,L.n)))bad(w,'misses not cleared after 4 of 5');
    await sideways(w+' practice');
    await go(`#${L.n}-play`);if(await p.$$eval('#train i.on',e=>e.length)!==2)bad(w,'the Train Ticket did not start with 2 carriages');
    let k=0;while(!(await p.isVisible('#done'))&&k<12){await solve(`${w} game`,k===1,L.list);await p.waitForTimeout(2300);k++}
    if(!(await p.isVisible('#done'))){bad(w,'the Word Train did not finish');continue}
    if(k!==6)bad(w,`the Word Train took ${k} sentences (6 expected with the ticket)`);
    const best=await p.evaluate(n=>Academy.get('sentence-best',{})[n],L.n);if(best!==3)bad(w,`best stars ${best}, expected 3 (one miss)`);
    if(await p.evaluate(n=>Academy.tokens()['write.ticket.'+n],L.n))bad(w,'the Train Ticket was not spent');
    if(!(await p.evaluate(n=>(Academy.get('miss',{})['write.sentence.'+n]||0)===1,L.n)))bad(w,'the game miss was not counted');
    if(!(await p.$('#done a[href="#"], #done a[href="../index.html"]')))bad(w,'no way back from the finish screen');
    console.log(`  ✓ level ${L.n}: practice and Word Train finished`)}
  await go('');if(!(await p.$('#pick .btn')))bad(W,"no coach's pick after misses");
  await p.goto(BASE+'index.html');await p.waitForTimeout(300);
  if(!(await p.$('a.rm[href="sentence/index.html"]:not(.shut)')))bad(W,'the workshop hub does not show Sentence Builder as open');
  if(errs.length)bad(W,'script errors: '+errs.join(' | '));
  await ctx.close()}
await browser.close();server.close();
if(fails.length){console.log(`\n✗ ${fails.length} problem(s)`);process.exit(1)}
console.log('\n✓ Sentence Builder play-through: no problems.')})().catch(e=>{console.log(e);process.exit(1)});

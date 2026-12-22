/* Python Path play-through. Run from the repo root:  node code-quest/tests/pyplay.js   (about 6 minutes)
   Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium, or a global install) and python3.
   Pyodide itself isn't downloaded: a stand-in for the CDN serves dummy files (so the progress bar is seen) and a tiny
   loadPyodide() whose runPython() sends the code to python3 on this computer, which runs python/kidpy.py just as
   Pyodide would. So everything on the page is real except where Python runs.
   It plays on a phone (390 px, light) and a computer (1100 px, dark, reduced motion): the download bar, Learn (watch,
   an error explained, compare), practice puzzles typed into the code box (a bug to fix, a mistake with its line lit,
   Next only after the level's idea), a Code challenge with stars saved, the Snake Hint and Show me, drawings, and
   what happens when Python can't load (Try again). Fails on any script error or a page that scrolls sideways. */
const path=require('path'),http=require('http'),fs=require('fs'),cp=require('child_process');
function load(){for(const p of['playwright','/opt/node22/lib/node_modules/playwright'])try{return require(p)}catch(e){}
  try{return require(cp.execSync('npm root -g').toString().trim()+'/playwright')}catch(e){}
  console.log('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');process.exit(2)}
const {chromium}=load();
const ROOT=path.join(__dirname,'..','..'),LV=require('../python/puzzles.js');
const fails=[];const bad=(w,m)=>{fails.push(`${w}: ${m}`);console.log('  ✗ '+m)};

/* python3 that keeps its variables between calls, like Pyodide's runPython */
const PY=`import sys, json
sys.dont_write_bytecode = True
g = {'__name__': '__main__'}
for line in sys.stdin:
    code = json.loads(line)
    try:
        try:
            v = eval(compile(code, '<page>', 'eval'), g)
        except SyntaxError:
            exec(compile(code, '<page>', 'exec'), g); v = None
        out = {'v': v}
    except BaseException as e:
        out = {'e': repr(e)}
    sys.stdout.write(json.dumps(out) + '\\n'); sys.stdout.flush()
`;
const py=cp.spawn('python3',['-I','-u','-c',PY]);let pyBuf='',pyWait=[];
py.stdout.on('data',d=>{pyBuf+=d;let i;while((i=pyBuf.indexOf('\n'))>=0){const l=pyBuf.slice(0,i);pyBuf=pyBuf.slice(i+1);pyWait.shift()(l)}});
const runPy=code=>new Promise(r=>{pyWait.push(r);py.stdin.write(JSON.stringify(code)+'\n')});

const MOCK=`window.loadPyodide=async function(o){await new Promise(r=>setTimeout(r,200));
  return{runPython(code){const x=new XMLHttpRequest();x.open('POST','/__py',false);x.send(code);const o=JSON.parse(x.responseText);
    if(o.e)throw new Error('PythonError: '+o.e);return o.v}}};`;
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const server=http.createServer((q,r)=>{
  if(q.url==='/__py'){let b='';q.on('data',d=>b+=d);q.on('end',async()=>{const out=await runPy(b);r.writeHead(200,{'content-type':'application/json'});r.end(out)});return}
  const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0].split('#')[0]));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});

async function cdn(ctx,mode){await ctx.unroute(/cdn\.jsdelivr\.net/).catch(()=>{});
  await ctx.route(/cdn\.jsdelivr\.net/,async r=>{if(mode==='down')return r.abort('internetdisconnected');
    const u=r.request().url();if(u.endsWith('/pyodide.js'))return r.fulfill({status:200,contentType:'text/javascript',body:MOCK,headers:{'access-control-allow-origin':'*'}});
    await new Promise(z=>setTimeout(z,300));return r.fulfill({status:200,body:Buffer.alloc(u.endsWith('.wasm')?3e6:4e5),headers:{'access-control-allow-origin':'*'}})})}

const VIEWS=[{name:'phone 390px, light',width:390,height:844,scheme:'light',motion:'no-preference'},
  {name:'computer 1100px, dark, reduced motion',width:1100,height:800,scheme:'dark',motion:'reduce'}];
(async()=>{await new Promise(r=>server.listen(0,r));const BASE=`http://localhost:${server.address().port}/code-quest/python/index.html`;
const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
for(const v of VIEWS){console.log(`\n${v.name}`);const W=v.name,touch=v.width<500;
  const ctx=await browser.newContext({viewport:{width:v.width,height:v.height},colorScheme:v.scheme,reducedMotion:v.motion,hasTouch:touch});
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await cdn(ctx,'up');
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.dismiss());
  const go=async h=>{await p.goto(BASE+h);await p.waitForTimeout(300)};
  const press=async sel=>touch?p.tap(sel):p.click(sel);
  const sideways=async w=>{if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))bad(W,`${w}: the page scrolls sideways`)};
  await go('');await p.evaluate(()=>{localStorage.clear();Academy.set('unlock',true)});await go('');
  if((await p.$$('#levels a.lvl')).length!==6)bad(W,'the level list should show 6 levels');
  await sideways('level list');

  /* Learn: the download bar, a demo that works before Python is ready, Python's error explained */
  await go('#1-learn-hello');
  if(!(await p.isVisible('#pyBar')))bad(W,'no download bar while Python loads');
  const seen=await p.waitForFunction(()=>/Getting Python ready… \d+%/.test(document.querySelector('#pyBar').textContent),null,{timeout:5000}).then(()=>1,()=>0);
  if(!seen)bad(W,'the bar does not show a percentage');
  await press('#lgo');await p.waitForSelector('#lmsg.good',{timeout:15000}).catch(()=>bad(W,'Learn demo did not reach the charger'));
  await p.waitForFunction(()=>PyLoad.ready,null,{timeout:20000}).catch(()=>bad(W,'Python never got ready'));
  await go('#1-learn-oops');await press('#lgo');await p.waitForSelector('#lerr h3',{timeout:15000}).catch(()=>bad(W,'oops tab shows no explanation'));
  const ot=await p.textContent('#lerr');if(!/Line 3/.test(ot)||!/bolt\.forward\(\)/.test(ot))bad(W,'oops explanation should name line 3 and bolt.forward(): '+ot);
  if(!(await p.$('#lr .cl.err[data-l="3"]')))bad(W,'oops tab does not light line 3');
  await go('#2-learn-indent');for(const j of[0,1]){await press(`[data-j="${j}"]`);await p.waitForSelector(`#o${j}.${j===1?'won':'lost'}`,{timeout:20000}).catch(()=>bad(W,`compare program ${'AB'[j]} gave the wrong result`))}
  await sideways('Learn');

  /* Typing into the code box */
  const type=async src=>{await p.evaluate(s=>{const t=document.querySelector('#ed textarea');t.value=s;t.dispatchEvent(new Event('input'))},src)};
  const run=async()=>{await press('#run');await p.waitForFunction(()=>document.querySelector('#run').textContent.includes('Run')&&(document.querySelector('#msg').textContent||document.querySelector('#err').textContent),null,{timeout:30000})};

  /* Practice level 1: the first puzzle typed key by key (Enter keeps the indent), a bug to fix, a mistake explained */
  await go('#1-practice');
  if(!touch){await p.click('#ed textarea');await p.keyboard.press('Control+End');await p.keyboard.type('bolt.forward()\nbolt.forward()\nbolt.forward()');}
  else await type(LV[0].practice[0].sol);
  await run();if(!(await p.isVisible('#nextRow')))bad(W,'P1-1 typed answer did not solve it: '+await p.textContent('#msg'));
  await press('#next');await type(LV[0].practice[1].sol);await run();await press('#next');
  await run();/* P1-3 starts with Bolt.forward() */
  const e3=await p.textContent('#err');if(!/small letters|capital/i.test(e3))bad(W,'P1-3 start should explain capital letters: '+e3);
  if(!(await p.$('.gut i.err[data-l="4"]')))bad(W,'P1-3: line 4 is not lit as the mistake');
  const want=['🐢 Watch again','🔎 Which line?','🤖 Show me'];
  for(const w of want){await p.waitForFunction(t=>{const h=document.querySelector('#hint');return h&&h.textContent===t&&document.querySelector('#run').textContent.includes('Run')},w,{timeout:30000}).catch(()=>bad(W,'help ladder: expected '+w));
    await press('#hint');if(w.includes('Which')){await p.waitForTimeout(200);if(!/Line 4|line 4/.test(await p.textContent('#msg')))bad(W,'Which line? should point at line 4: '+await p.textContent('#msg'))}}
  await p.waitForSelector('#copy',{timeout:5000}).catch(()=>bad(W,'Show me did not appear'));
  await p.waitForFunction(()=>/Now you try/.test(document.querySelector('#msg').textContent),null,{timeout:20000}).catch(()=>bad(W,'Show me did not finish'));
  await press('#copy');await run();if(!(await p.isVisible('#nextRow')))bad(W,'P1-3: Show me’s code did not solve it');
  await sideways('practice');

  /* A loop that never ends is explained within a few steps, not after hundreds */
  await type('import bolt\nwhile True:\n    bolt.left()\n');const t0=Date.now();await run();
  if(!/very long time/.test(await p.textContent('#err')))bad(W,'an endless loop should be explained: '+await p.textContent('#err'));
  if(Date.now()-t0>15000)bad(W,'an endless loop took '+Math.round((Date.now()-t0)/1000)+' s to explain');

  /* Level 2: Next needs a for loop */
  await go('#2-practice');await type('import bolt\n'+'bolt.forward()\n'.repeat(5));await run();
  if(await p.isVisible('#nextRow'))bad(W,'P2-1 opened Next without a for loop');
  if(!/for loop/.test(await p.textContent('#msg')))bad(W,'P2-1 should ask for a for loop');
  await type(LV[1].practice[0].sol);await run();if(!(await p.isVisible('#nextRow')))bad(W,'P2-1 with a loop did not open Next');
  if(!/\(2 lines of code\)/.test(await p.textContent('#len')))bad(W,'the line count should say 2 lines: '+await p.textContent('#len'));
  await go('#2-practice');for(let i=0;i<5;i++){const s=LV[1].practice[i];await type(s.sol);await run();if(!(await p.isVisible('#nextRow'))){bad(W,s.id+' sol did not solve it');break}await press('#next')}
  await p.waitForTimeout(400);if(!/practice|⭐|star/i.test(await p.textContent('#game')))bad(W,'finishing practice shows no result');

  /* Code challenge level 3 with stars, a Snake Hint (from practice) */
  await p.evaluate(()=>Academy.set('tokens',Object.assign(Academy.get('tokens',{}),{'code.python.3':1})));await go('#3-play');
  await p.waitForSelector('#tok',{timeout:3000}).catch(()=>0);
  const P=LV[2].play;await type('import bolt\nbolt.forward()\nbolt.forward()\n');await run();
  if(await p.$('#tok')){await press('#tok');const v=await p.inputValue('#ed textarea');if(!v.startsWith('import bolt\nfor i in range(10):'))bad(W,'Snake Hint did not put in the start of the answer: '+JSON.stringify(v));
    if(v.trim()===P[0].sol.trim())bad(W,'Snake Hint gave the whole answer')}else bad(W,'no Snake Hint button with a token');
  for(let i=0;i<3;i++){await type(P[i].sol);await run();const s=await p.textContent('#pstars').catch(()=>'');if(s!=='★★★')bad(W,`${P[i].id}: expected 3 stars, got ${s}`);await press('#next')}
  await p.waitForTimeout(500);const best=await p.evaluate(()=>Academy.get('python-best',{}));if(best['P3-p1']!==3)bad(W,'stars not saved: '+JSON.stringify(best));

  /* Drawings: a turtle puzzle with the wrong turn, then right; a variables level; a function never used */
  await go('#4-practice');await type('import turtle\nturtle.forward(3)\nturtle.left(90)\nturtle.forward(2)\n');await run();
  if(!/isn’t in the picture/.test(await p.textContent('#msg')))bad(W,'T4-1 wrong turn: '+await p.textContent('#msg'));
  await type(LV[3].practice[0].sol);await run();if(!(await p.isVisible('#nextRow')))bad(W,'T4-1 sol did not draw it');
  await go('#5-practice');await press('#next').catch(()=>0);await run();/* T5-1 start: size 2 */
  if(await p.isVisible('#nextRow'))bad(W,'T5-1 start code solved it');await type(LV[4].practice[0].sol);await run();if(!(await p.isVisible('#nextRow')))bad(W,'T5-1 sol did not draw it');
  await go('#6-learn-call');await press('[data-j="0"]');await p.waitForSelector('#o0.lost',{timeout:15000}).catch(()=>bad(W,'a def never called should not draw the picture'));
  await go('#6-play');await type(LV[5].play[0].sol);await run();if(!(await p.isVisible('#nextRow')))bad(W,'T6-p1 sol did not draw it');
  await type('import turtle\nturtle.forward(sise)\n');await run();if(!/Line 2/.test(await p.textContent('#err')))bad(W,'a NameError should name line 2');
  await p.waitForTimeout(600);if(!/\(1 line of code\)/.test(await p.textContent('#len')))bad(W,'the line count did not follow the new code: '+await p.textContent('#len'));
  await sideways('drawing');
  if(!touch)await p.screenshot({path:'/tmp/pyplay-computer.png'});else await p.screenshot({path:'/tmp/pyplay-phone.png'});

  /* Python can't load */
  const ctx2=await browser.newContext({viewport:{width:v.width,height:v.height},colorScheme:v.scheme});await ctx2.route(/fonts\./,r=>r.abort());await cdn(ctx2,'down');
  const p2=await ctx2.newPage();p2.on('pageerror',e=>errs.push(e.message));await p2.goto(BASE+'#1-practice');
  await p2.waitForSelector('#pyBar.failed',{timeout:20000}).catch(()=>bad(W,'no message when Python cannot load'));
  if(!(await p2.$('#pyRetry')))bad(W,'no Try again button');
  await p2.click('#run');if(!/couldn’t load/.test(await p2.textContent('#msg')))bad(W,'▶ Run should say Python couldn’t load: '+await p2.textContent('#msg'));
  await cdn(ctx2,'up');await p2.click('#pyRetry');await p2.waitForFunction(()=>PyLoad.ready,null,{timeout:20000}).catch(()=>bad(W,'Try again did not load Python'));
  await ctx2.close();
  if(errs.length)bad(W,'script errors: '+[...new Set(errs)].join(' | '));
  await ctx.close()}
await browser.close();server.close();py.kill();
if(fails.length){console.log(`\n${fails.length} problem${fails.length>1?'s':''}`);process.exit(1)}
console.log('\nNo problems.')})().catch(e=>{console.error(e);process.exit(1)});

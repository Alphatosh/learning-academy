/* Inside a Computer play-through. Run from the repo root:  node code-quest/tests/insideplay.js
   Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium, or a global install).
   Plays every Learn tab, Practice (some right, some wrong) and Signal Run on a phone (390 px, light, taps) and a computer
   (1100 px, dark, reduced motion, keyboard only for the parts). Checks that clues and reasons are on the screen on a phone, that focus is never lost, stars, the Flashlight, the coach's pick, saving,
   that only improvements add stars, that the hub lists the room, and that no page scrolls sideways or throws. */
const path=require('path'),http=require('http'),fs=require('fs'),cp=require('child_process');
function load(){for(const p of['playwright','/opt/node22/lib/node_modules/playwright'])try{return require(p)}catch(e){}
  try{return require(cp.execSync('npm root -g').toString().trim()+'/playwright')}catch(e){}
  console.log('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');process.exit(2)}
const {chromium}=load(),I=require('../inside/parts.js'),ROOT=path.join(__dirname,'..','..'),SHOTS=process.env.SHOTS;
const fails=[];const bad=(w,m)=>{fails.push(`${w}: ${m}`);console.log('  ✗ '+m)};
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const server=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const VIEWS=[{name:'phone 390px, light',width:390,height:844,scheme:'light',motion:'no-preference'},{name:'computer 1100px, dark, reduced motion, keyboard',width:1100,height:800,scheme:'dark',motion:'reduce'}];
(async()=>{await new Promise(r=>server.listen(0,r));const HUB=`http://localhost:${server.address().port}/code-quest/index.html`,BASE=HUB.replace('index.html','inside/index.html');
const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
for(const v of VIEWS){console.log('\n'+v.name);const W=v.name,touch=v.width<500;
  const ctx=await browser.newContext({viewport:{width:v.width,height:v.height},colorScheme:v.scheme,reducedMotion:v.motion,hasTouch:touch});await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(8000);
  const go=async h=>{await p.goto('about:blank');await p.goto(BASE+h);await p.waitForTimeout(150)};
  const press=async s=>touch?p.tap(s):p.click(s);
  const part=async k=>{const s=`#stage [data-part="${k}"]`;if(touch)await p.tap(s);else{await p.focus(s);await p.keyboard.press('Enter')}};
  const text=s=>p.textContent(s),wait=(f,a,m)=>p.waitForFunction(f,a,{timeout:15000}).then(()=>1,()=>{bad(W,m);return 0});
  const focused=async w=>{if(await p.evaluate(()=>document.activeElement===document.body||!document.activeElement))bad(W,'focus lost '+w)};
  const seen=async(sel,w)=>{if(!touch)return;await p.waitForTimeout(450);const r=await p.evaluate(s=>{const b=document.querySelector(s).getBoundingClientRect(),c=document.querySelector('#pcx').getBoundingClientRect();return[b.top,b.bottom,c.top,c.bottom]},sel);
    if(r[1]>v.height+1||r[0]<0||(r[0]<r[3]-1&&r[1]>r[2]))bad(W,`${w}: ${sel} is out of sight (${r.map(Math.round)})`)};
  let shot=0;const look=async w=>{if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))bad(W,w+': the page scrolls sideways');
    const small=await p.evaluate(()=>[...document.querySelectorAll('#stage button,#stage a.btn,#stage .part')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(e=>[e.textContent.trim().slice(0,20),e.getBoundingClientRect()]).filter(([,r])=>r.width<43.5||r.height<43.5).map(([t])=>t));
    if(small.length)bad(W,w+': too small to tap: '+small.join(' | '));
    if(SHOTS)await p.screenshot({path:`${SHOTS}/${touch?'phone':'computer'}-${String(++shot).padStart(2,'0')}-${w.replace(/\W+/g,'-')}.png`,fullPage:true})};

  await go('');await p.evaluate(()=>localStorage.clear());await go('');
  if((await p.$$('#levels a.lvl')).length!==1)bad(W,'only level 1 should be open at first');await look('levels');

  for(const L of I.LEVELS){
    /* Learn */
    for(const t of L.learn){await go(`#${L.n}-learn-${t.id}`);
      if(t.kind==='explore'){for(const k of t.only||L.parts){await part(k);if(!(await text('#info')).includes(I.PARTS[k].does))bad(W,`explore ${k} says the wrong thing`)}if(!/You found all/.test(await text('#cnt')))bad(W,t.id+': not all found')}
      if(t.kind==='keys'){await press('[data-k="C"]');await wait(()=>document.querySelector('[data-part=screen] .ct').textContent==='C',null,'the C never got to the screen');
        await p.waitForTimeout(100);await p.keyboard.press('q');await wait(()=>document.querySelector('[data-part=screen] .ct').textContent==='Q',null,'a real key press did nothing')}
      if(t.kind==='inout')for(const d of['in','out']){await press(`[data-io=${d}]`);const lit=await p.$$eval('.part.hint',e=>e.map(x=>x.dataset.part).sort().join());if(lit!==L.parts.filter(k=>I.PARTS[k].kind===d).sort().join())bad(W,d+' lit '+lit)}
      if(t.kind==='lab'){const slot=()=>p.$$eval('[data-part=memory] .ct,[data-part=storage] .ct',e=>e.map(x=>x.textContent||'-').join(''));
        for(const [a,want] of [['draw','⭐-'],['power','--'],['power','--'],['draw','⭐-'],['save','⭐⭐'],['power','-⭐'],['power','-⭐'],['open','⭐⭐']]){await press(`[data-a=${a}]`);if(await slot()!==want)bad(W,`lab ${a}: ${await slot()} not ${want}`)}}
      if(t.kind==='watch'){await press('#lw');await p.waitForFunction(()=>/shows your A/.test(document.querySelector('#msg').textContent),null,{timeout:30000}).catch(()=>bad(W,'the watch trip never ended'));await p.waitForTimeout(3000);if(!touch)await focused('after Watch')}
      if(t.kind==='clues'){for(const r of I.evidence(t.fault))await press(`[data-t=${r.id}]`);if(!(await text('#msg')).includes(`That leaves ${I.the(t.fault)}`))bad(W,'clues: '+await text('#msg'))}
      if(t.kind==='case'){await part('screen');if(!/Run a test first/.test(await text('#msg')))bad(W,'tapping before any test');
        if(await p.getAttribute('#stage [data-part=memory]','aria-disabled')!=='true')bad(W,'memory should not be a suspect');await press('[data-t=type]');await part('screen');if(!/too\. Run another/.test(await text('#msg')))bad(W,'one clue should not be enough: '+await text('#msg'));
        await press('[data-t=beep]');await part('screen');if(!/Case solved/.test(await text('#msg')))bad(W,'try case not solved')}
      await look(`L${L.n} learn ${t.id}`)}

    /* Practice: first question wrong, the rest right */
    await go(`#${L.n}-practice`);
    for(let i=0;i<5;i++){const ask=await text('.ask'),rs=await p.$$eval('div.test',e=>e.map(x=>({id:x.dataset.t,ok:x.classList.contains('yes')})));
      const x=rs.length?{a:I.suspects(rs)[0]}:L.practice.find(q=>q.q===ask);if(!x){bad(W,'unknown question '+ask);break}
      const pickQ=!!(await p.$('#qp')),wrong=pickQ?['in','out','memory','storage'].find(k=>k!==x.a&&L.practice.some(q=>q.of&&q.of.includes(k)&&q.of.includes(x.a))):L.parts.find(k=>k!==x.a),a=i===0?wrong:x.a;
      if(i===0)await look(`L${L.n} practice`);
      if(pickQ)await press(`[data-v=${a}]`);else await part(a);
      const good=await p.$$eval('.choice.good,.part.good',e=>e.map(z=>z.dataset.v||z.dataset.part).join());if(good!==x.a)bad(W,`${ask} showed ${good} as right`);
      if(i===0!==/Not quite/.test(await text('#fb')))bad(W,`${ask}: feedback ${await text('#fb')}`);if(i===0)await look(`L${L.n} practice wrong`);
      await press('#next');await focused('after Next')}
    if(!/4 of 5/.test(await text('#done')))bad(W,'practice result: '+await text('#done'));if(!/Flashlight/.test(await text('#done')))bad(W,'no Flashlight earned');

    /* Signal Run, twice: slips and a Flashlight, then a clean run */
    const solve=async(t,slip)=>{if(L.n<4){for(let k=0;k<t.hops.length;k++){const a=t.hops[k].a;await p.waitForFunction(q=>document.querySelector('#ask').textContent===q&&!document.querySelector('.pc').classList.contains('still'),t.hops[k].ask,{timeout:15000}).catch(()=>bad(W,`${t.id} stop ${k+1} never came`));
          const tok=await p.$('#tok');if(tok&&slip&&k===0){await press('#tok');if(!(await p.$(`[data-part=${a}].hint`)))bad(W,'the Flashlight lit the wrong stop')}
          await part(slip&&k===1?L.parts.find(z=>z!==a):a);if(slip&&k===1&&t.hops[2]){await p.waitForFunction(()=>/^Not /.test(document.querySelector('#msg').textContent));await seen('#msg',t.id);await seen('#ask',t.id)}
          if(t.hops[k].show){await p.waitForFunction(z=>document.querySelector('[data-part=screen] .ct').textContent===z,t.hops[k].show,{timeout:5000}).catch(()=>bad(W,t.id+': the screen never showed '+t.hops[k].show))}}
        await wait(()=>!document.querySelector('#nextRow').hidden,null,t.id+' never finished')}
      else{const no=I.SUSPECTS.find(k=>k!==t.fault&&I.TESTS.some(z=>I.works(t.fault,z)&&I.needs(z).has(k)));if(slip&&await p.$('#tok')){await press('#tok');if(await p.$(`.part.fine[data-part=${t.fault}]`))bad(W,'the Flashlight cleared the broken part')}
        for(const z of I.TESTS)await press(`[data-t=${z.id}]`);if(slip){await part(no);if(!/^Not /.test(await text('#msg')))bad(W,'wrong part: '+await text('#msg'));await press('#know')}
        await look(`L4 ${t.id}${slip?' slip':''}`);await part(t.fault);if(!/Case solved/.test(await text('#msg')))bad(W,t.id+' not solved: '+await text('#msg'))}
      const s=await text('#pstars');if(s!==(slip?'★★☆':'★★★'))bad(W,`${t.id}: ${s}`)};
    const total=()=>p.evaluate(()=>Academy.get('stars',0));
    for(const [slip,add] of [[true,6],[false,3],[false,0]]){if(!slip&&add===0&&L.n>1)continue;const before=await total();await go(`#${L.n}-play`);
      for(let k=0;k<3;k++){await solve(L.play[k],slip);if(k===0&&slip)await look(`L${L.n} play done`);await press('#next')}
      await p.waitForSelector('#done:not([hidden])');if(await total()-before!==add)bad(W,`L${L.n} run added ${await total()-before} stars, not ${add}`)}
    await look(`L${L.n} result`)}

  /* Coach, saving, hub */
  await p.evaluate(()=>{Academy.miss('code.inside.3');Academy.miss('code.inside.3')});await go('');
  if(!/Memory and storage/.test(await text('#pick')))bad(W,'coach: '+await text('#pick'));if((await p.$$eval('#levels .stars',e=>e.map(x=>x.textContent).join()))!=='★ 9 / 9,★ 9 / 9,★ 9 / 9,★ 9 / 9')bad(W,'stars on the level list');
  await p.evaluate(()=>sessionStorage.setItem('academy-player','p1'));await p.goto(HUB);await p.waitForTimeout(300);const card=await p.textContent('a.rm[href="inside/index.html"]').catch(()=>'');
  if(!/36 of 36/.test(card))bad(W,'hub card: '+card);if(!/Memory and storage/.test(await text('#coach')))bad(W,'hub coach');if(/Inside a Computer/.test(await text('#later')))bad(W,'still under Coming later');
  /* Three wrong picks: told the answer, with only tests that are on the list, for 1 star */
  await go('#4-play');await press('[data-t=type]');for(const k of['keyboard','screen','processor'])await part(k);
  if(!/It’s the speaker/.test(await text('#msg'))||await text('#pstars')!=='★☆☆')bad(W,'three wrong picks: '+await text('#msg'));
  for(const m of(await text('#msg')).match(/“[^”]+”/g)||[])if(!(await p.$$eval('.test.yes,.test.no',e=>e.map(x=>x.textContent).join())).includes(m.slice(1,-1)))bad(W,'names a test that was not run: '+m);
  /* Leaving in the middle of a trip */
  await go('#1-play');await part('keyboard');await p.evaluate(()=>{location.hash='#2'});await p.waitForTimeout(1500);
  if(errs.length)bad(W,'script errors: '+[...new Set(errs)].join(' | '));await ctx.close()}
await browser.close();server.close();console.log(fails.length?`\n${fails.length} problem(s):\n${fails.join('\n')}`:'\nNo problems.');process.exit(fails.length?1:0)})();

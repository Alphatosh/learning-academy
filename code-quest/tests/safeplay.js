/* Safe Online play-through. Run from the repo root:  node code-quest/tests/safeplay.js
   Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium, or a global install). SHOTS=<folder> saves pictures.
   Plays every Learn tab, Practice (first one wrong, the rest right) and Story time on a phone (390 px, light, taps) and a computer
   (1100 px, dark, reduced motion, keyboard only). Checks the right answer and its reason are always shown, that they are on the screen on a phone,
   that focus is never lost, what is read aloud, stars, the Shield, the coach's pick, saving, that only improvements add stars, that the hub
   lists the room, that there is nothing to type in, and that no page scrolls sideways, has tiny buttons or throws. */
const path=require('path'),http=require('http'),fs=require('fs'),cp=require('child_process');
function load(){for(const p of['playwright','/opt/node22/lib/node_modules/playwright'])try{return require(p)}catch(e){}
  try{return require(cp.execSync('npm root -g').toString().trim()+'/playwright')}catch(e){}
  console.log('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');process.exit(2)}
const {chromium}=load(),S=require('../safe/stories.js'),ROOT=path.join(__dirname,'..','..'),SHOTS=process.env.SHOTS;
const fails=[];const bad=(w,m)=>{fails.push(`${w}: ${m}`);console.log('  ✗ '+m)};
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const server=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const VIEWS=[{name:'phone 390px, light',width:390,height:844,scheme:'light',motion:'no-preference'},{name:'computer 1100px, dark, reduced motion, keyboard',width:1100,height:800,scheme:'dark',motion:'reduce'}];
(async()=>{await new Promise(r=>server.listen(0,r));const HUB=`http://localhost:${server.address().port}/code-quest/index.html`,BASE=HUB.replace('index.html','safe/index.html');
const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
for(const v of VIEWS){console.log('\n'+v.name);const W=v.name,touch=v.width<500;
  const ctx=await browser.newContext({viewport:{width:v.width,height:v.height},colorScheme:v.scheme,reducedMotion:v.motion,hasTouch:touch});await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  /* Remember what is read aloud (a pretend voice: the test browser may have none, and then the pages don't speak) */
  await ctx.addInitScript(()=>{window.__said=[];const fake={speaking:false,speak:u=>window.__said.push(u.text),cancel(){},getVoices:()=>[{name:'Test voice',lang:'en-CA',localService:true}]};
    Object.defineProperty(window,'speechSynthesis',{value:fake,configurable:true});window.SpeechSynthesisUtterance=function(t){this.text=t}});
  const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(8000);
  const go=async h=>{await p.goto('about:blank');await p.goto(BASE+h);await p.waitForTimeout(100)};
  const press=async s=>{if(touch)await p.tap(s);else{await p.focus(s);await p.keyboard.press('Enter')}};
  const text=s=>p.textContent(s),said=()=>p.evaluate(()=>window.__said[window.__said.length-1]||'');
  const focused=async w=>{if(await p.evaluate(()=>document.activeElement===document.body||!document.activeElement))bad(W,'focus lost '+w)};
  const seen=async(sel,w)=>{if(!touch)return;await p.waitForTimeout(400);const [a,b]=await p.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.top,r.bottom]},sel);if(a<-1||b>v.height+1)bad(W,`${w}: ${sel} is out of sight (${Math.round(a)} to ${Math.round(b)})`)};
  let shot=0;const look=async w=>{if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))bad(W,w+': the page scrolls sideways');
    if((await p.$$('main input,main textarea,main [contenteditable]')).length)bad(W,w+': there is a box to type in');
    const small=await p.evaluate(()=>[...document.querySelectorAll('main button,main a.btn')].filter(e=>e.getClientRects().length).map(e=>[e.textContent.trim().slice(0,20),e.getBoundingClientRect()]).filter(([,r])=>r.width<43.5||r.height<43.5).map(([t])=>t));
    if(small.length)bad(W,w+': too small to tap: '+small.join(' | '));
    if(SHOTS)await p.screenshot({path:`${SHOTS}/${touch?'phone':'computer'}-${String(++shot).padStart(2,'0')}-${w.replace(/\W+/g,'-')}.png`,fullPage:true})};
  const opts=()=>p.$$eval('.opt span:nth-child(2)',e=>e.map(x=>x.textContent));
  /* Answer the question on the screen, right or wrong, and check what is shown and said. */
  const answer=async(x,right,w)=>{const o=await opts();if([...o].sort().join('|')!==[...x.of].sort().join('|')){bad(W,`${w}: choices ${o}`);return}
    const live=await p.$$eval('.opt',e=>e.map(z=>!z.disabled)),good=o.indexOf(x.of[0]),i=right?good:o.findIndex((t,k)=>k!==good&&live[k]);await press(`.opt[data-i="${i}"]`);
    const g=await p.$$eval('.opt.good',e=>e.map(z=>z.getAttribute('aria-label')));if(g.length!==1||g[0]!==`${'ABC'[good]}: ${x.of[0]}, right answer`)bad(W,`${w}: marked ${g}`);
    const fb=await text('#fb');if(!fb.includes(x.why))bad(W,w+': no reason shown');if(x.then&&!fb.includes(x.then))bad(W,w+': the story does not go on');
    if(!right&&!fb.includes(`The best answer is ${'ABC'[good]}`))bad(W,w+': the right answer is not named');if(/wrong|not quite|oops!/i.test(fb.replace(x.why,'').replace(x.then||'','')))bad(W,w+': not kind enough: '+fb);
    const heard=await said();if(!heard.includes(x.why.slice(0,12)))bad(W,`${w}: the reason is not read aloud (${heard})`);await focused(w);await seen('#fb',w)};

  await go('');await p.evaluate(()=>localStorage.clear());await go('');
  if((await p.$$('#levels a.lvl')).length!==1)bad(W,'only level 1 should be open at first');if(!/never asked for a password/.test(await text('#grown')))bad(W,'no grown-ups’ note');await look('levels');

  for(const L of S.LEVELS){
    /* Learn */
    for(const t of L.learn){await go(`#${L.n}-learn-${t.id}`);if(!(await said()).startsWith(t.title.replace(/[^\w ’,?].*/,'')))bad(W,`${t.id}: not read aloud`);
      if(t.kind==='tap'){for(let i=0;i<t.cards.length;i++){await press(`.tapc[data-i="${i}"]`);const c=await text(`.tapc[data-i="${i}"]`);if(!c.includes(t.cards[i][3]))bad(W,`${t.id} card ${i+1}`);if(t.cards[i][2]!=null&&!c.includes(t.cards[i][2]?t.yes:t.no))bad(W,`${t.id} card ${i+1}: yes or no`)}if(!/You tapped all/.test(await text('#cnt')))bad(W,t.id+': not all tapped')}
      if(t.kind==='build'){for(let i=0;i<4;i++){await press(`[data-w="${S.WORDS[i]}"]`);if(await text('#msg')!==S.BUILD[i+1])bad(W,'builder bar at '+(i+1))}await p.evaluate(w=>document.querySelector(`[data-w="${w}"]`).click(),S.WORDS[5]);if(await text('#pw')!==S.WORDS.slice(0,4).join('-'))bad(W,'builder: '+await text('#pw'));
        if(await p.evaluate(()=>Object.values(localStorage).join().includes('mango')))bad(W,'the pretend password was saved');await look('builder full');await press('#over');if(await text('#msg')!==S.BUILD[0])bad(W,'builder: start again')}
      if(t.kind==='scene'){const h=await said();if(!/A: .*B: .*C: /.test(h)||/[?!.]”?\. ?\./.test(h))bad(W,t.id+': read aloud as '+h)}
      if(t.kind==='scene')await answer(t.scene,L.n===2,`learn ${t.id}`);
      await look(`L${L.n} learn ${t.id}`)}

    /* Practice: first question wrong, the rest right */
    await go(`#${L.n}-practice`);
    for(let i=0;i<5;i++){const ask=await text('.ask'),o=(await opts()).sort().join('|'),x=L.practice.find(q=>q.q===ask&&[...q.of].sort().join('|')===o);if(!x){bad(W,'unknown question '+ask);break}
      const h=await said();if(!/A: .*B: .*C: /.test(h))bad(W,'the answers are not read aloud: '+h);
      if(!i)await look(`L${L.n} practice`);await answer(x,i>0,x.id);if(!i)await look(`L${L.n} practice wrong`);await press('#next');await focused('after Next')}
    if(!/4 of 5/.test(await text('#done')))bad(W,'practice result: '+await text('#done'));if(!/Shield/.test(await text('#done')))bad(W,'no Shield earned');

    /* Story time: with slips and a Shield, then clean, then again for no new stars */
    const total=()=>p.evaluate(()=>Academy.get('stars',0));
    for(const [slip,add] of [[true,6],[false,3],[false,0]]){if(!add&&L.n>1)continue;const before=await total();await go(`#${L.n}-play`);
      for(let k=0;k<3;k++){const st=L.play[k];
        for(let j=0;j<st.scenes.length;j++){const x=st.scenes[j],w=`${st.id}.${j+1}`;if(await text('.ask')!==x.q)bad(W,w+': wrong page');if(!(await text('.tab')).includes(x.scr.text))bad(W,w+': the tablet is wrong');
          if(slip&&!k&&!j){if(!(await p.$('#tok')))bad(W,'no Shield button');else{await press('#tok');const gone=await p.$$eval('.opt.gone span:nth-child(2)',e=>e.map(z=>z.textContent));if(gone.length!==1||gone[0]===x.of[0])bad(W,'the Shield took '+gone);await focused('after the Shield')}}
          await answer(x,!(slip&&j===1),w);if(!j||(slip&&j===1))await look(`${w}${slip?' slip':''}`);
          if(j<st.scenes.length-1){await press('#next');await focused('after a page');await seen('#ask',w+' next page')}}
        await p.waitForSelector('#pstars');const s=await text('#pstars');if(s!==(slip?'★★☆':'★★★'))bad(W,`${st.id}: ${s}`);await seen('#next',st.id+' end');if(!slip&&add&&!k&&await total()===before)bad(W,'a finished story is not saved until the end');await press('#next')}
      await p.waitForSelector('#done:not([hidden])');if(await total()-before!==add)bad(W,`L${L.n} run added ${await total()-before} stars, not ${add}`)}
    await look(`L${L.n} result`)}

  /* Every answer wrong: still ends kindly, with a star */
  await go('#1-play');for(let j=0;j<3;j++){await answer(S.LEVELS[0].play[0].scenes[j],false,'all wrong');if(j<2)await press('#next')}await p.waitForSelector('#pstars');if(await text('#pstars')!=='★☆☆')bad(W,'all wrong: '+await text('#pstars'));
  /* A double tap can't skip a page or count twice */
  await go('#1-practice');await p.evaluate(()=>{const b=document.querySelectorAll('.opt');b[0].click();b[1].click()});if((await p.$$('.opt.good')).length!==1||(await p.$$('#next')).length!==1)bad(W,'two answers counted');

  /* Coach, saving, hub */
  await p.evaluate(()=>{Academy.miss('code.safe.2');Academy.miss('code.safe.2');Academy.miss('code.safe.2')});await go('');
  if(!/Private things/.test(await text('#pick')))bad(W,'coach: '+await text('#pick'));if((await p.$$eval('#levels .stars',e=>e.map(x=>x.textContent).join()))!=='★ 9 / 9,★ 9 / 9,★ 9 / 9')bad(W,'stars on the level list');
  await p.evaluate(()=>sessionStorage.setItem('academy-player','p1'));await p.goto(HUB);await p.waitForTimeout(300);const card=await p.textContent('a.rm[href="safe/index.html"]').catch(()=>'');
  if(!/27 of 27/.test(card))bad(W,'hub card: '+card);if(!/Private things/.test(await text('#coach')))bad(W,'hub coach');if(/Coming later/.test(await text('main')))bad(W,'"Coming later" is empty and should be gone');await look('hub');
  if(errs.length)bad(W,'script errors: '+[...new Set(errs)].join(' | '));await ctx.close()}
await browser.close();server.close();console.log(fails.length?`\n${fails.length} problem(s):\n${fails.join('\n')}`:'\nNo problems.');process.exit(fails.length?1:0)})();

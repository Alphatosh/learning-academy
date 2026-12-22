/* Checks every film page on a phone and a computer. Run from the repo root: node videos/tests/watch.js (needs Playwright with Chromium). */
const path=require('path'),fs=require('fs'),http=require('http');
function load(){for(const p of ['playwright','/opt/npm-tools/node_modules/playwright','/opt/node22/lib/node_modules/playwright'])try{return require(p)}catch(e){}console.log('Playwright is not installed.');process.exit(2)}
const{chromium}=load(),ROOT=path.join(__dirname,'../..');let bad=0;const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)bad++};
global.window={};require('../videos.js');const V=window.VIDEOS;
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mp4':'video/mp4','.jpg':'image/jpeg'};
/* a small server that can send part of a film, so jumping ahead works */
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
  const n=fs.statSync(f).size,m=/bytes=(\d+)-(\d*)/.exec(q.headers.range||''),h={'Content-Type':types[path.extname(f)]||'text/plain','Accept-Ranges':'bytes'};
  if(m){const a=+m[1],b=m[2]?+m[2]:n-1;r.writeHead(206,{...h,'Content-Range':`bytes ${a}-${b}/${n}`,'Content-Length':b-a+1});fs.createReadStream(f,{start:a,end:b}).pipe(r)}else{r.writeHead(200,{...h,'Content-Length':n});fs.createReadStream(f).pipe(r)}});
srv.listen(0,async()=>{const U=`http://localhost:${srv.address().port}/`,b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 for(const[w,h,cs]of[[390,844,'light'],[1100,800,'dark']]){console.log(`${w}px ${cs}`);const c=await b.newContext({viewport:{width:w,height:h},colorScheme:cs});await c.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());const p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(String(e)));
  await p.goto(U+'videos/index.html');ok(await p.locator('.film').count()===V.length,'every film has a card');
  for(const v of V){await p.goto(U+'videos/index.html#'+v.id);await p.waitForSelector('video');
   const wide=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
   if(process.env.SHOTS)await p.screenshot({path:`${process.env.SHOTS}/page-${w}.png`});
   const can=await p.evaluate(()=>new Promise(r=>{const e=document.querySelector('video');if(e.readyState>=1)return r(e.duration);e.onloadedmetadata=()=>r(e.duration);e.onerror=()=>r(0);setTimeout(()=>r(0),6000)}));
   if(!can){console.log('  - this browser can’t play H.264, so film time is simulated');await p.evaluate(()=>{const e=document.querySelector('video');let t=0,pa=true;Object.defineProperties(e,{currentTime:{get:()=>t,set:x=>{t=x}},paused:{get:()=>pa},seeking:{get:()=>false}});e.play=()=>{pa=false;e.dispatchEvent(new Event('play'))};e.pause=()=>{pa=true}})}
   await p.evaluate(t=>{const e=document.querySelector('video');e.muted=true;e.currentTime=t;e.play()},v.pauseAt-.3);if(!can)await p.evaluate(t=>{const e=document.querySelector('video');e.currentTime=t;e.dispatchEvent(new Event('timeupdate'))},v.pauseAt+.1);
   await p.waitForSelector('#guess:not([hidden])',{timeout:8000}).catch(()=>{});ok(await p.locator('#guess').isVisible()&&await p.evaluate(()=>document.querySelector('video').paused),v.id+': stops for a guess');ok(await wide(),'no sideways scroll');
   if(process.env.SHOTS)await p.screenshot({path:`${process.env.SHOTS}/guess-${w}.png`});
   await p.locator('#guess .choice').first().click();ok(await p.evaluate(t=>{const e=document.querySelector('video');return !e.paused&&e.currentTime>=t-.1},v.resumeAt),'carries on after a guess');
   await p.evaluate(()=>document.querySelector('video').dispatchEvent(new Event('ended')));ok(await p.locator('#after').isVisible(),'asks the end question');
   ok(v.after.choices.filter(c=>c[0]===v.after.ans).length===1,'one right answer');
   const at=c=>p.locator(`#after .choice[data-i="${v.after.choices.findIndex(x=>x[0]===c)}"]`);
   for(const[c]of v.after.choices.filter(c=>c[0]!==v.after.ans)){await at(c).click();ok((await p.locator('#why').textContent()).length>20,'gives a reason for '+c)}
   await at(v.after.ans).click();ok(await p.locator('#after .good').count()===1,'right answer accepted');ok(await wide(),'no sideways scroll');
   if(process.env.SHOTS)await p.screenshot({path:`${process.env.SHOTS}/after-${w}.png`,fullPage:true});
   await p.locator('a.btn').click();await p.waitForSelector('.pf-ov .pf-card',{timeout:4000}).then(()=>p.locator('.pf-ov .pf-card').first().click()).catch(()=>{});
   ok(await p.locator('.lp-title').count()===1,'opens its lesson');ok(await p.locator(`a[href$="videos/index.html#${v.id}"]`).count()===1,'the lesson links back to the film');ok(await wide(),'lesson: no sideways scroll');
   if(process.env.SHOTS)await p.screenshot({path:`${process.env.SHOTS}/lesson-${w}.png`})}
  ok(!err.length,'no script errors '+err.join());await c.close()}
 await b.close();srv.close();console.log(bad?`${bad} failed`:'All good');process.exit(bad?1:0)});

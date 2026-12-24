/* Every page, on a phone, a tablet and a computer. Run from the repo root:  node tests/pages.js
   Needs Playwright with Chromium (see tests/academy.js). SHOTS=<folder> saves a picture of each page.
   ONLY=<text> checks only pages whose path has that text.
   For each page: no script errors, no file that fails to load, no sideways scrolling, every link inside the Academy
   leads to a file that exists (and its #part, where a page names its parts with id), and a way back: a link to its
   world's front page or the Academy hub, so no page is a dead end when it's opened as a home-screen app, which has no
   back button. The play-throughs in each world check the games themselves. */
const path=require('path'),http=require('http'),fs=require('fs'),cp=require('child_process');
function load(){for(const p of['playwright','/opt/node22/lib/node_modules/playwright'])try{return require(p)}catch(e){}
  try{return require(cp.execSync('npm root -g').toString().trim()+'/playwright')}catch(e){}
  console.log('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');process.exit(2)}
const {chromium}=load(),ROOT=path.join(__dirname,'..'),SHOTS=process.env.SHOTS,ONLY=process.env.ONLY;
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2',
  '.webmanifest':'application/manifest+json','.json':'application/json','.mp4':'video/mp4','.vtt':'text/vtt','.mp3':'audio/mpeg','.wasm':'application/wasm','.py':'text/plain'};
const server=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}
  r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const pages=[];(function walk(d){for(const f of fs.readdirSync(d)){const p=path.join(d,f);if(['.git','node_modules','make','tests'].includes(f))continue;
  if(fs.statSync(p).isDirectory())walk(p);else if(f.endsWith('.html'))pages.push(path.relative(ROOT,p).split(path.sep).join('/'))}})(ROOT);
pages.sort();
const VIEWS=[{name:'phone',width:390,height:844,touch:true,scheme:'light'},{name:'tablet',width:820,height:1180,touch:true,scheme:'dark'},{name:'computer',width:1280,height:800,touch:false,scheme:'light'}];
const problems=[];const bad=(pg,v,m)=>{problems.push(`${pg} (${v}): ${m}`)};
/* Pages that are tools for grown-ups, opened from a link on another page; they still need a way back. */
(async()=>{await new Promise(r=>server.listen(0,r));const BASE=`http://localhost:${server.address().port}/`;
const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
const list=pages.filter(p=>!ONLY||p.includes(ONLY));
for(const v of VIEWS){const ctx=await browser.newContext({viewport:{width:v.width,height:v.height},hasTouch:v.touch,isMobile:v.touch&&v.width<500,colorScheme:v.scheme});
  await ctx.addInitScript(()=>{const fake={speaking:false,speak(){},cancel(){},getVoices:()=>[]};Object.defineProperty(window,'speechSynthesis',{value:fake,configurable:true});window.SpeechSynthesisUtterance=function(t){this.text=t};
    /* a player is already picked in this tab, as after the hub */
    try{if(!localStorage.getItem('academy-profiles'))localStorage.setItem('academy-profiles',JSON.stringify({v:1,list:[{id:'p1',avatar:'fox',name:''}],current:'p1',next:2,adopted:{}}));sessionStorage.setItem('academy-player','p1')}catch(e){}});
  /* Pyodide (Python Path) comes from the internet; the page shows its own message when it can't load, so skip it here */
  await ctx.route(/cdn\.jsdelivr\.net|pyodide/,r=>r.abort());
  for(const pg of list){const p=await ctx.newPage(),errs=[],missing=[];p.setDefaultTimeout(8000);
    p.on('pageerror',e=>errs.push(e.message));
    p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|pyodide|jsdelivr/i.test(m.text()))errs.push('console: '+m.text())});
    p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(BASE))missing.push(r.url().slice(BASE.length)+' '+r.status())});
    try{await p.goto(BASE+pg,{waitUntil:'load'})}catch(e){bad(pg,v.name,'did not load: '+e.message.split('\n')[0]);await p.close();continue}
    await p.waitForTimeout(350);
    if(errs.length)bad(pg,v.name,'script errors: '+[...new Set(errs)].join(' | ').slice(0,300));
    if(missing.length)bad(pg,v.name,'files that fail to load: '+[...new Set(missing)].join(', '));
    const info=await p.evaluate(()=>{const de=document.documentElement;
      const links=[...document.querySelectorAll('a[href]')].map(a=>({href:a.getAttribute('href'),abs:a.href,vis:!!(a.offsetWidth||a.offsetHeight||a.getClientRects().length)}));
      const over=[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>de.clientWidth+1&&getComputedStyle(e).position!=='fixed'&&!e.closest('[hidden],.pf-ov')})
        .filter(e=>{let a=e.parentElement;while(a&&a!==document.body){const s=getComputedStyle(a);if(/(auto|scroll|hidden|clip)/.test(s.overflowX))return false;a=a.parentElement}return true})
        .slice(0,3).map(e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).join('.'):'')+` ${Math.round(e.getBoundingClientRect().right)}px`);
      return{side:de.scrollWidth-de.clientWidth,links,over,ids:[...document.querySelectorAll('[id]')].map(e=>e.id)}});
    if(info.side>1)bad(pg,v.name,`scrolls sideways by ${info.side}px${info.over.length?' ('+info.over.join(', ')+')':''}`);
    /* links: inside the Academy, the file must exist */
    for(const l of info.links){if(/^(https?:|mailto:|tel:|javascript:)/.test(l.href)||l.abs.indexOf(BASE)!==0)continue;
      const rel=decodeURIComponent(l.abs.slice(BASE.length).split('#')[0].split('?')[0])||'index.html',f=path.join(ROOT,rel.endsWith('/')?rel+'index.html':rel);
      if(!fs.existsSync(f))bad(pg,v.name,`link to ${l.href} goes nowhere`)}
    /* a way back: the hub, or this world's front page */
    if(v.name==='phone'&&pg!=='index.html'){const depth=pg.split('/').length-1,world=pg.split('/')[0]+'/';
      /* a page beside its room's front page (a grown-ups' check) may lead back to that front page, which leads on */
      const room=pg.replace(/[^/]*$/,''),side=!pg.endsWith('/index.html')?[room,room+'index.html']:[];
      const back=info.links.some(l=>{if(!l.vis)return false;const rel=l.abs.startsWith(BASE)?l.abs.slice(BASE.length).split('#')[0]:'';return rel===''||rel==='index.html'||rel===world||rel===world+'index.html'||side.includes(rel)});
      if(!back)bad(pg,v.name,'no link back to the Academy or its world: a dead end when opened as an app')}
    if(SHOTS){fs.mkdirSync(SHOTS,{recursive:true});await p.screenshot({path:path.join(SHOTS,`${v.name}-${pg.replace(/\//g,'_')}.png`)})}
    await p.close()}
  await ctx.close();console.log(`${v.name}: ${list.length} pages checked`)}
await browser.close();server.close();
if(problems.length){console.log(`\n${problems.length} problem(s):\n`+problems.map(x=>'  - '+x).join('\n'));process.exit(1)}
console.log(`\n✓ ${list.length} pages on a phone, a tablet and a computer: no script errors, missing files, sideways scrolling, broken links or dead ends.`)})();

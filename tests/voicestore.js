/* Where the recorded voice is kept (shared/voice-make/store.js, fetch.js, publish.js), tried in a small made-up copy of the
   app with a stand-in for GitHub. Nothing leaves this computer.  Run from the repo root:  node tests/voicestore.js */
const fs=require('fs'),path=require('path'),os=require('os'),http=require('http'),cp=require('child_process'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..'),T=fs.mkdtempSync(path.join(os.tmpdir(),'voicestore-'));let bad=0,n=0;
const ok=(c,m)=>{n++;if(!c){bad++;console.log('  FAIL '+m)}};
fs.mkdirSync(T+'/shared/voice-make',{recursive:true});for(const f of ['store.js','fetch.js','publish.js','pack.js','offline-list.js'])fs.copyFileSync(path.join(ROOT,'shared/voice-make',f),T+'/shared/voice-make/'+f);
fs.copyFileSync(path.join(ROOT,'.gitignore'),T+'/.gitignore');
const git=(...a)=>cp.execFileSync('git',['-c','user.name=t','-c','user.email=t@example.com','-c','commit.gpgsign=false',...a],{cwd:T,stdio:['ignore','pipe','pipe']}).toString();
/* a room whose voice says these clips */
const room=(name,...words)=>{const d=`${T}/${name}/voice`;fs.mkdirSync(d,{recursive:true});const map={};
  for(const w of words){const f=crypto.createHash('sha1').update(w).digest('hex').slice(0,10)+'.mp3';fs.writeFileSync(`${d}/${f}`,('clip '+w+' ').repeat(50));map[w]=f}
  cp.execFileSync('node',['shared/voice-make/pack.js',name,'--map','--tidy'],{cwd:T,input:JSON.stringify(map)})};
const list=()=>cp.execFileSync('node',['shared/voice-make/offline-list.js'],{cwd:T});
const packs=()=>cp.execSync("find . -name 'pack-*.mp3' | sort",{cwd:T}).toString().trim().split('\n').filter(Boolean);
/* the stand-in: one release, its files, and how many calls of each kind */
const G={rel:null,files:new Map(),id:1,up:0,del:0,spoil:null};
const srv=http.createServer((q,r)=>{const u=new URL(q.url,'http://x'),p=u.pathname.replace(/^\/repos\/[^/]+\/[^/]+/,''),b=[];q.on('data',d=>b.push(d));q.on('end',()=>{const js=(c,o)=>{r.writeHead(c,{'Content-Type':'application/json'});r.end(JSON.stringify(o))},one=p.match(/^\/releases\/assets\/(\d+)$/);
  if(p==='/releases/tags/voice')return G.rel?js(200,{id:9}):js(404,{});
  if(p==='/releases'&&q.method==='POST'){G.rel=JSON.parse(Buffer.concat(b));return js(201,{id:9})}
  if(p==='/releases/9/assets'&&q.method==='POST'){const name=u.searchParams.get('name');if([...G.files.values()].some(f=>f.name===name))return js(422,{});G.files.set(G.id,{id:G.id,name,data:Buffer.concat(b),created_at:new Date().toISOString()});G.id++;G.up++;return js(201,{})}
  if(p==='/releases/9/assets')return js(200,u.searchParams.get('page')==='1'?[...G.files.values()].map(f=>({id:f.id,name:f.name,size:f.data.length,state:'uploaded',created_at:f.created_at})):[]);
  if(one){const f=G.files.get(+one[1]);if(!f)return js(404,{});if(q.method==='DELETE'){G.files.delete(f.id);G.del++;r.writeHead(204);return r.end()}
    r.writeHead(200);return r.end(G.spoil===f.name?Buffer.concat([f.data.subarray(1),Buffer.from('x')]):f.data)}
  js(404,{})})});
const run=(f,...a)=>new Promise(res=>{const c=cp.spawn('node',['shared/voice-make/'+f,...a],{cwd:T,env:{...process.env,VOICE_API:`http://127.0.0.1:${srv.address().port}`,GH_TOKEN:'t',VOICE_REPO:'o/r',VOICE_FROM:''}});let o='';c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);c.on('close',code=>res({code,o}))});
srv.listen(0,'127.0.0.1',async()=>{try{
  git('init','-q','-b','main');room('a','one','two');room('b','three');list();git('add','-A');
  ok(!git('ls-files').includes('.mp3'),'git leaves the packs out');
  git('commit','-qm','first voice','--date=2020-01-01T00:00:00Z');git('update-ref','refs/remotes/origin/main','main');
  let r=await run('fetch.js');ok(r.code===0&&/ 0 downloaded/.test(r.o),'nothing to download when every pack is here: '+r.o);
  r=await run('publish.js');ok(r.code===0&&G.up===2&&G.rel.tag_name==='voice','the first time: makes the release and uploads both packs: '+r.o);
  r=await run('publish.js');ok(r.code===0&&G.up===2,'a second time uploads nothing');
  const all=packs();for(const f of all)fs.unlinkSync(path.join(T,f));
  G.spoil=path.basename(all[0]);r=await run('fetch.js');ok(r.code===1&&/do not match its name/.test(r.o)&&!fs.existsSync(path.join(T,all[0])),'a damaged pack is refused, and the step fails: '+r.o);
  G.spoil=null;r=await run('fetch.js');ok(r.code===0&&packs().join()===all.join(),'the packs come back: '+r.o);
  /* one room is recorded again */
  room('a','one','two again');list();const now=packs();r=await run('publish.js');ok(r.code===0&&G.up===3&&G.files.size===3,'one room recorded again uploads one pack');
  git('commit','-qam','second voice');git('update-ref','refs/remotes/origin/main','main');
  r=await run('publish.js','--delete-old');ok(r.code===0&&G.files.size===3,'the voice that was just replaced is kept for a month: '+r.o);
  git('checkout','-q','HEAD~1');r=await run('fetch.js');ok(r.code===0&&packs().join()===all.join(),'going back: the old commit gets its old voice, and the newer pack leaves the folder: '+r.o);git('checkout','-q','main');
  r=await run('fetch.js');ok(r.code===0&&packs().join()===now.join(),'and forward again');
  /* two months later: both commits and uploads are old */
  const old=new Date(Date.now()-60*864e5).toISOString();for(const f of G.files.values())f.created_at=old;
  cp.execFileSync('git',['-c','user.name=t','-c','user.email=t@example.com','commit','-q','--amend','--no-edit','--date='+old],{cwd:T,env:{...process.env,GIT_COMMITTER_DATE:old}});git('update-ref','refs/remotes/origin/main','main');
  r=await run('publish.js','--old');ok(/1 not used/.test(r.o)&&G.files.size===3,'--old only lists: '+r.o);
  r=await run('publish.js','--delete-old');ok(r.code===0&&G.files.size===2&&now.every(f=>[...G.files.values()].some(x=>x.name===path.basename(f))),'after a month the replaced pack is deleted, and the packs in use stay: '+r.o);
  const gone=now[0];fs.unlinkSync(path.join(T,gone));for(const [i,f] of G.files)if(f.name===path.basename(gone))G.files.delete(i);
  r=await run('fetch.js');ok(r.code===1&&r.o.includes(gone.slice(2)),'a pack that is nowhere: the step fails, so nothing is published');
 }catch(e){bad++;console.log(e)}finally{srv.close();fs.rmSync(T,{recursive:true,force:true})}
 console.log(bad?`${bad} of ${n} checks failed`:`${n} checks passed`);process.exit(bad?1:0)});

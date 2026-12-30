/* Where the recorded voice is kept (shared/voice-make/store.js, fetch.js, publish.js), tried in a small made-up copy of the
   app with a git repository in a folder in place of GitHub. Nothing leaves this computer.
   Run from the repo root:  node tests/voicestore.js */
const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..'),TOP=fs.mkdtempSync(path.join(os.tmpdir(),'voicestore-')),T=TOP+'/app',HUB=TOP+'/hub.git';let bad=0,n=0;
const ok=(c,m)=>{n++;if(!c){bad++;console.log('  FAIL '+m)}};
fs.mkdirSync(T+'/shared/voice-make',{recursive:true});for(const f of ['store.js','fetch.js','publish.js','pack.js','offline-list.js'])fs.copyFileSync(path.join(ROOT,'shared/voice-make',f),T+'/shared/voice-make/'+f);
fs.copyFileSync(path.join(ROOT,'.gitignore'),T+'/.gitignore');
const old=new Date(Date.now()-60*864e5).toISOString(),env={...process.env,VOICE_REMOTE:'file://'+HUB,VOICE_TOKEN:'',GIT_AUTHOR_NAME:'t',GIT_AUTHOR_EMAIL:'t@example.com',GIT_COMMITTER_NAME:'t',GIT_COMMITTER_EMAIL:'t@example.com',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null'};
const at=(cwd,e,...a)=>cp.execFileSync('git',a,{cwd,env:{...env,...e},stdio:['ignore','pipe','pipe']}).toString(),git=(...a)=>at(T,{},...a),hub=(...a)=>at(HUB,{},...a);
/* a room whose voice says these clips */
const room=(name,...words)=>{const d=`${T}/${name}/voice`;fs.mkdirSync(d,{recursive:true});const map={};
  for(const w of words){const f=crypto.createHash('sha1').update(w).digest('hex').slice(0,10)+'.mp3';fs.writeFileSync(`${d}/${f}`,('clip '+w+' ').repeat(50));map[w]=f}
  cp.execFileSync('node',['shared/voice-make/pack.js',name,'--map','--tidy'],{cwd:T,input:JSON.stringify(map)});cp.execFileSync('node',['shared/voice-make/offline-list.js'],{cwd:T})};
const packs=()=>cp.execSync("find . -name 'pack-*.mp3' | sort",{cwd:T}).toString().trim().split('\n').filter(Boolean),names=()=>packs().map(f=>path.basename(f)).sort().join();
const onHub=()=>hub('ls-tree','--name-only','recorded-voice').split('\n').filter(f=>/^pack-/.test(f)).sort().join();
const run=(f,...a)=>{const r=cp.spawnSync('node',['shared/voice-make/'+f,...a],{cwd:T,env});return{code:r.status,o:r.stdout.toString()+r.stderr}};
/* make a file on the branch say something else, or an earlier day */
const meddle=(name,data)=>{const e={GIT_INDEX_FILE:TOP+'/ix'};at(HUB,e,'read-tree','recorded-voice');const h=cp.execFileSync('git',['hash-object','-w','--stdin'],{cwd:HUB,input:data}).toString().trim();at(HUB,e,'update-index','--add','--cacheinfo','100644,'+h+','+name);
  hub('update-ref','refs/heads/recorded-voice',at(HUB,e,'commit-tree',at(HUB,e,'write-tree').trim(),'-m','x').trim())};
try{
  at(TOP,{},'init','-q','--bare',HUB);hub('config','uploadpack.allowFilter','true');hub('config','uploadpack.allowAnySHA1InWant','true');
  git('init','-q','-b','main');room('a','one','two');room('b','three');git('add','-A');ok(!git('ls-files').includes('.mp3'),'main leaves the packs out');
  git('commit','-qm','first voice');git('update-ref','refs/remotes/origin/main','main');
  let r=run('fetch.js');ok(r.code===0&&/ 0 downloaded/.test(r.o),'nothing to download when every pack is here: '+r.o);
  r=run('publish.js','--dry-run');ok(r.code===0&&/2 to add/.test(r.o)&&!hub('branch').trim(),'a dry run changes nothing: '+r.o);
  r=run('publish.js');ok(r.code===0&&onHub()===names(),'the first time: makes the branch with both packs: '+r.o);
  const first=hub('rev-parse','recorded-voice');r=run('publish.js');ok(r.code===0&&hub('rev-parse','recorded-voice')===first,'a second time changes nothing: '+r.o);
  const one=packs(),oneNames=names();for(const f of one)fs.unlinkSync(path.join(T,f));
  const b0=path.basename(one[0]),right=hub('rev-parse','recorded-voice:'+b0).trim();meddle(b0,'not the voice');r=run('fetch.js');ok(r.code===1&&/do not match its name/.test(r.o)&&!fs.existsSync(path.join(T,one[0])),'a damaged pack is refused, and the step fails: '+r.o);
  meddle(b0,cp.execFileSync('git',['cat-file','blob',right],{cwd:HUB}));r=run('fetch.js');ok(r.code===0&&packs().join()===one.join(),'the packs come back: '+r.o);
  /* one room is recorded again */
  room('a','one','two again');const two=packs();r=run('publish.js');ok(r.code===0&&/1 to add, 0 to leave out/.test(r.o)&&onHub().split(',').length===3,'one room recorded again adds one pack, and the replaced one is kept for now: '+r.o);
  ok(hub('rev-list','--count','recorded-voice').trim()==='1','the branch is still one commit');
  git('commit','-qam','second voice');git('update-ref','refs/remotes/origin/main','main');
  git('checkout','-q','HEAD~1');r=run('fetch.js');ok(r.code===0&&names()===oneNames,'going back: the old commit gets its old voice, and the newer pack leaves the folder: '+r.o);
  git('checkout','-q','main');r=run('fetch.js');ok(r.code===0&&packs().join()===two.join(),'and forward again');
  /* two months later: both commits and every pack are old */
  at(T,{GIT_COMMITTER_DATE:old,GIT_AUTHOR_DATE:old},'commit','-q','--amend','--no-edit','--date='+old);git('update-ref','refs/remotes/origin/main','main');
  meddle('packs.json',JSON.stringify(Object.fromEntries(onHub().split(',').map(x=>[x,old.slice(0,10)]))));
  r=run('publish.js');ok(r.code===0&&/0 to add, 1 to leave out/.test(r.o)&&onHub()===names(),'after a month the replaced pack leaves the branch, and the packs in use stay: '+r.o);
  at(TOP,{},'clone','-q','--bare','--branch','recorded-voice','file://'+HUB,TOP+'/copy.git');ok(at(TOP+'/copy.git',{},'rev-list','--objects','--all').split('\n').filter(l=>/pack-/.test(l)).length===2,'a new copy of the branch holds only the packs in use');
  const gone=two[0];fs.unlinkSync(path.join(T,gone));{const e={GIT_INDEX_FILE:TOP+'/ix'};at(HUB,e,'read-tree','recorded-voice');at(TOP,{...e,GIT_DIR:HUB,GIT_WORK_TREE:TOP},'update-index','--force-remove',path.basename(gone));hub('update-ref','refs/heads/recorded-voice',at(HUB,e,'commit-tree',at(HUB,e,'write-tree').trim(),'-m','x').trim())}
  r=run('fetch.js');ok(r.code===1&&r.o.includes(gone.slice(2)),'a pack that is nowhere: the step fails, so nothing is published: '+r.o);
}catch(e){bad++;console.log(e.stderr?e.stderr.toString():e)}finally{fs.rmSync(TOP,{recursive:true,force:true})}
console.log(bad?`${bad} of ${n} checks failed`:`${n} checks passed`);process.exit(bad?1:0);

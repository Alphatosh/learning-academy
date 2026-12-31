/* The film files (videos/<id>/film.mp4 and poster.jpg) aren't on main, where every old version would stay in the history for
   good. They are on a branch of their own, "recorded-films", which is always one commit with no history, the same way as the
   recorded voice (shared/voice-make/store.js). videos/make/films.json, which is on main, says which files the app needs.
   Run from the repo root:
     node videos/make/files.js fetch      puts them in videos/ (after a clone or a pull). The site's publishing step runs it too:
                                          exits with code 1 if a file can't be had, so a site with a missing film is never published
     node videos/make/files.js publish    after making a film: writes films.json from the files in videos/, and puts new ones on the
                                          branch. Files added in the last 30 days, and those main still names, are kept
     node videos/make/files.js check      do films.json, videos.js and the files here (if any) agree?
   Never merge that branch, and never open a pull request from it. */
const fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto'),S=require('../../shared/voice-make/store.js');
const ROOT=S.ROOT,BRANCH='recorded-films',LIST=path.join(__dirname,'films.json'),DAYS=30,KINDS=['film.mp4','poster.jpg'];
const sha=d=>crypto.createHash('sha1').update(d).digest('hex').slice(0,10);
/* {id: {'film.mp4': [hash, bytes], 'poster.jpg': [hash, bytes]}} → [{f: path from the root, name: on the branch, hash, bytes}] */
const needed=j=>Object.entries(j).flatMap(([id,o])=>Object.entries(o).map(([k,[hash,bytes]])=>({f:`videos/${id}/${k}`,name:`${id}-${hash}${path.extname(k)}`,hash,bytes})));
const read=()=>JSON.parse(fs.readFileSync(LIST,'utf8')),good=(p,d)=>d.length===p.bytes&&sha(d)===p.hash;
const videos=()=>{global.window={};return require('../videos.js')};
function open(){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'films-')),t=process.env.VOICE_TOKEN,auth=t?['-c','http.extraheader=AUTHORIZATION: basic '+Buffer.from('x-access-token:'+t).toString('base64')]:[];
  const git=(...a)=>{const o=a[a.length-1]&&typeof a[a.length-1]==='object'?a.pop():{};return S.run(dir,[...auth,...a],o)},close=()=>fs.rmSync(dir,{recursive:true,force:true});
  try{git('init','-q');git('remote','add','origin',process.env.VOICE_REMOTE||S.run(ROOT,['remote','get-url','origin']).toString().trim());
    const tip=git('ls-remote','origin','refs/heads/'+BRANCH).toString().split(/\s/)[0]||'';let files=new Set(),added={};
    if(tip){git('fetch','-q','--depth=1','--filter=blob:none','origin',BRANCH);files=new Set(git('ls-tree','--name-only','FETCH_HEAD').toString().split('\n').filter(f=>/-[0-9a-f]{10}\.(mp4|jpg)$/.test(f)));
      try{added=JSON.parse(git('show','FETCH_HEAD:added.json'))}catch(e){}}
    return{dir,git,tip,files,added,close}}catch(e){close();throw e}}
function fetch(){const all=needed(read()),miss=all.filter(p=>{const f=path.join(ROOT,p.f);return !fs.existsSync(f)||!good(p,fs.readFileSync(f))});let bytes=0;
  if(miss.length){const B=open();try{const lost=miss.filter(p=>!B.files.has(p.name));if(lost.length)throw new Error('Not on the '+BRANCH+' branch: '+lost.map(p=>p.name).join(', '));
    B.git('checkout','-q','FETCH_HEAD','--',...miss.map(p=>p.name));
    for(const p of miss){const d=fs.readFileSync(path.join(B.dir,p.name));if(!good(p,d))throw new Error(p.name+': its contents do not match its name');
      const f=path.join(ROOT,p.f);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f+'.part',d);fs.renameSync(f+'.part',f);bytes+=d.length}}finally{B.close()}}
  console.log(`Films: ${all.length} files, ${miss.length} downloaded (${(bytes/1e6).toFixed(0)} MB).`)}
function publish(){const j={};for(const v of videos()){j[v.id]={};for(const k of KINDS){const d=fs.readFileSync(path.join(ROOT,'videos',v.id,k));j[v.id][k]=[sha(d),d.length]}}
  fs.writeFileSync(LIST,JSON.stringify(j,null,1)+'\n');
  const need=new Map(needed(j).map(p=>[p.name,p]));let main=new Set();try{main=new Set(needed(JSON.parse(S.run(ROOT,['show','origin/main:videos/make/films.json']))).map(p=>p.name))}catch(e){}
  const today=new Date().toISOString().slice(0,10),from=new Date(Date.now()-DAYS*864e5).toISOString().slice(0,10),B=open();
  try{const old=[...B.files].filter(n=>!need.has(n)&&!main.has(n)&&(B.added[n]||'')<from),fresh=[...need.values()].filter(p=>!B.files.has(p.name));
    console.log(`Films branch: ${B.files.size} files, ${fresh.length} to add, ${old.length} to leave out.`);if(!fresh.length&&!old.length)return;
    if(B.tip)B.git('read-tree','FETCH_HEAD');for(const n of old)B.git('update-index','--force-remove',n);
    const add=(name,data)=>B.git('update-index','--add','--cacheinfo','100644,'+B.git('hash-object','-w','--stdin',{input:data}).toString().trim()+','+name);
    for(const p of fresh)add(p.name,fs.readFileSync(path.join(ROOT,p.f)));
    const added={};for(const n of [...new Set([...B.files,...need.keys()])].sort())if(!old.includes(n))added[n]=B.added[n]||today;
    add('added.json',JSON.stringify(added,null,1)+'\n');
    add('README.md','The film files of the app, kept apart from its code. This branch is always one commit: publishing a new film replaces it\n(videos/make/files.js on main). Never merge it, and never open a pull request from it.\n');
    const tree=B.git('write-tree','--missing-ok').toString().trim(),who=k=>S.run(ROOT,['log','-1','--format='+k]).toString().trim();
    const c=B.git('-c','user.name='+who('%an'),'-c','user.email='+who('%ae'),'-c','commit.gpgsign=false','commit-tree',tree,'-m',`Films, ${today}: ${Object.keys(added).length} files`).toString().trim();
    B.git('push','-q','--force-with-lease=refs/heads/'+BRANCH+':'+B.tip,'origin',c+':refs/heads/'+BRANCH);console.log(`Done: ${Object.keys(added).length} files on the ${BRANCH} branch.`)}finally{B.close()}}
function check(){const j=read(),V=videos(),bad=[];
  for(const v of V)for(const k of KINDS)if(!(j[v.id]||{})[k])bad.push(`${v.id}/${k} is not in films.json: run files.js publish`);
  for(const id of Object.keys(j))if(!V.some(v=>v.id===id))bad.push(id+' is in films.json but not in videos.js');
  for(const p of needed(j)){const f=path.join(ROOT,p.f);if(fs.existsSync(f)&&!good(p,fs.readFileSync(f)))bad.push(p.f+' is not the file films.json names')}
  return bad}
module.exports={needed,read,check,BRANCH};
if(require.main===module)try{const c=process.argv[2];
  if(c==='fetch')fetch();else if(c==='publish')publish();else if(c==='check'){const b=check();console.log(b.length?b.join('\n'):'Films agree.');process.exit(b.length?1:0)}
  else{console.error('node videos/make/files.js fetch | publish | check');process.exit(1)}
}catch(e){console.error((e.stderr&&e.stderr.toString())||e.message);process.exit(1)}

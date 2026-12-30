/* Puts the app's voice packs on the "recorded-voice" branch (store.js), as one commit that replaces the last one. Run it from the
   repo root after recording, before the pull request, so its checks and the site can fetch the packs. It needs a git that
   may push here, and all of main's history (not a shallow clone):
     node shared/voice-make/publish.js            uploads the packs that are new, and leaves out the ones no longer needed
     node shared/voice-make/publish.js --dry-run  only says what it would do
   Kept: every pack this copy needs, every pack that shared/voice-files.json on origin/main named at any time in the last 30
   days (so a change to the voice can be undone for a month by undoing its commit), and every pack added in the last 30 days
   (a pull request that isn't merged yet may need it). */
const fs=require('fs'),path=require('path'),S=require('./store.js'),DAYS=30,dry=process.argv.includes('--dry-run');
const git=(...x)=>S.run(S.ROOT,x).toString();
/* the packs that main names, or named since `days` ago */
function used(ref,days){const file='shared/voice-files.json',names=new Set();
  const since=git('log','--format=%H','--since='+days+'.days',ref,'--',file).split('\n').filter(Boolean),refs=[ref,...since],last=since[since.length-1];
  /* also the version just before the first change in that time: it was still in use when the time began */
  if(last)try{refs.push(git('rev-parse','--verify','--quiet',last+'^').trim())}catch(e){}
  for(const r of refs){let t;try{t=git('show',`${r}:${file}`)}catch(e){continue}for(const p of S.packs(t))names.add(p.name)}return names}
module.exports={used};
if(require.main===module)try{
  if(git('rev-parse','--is-shallow-repository').trim()==='true')throw new Error('This copy has only part of the history, so it can\'t tell what is still used. Run git fetch --unshallow first.');
  const V=S.open();try{
    const need=new Map(S.needed().map(p=>[p.name,p])),main=used('origin/main',DAYS),today=new Date().toISOString().slice(0,10),from=new Date(Date.now()-DAYS*864e5).toISOString().slice(0,10);
    const old=[...V.files].filter(n=>!need.has(n)&&!main.has(n)&&(V.added[n]||'')<from),fresh=[...need.values()].filter(p=>!V.files.has(p.name));
    console.log(`Voice branch: ${V.files.size} packs, ${fresh.length} to add, ${old.length} to leave out.`);
    if(!dry&&(fresh.length||old.length)){
      if(V.tip)V.git('read-tree','FETCH_HEAD');for(const n of old)V.git('update-index','--force-remove',n);
      const add=(name,data)=>V.git('update-index','--add','--cacheinfo','100644,'+V.git('hash-object','-w','--stdin',{input:data}).toString().trim()+','+name);
      for(const p of fresh){const d=fs.readFileSync(path.join(S.ROOT,p.f));if(!S.good(p,d))throw new Error(p.f+' does not match its name: run pack.js again');add(p.name,d)}
      const added={};for(const n of [...V.files,...need.keys()].sort())if(!old.includes(n))added[n]=V.added[n]||today;
      add('packs.json',JSON.stringify(added,null,1)+'\n');
      add('README.md','The recorded voice of the app, kept apart from its code. This branch is always one commit: publishing a new voice\nreplaces it (shared/voice-make/publish.js on main). Never merge it, and never open a pull request from it.\n');
      const tree=V.git('write-tree','--missing-ok').toString().trim(),who=k=>git('log','-1','--format='+k).trim();
      const c=V.git('-c','user.name='+who('%an'),'-c','user.email='+who('%ae'),'-c','commit.gpgsign=false','commit-tree',tree,'-m',`Recorded voice, ${today}: ${Object.keys(added).length} packs`).toString().trim();
      V.git('push','-q','--force-with-lease=refs/heads/'+S.BRANCH+':'+V.tip,'origin',c+':refs/heads/'+S.BRANCH);
      console.log(`Done: ${Object.keys(added).length} packs on the ${S.BRANCH} branch.`)}
  }finally{V.close()}
}catch(e){console.error((e.stderr&&e.stderr.toString())||e.message);process.exit(1)}

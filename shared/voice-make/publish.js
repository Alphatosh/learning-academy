/* Keeps the "voice" release (store.js) in step with the app. Needs GH_TOKEN with write access to this repository's contents.
     node shared/voice-make/publish.js            uploads the packs that the release doesn't have yet. Run it after recording,
                                                  before the pull request, so its checks and the site can fetch them
     node shared/voice-make/publish.js --old      lists the packs that nothing has used for 30 days
     node shared/voice-make/publish.js --delete-old   deletes those
   "Used" means named by shared/voice-files.json on main, now or at any time in the last 30 days, so a change to the voice
   can be undone for a month by undoing its commit. A pack uploaded in the last 30 days is kept too: a pull request that
   isn't merged yet may need it. */
const fs=require('fs'),path=require('path'),cp=require('child_process'),S=require('./store.js'),DAYS=30,a=process.argv.slice(2);
const git=(...x)=>cp.execFileSync('git',x,{cwd:S.ROOT,maxBuffer:1e9}).toString();
/* the packs that main names or named since `days` ago */
function used(ref,days){const file='shared/voice-files.json',names=new Set();
  const since=git('log','--format=%H','--since='+days+'.days',ref,'--',file).split('\n').filter(Boolean),last=since[since.length-1];
  /* also the version just before the first change in that time: it was still in use when the time began */
  const refs=[ref,...since];if(last)try{refs.push(git('rev-parse','--verify','--quiet',last+'^').trim())}catch(e){}
  for(const r of refs){let t;try{t=git('show',`${r}:${file}`)}catch(e){continue}for(const p of S.packs(t))names.add(p.name)}return names}
module.exports={used};
if(require.main===module)(async()=>{
  if(!S.token())throw new Error('Set GH_TOKEN first.');
  let R=await S.release();
  if(a.includes('--old')||a.includes('--delete-old')){if(!R)throw new Error('There is no voice release yet.');
    if(git('rev-parse','--is-shallow-repository').trim()==='true')throw new Error('This copy has only part of the history, so it can\'t tell what was used: clone all of it (fetch-depth: 0).');
    const keep=used('origin/main',DAYS),old=[...R.files].filter(([n,f])=>!keep.has(n)&&Date.now()-Date.parse(f.at)>DAYS*864e5);
    if(!keep.size)throw new Error('main names no packs, so nothing is deleted.');
    console.log(`${R.files.size} packs in the release, ${old.length} not used for ${DAYS} days (${(old.reduce((t,[,f])=>t+f.bytes,0)/1e6).toFixed(0)} MB).`);
    if(a.includes('--delete-old'))for(const [n,f] of old){await S.api('/releases/assets/'+f.id,{method:'DELETE'});console.log('deleted',n)}return}
  if(!R){const r=await (await S.api('/releases',{method:'POST',body:JSON.stringify({tag_name:S.TAG,name:'Recorded voice',prerelease:true,make_latest:'false',body:'The recorded voice packs the app uses. Kept here so old recordings can be deleted. See shared/voice-make/store.js.'})})).json();R={id:r.id,files:new Map()}}
  const todo=[...new Map(S.needed().map(p=>[p.name,p])).values()].filter(p=>{const f=R.files.get(p.name);return !f||!f.done||f.bytes!==p.bytes});let n=0;
  await S.each(todo,3,async p=>{const d=fs.readFileSync(path.join(S.ROOT,p.f));if(!S.good(p,d))throw new Error(p.f+' does not match its name: run pack.js again');
    const half=R.files.get(p.name);if(half)await S.api('/releases/assets/'+half.id,{method:'DELETE'});
    await S.api(`${S.UP}/releases/${R.id}/assets?name=${p.name}`,{method:'POST',headers:{'Content-Type':'audio/mpeg'},body:d});console.log(`${++n} of ${todo.length} ${p.f}`)});
  console.log(`The voice release has every pack the app needs (${todo.length} uploaded).`)
})().catch(e=>{console.error(e.message);process.exit(1)});

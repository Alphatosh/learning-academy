/* Where the recorded voice packs are kept. They aren't on main, where every old recording would stay in the history for
   good: they are on a branch of their own, "recorded-voice", which is always one commit with no history. Publishing a new voice
   (publish.js) replaces that commit, so the branch holds the packs in use and the ones replaced in the last 30 days, and
   nothing older. A pack is named by its contents (pack.js), so an unchanged room keeps its files.
   shared/voice-files.json, which is on main, says which packs the app needs. packs.json on the branch: each pack → the day
   it was added. Used by fetch.js and publish.js.
   VOICE_REMOTE: another address to use in place of this repository's own; VOICE_TOKEN: a token for a private one. */
const fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto'),cp=require('child_process'),ROOT=path.join(__dirname,'..','..');
const BRANCH='recorded-voice',LIST=path.join(ROOT,'shared','voice-files.json');
/* [{f: path from the root, name: the pack's file name, bytes}] from a voice-files.json (its text) */
const packs=text=>(JSON.parse(text).packs||[]).map(   // (before Dec 26, 2026 the list had no packs)
  p=>({f:p.f,name:p.f.split('/').pop(),bytes:p.c.reduce((t,c)=>t+c[1],0)}));
const needed=()=>packs(fs.readFileSync(LIST,'utf8'));
/* Is this really the pack with that name? */
const good=(p,data)=>data.length===p.bytes&&p.name==='pack-'+crypto.createHash('sha1').update(data).digest('hex').slice(0,10)+'.mp3';
const run=(cwd,args,o={})=>cp.execFileSync('git',args,{cwd,maxBuffer:1e9,stdio:[o.input==null?'ignore':'pipe','pipe','pipe'],...o});
const remote=()=>process.env.VOICE_REMOTE||run(ROOT,['remote','get-url','origin']).toString().trim();
/* A throwaway copy of the voice branch, with only its list of files at first; a file's contents come when asked for.
   Resolves to {dir, git, tip: its commit or '', files: Set of pack names, added: packs.json, close()}. */
function open(){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'voice-')),t=process.env.VOICE_TOKEN,auth=t?['-c','http.extraheader=AUTHORIZATION: basic '+Buffer.from('x-access-token:'+t).toString('base64')]:[];
  const git=(...a)=>{const o=a[a.length-1]&&typeof a[a.length-1]==='object'?a.pop():{};return run(dir,[...auth,...a],o)},close=()=>fs.rmSync(dir,{recursive:true,force:true});
  try{git('init','-q');git('remote','add','origin',remote());
    const tip=git('ls-remote','origin','refs/heads/'+BRANCH).toString().split(/\s/)[0]||'';let files=new Set(),added={};
    if(tip){git('fetch','-q','--depth=1','--filter=blob:none','origin',BRANCH);files=new Set(git('ls-tree','--name-only','FETCH_HEAD').toString().split('\n').filter(f=>/^pack-/.test(f)));
      try{added=JSON.parse(git('show','FETCH_HEAD:packs.json'))}catch(e){}}
    return{dir,git,tip,files,added,close}}catch(e){close();throw e}}
module.exports={ROOT,BRANCH,LIST,packs,needed,good,run,open};

/* Where the recorded voice packs are kept. They aren't in git, where every old recording would stay for good: they are
   files of one GitHub release of this repository, tagged "voice". A pack is named by its contents (pack.js), so a new
   recording is a new file, an unchanged room keeps its files, and an old file can be deleted once nothing uses it.
   shared/voice-files.json, which is in git, says which packs the app needs. Used by fetch.js and publish.js.
   Set VOICE_REPO for another repository, GH_TOKEN for a private one, and VOICE_FROM to a folder or web address that
   holds the packs instead (for tests; VOICE_API is a stand-in for GitHub). */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),ROOT=path.join(__dirname,'..','..');
const REPO=process.env.VOICE_REPO||process.env.GITHUB_REPOSITORY||'Alphatosh/learning-academy',TAG='voice',API=(process.env.VOICE_API||'https://api.github.com')+'/repos/'+REPO,UP=(process.env.VOICE_API||'https://uploads.github.com')+'/repos/'+REPO;
const LIST=path.join(ROOT,'shared','voice-files.json');
/* [{f: path from the root, name: the pack's file name, bytes}] from a voice-files.json (its text) */
const packs=text=>JSON.parse(text).packs.map(p=>({f:p.f,name:p.f.split('/').pop(),bytes:p.c.reduce((t,c)=>t+c[1],0)}));
const needed=()=>packs(fs.readFileSync(LIST,'utf8'));
/* Is this really the pack with that name? */
const good=(p,data)=>data.length===p.bytes&&p.name==='pack-'+crypto.createHash('sha1').update(data).digest('hex').slice(0,10)+'.mp3';
const token=()=>process.env.GH_TOKEN||process.env.GITHUB_TOKEN||'';
async function api(url,o={}){const t=token(),r=await fetch(url.startsWith('http')?url:API+url,{...o,headers:{Accept:'application/vnd.github+json','User-Agent':'wickhollow-voice',...(t?{Authorization:'Bearer '+t}:{}),...(o.headers||{})}});
  if(!r.ok&&!(o.ok||[]).includes(r.status))throw new Error(`GitHub ${r.status} for ${o.method||'GET'} ${url.replace(/\?.*/,'')}`);return r}
/* The files in the release: Map(name → {id, bytes, at}), or null when there is no release yet. */
async function release(){const r=await api('/releases/tags/'+TAG,{ok:[404]});if(r.status===404)return null;
  const R=await r.json(),files=new Map();for(let page=1;;page++){const L=await (await api(`/releases/${R.id}/assets?per_page=100&page=${page}`)).json();
    for(const a of L)files.set(a.name,{id:a.id,bytes:a.size,at:a.created_at,done:a.state==='uploaded'});if(L.length<100)break}
  return{id:R.id,files}}
/* Do fn for each item, a few at a time. */
async function each(items,n,fn){let i=0;await Promise.all(Array.from({length:n},async()=>{while(i<items.length)await fn(items[i++])}))}
module.exports={ROOT,REPO,TAG,API,UP,LIST,packs,needed,good,token,api,release,each};

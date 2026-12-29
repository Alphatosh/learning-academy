/* Every check, in one go. Run from the repo root:
     node tests/all.js              every check that needs no browser (about 3 minutes on 4 processors)
     node tests/all.js --quick      the same, with the two long puzzle searches left out
     node tests/all.js physics      only checks with "physics" in their path
     node tests/all.js --voice      also the two long voice checks (voicepacks, and voiceflow for every room)
     node tests/all.js --browser    also the play-throughs in a real browser (needs Playwright with Chromium)
     node tests/all.js --jobs=2     how many run side by side (normally one per processor)
   It finds the checks by itself: every .js file in a tests folder, so a new one only has to be put there. A check passes if it
   ends with exit code 0. A failed check's last lines are shown. Exits with code 1 if anything failed.
   My Burrow's check and the voice checks need jsdom 26 (npm install jsdom@26); without it they are listed as left out. */
const fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process'),ROOT=path.join(__dirname,'..');
const flag=k=>process.argv.includes('--'+k),only=process.argv.slice(2).filter(a=>!a.startsWith('--'));
const jobsArg=process.argv.find(a=>a.startsWith('--jobs=')),JOBS=jobsArg?Math.max(1,+jobsArg.slice(7)||1):os.cpus().length;
const HELPERS=['tests/all.js','biology-lab/tests/play-core.js','writing-workshop/tests/grammar.js'];   // loaded by other checks, not run on their own
const VOICE=['tests/voicepacks.js','tests/voiceflow.js'];
const QUICK={'code-quest/tests/turtle.js':['--quick'],'code-quest/tests/python.js':['--quick']};
const FIRST=['code-quest/tests/turtle.js','music-studio/tests/sing.js','music-studio/tests/listen.js','code-quest/tests/python.js'];   // the longest start first

function has(m){for(const p of [m,'/tmp/hv/node_modules/'+m])try{require.resolve(p);return true}catch(e){}return false}
const folders=['tests',...fs.readdirSync(ROOT,{withFileTypes:true}).filter(d=>d.isDirectory()&&!d.name.startsWith('.')).map(d=>d.name+'/tests')].filter(d=>fs.existsSync(path.join(ROOT,d)));
const found=folders.flatMap(d=>fs.readdirSync(path.join(ROOT,d)).filter(f=>f.endsWith('.js')).map(f=>d+'/'+f)).concat('shared/voice-make/check.js')
  .filter(f=>!HELPERS.includes(f)&&(!only.length||only.some(o=>f.includes(o))));
const run=[],left=[];
for(const f of found){const src=fs.readFileSync(path.join(ROOT,f),'utf8');
  if(/playwright/.test(src)){if(!flag('browser')){left.push([f,'needs a browser: --browser']);continue}}
  else if(VOICE.includes(f)&&!flag('voice')){left.push([f,'long: --voice']);continue}
  if(/need\(['"]jsdom['"]\)/.test(src)&&!has('jsdom')){left.push([f,'needs jsdom: npm install jsdom@26']);continue}
  run.push(f)}
const rank=f=>{const i=FIRST.indexOf(f);return i<0?FIRST.length:i};run.sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b));

let k=0;const failed=[],t0=Date.now();
const one=f=>new Promise(res=>{const t=Date.now(),args=flag('quick')?QUICK[f]||[]:[];let out='';
  const p=spawn(process.execPath,[f,...args],{cwd:ROOT});const add=b=>{out=(out+b).slice(-6000)};p.stdout.on('data',add);p.stderr.on('data',add);
  p.on('error',e=>{out+=e.message;res()});
  p.on('close',c=>{console.log(`${c===0?'✓':'✗'} ${f} ${args.join(' ')}(${((Date.now()-t)/1000).toFixed(1)} s)`);
    if(c!==0){failed.push(f);console.log(out.trimEnd().split('\n').slice(-15).map(l=>'    '+l.slice(0,300)).join('\n'))}res()})});
(async()=>{
  await Promise.all(Array.from({length:Math.min(JOBS,run.length)},async()=>{while(k<run.length)await one(run[k++])}));
  if(left.length)console.log('\nLeft out:\n'+left.map(([f,w])=>`  ${f} (${w})`).join('\n'));
  console.log(`\n${run.length-failed.length} of ${run.length} checks passed in ${Math.round((Date.now()-t0)/1000)} s.${failed.length?' Failed: '+failed.join(', '):''}`);
  process.exit(failed.length||!run.length?1:0)})();

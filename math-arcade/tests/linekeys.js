/* Answer-key check for the Number Line Lab (Hands-on Lab), with the real number line tool. Run from the repo root:
     node math-arcade/tests/linekeys.js          every Number Line lesson and Lily Pad Hop, 400 runs each
     node math-arcade/tests/linekeys.js 2000     a different number of runs
   tests/keys.js already checks these lessons like every other lesson (choices, sums, where Hoppy lands). This check runs
   the real tool (shared/tools/line.js) on a stand-in for the page and goes further:
   - every build: it isn't already done at the start, "watch me" finishes it, and Hoppy then stands where the goal says
   - wrong builds are turned down: one part (or one hop, or one jump) short and one too far, with a help message that
     says where Hoppy is (on a fraction line)
   - fraction lines (setup.den): every tick from 0 to 1 is labelled, the parts as stacked fractions (2 over 4, not ½) and
     the wholes as 0 and 1; Hoppy's bubble, the hop buttons and the picture's label say the fraction Hoppy is on;
     the dashed ½ line is in the middle, a bar laid along the line has the right parts; and a "what fraction?" line shows no bubble and no fraction under Hoppy
   - whole-number lines label their left end, evenly, and their right end when the spacing reaches it; the ½ label stays
     clear of Hoppy's bubble; a phone-sized eighths line labels every eighth
   - "watch me" counting on a line with hops made numbers every hop, and no drawing or message has undefined or NaN
   Exits with code 1 and a list of problems if anything is wrong. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const RUNS=+process.argv[2]||400;
const ROOT=path.join(__dirname,'..');

/* ---------- load the Lab with a tiny stand-in for the browser (waits finish at once) ---------- */
const store={};
const ctx={console,Math,JSON,Promise,Set,Map,setTimeout:f=>{f();return 0},clearTimeout(){}};
ctx.window=ctx;ctx.addEventListener=ctx.removeEventListener=()=>{};
ctx.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]},key:()=>null,length:0};
ctx.matchMedia=()=>({matches:false});
ctx.document={addEventListener(){},querySelectorAll:()=>[],querySelector:()=>null,documentElement:{dataset:{}}};
vm.createContext(ctx);
const html=fs.readFileSync(path.join(ROOT,'lab/index.html'),'utf8');
const files=[...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1]).filter(f=>!/profiles\.js$/.test(f));
for(const f of files)vm.runInContext(fs.readFileSync(path.join(ROOT,'lab',f),'utf8'),ctx,{filename:f});
const {Lab,LabTools}=ctx;

const fails=[],seen=new Set();let builds=0,asks=0,refused=0,lines=0;
function bad(where,msg,st){const k=where.replace(/step \d+/,'')+'|'+msg.replace(/\d+/g,'#');if(seen.has(k))return;seen.add(k);
  fails.push(`${where}: ${msg}${st?'\n      '+JSON.stringify({say:st.say,setup:st.setup,goal:st.goal,ask:st.ask}).slice(0,400):''}`)}
const plain=t=>String(t).replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();

/* a stand-in element that keeps every drawing, so the frames of a "watch me" count can be looked at */
function fakeEl(w=600){let h='';const e={frames:[],querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},contains:()=>false,closest:()=>null,clientWidth:w};
  Object.defineProperty(e,'innerHTML',{get:()=>h,set:v=>{h=v;e.frames.push(v)}});return e}
function makeTool(setup,goalFn,w){const el=fakeEl(w),nudges=[];const tool=LabTools.line(el,setup,{nudge:t=>nudges.push(t),goal:goalFn});return{tool,el,nudges}}
/* where a build's goal puts Hoppy */
const target=(S,g)=>g.kind==='at'?g.n:g.kind==='move'?(S.start??S.from??0)+g.by:g.n;
const fracText=(v,d)=>v%d?`${v}⁄${d}`:String(v/d);

/* what the tool drew is right for this line */
function drawn(where,el,S,st){const h=el.innerHTML;lines++;
  if(/undefined|NaN|\[object/.test(h))bad(where,'the tool drew undefined/NaN',st);
  if(!S.den){wholeLabels(where,h,S,st);return}const d=S.den,lo=S.from??0,hi=S.to??20;
  /* the tick labels: the wholes as plain numbers, the parts as stacked fractions with the right bottom number */
  const stacked=[...h.matchAll(/<g class="nl-lab nl-fl[^"]*"><text[^>]*>(\d+)<\/text><line[^>]*\/><text[^>]*>(\d+)<\/text><\/g>/g)].map(m=>[+m[1],+m[2]]);
  if(stacked.some(([n,b])=>b!==d||n%d===0))bad(where,`a tick is labelled with the wrong fraction: ${JSON.stringify(stacked)}`,st);
  const want=[];if(S.labels!=='wholes')for(let v=lo;v<=hi;v++)if(v%d)want.push(v);
  if(stacked.map(x=>x[0]).join()!==want.join())bad(where,`on a 600-wide line every part should be labelled: ${stacked.map(x=>x[0]).join()} vs ${want.join()}`,st);
  const wholes=[...h.matchAll(/<text [^>]*class="nl-lab(?: on)?"[^>]*>(\d+)<\/text>/g)].map(m=>+m[1]),wantW=[];for(let v=lo;v<=hi;v++)if(v%d===0)wantW.push(v/d);
  if(wholes.join()!==wantW.join())bad(where,`the wholes should be labelled ${wantW.join(', ')}, not ${wholes.join(', ')}`,st);
  if(/½|¼|¾|⅓/.test(h))bad(where,'a tick label uses a short fraction like ½ (the line names parts: 2⁄4)',st);
  if(S.bar!=null){const parts=(h.match(/class="fb-pr/g)||[]).length,on=(h.match(/class="fb-pr on/g)||[]).length;
    if(parts!==d||on!==S.bar)bad(where,`the bar along the line has ${parts} parts and ${on} coloured, it should have ${d} and ${S.bar}`,st)}
  if(S.half){const m=h.match(/<line x1="([\d.]+)"[^>]*class="nl-half"/),xs=[...h.matchAll(/<line x1="([\d.]+)" y1="[\d.]+" x2="[\d.]+" y2="[\d.]+" class="nl-tick"/g)].map(x=>+x[1]);
    const mid=(xs[0]+xs[d])/2;if(!m||Math.abs(+m[1]-mid)>.5)bad(where,'the dashed ½ line isn’t in the middle of 0 and 1',st);
    /* the ½ label sits below Hoppy's bubble lane (the bubble reaches y 48), so a bubble right above ½ never covers it */
    const hy=+((h.match(/<g class="nl-hl"><text x="[\d.]+" y="([\d.]+)"/)||[])[1]||0);if(hy-15<50)bad(where,`the ½ label (top at y ${hy-15}) runs into Hoppy’s bubble`,st);
    if(!/<g class="nl-hl"><text[^>]*>1<\/text><line[^>]*\/><text[^>]*>2<\/text><\/g>/.test(h))bad(where,'the dashed line isn’t labelled 1 over 2',st)}}
/* a whole-number line: the labels are whole numbers on the line, evenly spaced, starting at the left end, and the right
   end is labelled whenever the spacing reaches it */
function wholeLabels(where,h,S,st){const lo=S.from??0,hi=S.to??20;
  const L=[...h.matchAll(/<text [^>]*class="nl-lab(?: on)?"[^>]*>(-?\d+)<\/text>/g)].map(m=>+m[1]);
  if(!L.length||L[0]!==lo){bad(where,`the line from ${lo} doesn’t label ${lo}: ${L.join(',')}`,st);return}
  const g=L.length>1?L[1]-L[0]:hi-lo;if(L.some((v,i)=>v!==lo+i*g)||L[L.length-1]>hi)bad(where,`the labels aren’t evenly spaced: ${L.join(',')}`,st);
  if((hi-lo)%g===0&&L[L.length-1]!==hi)bad(where,`the right end, ${hi}, isn’t labelled: ${L.join(',')}`,st)}
/* Hoppy's bubble and the picture's label say where Hoppy is */
function says(where,el,S,pos,st,jumps){const h=el.innerHTML,d=S.den;
  /* the bubble: a whole number, or a stacked fraction (top number, bar, bottom number) read as "3⁄4" */
  const bf=h.match(/class="nl-bub"[^>]*>(?:(?!<\/g><\/g>).)*?class="nl-bf"><text[^>]*>(\d+)<\/text><line[^>]*\/><text[^>]*>(\d+)<\/text>/s);
  const bub=bf?[0,`${bf[1]}⁄${bf[2]}`]:h.match(/class="nl-bub"[^>]*><rect[^>]*\/><text[^>]*>([^<]*)<\/text>/s);
  if(S.hideCounts){if(bub)bad(where,'a "what number?" line shows Hoppy’s bubble',st);
    if(d&&/class="nl-lab nl-fl on"|class="nl-lab on"/.test(h))bad(where,'a "what fraction?" line marks the number under Hoppy',st);return}
  const want=d?fracText(pos,d):String(pos);
  if(!bub||bub[1]!==want)bad(where,`the bubble says ${bub&&bub[1]}, Hoppy is on ${want}`,st);
  /* on a 600-wide fraction line every jump is labelled with its size, as a stacked fraction (+1⁄4) */
  if(d&&jumps){const al=[...h.matchAll(/class="nl-al nl-af[^"]*"><text[^>]*>([+−])<\/text><text[^>]*>(\d+)<\/text><line[^>]*\/><text[^>]*>(\d+)<\/text>/g)].map(m=>(m[1]==='+'?1:-1)*+m[2]+'/'+m[3]);
    const want=jumps.filter(j=>j%d).map(j=>j+'/'+d);if(al.join()!==want.join())bad(where,`the jumps are labelled ${al.join(' ')}, Hoppy made ${want.join(' ')}`,st)}
  const lab=(h.match(/aria-label="([^"]*)"/)||[])[1]||'';
  const words=d?(pos%d?LabTools.fracWords(pos,d):String(pos/d)):String(pos);
  if(!lab.includes(`Hoppy is on ${words}.`))bad(where,`the picture’s label doesn’t say Hoppy is on ${words}: ${lab}`,st);
  if(d&&!lab.includes(`cut into ${LabTools.partName(d,true)}`))bad(where,'the picture’s label doesn’t say what the line is cut into',st)}

/* one build: not done at the start, "watch me" finishes it, and wrong places are turned down */
async function build(where,S,goal,st){builds++;
  const {tool,el,nudges}=makeTool(S,()=>goal);drawn(where,el,S,st);
  if(tool.check(goal).ok)bad(where,'the build is already done before the child does anything',st);
  const r0=tool.check(goal);if(!r0.msg||/undefined|NaN/.test(r0.msg))bad(where,'no help message (or undefined) when it isn’t done: '+r0.msg,st);
  /* Pip keeps showing "watch me" until it's right (a skip count takes one jump each time) */
  for(let k=0;k<30&&!tool.check(goal).ok;k++)await tool.auto(goal);const t=target(S,goal),s=tool.state();
  if(!tool.check(goal).ok)bad(where,`"watch me" didn’t finish it: Hoppy is on ${s.pos}, the goal is ${t}`,st);
  if(s.pos!==t)bad(where,`Hoppy is on ${s.pos} after "watch me", the goal is ${t}`,st);
  if(goal.kind==='move'&&!s.jumps.every(j=>j===Math.sign(goal.by)))bad(where,'"watch me" made hops that aren’t single hops the right way',st);
  if(goal.kind==='skip'&&!s.jumps.every(j=>j===goal.size))bad(where,'"watch me" made jumps of the wrong size',st);
  drawn(where,el,S,st);says(where,el,S,s.pos,st,s.jumps);
  if(S.den&&!S.hideCounts){const btn=[...el.innerHTML.matchAll(/aria-label="Hop (?:forward|back) ([^"]+)"/g)].map(m=>m[1]);
    for(const b of btn)if(b!==`1 ${LabTools.partName(S.den)}`)bad(where,`a hop button says ${b}, but each hop is 1 ${LabTools.partName(S.den)}`,st)}
  /* wrong builds: one short and one too far (the tool shows where Hoppy would be) */
  const lo=S.from??0,hi=S.to??20;
  for(const w of [t-1,t+1,t-(goal.size||0),t+(goal.size||0)]){if(w===t||w<lo||w>hi)continue;
    const g2=goal.kind==='skip'?{kind:'skip',size:goal.size,n:w}:goal.kind==='move'?{kind:'move',by:w-(S.start??lo)}:{kind:'at',n:w};
    if(goal.kind==='skip'&&w%goal.size)continue;if(goal.kind==='move'&&Math.sign(g2.by)!==Math.sign(goal.by))continue;
    const x=makeTool(S,()=>g2);for(let k=0;k<30&&!x.tool.check(g2).ok;k++)await x.tool.auto(g2);if(x.tool.state().pos!==w)continue;refused++;
    const r=x.tool.check(goal);if(r.ok)bad(where,`Hoppy on ${w} is accepted, the goal is ${t}`,st);
    if(!r.msg||/undefined|NaN/.test(r.msg))bad(where,'a wrong build gets no help message (or undefined): '+r.msg,st);
    if(S.den&&w%S.den&&!plain(r.msg).includes(`${w}⁄${S.den}`))bad(where,`the help message doesn’t say Hoppy is on ${w}⁄${S.den}: ${plain(r.msg)}`,st)}
  return{tool,el,nudges}}

/* one question: the tool on screen fits the question */
async function question(where,S,st){asks++;const d=S.den;
  const {tool,el}=makeTool(S,()=>null);tool.lock(true);drawn(where,el,S,st);
  const s=tool.state();says(where,el,S,s.pos,st,s.jumps);
  if(st.watch&&st.watch.show==='hops'&&(S.jumps||[]).length){const n=S.jumps.length;el.frames.length=0;await tool.highlight('hops');
    const most=Math.max(0,...el.frames.map(f=>(f.match(/class="nl-badge"/g)||[]).length));
    if(most!==n)bad(where,`"watch me" numbered ${most} hops, Hoppy made ${n}`,st)}
  if(d&&S.jumps&&S.hideCounts){const end=s.pos,ans=plain(st.ask.ans);
    if(typeof st.ask.ans==='string'&&ans!==fracText(end,d))bad(where,`Hoppy is on ${fracText(end,d)}, the answer is ${ans}`,st)}}

(async()=>{
  const LS=Lab.LESSONS.filter(l=>l.group==='line');
  if(!LS.some(l=>l.id==='line-fractions'))bad('lessons','Fractions on a number line isn’t loaded');
  const runs=[...LS.map(l=>[l.id,()=>l.make(),false]),['game line',()=>Lab.GAMES.line.rounds(),true]];
  for(const [id,mk,fresh] of runs){const n=id==='line-fractions'?RUNS:Math.ceil(RUNS/4);
    for(let r=0;r<n;r++){const list=mk();let cur=null;
      for(let k=0;k<list.length;k++){const st=list[k],where=`${id} step ${k+1}`;if(fresh)cur=null;
        if(st.tool)cur=st.tool==='line'?st.setup:null;
        if(!cur)continue;
        if(st.goal&&typeof st.goal==='object')await build(where,cur,st.goal,st);
        else if(st.ask)await question(where,cur,st);
        else if(st.tool){const {el}=makeTool(cur,()=>null);drawn(where,el,cur,st)}}}}
  /* a phone (340 px across): a 0 to 1 line in eighths still labels every eighth */
  {const {el}=makeTool({from:0,to:8,den:8,start:0},()=>null,340);const n=(el.innerHTML.match(/class="nl-lab nl-fl/g)||[]).length;
    if(n!==7)bad('phone',`a 340-wide eighths line labels ${n} of the 7 eighths`)}
  /* a narrow phone: a 0 to 1 line in eighths still labels 0, 1 and the parts that fit, all with the right bottom number */
  {const {el}=makeTool({from:0,to:8,den:8,start:0},()=>null,300);const h=el.innerHTML;
    const st=[...h.matchAll(/<g class="nl-lab nl-fl[^"]*"><text[^>]*>(\d+)<\/text><line[^>]*\/><text[^>]*>(\d+)<\/text><\/g>/g)].map(m=>[+m[1],+m[2]]);
    if(!/>0<\/text>/.test(h)||!/>1<\/text>/.test(h))bad('phone','0 and 1 aren’t labelled on a narrow eighths line');
    if(st.some(([n,b])=>b!==8))bad('phone','a label on a narrow eighths line has the wrong bottom number')}
  console.log(`Checked ${LS.length} Number Line lessons and Lily Pad Hop with the real line tool: ${builds} builds ("watch me" finishes each), ${refused} wrong builds turned down, ${asks} questions, ${lines} drawings.`);
  if(fails.length){console.log(`\n${fails.length} problem${fails.length===1?'':'s'}:\n- `+fails.slice(0,60).join('\n- '));process.exit(1)}
  console.log('The number line tool agrees with every answer key.');
})().catch(e=>{console.log('linekeys.js crashed: '+(e&&e.stack||e));process.exit(1)});

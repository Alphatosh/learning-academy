/* Answer-key check for the Coin Shop Lab (Hands-on Lab). Run from the repo root:
     node math-arcade/tests/coinkeys.js          every coin lesson and the Pay Exactly game, 400 runs each
     node math-arcade/tests/coinkeys.js 2000     a different number of runs
   tests/keys.js already checks the coin lessons like every other lesson (choices, sums, totals, change, fewest coins).
   This check goes further, with the real coin tool (shared/tools/coins.js) running on a stand-in for the page:
   - the fewest coins: for every amount from 5¢ to $10, the tool's fewest() and Pip's "biggest coin that fits" trick
     both give the true fewest, found by trying every way; the same with only nickels, dimes and quarters
   - every trade is worth the same on both sides, and the coin pictures show the right values
   - every build in every run: it isn't already done at the start, "watch me" finishes it, and what's on the tray then is
     right, checked again here: the amount, the fewest coins (tried every way), a way different from Pip's, the change
     (paid take away the price), and trades that keep the total
   - wrong builds are turned down: a nickel too much or too little, a way with more coins than the fewest, Pip's own way
   - a "how much money?" tray never shows its total, and no drawing has undefined or NaN in it
   - Pip's counting words add up: "biggest coin first: 25¢, 35¢, 45¢" goes biggest coin first and ends on the total,
     "count up from $1.35: $1.40, $1.50, $1.75, $2" goes up by one coin at a time and ends on what was paid,
     and the penny rounding examples round to the nearest 5¢ the way Canada does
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
const {Lab,LabTools}=ctx,CM=LabTools.coinMath;
if(!files.some(f=>/tools\/coins\.js$/.test(f))||!files.some(f=>/lessons-coins\.js$/.test(f))){console.log('lab/index.html doesn’t load the coin tool and lessons');process.exit(1)}

const fails=[],seen=new Set();let builds=0,asks=0,tries=0;
function bad(where,msg,st){const k=where.replace(/step \d+/,'')+'|'+msg.replace(/\d+/g,'#');if(seen.has(k))return;seen.add(k);
  fails.push(`${where}: ${msg}${st?'\n      '+JSON.stringify({say:st.say,setup:st.setup,goal:st.goal,ask:st.ask}).slice(0,400):''}`)}

/* ---------- money, worked out here on its own ---------- */
const V=[200,100,25,10,5],sum=a=>a.reduce((x,y)=>x+y,0);
const money=c=>c<100?c+'¢':c%100?`$${Math.floor(c/100)}.${String(c%100).padStart(2,'0')}`:`$${c/100}`;
const cents=s=>{s=s.trim();let m=s.match(/^\$(\d+)\.(\d\d)$/);if(m)return+m[1]*100+ +m[2];m=s.match(/^\$(\d+)$/);if(m)return+m[1]*100;m=s.match(/^(\d+)¢$/);return m?+m[1]:NaN};
/* the fewest coins for n from these kinds, by trying every count of every coin */
const BR={};
function brute(n,kinds=V){const key=n+'|'+kinds;if(key in BR)return BR[key];const ks=[...kinds].sort((a,b)=>b-a);let best=Infinity;
  const go=(k,left,used)=>{if(used>=best)return;if(k===ks.length){if(!left)best=used;return}const v=ks[k];for(let c=Math.floor(left/v);c>=0;c--)go(k+1,left-c*v,used+c)};
  go(0,n,0);return BR[key]=best}
const plain=t=>String(t).replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
const texts=v=>v==null?[]:Array.isArray(v)?v.flatMap(texts):[String(v)];

/* ---------- 1. the fewest coins, every amount ---------- */
for(let n=5;n<=1000;n+=5){const b=brute(n),f=CM.fewest(n),g=CM.greedy(n);
  if(!f||f.length!==b||sum(f)!==n)bad('fewest',`${money(n)}: fewest() gives ${f&&f.join('+')}, but the fewest is ${b} coins`);
  if(!g||g.length!==b||sum(g)!==n)bad('trick',`${money(n)}: biggest-coin-first gives ${g&&g.join('+')}, but the fewest is ${b} coins`);
  if(n<200){const s=[5,10,25],bs=brute(n,s),fs=CM.fewest(n,s),gs=CM.greedy(n,s);
    if(!fs||fs.length!==bs||!gs||gs.length!==bs)bad('fewest',`${money(n)} with nickels, dimes and quarters: ${fs&&fs.length} / ${gs&&gs.length}, the fewest is ${bs}`)}
  if(CM.money(n)!==money(n))bad('money',`${n}¢ is written ${CM.money(n)}`)}
if(CM.fewest(3)!==null||CM.fewest(-5)!==null)bad('fewest','amounts that aren’t a multiple of 5¢ can’t be made');
/* ---------- 2. trades and pictures ---------- */
for(const [id,T] of Object.entries(CM.TRADES)){if(T.give[0]*T.give[1]!==T.get[0]*T.get[1])bad('trade '+id,`${CM.tradeWords(id)} isn’t worth the same`);
  const w=CM.tradeWords(id).replace('→','=').replace(/^\w+ /,'');const m=w.match(/^(\d+) (\w+) = (\d+) (\w+)$/);
  const val=nm=>V.find(v=>CM.NAME[v]===nm.replace(/s$/,'')||CM.coinName(v,2)===nm);
  if(!m||+m[1]*val(m[2])!==+m[3]*val(m[4]))bad('trade '+id,`the button words "${CM.tradeWords(id)}" aren’t worth the same`)}
{const row=LabTools.coinRow([25,10,5],['25¢','35¢','40¢']);if(!/role="img"/.test(row)||!/aria-label="1 quarter, 1 dime and 1 nickel"/.test(row))bad('coinRow','picture has no label: '+row.slice(0,120))}

/* ---------- the tool on a stand-in for the page ---------- */
function fakeEl(){return{innerHTML:'',querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},contains:()=>false,closest:()=>null,clientWidth:600}}
function makeTool(setup,goalFn){const el=fakeEl(),nudges=[];const tool=LabTools.coins(el,setup,{nudge:t=>nudges.push(t),goal:goalFn});return{tool,el,nudges}}
/* a fresh tool with these coins on the tray, to try a build that should be turned down */
function trial(setup,coins,goal){const t=makeTool({...setup,tray:coins,fixed:false},()=>goal);tries++;return t.tool.check(goal)}
const draws=(where,el,setup,st)=>{if(/undefined|NaN|\[object/.test(el.innerHTML))bad(where,'the tool drew undefined/NaN',st);
  if(setup.hideTotal&&!setup.ways){const tot=sum(setup.tray||[]);if((setup.tray||[]).length&&(new RegExp(`Total ${money(tot).replace('$','\\$')}|tray: <b>`).test(el.innerHTML)))bad(where,'a "how much?" tray shows its total',st)}};
/* "biggest coin first: 25¢, 35¢" and "count up from $1.35: $1.40, …": every step is one coin */
function checkWords(where,st,setup){const all=[...texts(st.say),...texts(st.hints),...texts(st.done),...texts(st.why),st.watch&&st.watch.say,st.switchTo&&st.switchTo.say].filter(Boolean).map(plain);
  for(const t of all){
    /* "biggest coin first: 25¢, 35¢, 45¢" or "biggest first: 25¢. Then count on: 35¢, 45¢" */
    for(const m of t.matchAll(/[Bb]iggest (?:coin )?first: ((?:(?:\$\d+(?:\.\d\d)?|\d+¢)(?:, |\.|$))+)(?: ?Then count on: ((?:(?:\$\d+(?:\.\d\d)?|\d+¢)(?:, |\.|$))+))?/g)){
      const ls=(m[1]+(m[2]?', '+m[2]:'')).replace(/\., /g,', ').split(', ').map(x=>cents(x.replace(/\.$/,'')));
      const steps=ls.map((v,k)=>k?v-ls[k-1]:v);if(ls.some(isNaN))continue;
      if(steps.some(d=>!V.includes(d))||steps.some((d,k)=>k&&d>steps[k-1]))bad(where,`counting on isn’t biggest coin first, one coin at a time: "${m[0]}"`,st);
      if(setup&&setup.tray&&/how much/i.test(plain(texts(st.say).join(' ')))&&ls[ls.length-1]!==sum(setup.tray))bad(where,`the count ends on ${money(ls[ls.length-1])}, the tray has ${money(sum(setup.tray))}`,st)}
    for(const m of t.matchAll(/[Cc]ount up from (\$\d+(?:\.\d\d)?|\d+¢): ((?:(?:\$\d+(?:\.\d\d)?|\d+¢)(?:, |\.|$))+)/g)){const p=cents(m[1]),ls=m[2].split(', ').map(x=>cents(x.replace(/\.$/,'')));
      const steps=ls.map((v,k)=>v-(k?ls[k-1]:p));if(steps.some(d=>!V.includes(d)))bad(where,`counting up goes up by something that isn’t a coin: "${m[0]}"`,st);
      const paid=setup&&setup.paid!=null?setup.paid:(t.match(/pay with (a loonie|a toonie|a \$5 bill)/)||[])[1];const P=typeof paid==='number'?paid:{'a loonie':100,'a toonie':200,'a $5 bill':500}[paid];
      if(P!=null&&ls[ls.length-1]!==P)bad(where,`counting up from ${m[1]} ends on ${money(ls[ls.length-1])}, not ${money(P)}`,st);
      if(setup&&setup.price!=null&&p!==setup.price)bad(where,`counts up from ${m[1]}, the price is ${money(setup.price)}`,st)}
    /* Canada rounds cash to the nearest 5¢: 1, 2 down to 0; 3, 4 up to 5; 6, 7 down to 5; 8, 9 up to 10 */
    for(const m of t.matchAll(/(\$\d+(?:\.\d\d)?|\d+¢) is paid as (\$\d+(?:\.\d\d)?|\d+¢)/g)){const a=cents(m[1]),b=cents(m[2]),d=a%10,want=a-d+({0:0,1:0,2:0,3:5,4:5,5:5,6:5,7:5,8:10,9:10})[d];
      if(b!==want)bad(where,`"${m[0]}" should be ${money(want)}`,st);if(d===0||d===5)bad(where,`"${m[0]}": that price needs no rounding`,st)}}}

/* one lesson run (or the 8 rounds of the game, each with its own tool) */
async function run(where,list,fresh){let cur=null,curSetup=null;
  for(let k=0;k<list.length;k++){const st=list[k],w=`${where} step ${k+1}`;
    /* like the lesson player: a step with a tool gets a fresh one, a step without keeps the last (a game round never does) */
    if(st.tool){cur=st.tool==='coins'?makeTool(st.setup,()=>st.goal):null;curSetup=cur?st.setup:null}else if(fresh){cur=null;curSetup=null}
    if(cur)cur.tool.lock(!st.goal);
    checkWords(w,st,curSetup);
    if(cur)draws(w,cur.el,curSetup,st);
    if(st.ask){asks++;continue}
    if(st.goal==null)continue;builds++;
    if(!cur){bad(w,'a build with no coin tool',st);continue}
    const g=st.goal,S=curSetup,T=cur.tool,purse=S.purse&&S.purse.length?S.purse:V;
    if(st.tool&&T.check(g).ok)bad(w,'the build is already done before the child does anything',st);
    /* builds that should be turned down */
    if(g.kind==='amount'||g.kind==='fewest'){const f=CM.fewest(g.n,purse);
      if(purse.includes(5)){if(trial(S,f.concat(5),g).ok)bad(w,'a nickel too much is accepted',st)}
      if(f.length>1&&trial(S,f.slice(1),g).ok)bad(w,'a coin too little is accepted',st);
      if(g.kind==='fewest'){/* swap the smallest coin that can be swapped for smaller ones: more coins, same amount */
        const k2=f.findIndex(v=>v>5&&purse.some(x=>x<v));if(k2>=0){const v=f[k2],sm=CM.fewest(v,purse.filter(x=>x<v)),more=f.filter((x,j)=>j!==k2).concat(sm);
          const r=trial(S,more,g);if(r.ok)bad(w,`${more.length} coins accepted as the fewest for ${money(g.n)}`,st);else if(!/fewer/.test(r.msg))bad(w,'turned down without saying "fewer": '+r.msg,st)}}
      if(g.not)for(const p of g.not)if(trial(S,p,g).ok)bad(w,'Pip’s own way is accepted as a different way',st);
      /* a different way that's right is accepted */
      if(g.kind==='amount'){const other=CM.otherWay(g.n,purse,g.not||[]);if(other&&!trial(S,other,g).ok)bad(w,`${CM.describe(other)} is turned down for ${money(g.n)}`,st)}}
    /* "watch me" finishes it, and the tray is right */
    const before=T.state();await T.auto(g);const after=T.state();
    if(!T.check(g).ok){bad(w,`"watch me" didn’t finish it: ${JSON.stringify(after)}`,st);continue}
    if(g.kind==='amount'||g.kind==='fewest'){if(after.total!==g.n)bad(w,`the tray has ${money(after.total)}, not ${money(g.n)}`,st);
      if(after.coins.some(v=>!purse.includes(v)&&!(S.tray||[]).includes(v)))bad(w,'"watch me" used a coin that isn’t in the purse',st);
      if(after.count>20)bad(w,'more than 20 coins on the tray',st)}
    if(g.kind==='fewest'&&after.count!==brute(g.n,purse))bad(w,`${after.count} coins for ${money(g.n)}, the fewest is ${brute(g.n,purse)}`,st);
    if(g.not&&g.not.some(p=>CM.same(p,after.coins)))bad(w,'"watch me" made Pip’s way again',st);
    if(S.paid!=null&&(g.n!==S.paid-S.price||S.price+after.total!==S.paid))bad(w,`change: ${money(S.price)} + ${money(after.total)} isn’t ${money(S.paid)}`,st);
    if(g.kind==='shape'){if(after.total!==before.total)bad(w,`trading changed the total from ${money(before.total)} to ${money(after.total)}`,st);
      for(const [v,n] of Object.entries(g.c))if(after.coins.filter(x=>x===+v).length!==n)bad(w,`wanted ${n} × ${v}¢ after trading`,st)}
    /* the counting "watch me" pictures run without trouble */
    await T.highlight('count');await T.highlight('countup');draws(w,cur.el,S,st)}}

(async()=>{
  const L=Lab.LESSONS.filter(l=>l.group==='coins'),G=Lab.GAMES.coins;
  if(L.length<4)bad('lessons',`only ${L.length} coin lessons`);if(!G)bad('game','no Pay Exactly game');
  const grp=Lab.GROUPS.find(g=>g.id==='coins');if(!grp||grp.game!=='coins')bad('labs.js','the Coin Shop Lab isn’t in Lab.GROUPS with its game');
  for(const l of L){if(l.concept!=='money')bad(l.id,'skill should be money');
    for(let r=0;r<RUNS;r++){const s=l.make();if(s.length<6||s.length>9)bad(l.id,`${s.length} steps (6 to 9)`);await run(l.id,s,false)}}
  if(G)for(let r=0;r<RUNS;r++){const s=G.rounds();if(s.length!==8)bad('game coins',s.length+' rounds');await run('game coins',s,true)}
  /* new amounts each run */
  for(const l of L){const a=JSON.stringify(l.make().map(s=>[s.setup,s.goal,s.ask&&s.ask.ans]));let same=0;for(let r=0;r<20;r++)if(JSON.stringify(l.make().map(s=>[s.setup,s.goal,s.ask&&s.ask.ans]))===a)same++;
    if(same>2)bad(l.id,'the amounts hardly change from run to run')}
  console.log(`Checked the fewest coins for every amount up to $10, ${Object.keys(CM.TRADES).length} trades, and ${L.length} coin lessons and the ${G?G.title:'?'} game, ${RUNS} runs each: ${builds} builds finished by "watch me", ${tries} wrong builds tried, ${asks} questions.`);
  if(fails.length){console.log(`\n${fails.length} problem${fails.length===1?'':'s'}:\n- `+fails.slice(0,60).join('\n- '));process.exit(1)}
  console.log('All coin answer keys are right.');
})().catch(e=>{console.error(e);process.exit(1)});

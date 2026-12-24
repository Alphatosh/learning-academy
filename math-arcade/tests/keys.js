/* Answer-key check for the Hands-on Lab. Run from the repo root:
     node math-arcade/tests/keys.js            every lesson's make() 1,500 times
     node math-arcade/tests/keys.js 5000       a different number of runs
   It loads the real Lab files (engine, tools, lessons) with no browser, then for every step of every run checks:
   - every answer is among its choices exactly once, the choices are all different, and no choice has a " in it
   - number choices are whole numbers 0 or more, and no written choice (3 × 4, 2⁄4) is worth the same as the answer
   - every sum written in the words is right: a × b = n, a + b = c + d, ½ = 2⁄4, 17 ÷ 5 = 3 r 2 (both in what Pip says
     and in hints, "watch me" and "why"), and every question like "8 + ? = 13" or "What is 27 + 15?" is right with the answer
   - Yes/No questions match the scale, mystery boxes balance, and "which is bigger?" matches the fractions
   - fraction lines (Fractions on a number line): "what fraction is Hoppy on?" is where the hops end, "closer to 0 or 1?"
     matches Hoppy's fraction against ½ (and Hoppy is never on ½), and Pip names the fraction Hoppy has to reach
     (tests/linekeys.js runs the line tool itself)
   - coins: money is read as cents ($1.35 + 65¢ = $2), "how much money?" is the tray's total, change is what was paid take
     away the price, and the fewest coins are found again by trying every way (tests/coinkeys.js runs the coin tool itself)
   - every build can be done with that tool's setup (sizes, limits and goals fit), and every ask has hints and a "why"
   - quick checks are numbered 1 … n in order, and no text has undefined, NaN or [object in it
   - the same for every mini-game's 8 rounds (game.js), and every Lab has a story bit after each of its lessons (labs.js)
   - every race question kind (Arcade.gen for each spec in race/index.html): the answer is among its choices once, the
     sums in the answer and the explanation are right, a "?" question is right with the answer and with no other choice,
     "which is bigger?" is right, and every skill not marked cup:'lab' has a race track and an Arena bay
   - "which is closer to 1?" (Fraction Falls): three different fractions less than 1 (no ties), the answer is the one with the
     smallest gap to 1, and every reason in the explanation is true (parts short, smallest parts, more or less than half)
   Exits with code 1 and a list of problems if anything is wrong. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const RUNS=+process.argv[2]||1500;
const ROOT=path.join(__dirname,'..');

/* ---------- load the Lab with a tiny stand-in for the browser ---------- */
const store={};
const ctx={console,Math,JSON,Promise,setTimeout,clearTimeout,Set,Map};
ctx.window=ctx;
ctx.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]},key:()=>null,length:0};
ctx.matchMedia=()=>({matches:false});
ctx.document={addEventListener(){},querySelectorAll:()=>[],querySelector:()=>null,documentElement:{dataset:{}}};
vm.createContext(ctx);
/* the same files, in the same order, as lab/index.html loads them (profiles.js needs a real page, and arcade.js works without it) */
const html=fs.readFileSync(path.join(ROOT,'lab/index.html'),'utf8');
const files=[...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1]).filter(f=>!/profiles\.js$/.test(f));
for(const f of files)vm.runInContext(fs.readFileSync(path.join(ROOT,'lab',f),'utf8'),ctx,{filename:f});
const {Lab,LabTools,Arcade}=ctx;

/* ---------- problems ---------- */
const fails=[],seenFail=new Set();let steps=0,asks=0,builds=0,sums=0;
function bad(where,msg,st){const k=where+'|'+msg.replace(/\d+/g,'#');if(seenFail.has(k))return;seenFail.add(k);
  fails.push(`${where}: ${msg}${st?'\n      '+JSON.stringify(brief(st)).slice(0,400):''}`)}
const brief=st=>({say:st.say,ask:st.ask,setup:st.setup,goal:st.goal});

/* ---------- reading the words ---------- */
const plain=t=>String(t).replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
const texts=v=>v==null?[]:Array.isArray(v)?v.flatMap(texts):[String(v)];
/* fractions as exact values: [top, bottom] */
const VULGAR={'½':[1,2],'⅓':[1,3],'⅔':[2,3],'¼':[1,4],'¾':[3,4]};
const num=s=>{s=s.trim();if(VULGAR[s])return VULGAR[s];const f=s.match(/^(\d+)⁄(\d+)$/);if(f)return[+f[1],+f[2]];return/^\d+$/.test(s)?[+s,1]:null};
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const red=([n,d])=>{if(d<0){n=-n;d=-d}const g=gcd(n,d)||1;return[n/g,d/g]};
const OPS={'+':(a,b)=>[a[0]*b[1]+b[0]*a[1],a[1]*b[1]],'−':(a,b)=>[a[0]*b[1]-b[0]*a[1],a[1]*b[1]],'×':(a,b)=>[a[0]*b[0],a[1]*b[1]],'÷':(a,b)=>[a[0]*b[1],a[1]*b[0]]};
/* value of "5 × 6 + 2 × 6" (× and ÷ first), or null if it isn't plain arithmetic */
function evalExpr(s){const t=s.trim().split(/\s+/);if(t.length%2===0)return null;
  const vals=[],ops=[];for(let k=0;k<t.length;k++){if(k%2){if(!OPS[t[k]])return null;ops.push(t[k])}else{const v=num(t[k]);if(!v)return null;vals.push(v)}}
  const v2=[vals[0]],o2=[];for(let k=0;k<ops.length;k++){if(ops[k]==='×'||ops[k]==='÷'){const a=v2.pop();if(ops[k]==='÷'&&vals[k+1][0]===0)return null;v2.push(red(OPS[ops[k]](a,vals[k+1])))}else{o2.push(ops[k]);v2.push(vals[k+1])}}
  let r=v2[0];for(let k=0;k<o2.length;k++)r=red(OPS[o2[k]](r,v2[k+1]));return red(r)}
const same=(a,b)=>a&&b&&a[0]*b[1]===b[0]*a[1];
const show=v=>v[1]===1?String(v[0]):v[0]+'/'+v[1];
const TERM='(?:\\d+⁄\\d+|\\d+|[½⅓⅔¼¾])',EXPR=`${TERM}(?: [+−×÷] ${TERM})*`;
const EQN=new RegExp(`${EXPR}(?: = ${EXPR})+`,'g');
const IS=new RegExp(`(?<![\\d⁄] ?[+−×÷]? ?)(${TERM}(?: [+−×÷] ${TERM})+) is (${TERM})(?![\\d⁄]| [+−×÷])`,'g');
/* every "a op b = c" in the text must be right */
/* money as cents, so sums with coins can be read: $2.35 -> 235, $1 -> 100, 25¢ -> 25 */
const cents=t=>t.replace(/\$(\d+)\.(\d\d)(?!\d)/g,(m,d,c)=>String(+d*100+ +c)).replace(/\$(\d+)/g,(m,d)=>String(+d*100)).replace(/(\d+)¢/g,'$1');
function checkSums(where,text,st){let t=cents(plain(text))
    /* "4 parts × 2 = 8 parts", "2 coloured × 2 = 4 coloured": drop the unit words so the sum can be read */
    .replace(/(\d) (?:parts?|coloured) (?=[+−×÷=] )/g,'$1 ').replace(/(= \d+) (?:parts?|coloured)\b/g,'$1');
  /* remainders: 17 ÷ 5 = 3 r 2 */
  t=t.replace(/(\d+) ÷ (\d+) = (\d+) r (\d+)/g,(m,a,b,q,r)=>{sums++;a=+a;b=+b;q=+q;r=+r;if(!(b>0&&q*b+r===a&&r<b))bad(where,`wrong remainder: ${m}`,st);return' ; '});
  for(const m of t.matchAll(EQN)){const s=m[0],before=t.slice(0,m.index).trimEnd(),after=t.slice(m.index+s.length).trimStart();
    /* part of a bigger sum we can't read ("? + 6 = 14", "13 = 9 + ?"): skip, the question check covers those */
    if(/[+−×÷=⁄\d]$|(^|\s)\?$/.test(before)||/^[+−×÷=?⁄]/.test(after))continue;
    const sides=s.split(' = ').map(evalExpr);if(sides.some(v=>!v))continue;sums++;
    if(!sides.every(v=>same(v,sides[0])))bad(where,`wrong sum "${s}" (${sides.map(show).join(' vs ')})`,st)}
  /* "4 + 5 is 9" */
  for(const m of t.matchAll(IS)){const a=evalExpr(m[1]),b=evalExpr(m[2]);if(!a||!b)continue;sums++;if(!same(a,b))bad(where,`wrong sum "${m[0]}"`,st)}}

/* ---------- the tools: can this goal be built with this setup? ---------- */
const sum=a=>a.reduce((x,y)=>x+(y==='?'?0:y),0);
function checkBuild(where,tool,setup,goal,st){builds++;const S=setup||{};
  const need=(c,msg)=>{if(!c)bad(where,`build can't be done: ${msg}`,st)};
  switch(tool){
    case'rings':
      if(goal==='equal'){need(S.size>0&&S.rings>0&&S.fish===S.size*S.rings,'equal groups need fish = size × rings')}
      else if(goal==='groups'){need(S.size>0&&S.add&&S.fish>=S.size,'groups need ＋ New ring and at least one full group');
        need(Math.floor(S.fish/S.size)<=(S.maxRings||6),'more groups than rings allowed')}
      else if(goal==='share'){need(S.rings>0&&S.fish%S.rings===0&&S.fish>=S.rings,'fair sharing needs fish that share evenly')}
      else need(false,'unknown rings goal '+JSON.stringify(goal));break;
    case'blocks':{const v=(S.tens||0)*10+(S.ones||0);
      if(goal.kind==='build')need(S.mode==='build'&&goal.n>=1&&goal.n<=99,'build needs mode build and 1–99');
      else if(goal.kind==='tidy')need((S.ones||0)>=10||(S.tray&&(S.ones||0)+S.tray[1]>=10),'nothing to trade');
      else if(goal.kind==='shape')need(goal.t*10+goal.o===v&&goal.t>=0&&goal.o>=0,'shape is a different number');
      else if(goal.kind==='merge'||goal.kind==='add')need(S.mode==='add'&&S.tray&&v+S.tray[0]*10+S.tray[1]<=99,'add needs a tray and a total up to 99');
      else if(goal.kind==='take')need(S.mode==='take'&&goal.t*10+goal.o<=v&&goal.t<=(S.tens||0),'take away more than the mat has');
      else need(false,'unknown blocks goal');break}
    case'line':{const from=S.from??0,to=S.to??20,start=S.start??from,steps=S.steps||[1],dir=S.dir||'both';
      if(goal.kind==='at')need(goal.n>=from&&goal.n<=to,'number off the line');
      else if(goal.kind==='move'){const end=start+goal.by;need(end>=from&&end<=to,'hops off the line');
        need(goal.by>0?dir!=='back':dir!=='fwd','hops the wrong way for the buttons');need(steps.some(s=>Math.abs(goal.by)%s===0),'jump size doesn’t fit')}
      else if(goal.kind==='skip')need(goal.n%goal.size===0&&goal.n<=to&&start===0&&steps.includes(goal.size),'skip count doesn’t fit the line');
      else need(false,'unknown line goal');break}
    case'bars':{const B=S.bars||[],parts=S.parts||[1,2,3,4,5,6,7,8];
      const one=g=>{if(g.kind==='lined'){need(B.some(x=>x.off),'nothing to line up');return}
        const b=B[g.bar];if(!b){need(false,'no bar '+g.bar);return}
        if(g.kind==='split')need(b.split&&parts.includes(g.n),'split to '+g.n+' parts');
        else if(g.kind==='shade'){need(b.shade&&g.n>=1&&g.n<=g.d&&(b.d===g.d||(b.split&&parts.includes(g.d))),`shade ${g.n}/${g.d}`)}
        else if(g.kind==='same'){const a=B[g.as];need(a&&a.n!=null,'nothing to match');if(!a)return;const d=g.d||b.d;
          need(b.shade&&(a.n*d)%a.d===0&&(g.d?b.split&&parts.includes(g.d):true),`same as ${a.n}/${a.d} with ${d} parts`)}
        else need(false,'unknown bars goal')};
      goal.kind==='all'?goal.goals.forEach(one):one(goal);break}
    case'array':{const max=S.max||10;
      const one=g=>{if(g.kind==='size')need(S.build&&g.r>=1&&g.c>=1&&g.r<=max&&g.c<=max,`size ${g.r} × ${g.c}`);
        else if(g.kind==='turned')need(S.turn,'no Turn it button');
        else if(g.kind==='cut')need(S.cut&&g.top>=1&&g.top<S.rows,'cut under row '+g.top);
        else need(false,'unknown array goal')};
      goal.kind==='all'?goal.goals.forEach(one):one(goal);break}
    case'scale':{const L=S.left||[],R=S.right||[],max=S.max||20,box=S.box||0,v=a=>a.reduce((x,y)=>x+(y==='?'?box:y),0);
      const one=g=>{if(g.kind==='balance'){const side=S.edit;need(side==='left'||side==='right'||side==='both','no side to put weights on');
          if(side==='left'||side==='right'){const mine=side==='left'?L:R,other=side==='left'?R:L,gap=v(other)-v(mine),ones=(S.supply||[1]).includes(1);
            need(gap>0,'the side to fill is already as heavy');need(ones||gap%Math.min(...(S.supply||[1]))===0,'weights can’t make '+gap);
            need(mine.length+gap<=max||!ones,'more than '+max+' weights')}}
        else if(g.kind==='side')need(g.n>=0,'side goal');else need(false,'unknown scale goal')};
      goal.kind==='all'?goal.goals.forEach(one):one(goal);break}
    case'coins':{const M=LabTools.coinMath,purse=S.purse||[],start=S.tray||[],t0=start.reduce((a,v)=>a+v,0);
      if(goal.kind==='amount'||goal.kind==='fewest'){need(goal.n>0&&goal.n%5===0,'an amount that isn’t a multiple of 5¢ (Canada has no 1¢ coin)');
        need(purse.length>0,'no coins to put on the tray');
        /* coins fixed on the tray can't come off, so they must fit in the amount */
        if(S.fixed)need(t0<=goal.n&&M.fewest(goal.n-t0,purse)!=null,'fixed coins don’t fit the amount');
        const f=M.fewest(goal.n,purse);need(f&&f.length<=20,'needs more than 20 coins');
        if(S.paid!=null)need(goal.n===S.paid-S.price,`the change should be ${S.paid}−${S.price}, not ${goal.n}`);
        if(goal.not)need(goal.not.every(w=>w.reduce((a,v)=>a+v,0)===goal.n)&&M.otherWay(goal.n,purse,goal.not)!=null,'no other way to make it')}
      else if(goal.kind==='shape'){const T=S.trade===true?M.UP:(S.trade||[]);need(T.length>0,'nothing to trade with');
        /* the coins wanted are worth the same as the coins there (trading never changes the total) */
        const have=M.countsOf(start),want={...have,...goal.c},tot=c=>Object.entries(c).reduce((a,[v,n])=>a+v*n,0);
        need(tot(want)===t0&&Object.values(want).every(n=>n>=0),'the coins wanted aren’t worth the same as the tray')}
      else need(false,'unknown coins goal');break}
    default:need(false,'no tool for this build ('+tool+')')}}

/* the fewest Canadian coins (5¢, 10¢, 25¢, $1, $2) that make n¢, by trying every way: no shortcuts */
const FB={};
function fewestBrute(n){if(n in FB)return FB[n];let best=Infinity;
  for(let t=0;t*200<=n;t++)for(let l=0;t*200+l*100<=n;l++)for(let q=0;t*200+l*100+q*25<=n;q++)for(let d=0;t*200+l*100+q*25+d*10<=n;d++){
    const r=n-t*200-l*100-q*25-d*10;if(r%5===0)best=Math.min(best,t+l+q+d+r/5)}
  return FB[n]=best}

/* ---------- one step ---------- */
const YES='Yes, it’s true',NO='No, it’s not true',SAMEF='They’re the same';
/* what a tool is asked to show must fit on it (a tool quietly trims what doesn't, and then the words and picture disagree) */
function checkSetup(where,tool,S,st){S=S||{};const need=(c,m)=>{if(!c)bad(where,'setup doesn’t fit the tool: '+m,st)};
  if(tool==='array'){const max=S.max||10;need((S.rows||1)<=max&&(S.cols||1)<=max&&(S.rows||1)>=1&&(S.cols||1)>=1,`${S.rows} × ${S.cols} array (most is ${max})`);
    if(S.at!=null)need(S.at>=1&&S.at<S.rows,'cut under row '+S.at)}
  if(tool==='line'){const from=S.from??0,to=S.to??20,start=S.start??from,end=start+(S.jumps||[]).reduce((a,b)=>a+b,0);
    need(start>=from&&start<=to&&end>=from&&end<=to,`Hoppy at ${start}, landing on ${end}, on a ${from}–${to} line`)
    /* a fraction line (den) counts in parts: from 0 to at most 2 wholes, and no more than 8 parts in a whole */
    if(S.den!=null)need(S.den>=2&&S.den<=8&&from===0&&to>=S.den&&to<=2*S.den&&(S.steps||[1]).every(k=>k===1),`fraction line ${from}–${to} in ${S.den}ths`);
    if(S.half)need(S.den&&S.den<=to,'a ½ line with no fraction line')}
  if(tool==='scale'){const max=S.max||20,L=S.left||[],R=S.right||[];need(L.length<=max&&R.length<=max,'too many weights');
    if(S.box!=null&&L.concat(R).includes('?')){const v=a=>a.reduce((x,y)=>x+(y==='?'?S.box:y),0);need(v(L)===v(R),'the mystery box doesn’t balance the scale')}}
  if(tool==='blocks'){need((S.tens||0)<=9&&(S.tens||0)>=0&&(S.ones||0)>=0,'blocks')}
  if(tool==='rings'){need(S.fish>=0&&(S.rings||0)<=(S.maxRings||6),'rings');if(S.filled)need(S.fish===S.size*S.rings,'filled rings need fish = size × rings')}
  if(tool==='coins'){const V=[5,10,25,100,200];need((S.tray||[]).every(v=>V.includes(v))&&(S.purse||[]).every(v=>V.includes(v))&&(S.tray||[]).length<=20,'coins: '+JSON.stringify(S.tray));
    if(S.paid!=null)need(S.price>0&&S.price<S.paid&&S.paid<=500&&S.price%5===0,`price ${S.price} paid ${S.paid}`);
    if(S.ways)need(S.ways.length>=2&&S.ways.length<=4&&S.ways.every(w=>w.every(v=>V.includes(v))),'ways')}
  if(tool==='bars'){for(const b of S.bars||[])need(b.d>=1&&b.d<=8&&(b.n||0)<=b.d&&(b.n||0)>=0,`bar ${b.n}/${b.d}`)}}
function checkStep(where,st,cur){steps++;if(st.tool)checkSetup(where,st.tool,st.setup,st);
  const all=[...texts(st.say),...texts(st.hints),...texts(st.done),...texts(st.why),st.watch&&st.watch.say,st.switchTo&&st.switchTo.say,st.pic,st.switchTo&&st.switchTo.pic].filter(x=>x!=null);
  for(const t of all)if(/undefined|NaN|\[object/.test(String(t)))bad(where,'text has undefined/NaN: '+plain(t).slice(0,120),st);
  for(const t of all){const s=Lab.spoken(t);if(/[×÷−⁄≠]/.test(s))bad(where,'read-aloud leaves a symbol: '+s.slice(0,120),st)}
  const yesNo=st.ask&&st.ask.choices.includes(YES);
  /* sums in the words; an "is it true?" question is allowed to say a wrong sum */
  for(const t of [...(yesNo?[]:texts(st.say)),...texts(st.hints),...texts(st.done),...texts(st.why),st.watch&&st.watch.say,st.switchTo&&st.switchTo.say].filter(Boolean))checkSums(where,t,st);
  if(st.ask){asks++;const q=st.ask,ch=q.choices.map(String),ans=String(q.ans);
    if(ch.filter(c=>c===ans).length!==1)bad(where,`answer ${ans} is in the choices ${ch.filter(c=>c===ans).length} times: ${ch.join(' | ')}`,st);
    if(new Set(ch).size!==ch.length)bad(where,'two choices are the same: '+ch.join(' | '),st);
    if(ch.length<2||ch.length>4)bad(where,ch.length+' choices',st);
    if(ch.some(c=>c.includes('"')))bad(where,'a choice has a " in it (choices match by their HTML)',st);
    if(q.choices.some(c=>typeof c==='number'&&!(Number.isInteger(c)&&c>=0)))bad(where,'a number choice is negative or not whole: '+ch.join(' | '),st);
    /* a written choice must not be worth the same as the answer */
    const av=evalExpr(plain(ans));
    if(av)for(const c of ch)if(c!==ans){const cv=evalExpr(plain(c));if(cv&&same(cv,av)&&/[+−×÷⁄]/.test(plain(c)+plain(ans)))bad(where,`choice ${plain(c)} is worth the same as the answer ${plain(ans)}`,st)}
    if(!texts(st.hints).length)bad(where,'ask has no hints',st);
    /* a number answer must be the number Pip's "why" or "watch me" talks about (catches an answer that's off by one) */
    if(typeof q.ans==='number'&&!new RegExp('(^|[^\\d])'+q.ans+'(?![\\d⁄])').test(plain(texts(st.why).join(' ')+' '+(st.watch?st.watch.say:''))))bad(where,`the answer ${q.ans} isn’t in the "why" or "watch me" words`,st);
    if(!st.why)bad(where,'ask has no "why" (a wrong answer must show why)',st);
    /* questions with a ? in a sum, or "what is …?": put the answer in and check the sum */
    if(!yesNo&&av){const s=plain(texts(st.say).join(' '));
      for(const m of s.matchAll(/(?:what is|so) ((?:[\d½⅓⅔¼¾⁄]+ [+−×÷] )+[\d½⅓⅔¼¾⁄]+)\?/gi)){sums++;const v=evalExpr(m[1]);if(v&&!same(v,av))bad(where,`"${m[0]}" is ${show(v)}, but the answer is ${plain(ans)}`,st)}
      const filled=s.replace(/\?(?=\s*[+−×÷=])|(?<=[+−×÷=]\s*)\?/g,()=>plain(ans));
      if(filled!==s)checkSums(where+' (with the answer in the ?)',filled,st)}
    /* tool-based answers */
    const T=cur.tool,S=cur.setup||{};
    if(T==='scale'&&yesNo){const L=S.left||[],R=S.right||[],box=S.box||0,v=a=>a.reduce((x,y)=>x+(y==='?'?box:y),0);
      if((v(L)===v(R))!==(ans===YES))bad(where,`Yes/No is ${ans} but the scale is ${v(L)} vs ${v(R)}`,st)}
    if(T==='scale'&&S.box!=null&&(S.left||[]).concat(S.right||[]).includes('?')){const box=S.box;
      if(!yesNo&&/box|missing/i.test(plain(texts(st.say).join(' ')))&&+ans!==box)bad(where,`the box holds ${box}, but the answer is ${ans}`,st)}
    if(T==='blocks'&&S.hideCounts&&typeof q.ans==='number'&&q.ans!==(S.tens||0)*10+(S.ones||0))bad(where,'the blocks show a different number',st);
    if(T==='bars'&&S.hideCounts&&S.bars&&S.bars.length===1){const b=S.bars[0];if(plain(ans)!==b.n+'⁄'+b.d)bad(where,`the bar shows ${b.n}/${b.d}, the answer is ${plain(ans)}`,st)}
    if(T==='array'&&/[×+]/.test(ans)&&av&&!same(av,[(S.rows||0)*(S.cols||0),1]))bad(where,`the array has ${S.rows*S.cols} dots, the answer ${ans} doesn’t`,st);
    /* a fraction line: "what fraction is Hoppy on?" is where the hops end, written as parts of the whole */
    if(T==='line'&&S.den&&S.jumps&&S.hideCounts&&typeof q.ans==='string'){const end=(S.start||0)+S.jumps.reduce((a,b)=>a+b,0),want=end%S.den?`${end}⁄${S.den}`:String(end/S.den);
      if(plain(ans)!==want)bad(where,`Hoppy lands on ${want}, the answer is ${plain(ans)}`,st)}
    /* closer to 0 or to 1: Hoppy's fraction against ½ (never exactly ½) */
    if(ch.includes('Closer to 0')){const p=S.start??0,d=S.den;
      if(T!=='line'||!d||!S.place)bad(where,'"closer to 0 or 1?" with no fraction line',st);
      else{if(2*p===d)bad(where,'Hoppy is exactly on ½',st);if(ans!==(2*p<d?'Closer to 0':'Closer to 1'))bad(where,`Hoppy is on ${p}⁄${d}, the answer is ${ans}`,st);
        if(!plain(texts(st.say).join(' ')).includes(`${p}⁄${d}`))bad(where,`the question doesn’t name ${p}⁄${d}`,st)}}
    if(T==='line'&&S.jumps&&S.hideCounts&&typeof q.ans==='number'){const end=(S.start||0)+S.jumps.reduce((a,b)=>a+b,0);
      if(q.ans!==end&&q.ans!==S.jumps.length)bad(where,`Hoppy lands on ${end} after ${S.jumps.length} jumps, the answer is ${q.ans}`,st)}
    /* coins: "how much money?" is the tray's total, change is what was paid take away the price, and the fewest coins
       are worked out here again by trying every way (the Coin Shop Lab; tests/coinkeys.js checks more) */
    if(T==='coins'){const M=LabTools.coinMath,say=plain(texts(st.say).join(' ')),tray=S.tray||[],tot=tray.reduce((a,v)=>a+v,0);
      if(S.hideTotal&&S.paid==null&&/how much/i.test(say)&&ans!==M.money(tot))bad(where,`the tray has ${M.money(tot)}, the answer is ${ans}`,st);
      if(S.paid!=null&&/change/i.test(say)&&ans!==M.money(S.paid-S.price))bad(where,`${M.money(S.paid)} − ${M.money(S.price)} is ${M.money(S.paid-S.price)}, the answer is ${ans}`,st);
      if(/fewest coins that make/i.test(say)){const n=+cents(say.match(/make (\$\d+(?:\.\d\d)?|\d+¢)\?/)[1]);if(q.ans!==fewestBrute(n))bad(where,`the fewest coins for ${n}¢ is ${fewestBrute(n)}, the answer is ${q.ans}`,st)}
      if(S.ways){const n=S.ways[0].reduce((a,v)=>a+v,0),lens=S.ways.map(w=>w.length),min=Math.min(...lens),k=ch.indexOf(ans);
        if(S.ways.some(w=>w.reduce((a,v)=>a+v,0)!==n))bad(where,'the ways don’t all make the same amount',st);
        if(lens.filter(x=>x===min).length!==1)bad(where,'two ways tie for the fewest coins',st);
        if(lens[k]!==min||min!==fewestBrute(n))bad(where,`${ans} has ${lens[k]} coins, the fewest for ${n}¢ is ${fewestBrute(n)}`,st)}}
    /* which is bigger? */
    if(ch.includes(SAMEF)){const fr=ch.filter(c=>c!==SAMEF).map(c=>num(plain(c)));
      if(fr.length===2&&fr.every(Boolean)){const [a,b]=fr,cmp=a[0]*b[1]-b[0]*a[1],want=cmp===0?SAMEF:cmp>0?ch.find(c=>c!==SAMEF&&same(num(plain(c)),a)):ch.find(c=>c!==SAMEF&&same(num(plain(c)),b));
        if(ans!==want)bad(where,`bigger: answer ${plain(ans)} but ${show(a)} vs ${show(b)}`,st)}}}
  if(st.goal!=null){if(!cur.tool)bad(where,'a build step with no tool on screen',st);else checkBuild(where,cur.tool,cur.setup,st.goal,st);
    /* a fraction line: Pip names the fraction Hoppy has to reach */
    if(cur.tool==='line'&&cur.setup&&cur.setup.den&&st.goal.kind!=='skip'){const S=cur.setup,d=S.den,t=st.goal.kind==='at'?st.goal.n:(S.start||0)+st.goal.by,say=plain(texts(st.say).join(' '));
      if(t%d&&!say.includes(`${t}⁄${d}`)&&!/halfway/.test(say))bad(where,`Hoppy has to reach ${t}⁄${d}, but Pip doesn’t say it`,st);
      if(/halfway/.test(say)&&2*t!==d)bad(where,`halfway is ${d/2}⁄${d}, the goal is ${t}⁄${d}`,st)}
    if(!texts(st.hints).length)bad(where,'build has no hints',st)}
  if(st.goal==null&&!st.ask&&!texts(st.say).length)bad(where,'a step with nothing to say',st)}

/* ---------- a list of steps (a lesson run) ---------- */
/* fresh: every step is a round of its own (the mini-games), so a question never reads the tool from the step before */
function checkRun(where,list,fresh){if(!Array.isArray(list)||!list.length){bad(where,'make() gave no steps');return}
  const cur={tool:null,setup:null};const quick=[];
  list.forEach((st,k)=>{if(fresh){cur.tool=null;cur.setup=null}if(st.tool){cur.tool=st.tool;cur.setup=st.setup}
    checkStep(`${where} step ${k+1}`,st,cur);if(st.quick)quick.push(st.quick)});
  if(quick.length){const n=quick[0][1],ks=[...new Set(quick.map(q=>q[0]))];
    if(quick.some(q=>q[1]!==n)||ks.join()!==Array.from({length:n},(_,i)=>i+1).join()||quick.some((q,i)=>i&&q[0]<quick[i-1][0]))bad(where,'quick checks are numbered '+JSON.stringify(quick))}}

/* ---------- run everything ---------- */
const L=Lab.LESSONS,ids=new Set();
if(L.length<25)bad('lessons',`only ${L.length} lessons loaded`);
for(const l of L){if(ids.has(l.id))bad(l.id,'two lessons have this id');ids.add(l.id);
  if(!Arcade.CONCEPTS[l.concept])bad(l.id,'unknown skill '+l.concept);
  for(const f of ['title','icon','ages','blurb'])if(!l[f])bad(l.id,'no '+f);
  checkSums(l.id+' blurb',l.blurb||'');
  let quickSeen=false;
  for(let r=0;r<RUNS;r++){const list=l.make();checkRun(l.id,list);if(list.some(s=>s.quick))quickSeen=true}
  if(!quickSeen)bad(l.id,'no quick checks')}
/* mini-games (Phase 6): each Lab game's rounds are checked the same way */
/* Pip's story (labs.js): every Lab has one, with a bit after each of its lessons, and a mini-game */
const LABS=Lab.GROUPS||[];
for(const g of LABS){if(!g.story||!g.story.intro||!g.story.end)bad(g.id,'no story');
  for(const l of L.filter(x=>(x.group||'groups')===g.id))if(!g.story.beats[l.id])bad(g.id,'no story bit after '+l.id);
  for(const t of [g.story.intro,g.story.end,...Object.values(g.story.beats)])checkSums(g.id+' story',t);
  if(!Lab.GAMES||!Lab.GAMES[g.game])bad(g.id,'no mini-game')}
if(Lab.GROUPS&&L.some(l=>!LABS.find(g=>g.id===(l.group||'groups'))))bad('labs','a lesson’s group is not in labs.js');
for(const [gid,G] of Object.entries(Lab.GAMES||{}))for(let r=0;r<Math.ceil(RUNS/3);r++){const rs=G.rounds();if(rs.length!==8)bad('game '+gid,rs.length+' rounds');checkRun(`game ${gid}`,rs,true)}

/* ---------- race and Arena questions (Arcade.gen): every spec a race track or an Arena bay uses ---------- */
const RACE=fs.readFileSync(path.join(ROOT,'race/index.html'),'utf8'),ARENA=fs.readFileSync(path.join(ROOT,'arena/index.html'),'utf8');
const raceSpecs=[...new Set([...RACE.matchAll(/gens:\[([^\]]*)\]/g)].flatMap(m=>[...m[1].matchAll(/'([^']+)'/g)].map(x=>x[1])))];
let races=0;
const C=Arcade.CONCEPTS,nearSeen=new Set(),nearTop={n:0,win:0};
/* "which is closer to 1?" (Fraction Falls): three different fractions less than 1, exactly one closest, and every reason in the words is true */
function checkNear(q,where,ctxq){const T=q.opts.map(o=>o.t),F=T.map(num),said=Arcade.said(q),ex=Arcade.explain(q);
  if(!Array.isArray(q.fr)||q.fr.map(([n,d])=>`${n}⁄${d}`).join('|')!==T.join('|'))bad(where,'the bars picture (q.fr) doesn’t match the buttons',ctxq);
  if(q.lead!=='Which is closer to 1?')bad(where,'the lead should be "Which is closer to 1?"',ctxq);
  if(q.opts.length!==3||q.opts.some((o,i)=>o.v!==i))bad(where,'needs 3 choices valued 0, 1, 2',ctxq);
  if(F.some(f=>!f||f[0]<1||f[0]>=f[1]||f[1]>10))bad(where,'every choice must be a fraction less than 1, with at most 10 parts: '+T.join(' | '),ctxq);
  if(F.some(f=>!f))return;
  for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)if(same(F[i],F[j]))bad(where,`${T[i]} and ${T[j]} are the same amount, so there's a tie`,ctxq);
  /* closest to 1 = the smallest gap 1 − n⁄d = the biggest fraction (all are less than 1) */
  const gap=f=>[f[1]-f[0],f[1]],less=(a,b)=>a[0]*b[1]<b[0]*a[1],want=[0,1,2].reduce((k,i)=>less(gap(F[i]),gap(F[k]))?i:k,0);
  if([0,1,2].filter(i=>same(gap(F[i]),gap(F[want]))).length!==1)bad(where,'two choices are equally close to 1',ctxq);
  if(q.ans!==want)bad(where,`closest: answer ${q.ans} (${T[q.ans]}) but it's ${T[want]}`,ctxq);
  if(Arcade.question(q)!==`${T[0]}, ${T[1]} or ${T[2]}`)bad(where,'the question doesn’t list the choices in order: '+Arcade.question(q),ctxq);
  const best=T[want];
  if(said!==`${best} is closest to 1`)bad(where,`the answer says "${said}", it should name ${best}`,ctxq);
  /* every sentence that says "closest" names only the closest one */
  const sentences=ex.split(/(?<=\.) /);
  if(!sentences.some(x=>/closest to 1/.test(x)&&x.includes(best)))bad(where,`the explanation never says ${best} is closest: "${ex}"`,ctxq);
  for(const x of sentences)if(/closest/.test(x))for(const m of x.matchAll(/\d+⁄\d+/g))if(m[0]!==best)bad(where,`"${x}" names ${m[0]}, but ${best} is closest`,ctxq);
  /* "Each one is 2 parts short of 1": every choice is that many parts short */
  for(const m of ex.matchAll(/Each one is (\d+) parts? short of 1/g))if(F.some(f=>f[1]-f[0]!==+m[1]))bad(where,`"${m[0]}" isn't true for ${T.join(', ')}`,ctxq);
  /* "7⁄9 is 2 parts short": that fraction is that many parts short */
  for(const m of ex.matchAll(/(\d+)⁄(\d+) is (\d+) parts? short/g))if(+m[2]-+m[1]!==+m[3])bad(where,`"${m[0]}" is wrong`,ctxq);
  /* "A bar cut into 8 parts has the smallest parts": 8 is the biggest bottom, and it's the closest one's bottom */
  for(const m of ex.matchAll(/cut into (\d+) parts has the smallest parts/g))if(+m[1]!==Math.max(...F.map(f=>f[1]))||+m[1]!==F[want][1])bad(where,`"${m[0]}" is wrong for ${T.join(', ')}`,ctxq);
  for(const m of ex.matchAll(/All three are cut into (\d+) parts/g))if(F.some(f=>f[1]!==+m[1]))bad(where,`"${m[0]}" isn't true`,ctxq);
  /* "the fewest parts missing": the parts short are listed from fewest, and the first is the closest */
  if(/fewest parts missing/.test(ex)){const named=[...ex.matchAll(/(\d+⁄\d+) is (\d+) parts? short/g)].map(m=>m[1]);if(named.length!==3||new Set(named).size!==3)bad(where,'the same-bottom explanation should name all three: '+ex,ctxq);
    if(named[0]!==best)bad(where,`the fewest missing should be ${best}: "${ex}"`,ctxq)}
  /* "4⁄6 is more than half (4 is more than half of 6), and 1⁄8 and 1⁄5 are less than half" */
  for(const m of ex.matchAll(/(\d+) is more than half of (\d+)/g))if(!(2*m[1]>+m[2]))bad(where,`"${m[0]}" is wrong`,ctxq);
  for(const m of ex.matchAll(/(\d+⁄\d+) is more than half/g)){const f=num(m[1]);if(!(2*f[0]>f[1])||m[1]!==best)bad(where,`"${m[0]}" is wrong`,ctxq)}
  for(const m of ex.matchAll(/(\d+⁄\d+) and (\d+⁄\d+) are less than half/g))for(const t of[m[1],m[2]]){const f=num(t);if(!(2*f[0]<f[1]))bad(where,`${t} isn't less than half`,ctxq)}
  if(/more than half/.test(ex)&&F.filter(f=>2*f[0]>f[1]).length!==1)bad(where,'"only one is more than half" needs exactly one past ½: '+T.join(', '),ctxq);
  if(/more than half/.test(ex)&&F.some(f=>2*f[0]===f[1]))bad(where,'a choice is exactly ½, so "more or less than half" doesn’t fit',ctxq);
  /* a guess of "the biggest top number" must not always win: in the half kind a fraction less than ½ has the biggest top */
  const topMax=Math.max(...F.map(f=>f[0])),topWins=F[want][0]===topMax&&F.filter(f=>f[0]===topMax).length===1;nearTop.n++;if(topWins)nearTop.win++;
  if(q.sub==='half'&&F[want][0]>=Math.max(...F.filter((f,i)=>i!==want).map(f=>f[0])))bad(where,'in a half question a fraction less than ½ should have the biggest top: '+T.join(', '),ctxq);
  /* 2 or 3 parts short: lowest terms only (no 3⁄6, ½ in disguise) */
  if(q.sub==='gap'&&q.g>1&&F.some(f=>gcd(f[0],f[1])!==1))bad(where,'a "same gap" fraction isn’t in lowest terms: '+T.join(', '),ctxq);
  if(![/Each one is/,/All three are cut/,/more than half/].some(r=>r.test(ex)))bad(where,'the explanation gives no reason: '+ex,ctxq)}
for(const [c,info] of Object.entries(C)){if(info.cup==='lab')continue;
  if(!raceSpecs.some(s=>Arcade.conceptOf(s)===c))bad('race '+c,'skill has no race track');
  if(!new RegExp(`^ '${c}':`,'m').test(ARENA))bad('arena '+c,'skill has no Arena bay (TEACH)');
  try{const s=Arcade.specFor(c);if(Arcade.conceptOf(s)!==c)bad('arena '+c,'its Arena questions are for '+Arcade.conceptOf(s))}catch(e){bad('arena '+c,'no SPEC for its Arena questions')}}
for(const spec of raceSpecs){const c=Arcade.conceptOf(spec);if(!C[c]){bad('race '+spec,'no skill for this spec');continue}
  for(let r=0;r<RUNS;r++){races++;const q=Arcade.gen(spec),where=`race ${spec}`,ctxq={say:Arcade.question(q)};
    if(q.c!==c)bad(where,`question is for ${q.c}, the spec says ${c}`,ctxq);
    const words=[Arcade.question(q),Arcade.said(q),Arcade.explain(q),Arcade.html(Arcade.explain(q)),Arcade.prompt(q,'5')];
    for(const t of words)if(/undefined|NaN|\[object/.test(t))bad(where,'text has undefined/NaN: '+plain(t).slice(0,120),ctxq);
    if(!Arcade.explain(q))bad(where,'no explanation',ctxq);
    checkSums(where+' answer',Arcade.said(q),ctxq);checkSums(where+' explanation',Arcade.explain(q),ctxq);
    /* "Count on from 8 to 13: 9, 10, 11, 12, 13. That's 5." counts one at a time, ends on 13, and says how many */
    for(const m of Arcade.explain(q).matchAll(/Count on from (\d+) to (\d+):([^.]*)\. That's (\d+)\./g)){const[,f,t,l,n]=m,ls=l.split(',').map(x=>x.trim()).filter(Boolean).map(Number);
      if(!ls.length||ls.some((v,i)=>v!==+f+i+1)||ls[ls.length-1]!==+t||ls.length!==+n)bad(where,`wrong count: "${m[0]}"`,ctxq)}
    const opts=Arcade.options(q,4),vs=opts.map(o=>o.v);
    if(vs.filter(v=>v===q.ans).length!==1)bad(where,`answer ${q.ans} is in the choices ${vs.filter(v=>v===q.ans).length} times`,ctxq);
    if(new Set(vs).size!==vs.length)bad(where,'two choices are the same: '+vs.join(' | '),ctxq);
    if(vs.length!==(q.opts?3:4))bad(where,vs.length+' choices',ctxq);
    if(opts.some(o=>String(o.v).includes('"')))bad(where,'a choice value has a "',ctxq);
    const signed=c==='negatives'||c==='integers';
    if(!q.opts&&vs.some(v=>!Number.isInteger(v)||(!signed&&v<0)))bad(where,'a choice is negative or not whole: '+vs.join(' | '),ctxq);
    /* a number answer is the number the explanation lands on */
    if(!q.opts&&!signed&&!new RegExp('(^|[^\\d])'+q.ans+'(?![\\d⁄])').test(Arcade.explain(q)))bad(where,`the answer ${q.ans} isn’t in the explanation`,ctxq);
    /* questions with a ? in them: the answer makes the sum right, and no other choice does */
    if(q.whole&&!q.opts){const fill=v=>{const s=q.t.replace('?',String(v)).split(' = ').map(evalExpr);return s.every(Boolean)&&same(s[0],s[1])};
      if(!fill(q.ans))bad(where,`${q.t} with ${q.ans} is not right`,ctxq);
      for(const v of vs)if(v!==q.ans&&fill(v))bad(where,`choice ${v} also makes ${q.t} right`,ctxq)}
    /* which is closer to 1? */
    if(q.kind==='near'){nearSeen.add(q.sub);checkNear(q,where,ctxq)}
    /* which is bigger? */
    else if(q.opts){const[a,b]=q.opts.slice(0,2).map(o=>num(o.t)),cmp=a[0]*b[1]-b[0]*a[1],want=cmp>0?0:cmp<0?1:2;
      if(q.ans!==want)bad(where,`bigger: answer ${q.ans} but ${show(a)} vs ${show(b)}`,ctxq);
      if(q.opts[2].t!==SAMEF)bad(where,'third choice should be "'+SAMEF+'"',ctxq);
      if(a[1]>10||b[1]>10)bad(where,'more than 10 parts',ctxq);
      /* the words agree: the explanation and the spin-out name the bigger one, and their reasons point the right way */
      const ex=Arcade.explain(q),bigT=want<2?q.opts[want].t:null;
      for(const [label,t] of [['explanation',ex],['answer',Arcade.said(q)]]){
        if(want===2){if(!/same amount|=/.test(t))bad(where,`${label} doesn’t say they’re the same: "${t}"`,ctxq);if(/is bigger/.test(t))bad(where,`${label} calls one bigger, but they’re the same: "${t}"`,ctxq)}
        else for(const m of t.matchAll(/(\d+⁄\d+) is bigger/g))if(m[1]!==bigT)bad(where,`${label} says ${m[1]} is bigger, but it’s ${bigT}: "${t}"`,ctxq)}
      if(want<2&&!new RegExp(bigT+' is bigger').test(ex))bad(where,`the explanation never says ${bigT} is bigger: "${ex}"`,ctxq);
      for(const m of ex.matchAll(/(\d+) parts? (?:are|is) more than (\d+) part/g))if(!(+m[1]>+m[2]))bad(where,`"${m[0]}" is the wrong way round`,ctxq);
      for(const m of ex.matchAll(/cut into (\d+) parts has bigger parts than one cut into (\d+)/g))if(!(+m[1]<+m[2]))bad(where,`"${m[0]}" is the wrong way round`,ctxq);
      if(q.sub==='bottom'&&!/(\d+) parts? (?:are|is) more than/.test(ex)&&want<2)bad(where,'same-bottom explanation has no "N parts are more than M"',ctxq)}
    /* equal-fraction choices: no 3⁄0, and a missing bottom is bigger than the top */
    if(q.kind==='eq')for(const v of vs)if(v<1||(!q.top&&v<=q.qn))bad(where,`choice ${v} makes no sense in ${q.t}`,ctxq)}}
if(raceSpecs.includes('frnear')&&RUNS>=100)for(const k of['gap','bottom','half'])if(!nearSeen.has(k))bad('race frnear',`"closer to 1" never asked a ${k} question`);
if(nearTop.n>=300&&nearTop.win/nearTop.n>.75)bad('race frnear',`"the biggest top wins" is right ${Math.round(100*nearTop.win/nearTop.n)}% of the time (should be 75% or less)`);
if(Arcade.gen('frnear').kind==='near'&&!raceSpecs.includes('frnear'))bad('race frnear','"which is closer to 1?" is in no race');
console.log(`Checked ${raceSpecs.length} race question kinds (${raceSpecs.join(', ')}), ${RUNS} runs each: ${races} questions.`);

console.log(`Checked ${L.length} lessons${Lab.GAMES?` and ${Object.keys(Lab.GAMES).length} mini-games`:''}, ${RUNS} runs each: ${steps} steps, ${asks} questions, ${builds} builds, ${sums} sums.`);
if(fails.length){console.log(`\n${fails.length} problem${fails.length===1?'':'s'}:\n- `+fails.slice(0,60).join('\n- '));process.exit(1)}
console.log('All answer keys are right.');

/* Coin Shop Lab lessons (Hands-on Lab, Phase 7): Canadian coins on a counter tray, ages about 6 to 9.
   Know the coins, count a handful (biggest coin first, then count on), make an amount two ways and with the fewest
   coins, and the toy stall: pay exactly and count up to give change (prices up to $5).
   Each lesson's make() builds fresh steps with new amounts every time. See ../shared/lab.js for the step format and
   ../shared/tools/coins.js for the tool and its goals. tests/keys.js and tests/coinkeys.js check them.
   To add a lesson: copy one of these, change the words and amounts, and keep the skill ID 'money'. */
(()=>{
const {lesson,near}=Lab,{rnd,pick,shuffle}=Arcade,CM=LabTools.coinMath;
const {money:M,cw,describe,value,fewest,payName}=CM,NAME=CM.NAME;
const Row=(v,l,a)=>LabTools.coinRow(v,l,a);
const SMALL=[5,10,25],ALL=[5,10,25,100,200];
const TOYS=['kite','yo-yo','toy boat','bag of marbles','bouncy ball','puzzle','spinning top','toy drum','paper fan','sticker book','toy car','skipping rope'];
const big1=v=>v.slice().sort((a,b)=>b-a),small1=v=>v.slice().sort((a,b)=>a-b);
/* running totals: [25,10,5] -> ['25¢','35¢','40¢'], or counting up from a price */
const runs=(vs,from=0)=>{let t=from;return vs.map(v=>M(t+=v))};
const sumW=vs=>vs.map(M).join(' + ');
const a1=v=>`a ${NAME[v]}`;
/* n different values from mk(), so quick checks don't repeat the example */
function many(n,mk){const out=[],seen=new Set();let g=0;while(out.length<n&&g++<300){const v=mk(),k=String(v);if(!seen.has(k)){seen.add(k);out.push(v)}}while(out.length<n)out.push(mk());return out}
/* number answer choices: the answer, likely mistakes, and near numbers */
function opts(ans,mistakes=[],lo=1,hi=99){const s=new Set([ans]);for(const m of mistakes)if(m!==ans&&m>=lo&&m<=hi&&s.size<4)s.add(m);
  for(const v of near(ans,lo,6,hi))if(s.size<4)s.add(v);return shuffle([...s])}
/* money answer choices (as words like 45¢ and $1.35): the answer, likely mistakes, and amounts near it, all multiples of 5¢ */
function mopts(ans,mistakes=[]){const s=new Set([ans]);for(const m of mistakes)if(m!==ans&&m>=5&&m%5===0&&s.size<4)s.add(m);
  for(const d of shuffle([5,-5,10,-10,15,-15,20,25]))if(s.size<4&&ans+d>=5)s.add(ans+d);return shuffle([...s]).map(M)}
/* every way to make n from these coins with at most max coins, biggest coin first */
function allWays(n,kinds=SMALL,max=8){const ks=big1(kinds),out=[];
  const go=(k,left,list)=>{if(list.length>max)return;if(!left){out.push(list);return}if(k>=ks.length)return;const v=ks[k];
    for(let c=Math.floor(left/v);c>=0;c--)go(k+1,left-c*v,list.concat(Array(c).fill(v)))};go(0,n,[]);return out}
/* "a quarter (25¢), a quarter (50¢), a dime (60¢)": the biggest coin that fits, again and again */
const trick=n=>{const g=fewest(n);return g.map((v,k)=>`${a1(v)} (${runs(g)[k]})`).join(', ')};
/* a jumble of coins: 3 to 6 small coins (under $1), or a few small coins and 1 or 2 dollar coins (up to $4.95).
   The biggest coin is never first, so counting has to start by finding it. */
function handful(dollars){for(let g=0;;g++){const vs=Array.from({length:dollars?rnd(2,4):rnd(3,6)},()=>pick(SMALL));
    if(dollars)for(let k=rnd(1,2);k>0;k--)vs.push(pick([100,200]));
    const t=value(vs);if(new Set(vs).size<2||(dollars?t>495:t>95))continue;shuffle(vs);
    const top=Math.max(...vs);while(vs[0]===top)vs.push(vs.shift());return vs}}
/* a price and what's paid for it: a loonie, a toonie or a $5 bill, with change under $2 */
function deal(){const paid=pick([100,200,200,500]),lo=paid===100?15:paid===200?55:305;return[rnd(lo/5,paid/5-1)*5,paid]}
const nextRound=p=>Math.ceil((p+1)/25)*25;

/* ---- shared step makers ---- */
const nameQ=(v,quick)=>{const ch=shuffle([v,...shuffle(ALL.filter(x=>x!==v)).slice(0,3)]).map(x=>NAME[x]);
  return{quick,say:`What is this coin called?`,tool:'coins',setup:{tray:[v]},ask:{ans:NAME[v],choices:ch},
    hints:[`Look at the number on the coin: it’s worth ${M(v)}.`,`Nickel 5¢, dime 10¢, quarter 25¢, loonie $1, toonie $2. Which one is ${M(v)}?`],
    watch:{say:`This coin is worth ${M(v)}. It’s ${a1(v)}.`,show:'names'},why:`A ${NAME[v]} is worth ${M(v)}.`}};
const worthQ=(v,quick)=>{const ch=shuffle([v,...shuffle(ALL.filter(x=>x!==v)).slice(0,3)]).map(M);
  return{quick,say:`This is ${a1(v)}. How much is it worth?`,tool:'coins',setup:{tray:[v],blank:true,names:true,hideTotal:true},ask:{ans:M(v),choices:ch},
    hints:[`Think about its size and colour. ${v>=100?'Gold coins are dollars.':'Silver coins are cents.'}`,`Nickel 5¢, dime 10¢, quarter 25¢, loonie $1, toonie $2.`],
    watch:{say:`A ${NAME[v]} is worth <b>${M(v)}</b>.`},why:`A ${NAME[v]} is worth ${M(v)}.`}};
const MORE='The dime',LESS='The nickel',SAMEW='They’re worth the same';
const moreQ=(more,quick)=>({quick,say:`Which is worth <b>${more?'more':'less'}</b>, a dime or a nickel?`,tool:'coins',setup:{tray:shuffle([5,10]),blank:true,names:true,hideTotal:true},
  ask:{ans:more?MORE:LESS,choices:[MORE,LESS,SAMEW]},
  hints:[`The dime is the smaller coin. But small doesn’t always mean worth less!`,`A dime is 10¢ and a nickel is 5¢. Which is ${more?'more':'less'}?`],
  watch:{say:`A dime is 10¢. A nickel is 5¢. So the <b>${more?'dime':'nickel'}</b> is worth ${more?'more':'less'}.`},
  why:`A dime is 10¢ and a nickel is 5¢. The dime is smaller, but it’s worth more!`});
/* trade some coins for one worth the same, with a few other coins on the tray too */
const tradeIt=(id,quick,lead)=>{const T=CM.TRADES[id],[gv,gn]=T.give,[nv,nn]=T.get;
  const extra=Array.from({length:rnd(0,2)},()=>pick(ALL.filter(v=>v!==gv&&v!==nv))),tray=shuffle([...Array(gn).fill(gv),...extra]);
  return{quick,say:lead||`Trade <b>${cw(gv,gn)}</b> for <b>${cw(nv,nn)}</b>.`,tool:'coins',setup:{tray,fixed:true,trade:[id]},
    goal:{kind:'shape',c:{[gv]:0,[nv]:nn}},done:`${cw(gv,gn)} and ${cw(nv,nn)} are both ${M(gv*gn)}, so the tray still has ${M(value(tray))}.`,
    hints:[`Tap <b>${CM.tradeWords(id)}</b>.`,`${Array(gn).fill(M(gv)).join(' + ')} = ${M(gv*gn)}. That’s the same as ${cw(nv,nn)}.`]}};
const FACTS=[[5,2,10],[5,5,25],[25,4,100],[100,2,200],[10,10,100]];
const factQ=([a,n,b],quick)=>({quick,say:`How many <b>${CM.coinName(a,2)}</b> make 1 ${NAME[b]}?`,tool:'coins',setup:{tray:[b],names:true},
  ask:{ans:n,choices:opts(n,[n*2,n+1,n-1])},
  hints:[`A ${NAME[b]} is ${M(b)}, and a ${NAME[a]} is ${M(a)}.`,`Count by ${M(a)} until you reach ${M(b)}, and count how many coins that takes.`],
  watch:{say:`Count by ${M(a)}: ${runs(Array(n).fill(a)).join(', ')}. That’s <b>${n}</b> ${CM.coinName(a,2)}.`},
  why:`${n} × ${M(a)} = ${M(b)}, so ${n} ${CM.coinName(a,2)} make 1 ${NAME[b]}.`});
/* how much is this handful? */
function countQ(vs,quick,lead){const t=value(vs),d=big1(vs),swap=value(vs.map(v=>v===5?10:v===10?5:v));
  return{quick,say:lead||`How much money is on the tray?`,tool:'coins',setup:{tray:vs,hideTotal:true},ask:{ans:M(t),choices:mopts(t,[swap,t-d[d.length-1],t+d[d.length-1]])},
    hints:[`Find the biggest coin. Start with it, then count on the others.`,`Start at ${M(d[0])}. Count on the ${NAME[d[1]]}: ${M(d[0]+d[1])}. Keep going.`],
    watch:{say:`Watch me count, biggest coin first: ${runs(d).join(', ')}. That’s <b>${M(t)}</b>.`,show:'count'},
    switchTo:{say:`Here are the coins lined up, biggest first, with the count under each one.`,pic:Row(d,runs(d),`Biggest coin first, counting on: ${runs(d).join(', ')}`)},
    why:`Biggest coin first: ${runs(d).join(', ')}. ${sumW(d)} = ${M(t)}.`}}
/* put n on the tray */
function buildAmt(n,purse,quick,lead,extra={}){const g=fewest(n,purse);
  return{quick,say:lead||`Put <b>${M(n)}</b> on the tray. Tap a coin to put it on, or drag it.`,tool:'coins',setup:{purse,...extra},goal:{kind:'amount',n},done:`That’s ${M(n)}!`,
    hints:[`Start with a big coin that fits, then count on as you put coins on.`,`Try ${a1(g[0])} first: that’s ${M(g[0])}. Then count on until you reach ${M(n)}.`],
    switchTo:{say:`Here’s one way to make ${M(n)}, counted biggest coin first. Make it on the tray.`,pic:Row(g,runs(g),`One way to make ${M(n)}: ${describe(g)}`)}}}
/* n with the fewest coins (lead: the words; keep: no new tool, so it carries on from the coins already on the tray) */
function buildFew(n,purse,quick,lead,keep){const g=fewest(n,purse),top=g[0],k=g.filter(v=>v===top).length;
  const st={quick,say:lead||`Make <b>${M(n)}</b> with the <b>fewest coins</b> you can.`,goal:{kind:'fewest',n},done:`${M(n)} with ${g.length} coins. That’s the fewest!`,
    hints:[`Big coins first! Use the biggest coin that fits, as many times as it fits. Then the next biggest.`,`Start with ${cw(top,k)}. Then make the other ${M(n-top*k)} with as few coins as you can.`],
    switchTo:{say:`The fewest coins for ${M(n)}: ${describe(g)}. Make that on the tray.`,pic:Row(g,runs(g),`The fewest coins for ${M(n)}: ${describe(g)}`)}};
  if(!keep){st.tool='coins';st.setup={purse,trade:true}}return st}
/* which way makes n with the fewest coins? Pip's way rows A, B, C */
function waysQ(n,quick){const g=fewest(n),others=shuffle(allWays(n,SMALL,7).filter(w=>w.length>g.length)).slice(0,2),rows=shuffle([g,...others]);
  const L=k=>'Way '+'ABCD'[k],ans=L(rows.indexOf(g));
  return{quick,say:`Which way makes <b>${M(n)}</b> with the <b>fewest coins</b>?`,tool:'coins',setup:{ways:rows},ask:{ans,choices:rows.map((w,k)=>L(k))},
    hints:[`Every way makes ${M(n)}. Count the coins in each way.`,`${rows.map((w,k)=>`${L(k)} has ${w.length} coins`).join(', ')}. Which is fewest?`],
    watch:{say:`${rows.map((w,k)=>`${L(k)} has ${w.length} coins`).join(', ')}. <b>${ans}</b> has the fewest.`},
    why:`${ans} is ${describe(g)}: just ${g.length} coin${g.length===1?'':'s'} for ${M(n)}.`}}
/* change: count up from the price to what was paid */
const changeW=(p,paid)=>{const c=small1(fewest(paid-p));return{c,chain:runs(c,p).join(', ')}};
/* the smaller step for change: the first coin of counting up */
const upStep=(p,paid,c)=>p+c[0]===paid?`${M(p)} + ${M(c[0])} = ${M(paid)}. Just one coin!`:`${M(p)} + ${M(c[0])} = ${M(p+c[0])}. Keep counting up to ${M(paid)}.`;
function buildChange(p,paid,toy,quick){const ch=paid-p,{c,chain}=changeW(p,paid);
  return{quick,say:`The <b>${toy}</b> costs <b>${M(p)}</b>. You pay with <b>${payName(paid)}</b>. Count up from ${M(p)} to ${M(paid)}: put the change on the tray.`,
    tool:'coins',setup:{price:p,paid,purse:ALL},goal:{kind:'amount',n:ch},done:`${M(p)} + ${M(ch)} = ${M(paid)}. The change is ${M(ch)}.`,
    hints:[`Start at ${M(p)}. Put on small coins first to get to a round amount, like ${M(Math.min(nextRound(p),paid))}.`,upStep(p,paid,c)],
    switchTo:{say:`Count up from ${M(p)}: ${chain}. Make that change on the tray.`,pic:Row(c,runs(c,p),`Counting up from ${M(p)}: ${runs(c,p).join(', ')}`)}}}
/* how much change? After a build, Remy hands the change over tidied up (the fewest coins), so it has to be counted;
   with a toy, a question on its own: the stall shows the price and what was paid, and the change isn't out yet */
function askChange(p,paid,quick,lead,toy){const ch=paid-p,{c,chain}=changeW(p,paid);
  const st={quick,say:lead||`Remy hands you your change. How much is it?`,tool:'coins',setup:{price:p,paid,tray:c,hideTotal:true},ask:{ans:M(ch),choices:mopts(ch,[ch+10,ch-10,ch+100])},
    hints:[`Count up from the price, ${M(p)}, one coin at a time.`,upStep(p,paid,c)],
    watch:{say:`Count up from ${M(p)}: ${chain}. The change is <b>${M(ch)}</b>.`,show:'countup'},
    switchTo:{say:`Here’s the change, counting up from ${M(p)} to ${M(paid)}.`,pic:Row(c,runs(c,p),`Counting up from ${M(p)}: ${runs(c,p).join(', ')}`)},
    why:`${M(paid)} − ${M(p)} = ${M(ch)}.`};
  if(toy){st.setup={price:p,paid,hideTotal:true};st.hints=[`Count up from ${M(p)} to ${M(paid)}. Small coins first, to get to a round amount.`,upStep(p,paid,c)];delete st.watch.show}
  return st}

/* ---- the lessons ---- */
lesson({id:'coins-meet',group:'coins',title:'Meet the coins',icon:'🪙',concept:'money',ages:'6–8',
  blurb:'Nickel, dime, quarter, loonie and toonie: what each coin is worth, and trading coins that are worth the same.',
  make(){const [v1,v2]=shuffle(ALL.slice());
    return[
      {say:[`Hi! I’m Pip. Remy the raccoon runs the <b>toy stall</b> at the Forest Fair, and the stall takes coins. Let’s meet them!`,`Here are the 5 coins we use in Canada.`],
        tool:'coins',setup:{tray:[5,10,25,100,200],names:true,hideTotal:true}},
      {say:[`The <b>nickel</b> is 5¢, the <b>dime</b> is 10¢ and the <b>quarter</b> is 25¢. The ¢ sign means <b>cents</b>.`,
        `The <b>loonie</b> is $1 and the <b>toonie</b> is $2. One dollar is 100 cents: $1 = 100¢.`]},
      nameQ(v1),moreQ(rnd(0,1)===1),
      tradeIt('nd'),
      {say:[`Trading doesn’t change how much money there is. It just changes the coins.`,`4 quarters make a loonie: 25¢ + 25¢ + 25¢ + 25¢ = $1.`]},
      tradeIt('qL'),
      worthQ(v2,[1,2]),factQ(pick(FACTS),[2,2])]}});

lesson({id:'coins-count',group:'coins',title:'Count a handful',icon:'👛',concept:'money',ages:'6–9',
  blurb:'Start with the biggest coin, then count on: 25¢, 35¢, 45¢, 50¢. Then loonies and toonies too.',
  make(){const [h1,h2,h4]=many(3,()=>handful(false)),[h3,h5]=many(2,()=>handful(true)),d1=big1(h1),t1=value(h1);
    const n1=rnd(6,19)*5,n2=rnd(21,79)*5;
    return[
      {say:[`Remy has a handful of coins. How much money is it?`,`Here’s a trick: start with the <b>biggest</b> coin, then <b>count on</b> the others.`],tool:'coins',setup:{tray:h1,hideTotal:true}},
      {say:[`Line them up, biggest first: ${M(d1[0])}. Then count on: ${runs(d1).slice(1).join(', ')}.`,`So the handful is <b>${M(t1)}</b>.`],
        pic:Row(d1,runs(d1),`Biggest coin first, counting on: ${runs(d1).join(', ')}`)},
      countQ(h2),
      buildAmt(n1,SMALL),
      {say:[`Loonies and toonies are dollars. Count them first, then count on the cents.`,`A toonie and a quarter: $2, then $2.25. That’s 2 dollars and 25 cents.`],tool:'coins',setup:{tray:[25,200],hideTotal:true}},
      countQ(h3),
      countQ(h4,[1,3]),buildAmt(n2,ALL,[2,3]),countQ(h5,[3,3])]}});

lesson({id:'coins-ways',group:'coins',title:'Two ways and the fewest coins',icon:'🔀',concept:'money',ages:'7–9',
  blurb:'25¢ is a quarter, or 2 dimes and a nickel. Make amounts two ways, then with the fewest coins.',
  make(){const n0=pick([20,25,30,40,50]),w1=fewest(n0),w2=CM.otherWay(n0,SMALL,[w1]),w3=CM.otherWay(n0,SMALL,[w1,w2]);
    const n=pick([20,30,35,40,45,50,60,70,75]),pip=pick(allWays(n,SMALL,8).filter(w=>w.length>fewest(n).length)),alt=CM.otherWay(n,SMALL,[pip]);
    const [n2,n4,n6]=many(3,()=>rnd(6,19)*5),n5=rnd(21,78)*5,n3=n2;
    const g4=fewest(n4),pay4=pick(allWays(n4,SMALL,8).filter(w=>w.length>g4.length)),g3=fewest(n3);
    return[
      {say:[`There’s more than one way to make the same amount.`,`${M(n0)} can be ${describe(w1)}, or ${describe(w2)}, or ${describe(w3)}.`],tool:'coins',setup:{ways:[w1,w2,w3]}},
      {say:`Pip made <b>${M(n)}</b> with ${describe(pip)}. Make ${M(n)} a <b>different way</b>.`,pic:Row(pip,pip.map(M),`Pip’s way: ${describe(pip)}`),
        tool:'coins',setup:{purse:SMALL},goal:{kind:'amount',n,not:[pip]},done:`Two different ways, and both make ${M(n)}!`,
        hints:[`Use different coins from Pip. Try a bigger coin, or swap one coin for smaller ones.`,`Try starting with ${a1(alt[0])}.`],
        switchTo:{say:`Here’s another way to make ${M(n)}: ${describe(alt)}. Make it on the tray.`,pic:Row(alt,runs(alt),`Another way: ${describe(alt)}`)}},
      {...buildAmt(n2,SMALL,null,`Now make <b>${M(n2)}</b> any way you like.`),setup:{purse:SMALL,trade:['nd','nq']}},
      buildFew(n2,SMALL,null,`Can you make ${M(n2)} with <b>fewer coins</b>? Make it with the fewest coins you can. Swap coins, or use a trade button.`,true),
      /* the trick, shown on the amount just made, so the words match the coins on the tray */
      {say:[`Here’s the fewest-coins trick: start with the <b>biggest coin that fits</b>. Then the next biggest, and keep going.`,`For ${M(n3)}: ${trick(n3)}. That’s ${g3.length} coin${g3.length===1?'':'s'}.`],
        pic:Row(g3,runs(g3),`The fewest coins for ${M(n3)}: ${describe(g3)}`)},
      {say:`Remy paid <b>${M(n4)}</b> with these ${pay4.length} coins. What’s the <b>fewest coins</b> that make ${M(n4)}?`,tool:'coins',setup:{tray:shuffle(pay4.slice())},
        ask:{ans:g4.length,choices:opts(g4.length,[pay4.length,g4.length+1],1,12)},
        hints:[`Start with the biggest coin that fits in ${M(n4)}.`,`How many quarters fit in ${M(n4)}? Then dimes, then nickels.`],
        watch:{say:`The biggest coin that fits, again and again: ${trick(n4)}. That’s <b>${g4.length}</b> coin${g4.length===1?'':'s'}.`},
        switchTo:{say:`Here are the fewest coins for ${M(n4)}. Count them.`,pic:Row(g4,runs(g4),`The fewest coins for ${M(n4)}: ${describe(g4)}`)},
        why:`${describe(g4)}: ${g4.length} coin${g4.length===1?'':'s'} make ${M(n4)}.`},
      buildFew(n5,ALL,[1,2]),
      waysQ(n6,[2,2])]}});

lesson({id:'coins-shop',group:'coins',title:'The toy stall: pay and get change',icon:'🛍️',concept:'money',ages:'7–9',
  blurb:'Pay exactly for a toy, then pay with a toonie and count up to find the change. Prices up to $5.',
  make(){const toys=shuffle(TOYS.slice()),p1=rnd(7,59)*5,[d1,d2,d3,d4]=many(4,deal);
    const r=rnd(3,47)*10,lo=r+pick([1,2,6,7]),hi=r+pick([3,4,8,9]),rd=x=>Math.round(x/5)*5;
    const ex=changeW(...d1);
    return[
      {say:[`Remy’s toy stall is open! Every toy has a price tag.`,`To <b>pay exactly</b>, put coins on the tray that make the price.`]},
      buildAmt(p1,ALL,null,`The <b>${toys[0]}</b> costs <b>${M(p1)}</b>. Pay exactly: put ${M(p1)} on the tray.`,{price:p1}),
      {say:[`Canada stopped making 1¢ coins (pennies). So when you pay with coins, the total is <b>rounded</b> to the nearest 5¢.`,
        `${M(lo)} is paid as ${M(rd(lo))}, and ${M(hi)} is paid as ${M(rd(hi))}. Paying with a card isn’t rounded. At Remy’s stall, every price already ends in 0 or 5.`]},
      {say:[`Sometimes you pay with a bigger coin, and Remy gives you <b>change</b>: the money that comes back to you.`,
        `To find the change, <b>count up</b> from the price. The ${toys[1]} costs ${M(d1[0])} and you pay with ${payName(d1[1])}. Count up from ${M(d1[0])}: ${ex.chain}. The change is ${M(d1[1]-d1[0])}.`],
        tool:'coins',setup:{price:d1[0],paid:d1[1],tray:ex.c},pic:Row(ex.c,runs(ex.c,d1[0]),`Counting up from ${M(d1[0])}: ${runs(ex.c,d1[0]).join(', ')}`)},
      buildChange(...d2,toys[2]),askChange(...d2),
      buildChange(...d3,toys[3],[1,2]),
      askChange(...d4,[2,2],`The <b>${toys[4]}</b> costs <b>${M(d4[0])}</b>. You pay with <b>${payName(d4[1])}</b>. How much change does Remy give you?`,toys[4])]}});

Lab.coinSteps={handful,buildAmt,buildFew,buildChange,askChange,countQ,waysQ,deal,TOYS,allWays};
})();

/* Tens and Ones Lab lessons (Hands-on Lab, Phase 2): Base-ten blocks, ages about 6 to 9.
   Each lesson's make() builds fresh steps with new numbers every time. See ../shared/lab.js for the step format
   and ../shared/tools/blocks.js for the tool and its goals.
   To add a lesson: copy one of these, change the words and numbers, and give it a skill ID from Arcade.CONCEPTS. */
(()=>{
const {lesson,near,count}=Lab,{rnd,shuffle}=Arcade,J=n=>LabTools.jumps(n,10),C=(a,b,op)=>LabTools.colsum(a,b,op);
const tW=n=>n===1?'1 ten':n+' tens',oW=n=>n===1?'1 one':n+' ones';
const T=n=>Math.floor(n/10),O=n=>n%10;
/* n different values from mk(), so quick checks don't repeat the example */
function many(n,mk){const out=[],seen=new Set();let g=0;while(out.length<n&&g++<300){const v=mk(),k=String(v);if(!seen.has(k)){seen.add(k);out.push(v)}}return out}
/* answer choices: the answer, a likely mistake, and near numbers */
function opts(ans,mistakes=[],lo=0,hi=99){const s=new Set([ans]);for(const m of mistakes)if(m!==ans&&m>=lo&&m<=hi&&s.size<4)s.add(m);
  for(const v of near(ans,lo,6,hi))if(s.size<4)s.add(v);return shuffle([...s])}
const tensBy=t=>Array.from({length:t},(_,k)=>(k+1)*10).join(', ');

/* ---- shared step makers ---- */
const buildNum=(n,quick)=>({quick,say:`Build <b>${n}</b> on the mat. Tap <b>＋ Ten</b> for a ten rod and <b>＋ One</b> for a one cube.`,
  tool:'blocks',setup:{mode:'build'},goal:{kind:'build',n},done:`${tW(T(n))} and ${oW(O(n))} make ${n}.`,
  hints:[`${n} is ${tW(T(n))} and ${oW(O(n))}. The first digit tells you the tens.`,`Get ${tW(T(n))} first: ${tensBy(T(n))||'none'}. Then add ones until you reach ${n}.`],
  switchTo:{say:`Here’s ${n} on a number line: ${T(n)} big jump${T(n)===1?'':'s'} of 10, then ${O(n)} small hop${O(n)===1?'':'s'}. Each big jump is a ten rod.`,pic:J(n)}});
const whatNum=(n,quick,say)=>({quick,say:say||`What number do these blocks make?`,tool:'blocks',setup:{mode:'build',tens:T(n),ones:O(n),hideCounts:true},
  ask:{ans:n,choices:opts(n,[O(n)*10+T(n),T(n)+O(n),n+10,n-10],1)},
  hints:[`Count the ten rods by 10s. Then count on the ones.`,`There ${T(n)===1?'is':'are'} ${tW(T(n))}: that’s ${T(n)*10}. Now count on the ones.`],
  watch:{say:`Watch me count: ${tensBy(T(n))}${O(n)?', then '+Array.from({length:O(n)},(_,k)=>T(n)*10+k+1).join(', '):''}. It’s <b>${n}</b>.`,show:'value'},
  switchTo:{say:`The same number as jumps of 10, then small hops.`,pic:J(n)},
  why:`${tW(T(n))} and ${oW(O(n))} make ${n}.`});
const tidy=(t,o,quick)=>({quick,say:`The mat has <b>${tW(t)} and ${oW(o)}</b>. That’s too many ones! Trade <b>10 ones for 1 ten</b>.`,
  tool:'blocks',setup:{mode:'trade',tens:t,ones:o},goal:{kind:'tidy'},done:`Now it’s ${tW(t+1)} and ${oW(o-10)}.`,
  hints:[`Tap <b>Trade 10 ones → 1 ten</b>. Or drag a cube onto the Tens side.`,`10 one cubes stuck together make a ten rod.`],
  switchTo:{say:`Look: jumps of 10. Ten small hops reach the same place as one big jump.`,pic:J(t*10+o)}});
const askTidyVal=(t,o,quick)=>{const n=t*10+o;return{quick,say:`What number is on the mat now?`,ask:{ans:n,choices:opts(n,[Number(`${t}${o}`),n-10,n+10],1,999)},
  hints:[`Count the ten rods by 10s, then count on the ones.`,`The mat has ${tW(T(n))} and ${oW(O(n))}.`],
  watch:{say:`Let’s count: ${tensBy(T(n))}, then the ones. It’s <b>${n}</b>.`,show:'value'},
  why:`Trading doesn’t change how many there are. ${tW(t)} and ${oW(o)} is ${n}, and so is ${tW(T(n))} and ${oW(O(n))}.`}};
const addIt=(a,b,quick,lead)=>({quick,say:lead||`The mat shows <b>${a}</b>. The tray holds <b>${b}</b>. Move every block onto the mat, then trade if you have 10 or more ones.`,
  tool:'blocks',setup:{mode:'add',tens:T(a),ones:O(a),tray:[T(b),O(b)]},goal:{kind:'add'},done:`That’s ${tW(T(a+b))} and ${oW(O(a+b))}.`,
  hints:[`Tap each block in the tray to move it. Then look at the ones: 10 or more? Trade them for a ten.`,`${O(a)} ones and ${O(b)} ones make ${O(a)+O(b)} ones. Trade 10 of them for a ten.`],
  switchTo:{say:`Here it is written in columns. The ones make ${O(a)+O(b)}, so 1 ten is carried over to the tens.`,pic:C(a,b,'+')}});
const askSum=(a,b,quick)=>({quick,say:`So what is <b>${a} + ${b}</b>?`,ask:{ans:a+b,choices:opts(a+b,[a+b-10,(T(a)+T(b))*100+O(a)+O(b),a+b+10],1,999)},
  hints:[`Count the ten rods by 10s, then count on the ones.`,`The mat has ${tW(T(a+b))} and ${oW(O(a+b))}.`],
  watch:{say:`Let’s count the mat: ${tensBy(T(a+b))}, then the ones. <b>${a} + ${b} = ${a+b}</b>.`,show:'value'},
  switchTo:{say:`In columns: the ones make ${O(a)+O(b)}. Write ${O(a+b)} and carry the 1 ten.`,pic:C(a,b,'+')},
  why:`${a} + ${b} = ${a+b}.`});
const takeIt=(a,b,quick,lead)=>({quick,say:lead||`The mat shows <b>${a}</b>. Take away <b>${b}</b>: that’s ${tW(T(b))} and ${oW(O(b))}. Tap blocks to take them away.`,
  tool:'blocks',setup:{mode:'take',tens:T(a),ones:O(a)},goal:{kind:'take',t:T(b),o:O(b)},done:`You took away ${b}.`,
  hints:[`Start with the ones. There ${O(a)===0?'are no ones':O(a)===1?'is only 1':'are only '+O(a)}, but you need ${O(b)}. Break a ten into 10 ones!`,`Tap <b>Break 1 ten → 10 ones</b>. Now take away ${oW(O(b))}, then ${tW(T(b))}.`],
  switchTo:{say:`Here it is written in columns. There aren’t enough ones, so 1 ten is broken into 10 ones.`,pic:C(a,b,'−')}});
const askDiff=(a,b,quick)=>{const d=a-b,flip=(T(a)-T(b))*10+(O(b)-O(a));
  return{quick,say:`So what is <b>${a} − ${b}</b>?`,ask:{ans:d,choices:opts(d,[flip,d+10,d-10],0)},
  hints:[`Count what is left on the mat: ten rods by 10s, then the ones.`,`The mat has ${T(d)?tW(T(d))+' and ':''}${oW(O(d))}.`],
  watch:{say:`Let’s count what’s left: ${tensBy(T(d))||'no tens'}, then the ones. <b>${a} − ${b} = ${d}</b>.`,show:'value'},
  switchTo:{say:`In columns: break a ten, so the ones are ${O(a)+10} − ${O(b)} = ${O(a)+10-O(b)}. Then the tens.`,pic:C(a,b,'−')},
  why:`${a} − ${b} = ${d}.`}};

/* numbers: a + b where the ones make 10 or more, and a − b where a doesn't have enough ones */
const carryPair=()=>{const a1=rnd(3,9),b1=rnd(10-a1,9),a10=rnd(1,4),b10=rnd(1,Math.min(4,8-a10));return[a10*10+a1,b10*10+b1]};
const borrowPair=()=>{const a10=rnd(3,8),a1=rnd(0,7),b1=rnd(a1+1,9),b10=rnd(1,a10-1);return[a10*10+a1,b10*10+b1]};

/* ---- the lessons ---- */
lesson({id:'build-numbers',group:'tens',title:'Build a number',icon:'🧱',concept:'place-value',ages:'6–8',
  blurb:'Ten rods and one cubes: build numbers like 47 and read the number from the blocks.',
  make(){const [n1,n2,n3,n5]=many(4,()=>rnd(2,5)*10+rnd(1,9)),n4=rnd(2,9)*10;
    return[
      {say:[`Hi! I’m Pip. Let’s build numbers with <b>blocks</b>.`,`A <b>one cube</b> is 1. A <b>ten rod</b> is 10 cubes stuck together, so it’s 10.`]},
      buildNum(n1),
      {say:[`${n1} is <b>${tW(T(n1))} and ${oW(O(n1))}</b>.`,`In ${n1}, the <b>${T(n1)}</b> tells you the tens and the <b>${O(n1)}</b> tells you the ones.`]},
      whatNum(n2),
      {say:`Sometimes there are no ones at all.`},whatNum(n4,null,`Here’s a number with <b>no ones</b>. What number is it?`),
      buildNum(n3,[1,2]),whatNum(n5,[2,2])]}});

lesson({id:'trade-tens',group:'tens',title:'Trade 10 ones for a ten',icon:'🔁',concept:'place-value',ages:'6–8',video:'cookies',
  blurb:'10 one cubes make a ten rod. Trade them, and break a ten back into ones.',
  make(){const [[t1,o1],[t2,o2]]=many(2,()=>[rnd(1,4),rnd(11,17)]),t3=rnd(2,5),o3=rnd(1,8),t4=rnd(2,5),o4=rnd(10,16);
    const ok=`${tW(t4+1)} and ${oW(o4-10)}`,mk=(a,b)=>`${tW(a)} and ${oW(b)}`;
    return[
      {say:[`<b>10 ones</b> make <b>1 ten</b>.`,`So when you have 10 or more ones, you can <b>trade</b> 10 of them for a ten rod.`]},
      tidy(t1,o1),askTidyVal(t1,o1),
      {say:[`${tW(t1)} and ${oW(o1)} is the same as ${tW(t1+1)} and ${oW(o1-10)}.`,`Trading doesn’t change the number. It just tidies it up.`]},
      {say:`It works the other way too. <b>Break 1 ten into 10 ones.</b>`,tool:'blocks',setup:{mode:'trade',tens:t3,ones:o3},goal:{kind:'shape',t:t3-1,o:o3+10},
        done:`Now it’s ${tW(t3-1)} and ${oW(o3+10)}. Still ${t3*10+o3}!`,
        hints:[`Tap <b>Break 1 ten → 10 ones</b>. Or drag a rod onto the Ones side.`,`We want ${tW(t3-1)} and ${oW(o3+10)}: one ten becomes 10 ones.`],
        switchTo:{say:`One big jump of 10 is the same as ten small hops.`,pic:J(t3*10+o3)}},
      tidy(t2,o2,[1,2]),askTidyVal(t2,o2,[1,2]),
      {quick:[2,2],say:`<b>${mk(t4,o4)}</b> is the same as…`,tool:'blocks',setup:{mode:'trade',tens:t4,ones:o4},
        ask:{ans:ok,choices:shuffle([ok,mk(t4,o4-10),mk(o4-10,t4+1),mk(t4+1,o4)].filter((v,k,a)=>a.indexOf(v)===k))},
        hints:[`Think: 10 of the ones make a ten. How many tens would that be? How many ones are left?`,`${o4} ones is 1 ten and ${oW(o4-10)}.`],
        watch:{say:`Trade 10 ones for a ten: ${tW(t4)} becomes ${tW(t4+1)}, and ${o4} ones becomes ${o4-10}. So it’s <b>${ok}</b>.`,show:'ones'},
        why:`Both are ${t4*10+o4}.`}]}});

lesson({id:'carry',group:'tens',title:'Carrying: add with blocks',icon:'➕',concept:'place-value',ages:'7–9',
  blurb:'27 + 15: put the blocks together, trade 10 ones for a ten, and read the answer.',
  make(){const [[a,b],[a2,b2],[a3,b3]]=many(3,carryPair);
    return[
      {say:[`Let’s add <b>${a} + ${b}</b> with blocks.`,`Watch the ones. If there are 10 or more, we trade them for a ten.`]},
      {...addIt(a,b),goal:{kind:'merge'},say:`The mat shows <b>${a}</b>. The tray holds <b>${b}</b>. Move every block from the tray onto the mat.`,
        done:`Now the mat has ${tW(T(a)+T(b))} and ${oW(O(a)+O(b))}.`,
        hints:[`Tap each block in the tray to move it onto the mat.`,`Move the ${tW(T(b))} first, then the ${oW(O(b))}.`]},
      {say:`Count the ones: <b>${O(a)+O(b)}</b>. That’s 10 or more, so <b>trade 10 ones for 1 ten</b>.`,goal:{kind:'tidy'},done:`That’s ${tW(T(a+b))} and ${oW(O(a+b))}.`,
        hints:[`Tap <b>Trade 10 ones → 1 ten</b>. Or drag a cube onto the Tens side.`,`10 one cubes make 1 ten rod.`],
        switchTo:{say:`Here it is written in columns. The ones make ${O(a)+O(b)}, so 1 ten is carried over to the tens.`,pic:C(a,b,'+')}},
      askSum(a,b),
      {say:[`${O(a)} ones and ${O(b)} ones made <b>${O(a)+O(b)} ones</b>. We traded 10 of them for a ten. That’s called <b>carrying</b>.`,
        `When we write it, the carried ten is a little <b>1</b> over the tens.`],pic:C(a,b,'+')},
      addIt(a2,b2,[1,2]),askSum(a2,b2,[1,2]),
      addIt(a3,b3,[2,2]),askSum(a3,b3,[2,2])]}});

lesson({id:'borrow',group:'tens',title:'Borrowing: take away with blocks',icon:'➖',concept:'place-value',ages:'7–9',
  blurb:'42 − 15: not enough ones? Break a ten into 10 ones, then take away.',
  make(){const [[a,b],[a2,b2],[a3,b3]]=many(3,borrowPair);
    return[
      {say:[`Let’s take away <b>${b}</b> from <b>${a}</b> with blocks.`,`We need to take away ${oW(O(b))}, but there ${O(a)===0?'are no ones':O(a)===1?'is only 1':'are only '+O(a)}. What can we do?`]},
      {say:[`We can <b>break a ten</b> into 10 ones!`,`Then there are plenty of ones to take away.`]},
      takeIt(a,b,null,`Take away <b>${b}</b>: ${tW(T(b))} and ${oW(O(b))}. Break a ten first, then tap blocks to take them away.`),
      askDiff(a,b),
      {say:[`We broke a ten into 10 ones. That’s called <b>borrowing</b> (some people say <b>regrouping</b>).`,
        `When we write it, the tens go down by 1 and the ones get 10 more.`],pic:C(a,b,'−')},
      takeIt(a2,b2,[1,2]),askDiff(a2,b2,[1,2]),
      takeIt(a3,b3,[2,2]),askDiff(a3,b3,[2,2])]}});
})();

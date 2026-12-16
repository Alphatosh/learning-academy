/* Balance Lab lessons (Hands-on Lab, Phase 5b): the balance scale, ages about 6 to 11.
   What "=" means (both sides are the same amount), balancing both sides (4 + 5 = 6 + 3), and missing numbers (8 + ? = 13).
   See ../shared/lab.js for the step format and ../shared/tools/scale.js for the tool.
   To add a lesson: copy one of these, change the words and numbers, and keep the skill ID 'equals'. */
(()=>{
const {lesson,near}=Lab,{rnd,shuffle,pick}=Arcade,D=(a,b)=>LabTools.dots(a,b,'+');
const YES='Yes, it’s true',NO='No, it’s not true';
const sum=a=>a.reduce((x,y)=>x+y,0),ex=a=>a.join(' + ');
const from=(a,n)=>Array.from({length:n},(_,k)=>a+k+1).join(', ');
/* number answer choices: the answer, likely mistakes, and near numbers */
function opts(ans,mistakes=[],lo=0,hi=99){const s=new Set([ans]);for(const m of mistakes)if(m!==ans&&m>=lo&&m<=hi&&s.size<4)s.add(m);
  for(const v of near(ans,lo,6,hi))if(s.size<4)s.add(v);return shuffle([...s])}
/* two numbers that add up to n, both at least 1, and not the pair in `not` */
const split=(n,not=[])=>{for(let g=0;g<50;g++){const u=rnd(1,n-1),v=n-u;if(!not.includes(u)&&!not.includes(v))return[u,v]}return[1,n-1]};

/* ---- shared step makers ---- */
/* "is it true?": l = r, with the scale showing it but no sums written */
const isTrue=(l,r,quick,lead)=>{const L=sum(l),R=sum(r),ok=L===R;
  const whyNo=l.length===1?`${ex(r)} is ${R}, not ${L}.`:r.length===1?`${ex(l)} is ${L}, not ${R}.`:`${ex(l)} is ${L}, but ${ex(r)} is ${R}.`;
  return{quick,say:lead||`Is it true that <b>${ex(l)} = ${ex(r)}</b>?`,tool:'scale',setup:{left:l,right:r,hideCounts:true},
    ask:{ans:ok?YES:NO,choices:[YES,NO]},
    hints:[`Look at the scale. Is it level?`,`Work out each side. Are they the same amount?`],
    watch:{say:ok?`Both sides are ${L}. The scale is level, so it’s true.`:`One side is ${L} and the other is ${R}. The scale tips, so it isn’t true.`,show:'totals'},
    why:ok?`Both sides are ${L}, so ${ex(l)} = ${ex(r)}.`:`${whyNo} The sides aren’t the same amount.`}};
/* the child puts ones on side `side` until it balances */
const balanceIt=(l,r,side,quick,lead,supply=[1])=>{const s=side==='left'?l:r,o=side==='left'?r:l,need=sum(o)-sum(s);
  return{quick,say:lead||`Put weights on the <b>${side} side</b> until the scale balances.`,
    /* hideAdded: on the question after this step, the amount put on shows as ? (it's the answer) */
    tool:'scale',setup:{left:l,right:r,edit:side,supply,hideAdded:true},goal:{kind:'balance'},done:`Balanced! Both sides are ${sum(o)}.`,
    hints:sum(s)?[`The other side is ${sum(o)}. This side has ${sum(s)}.`,`Count on from ${sum(s)} to ${sum(o)} as you put weights on.`]
      :[`The other side is ${sum(o)}. Put on weights that make ${sum(o)}.`,`Add weights until this side is ${sum(o)} too.`],
    switchTo:sum(s)?{say:`Here it is as dots: ${sum(s)} yellow dots, and the blue dots it takes to make ${sum(o)}.`,pic:D(sum(s),need)}
      :{say:`Here are ${sum(o)} dots. Put on weights that make ${sum(o)}.`,pic:D(sum(o),0)}}};

/* ---- the lessons ---- */
lesson({id:'scale-equals',group:'scale',title:'What “=” means',icon:'⚖️',concept:'equals',ages:'6–8',
  blurb:'A balance scale sits level when both sides are the same amount. That’s what = means!',
  make(){const a=rnd(2,6),b=rnd(2,10-a);let c,d;do{c=rnd(2,6);d=rnd(2,10-c)}while(c===a&&d===b);
    const t1=rnd(0,1)===1,t2=rnd(0,1)===1;
    const f=rnd(2,6),g=rnd(2,9-f),k=pick([-2,-1,1,2]),mk=(t,s)=>t?s:s+k>=1?s+k:s+2;  /* the true total, or one that's 1 or 2 off */
    const h=rnd(5,10),[i,j]=split(h),q=rnd(2,6),r=rnd(2,9-q);
    return[
      {say:[`Hi! I’m Pip. This is a <b>balance scale</b>. The heavier side goes down.`,`When both sides are the <b>same amount</b>, it <b>balances</b>: the beam is level.`],
        tool:'scale',setup:{left:[a,b],right:[a+b]}},
      {say:[`${a} + ${b} on the left, ${a+b} on the right. They’re the same amount, so it balances.`,`The <b>=</b> sign means <b>is the same amount as</b>. ${a} + ${b} = ${a+b}.`]},
      balanceIt([c,d],[],'right',null,`Your turn! The right side is empty. Put weights on it until the scale balances.`,[1,2,5]),
      isTrue([f,g],[mk(t1,f+g)]),
      {say:[`The = sign can go either way round. <b>${a+b} = ${a} + ${b}</b> is true too!`,`It just means both sides are the same amount.`],
        tool:'scale',setup:{left:[a+b],right:[a,b]}},
      isTrue([mk(t2,h)],[i,j],[1,2]),
      isTrue([q,r],[mk(!t2,q+r)],[2,2])]}});

lesson({id:'scale-balance',group:'scale',title:'Balance both sides',icon:'↔️',concept:'equals',ages:'7–9',
  blurb:'4 + 5 = 6 + ? Make both sides the same amount, and the scale balances.',
  make(){const pickABC=()=>{for(;;){const a=rnd(2,8),b=rnd(2,8),c=rnd(2,a+b-2);if(c!==a&&c!==b&&a+b<=14)return[a,b,c]}};
    const [a,b,c]=pickABC(),x=a+b-c;let [p,q,r]=pickABC();while(p===a&&q===b&&r===c)[p,q,r]=pickABC();const y=p+q-r;
    const s=rnd(2,7),t=rnd(2,7),[u,v0]=split(s+t,[s,t]),same=rnd(0,1)===1,v=same?v0:v0+pick([1,-1].filter(k=>v0+k>=1));
    /* the a + b side is on the left or the right, so "which side is heavier?" isn't always the left */
    const flip=rnd(0,1)===1,big=flip?'right':'left',small=flip?'left':'right',L=flip?[c]:[a,b],Rt=flip?[a,b]:[c];
    return[
      {say:[`Now both sides can have numbers added together.`,`The ${big} side has <b>${a} + ${b}</b>. The ${small} side has <b>${c}</b>.`],
        tool:'scale',setup:{left:L,right:Rt,hideCounts:true}},
      {say:`Which side is heavier?`,ask:{ans:`The ${big} side`,choices:['The left side','The right side','They’re the same']},
        hints:[`The heavier side goes down.`,`${a} + ${b} = ${a+b}. Is that more than ${c}?`],
        watch:{say:`The ${big} side went down, so it’s heavier: ${a+b} is more than ${c}.`,show:'totals'},
        why:`${a} + ${b} = ${a+b}, and ${a+b} is more than ${c}. The heavier side goes down.`},
      balanceIt(L,Rt,small,null,`Put ones on the <b>${small} side</b>, next to the ${c}, until the scale balances.`),
      {say:flip?`So <b>${c} + ? = ${a} + ${b}</b>`:`So <b>${a} + ${b} = ${c} + ?</b>`,ask:{ans:x,choices:opts(x,[a+b,c,x+1,x-1])},
        hints:[`How many did you put on the ${small} side?`,`Count on from ${c} to ${a+b}.`],
        watch:{say:`Count what you added: ${Array.from({length:x},(_,k)=>k+1).join(', ')}. That’s <b>${x}</b>.`,show:'added'},
        why:flip?`${c} + ${x} = ${a} + ${b}. Both sides are ${a+b}.`:`${a} + ${b} = ${c} + ${x}. Both sides are ${a+b}.`},
      {say:[`The = sign is like the balance scale: both sides must be the <b>same amount</b>.`,`${a} + ${b} is ${a+b}, and ${c} + ${x} is ${a+b}. Balanced!`]},
      balanceIt([p,q],[r],'right',[1,2],`Make it balance: <b>${p} + ${q} = ${r} + ?</b> Put ones on the right side.`),
      {quick:[1,2],say:`So <b>${p} + ${q} = ${r} + ?</b>`,ask:{ans:y,choices:opts(y,[p+q,r,y+1,y-1])},
        hints:[`How many did you put on the right side?`,`${p} + ${q} = ${p+q}. Count on from ${r} to ${p+q}.`],
        watch:{say:`Count on from ${r}: ${from(r,y)}. That’s <b>${y}</b> more.`,show:'counton'},
        why:`${p} + ${q} = ${r} + ${y}. Both sides are ${p+q}.`},
      isTrue([s,t],[u,v],[2,2],`Does it balance? Is it true that <b>${s} + ${t} = ${u} + ${v}</b>?`)]}});

lesson({id:'scale-missing',group:'scale',title:'Missing numbers',icon:'🎁',concept:'equals',ages:'7–11',
  blurb:'8 + ? = 13. Balance the scale to find the number in the mystery box.',
  make(){const a=rnd(5,9),x=rnd(3,9),c=a+x;
    let a2,x2;do{a2=rnd(4,10);x2=rnd(3,9)}while(a2===a&&x2===x);const c2=a2+x2,first=rnd(0,1)===1;
    let a3,x3;do{a3=rnd(4,10);x3=rnd(3,9)}while(a3===a2&&x3===x2);const c3=a3+x3;
    const box=(q,tool,setup,ans,quick)=>({quick,say:q,tool,setup,ask:{ans,choices:opts(ans,[ans+1,ans-1,setup.right.length===1?setup.right[0]:setup.left[0]])},
      hints:[`The scale balances, so both sides are the same amount.`,`Count on from the number next to the box, or take it away from the other side.`]});
    return[
      {say:[`This is a <b>mystery box</b> 🎁. There’s a number inside it.`,`The scale balances, so <b>${a} + ? = ${c}</b>. What’s in the box?`],
        tool:'scale',setup:{left:[a,'?'],right:[c],box:x}},
      balanceIt([a],[c],'left',null,`Let’s find out! Put ones on the <b>left side</b>, next to the ${a}, until it balances. Count them!`),
      {say:`So <b>${a} + ? = ${c}</b>. What’s the missing number?`,ask:{ans:x,choices:opts(x,[c,x+1,x-1,a])},
        hints:[`How many ones did you put on?`,`Count on from ${a} to ${c}.`],
        watch:{say:`Count on from ${a}: ${from(a,x)}. That’s <b>${x}</b> ones.`,show:'counton'},
        switchTo:{say:`Here it is as dots: ${a} yellow, and ${x} blue to make ${c}.`,pic:D(a,x)},
        why:`${a} + ${x} = ${c}. The missing number is ${x}.`},
      {say:[`Two ways to find a missing number:`,`<b>Count on</b> from ${a} to ${c}: ${from(a,x)}. That’s ${x}.`,`Or <b>take away</b>: ${c} − ${a} = ${x}.`],
        tool:'scale',setup:{left:[a,'?'],right:[c],box:x}},
      {...box(first?`What’s in the box? <b>? + ${a2} = ${c2}</b>`:`What’s in the box? <b>${a2} + ? = ${c2}</b>`,'scale',
          {left:first?['?',a2]:[a2,'?'],right:[c2],box:x2},x2,[1,2]),
        watch:{say:`${c2} − ${a2} = ${x2}. Let’s open the box!`,show:'open'},
        switchTo:{say:`Here it is as dots: ${a2} yellow, and the blue ones it takes to make ${c2}.`,pic:D(a2,x2)},
        why:`${first?`${x2} + ${a2}`:`${a2} + ${x2}`} = ${c2}. The box has <b>${x2}</b>.`},
      {...box(`The = sign can go either way. What’s in the box? <b>${c3} = ${a3} + ?</b>`,'scale',{left:[c3],right:[a3,'?'],box:x3},x3,[2,2]),
        watch:{say:`Count on from ${a3} to ${c3}: ${from(a3,x3)}. That’s ${x3}. Let’s open the box!`,show:'open'},
        switchTo:{say:`Here it is as dots: ${a3} yellow, and the blue ones it takes to make ${c3}.`,pic:D(a3,x3)},
        why:`${c3} = ${a3} + ${x3}. The box has <b>${x3}</b>.`}]}});
})();

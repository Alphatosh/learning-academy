/* Number Line Lab lessons (Hands-on Lab, Phase 3): the drag number line, ages about 5 to 10.
   Hoppy the frog hops along a number line: hops forward to add, hops back to take away, big jumps to skip count,
   jumps of 5 that match rings of 5, and fractions on the line from 0 to 1. See ../shared/lab.js for the step format and ../shared/tools/line.js for the tool.
   To add a lesson: copy one of these, change the words and numbers, and give it a skill ID from Arcade.CONCEPTS. */
(()=>{
const {lesson,near,count,skip}=Lab,{rnd,shuffle}=Arcade,D=(a,b,op)=>LabTools.dots(a,b,op),G=(g,s)=>LabTools.groups(g,s),J=(t,s)=>LabTools.jumps(t,s);
const hopW=n=>n===1?'1 hop':n+' hops',jumpW=n=>n===1?'1 jump':n+' jumps';
const from=(a,n,d)=>Array.from({length:n},(_,k)=>a+d*(k+1)).join(', ');
/* n different values from mk(), so quick checks don't repeat the example */
function many(n,mk){const out=[],seen=new Set();let g=0;while(out.length<n&&g++<300){const v=mk(),k=String(v);if(!seen.has(k)){seen.add(k);out.push(v)}}return out}
/* answer choices: the answer, likely mistakes, and near numbers */
function opts(ans,mistakes=[],lo=0,hi=999){const s=new Set([ans]);for(const m of mistakes)if(m!==ans&&m>=lo&&m<=hi&&s.size<4)s.add(m);
  for(const v of near(ans,lo,6,hi))if(s.size<4)s.add(v);return shuffle([...s])}
const LINE={from:0,to:20};

/* ---- shared step makers ---- */
const placeOn=(n,quick)=>({quick,say:`Put Hoppy on <b>${n}</b>. Tap <b>Hop +1</b> or drag Hoppy, and watch the yellow bubble.`,
  tool:'line',setup:{...LINE,start:0,place:true},goal:{kind:'at',n},done:`Hoppy is on ${n}.`,
  hints:[`${n} comes after ${n-1}. Keep going until the bubble says ${n}.`,`Tap <b>Hop +1</b> and watch the yellow bubble. Stop when it says ${n}.`]});
/* adding: start on a, make b hops forward */
const hopOn=(a,b,quick,lead)=>({quick,say:lead||`Hoppy is on <b>${a}</b>. To add <b>${b}</b>, make <b>${hopW(b)} forward</b>. Tap <b>Hop +1</b>, or drag Hoppy.`,
  tool:'line',setup:{...LINE,start:a,steps:[1],dir:'fwd'},goal:{kind:'move',by:b},done:`${b} hops from ${a} lands on ${a+b}.`,
  hints:[`Count each hop: ${count(b)}. Don’t count the ${a} you start on.`,`Say the numbers as Hoppy lands: ${from(a,b,1)}.`],
  switchTo:{say:`Here it is with dots: ${a} yellow and ${b} blue. Make one hop for each blue dot.`,pic:D(a,b,'+')}});
/* taking away: start on a, make b hops back */
const hopBack=(a,b,quick,lead)=>({quick,say:lead||`Hoppy is on <b>${a}</b>. To take away <b>${b}</b>, make <b>${hopW(b)} back</b>. Tap <b>Hop −1</b>, or drag Hoppy.`,
  tool:'line',setup:{...LINE,start:a,steps:[1],dir:'back'},goal:{kind:'move',by:-b},done:`${b} hops back from ${a} lands on ${a-b}.`,
  hints:[`Count each hop back: ${count(b)}. Don’t count the ${a} you start on.`,`Say the numbers as Hoppy lands: ${from(a,b,-1)}.`],
  switchTo:{say:`Here it is with dots: ${a} dots, and ${b} crossed out. Make one hop back for each crossed-out dot.`,pic:D(a,b,'−')}});
const askLand=(a,b,op,quick)=>{const r=op==='+'?a+b:a-b,d=op==='+'?1:-1;
  return{quick,say:`So what is <b>${a} ${op} ${b}</b>?`,ask:{ans:r,choices:opts(r,[r-d,r+d,op==='+'?a-b:a+b],0,20)},
  hints:[`Look where Hoppy landed.`,`Start on ${a} and count ${op==='+'?'on':'back'} ${b}: ${from(a,b,d)}.`],
  watch:{say:`Let’s count the hops: ${count(b)}. Hoppy landed on <b>${r}</b>. So ${a} ${op} ${b} = ${r}.`,show:'hops'},
  switchTo:{say:op==='+'?`Count all the dots: ${a} yellow, then count on the ${b} blue ones.`:`Count the dots that are not crossed out.`,pic:D(a,b,op)},
  why:`${a} ${op} ${b} = ${r}.`}};
/* a line with the hops already made, for a quick check */
const readHops=(a,b,op,quick)=>{const r=op==='+'?a+b:a-b,d=op==='+'?1:-1;
  return{quick,say:`Hoppy started on <b>${a}</b> and made these hops. What is <b>${a} ${op} ${b}</b>?`,
  tool:'line',setup:{...LINE,start:a,jumps:Array(b).fill(d),hideCounts:true},ask:{ans:r,choices:opts(r,[r-d,r+d,a],0,20)},
  hints:[`Count the hops, then look where Hoppy landed.`,`Start on ${a} and count ${op==='+'?'on':'back'} ${b}: ${from(a,b,d)}.`],
  watch:{say:`Let’s count the hops: ${count(b)}. Hoppy landed on <b>${r}</b>.`,show:'hops'},
  switchTo:{say:`The same thing with dots.`,pic:D(a,b,op)},why:`${a} ${op} ${b} = ${r}.`}};

/* skip counting: jumps of size from 0 to size*g */
const skipLine=(size,g,extra={})=>({from:0,to:size*(g+1),start:0,steps:[size],dir:'fwd',snap:size,every:size,...extra});
const skipBuild=(size,g,quick,lead,pic)=>({quick,pic,say:lead||`Start on 0. Make <b>jumps of ${size}</b> until Hoppy reaches <b>${size*g}</b>. Tap <b>Jump +${size}</b>, or drag Hoppy.`,
  tool:'line',setup:skipLine(size,g),goal:{kind:'skip',size,n:size*g},done:`${skip(size,g)}. That’s counting by ${size}s!`,
  hints:[`Every jump is ${size}. From 0, the first jump lands on ${size}.`,`Count by ${size}s as you jump: ${skip(size,g)}.`],
  switchTo:pic?{say:`Here it is as jumps on a number line. Make the same jumps.`,pic:J(size*g,size)}
    :{say:`Here are the same jumps as rings, with ${size} in each. Count by ${size}s under the rings.`,pic:G(g,size)}});
const askNext=(size,g,quick)=>{const n=size*(g+1);
  return{quick,say:`Count by ${size}s: <b>${skip(size,g)}, …</b> What comes next?`,ask:{ans:n,choices:opts(n,[size*g+1,n+size,n-1],1)},
  hints:[`One more jump of ${size}. Where would Hoppy land?`,`What is ${size*g} + ${size}?`],
  watch:{say:`Watch where Hoppy lands: ${skip(size,g)}. One more jump of ${size} lands on <b>${n}</b>.`,show:'skip'},
  switchTo:{say:`Count the rings by ${size}s, then add one more ring of ${size}.`,pic:G(g,size)},
  why:`${size*g} + ${size} = ${n}.`}};

/* ---- the lessons ---- */
lesson({id:'line-add',group:'line',title:'Hop to add',icon:'🐸',concept:'count-on',ages:'5–7',
  blurb:'Put Hoppy on a number, then hop forward to add. 8 + 5: hop 5 times!',
  make(){const [[a,b],[a2,b2],[a3,b3]]=many(3,()=>{const b=rnd(2,6);return[rnd(2,18-b),b]});
    return[
      {say:[`Hi! I’m Pip. This is <b>Hoppy the frog</b>.`,`Hoppy hops along a <b>number line</b>. The numbers get bigger as Hoppy hops forward.`]},
      placeOn(a),
      hopOn(a,b),askLand(a,b,'+'),
      {say:[`Hoppy started on ${a}, made ${hopW(b)} and landed on <b>${a+b}</b>.`,`That’s called <b>counting on</b>. Start on the first number and don’t count it. Count the hops!`]},
      hopOn(a2,b2,[1,2]),askLand(a2,b2,'+',[1,2]),
      readHops(a3,b3,'+',[2,2])]}});

lesson({id:'line-take',group:'line',title:'Hop back to take away',icon:'⬅️',concept:'count-back',ages:'5–7',
  blurb:'Hop back to the smaller numbers to take away. 13 − 4: hop back 4 times!',
  make(){const [[a,b],[a2,b2],[a3,b3]]=many(3,()=>{const b=rnd(2,6);return[rnd(b+2,18),b]});
    return[
      {say:[`Hoppy can hop <b>back</b> too!`,`Hopping back takes Hoppy to the <b>smaller</b> numbers. That’s how we take away.`]},
      hopBack(a,b),askLand(a,b,'−'),
      {say:[`Hoppy started on ${a}, hopped back ${b} times and landed on <b>${a-b}</b>.`,`That’s called <b>counting back</b>. ${a} − ${b} = ${a-b}.`]},
      hopBack(a2,b2,[1,2]),askLand(a2,b2,'−',[1,2]),
      readHops(a3,b3,'−',[2,2])]}});

lesson({id:'skip-count',group:'line',title:'Skip counting',icon:'🦘',concept:'times',ages:'6–8',
  blurb:'Big jumps that are all the same size: count by 2s, 5s and 10s.',
  make(){const g1=rnd(4,5),g2=rnd(3,5),g3=rnd(3,5);
    return[
      {say:[`Hoppy can make <b>big jumps</b> too.`,`When every jump is the same size, we can count by that number. That’s called <b>skip counting</b>.`]},
      skipBuild(2,g1),
      {say:[`Hoppy landed on ${skip(2,g1)}.`,`Counting <b>${skip(2,g1)}</b> is counting by 2s.`]},
      askNext(2,g1),
      skipBuild(5,g2,[1,2]),askNext(5,g2,[1,2]),
      skipBuild(10,g3,[2,2]),askNext(10,g3,[2,2])]}});

lesson({id:'groups-jumps',group:'line',title:'Groups of 5 are jumps of 5',icon:'🖐️',concept:'times',ages:'6–9',
  blurb:'3 rings of 5 fish, 3 jumps of 5 on the line: both make 15. That’s 3 × 5!',
  make(){const [R,R2,R3]=many(3,()=>rnd(2,5));
    return[
      {say:[`Remember the fish in rings? Let’s put them on the number line.`,`Each ring of <b>5</b> is the same as <b>one jump of 5</b>.`]},
      {say:`Put <b>5 fish</b> in each of the ${R} rings.`,tool:'rings',setup:{fish:R*5,size:5,rings:R},goal:'equal',done:`${R} rings of 5.`,
        hints:[`Every ring needs 5 fish. Count as you go: 1, 2, 3, 4, 5.`,`Start with ring 1. Tap fish until it shows 5. Then fill the next ring.`],
        switchTo:{say:`Each ring is one jump of 5 on a number line. Fill each ring with 5.`,pic:J(R*5,5)}},
      skipBuild(5,R,null,`Now make <b>one jump of 5 for each ring</b>. There ${R===1?'is':'are'} ${R} rings.`,G(R,5)),
      {say:`${R} rings of 5. How many is that in all?`,ask:{ans:R*5,choices:opts(R*5,[R*5+1,R+5,R*5-5],1)},
        hints:[`Count by 5s, one jump at a time.`,`Look where Hoppy landed.`],
        watch:{say:`Watch me count by 5s: ${skip(5,R)}. That’s <b>${R*5}</b>.`,show:'skip'},
        why:`${R} groups of 5 make ${R*5}: ${R} × 5 = ${R*5}.`},
      {say:[`${R} rings of 5 and ${R} jumps of 5 both make <b>${R*5}</b>.`,`We write <b>${R} × 5 = ${R*5}</b>. Each jump of 5 is one group of 5.`]},
      skipBuild(5,R2,[1,2],`Here are <b>${R2} rings of 5</b>. Make one jump of 5 for each ring.`,G(R2,5)),
      {quick:[1,2],say:`So what is <b>${R2} × 5</b>?`,ask:{ans:R2*5,choices:opts(R2*5,[R2*5+1,R2+5,R2*5-5],1)},
        hints:[`Count by 5s: one for each jump.`,`Look where Hoppy landed.`],
        watch:{say:`Count by 5s: ${skip(5,R2)}. <b>${R2} × 5 = ${R2*5}</b>.`,show:'skip'},why:`${R2} × 5 = ${R2*5}.`},
      {quick:[2,2],say:`Hoppy made <b>jumps of 5</b> to ${R3*5}. How many <b>rings of 5</b> would make ${R3*5}?`,
        tool:'line',setup:skipLine(5,R3,{jumps:Array(R3).fill(5),hideCounts:true}),ask:{ans:R3,choices:opts(R3,[R3*5,R3+1,R3-1],1)},
        hints:[`Each jump is one ring of 5. Count the jumps.`,`Count by 5s on the jumps until you reach ${R3*5}: ${skip(5,R3)}.`],
        watch:{say:`Let’s count the jumps: ${count(R3)}. That’s <b>${R3}</b> rings of 5.`,show:'hops'},
        switchTo:{say:`Here are the rings. Count them.`,pic:G(R3,5)},
        why:`${R3} jumps of 5 is ${R3} rings of 5: ${R3} × 5 = ${R3*5}.`}]}});

/* ---- fractions on a line (ages about 7 to 10, after the Fraction Bars Lab) ----
   The line from 0 to 1 is cut into equal parts, like a fraction bar laid along it. The tool counts in parts (den):
   to:d is 1, and n parts from 0 is n⁄d. Hoppy hops one part at a time, so the top number counts the hops. */
const F=(n,d)=>LabTools.frac(n,d),P=(items,o)=>LabTools.barsPic(items,o),pn=(d,pl)=>LabTools.partName(d,pl);
const {pick}=Arcade,partsW=n=>n===1?'1 part':n+' parts';
const FL=(d,x={})=>({from:0,to:d,den:d,start:0,...x});
const CLOSE0='Closer to 0',CLOSE1='Closer to 1';
/* fraction answer choices: the answer plus likely mistakes, never the same amount as the answer */
function fopts(ans,mistakes){const [an,ad]=ans,out=[F(an,ad)],seen=new Set([an+'/'+ad]);
  for(const [n,d] of mistakes){if(out.length>=4)break;if(!(n>=1&&d>=2&&n<d&&d<=12)||seen.has(n+'/'+d)||n*ad===an*d)continue;seen.add(n+'/'+d);out.push(F(n,d))}
  return shuffle(out)}
const barOf=(n,d)=>({say:`Here is ${F(n,d)} as a bar: ${partsW(d)}, ${n} coloured. Lay it along the line from 0 to 1, and Hoppy goes as far as the colour.`,pic:P([{n,d}],{labels:false})});
/* hop from 0, one part at a time, to n⁄d */
const hopTo=(n,d,quick,lead)=>({quick,say:lead||`Hoppy is on <b>0</b>. Hop <b>one ${pn(d)}</b> at a time until Hoppy lands on <b>${F(n,d)}</b>.`,
  tool:'line',setup:FL(d,{steps:[1],dir:'fwd'}),goal:{kind:'move',by:n},done:`${hopW(n)} of ${F(1,d)} from 0 ${n===1?'lands':'land'} on ${F(n,d)}.`,
  hints:[`Each hop is ${F(1,d)}. Count the hops as you go: ${count(n)}. Stop on ${F(n,d)}.`,`Tap <b>Hop +${F(1,d)}</b> ${n===1?'once':n+' times'} and watch the yellow bubble.`],switchTo:barOf(n,d)});
/* put Hoppy straight on n⁄d */
const placeAt=(n,d,quick)=>({quick,say:`Put Hoppy on <b>${F(n,d)}</b>. Drag Hoppy, tap the line, or tap <b>Hop +${F(1,d)}</b>.`,
  tool:'line',setup:FL(d,{place:true}),goal:{kind:'at',n},done:`Hoppy is on ${F(n,d)}.`,
  hints:[`The bottom number is ${d}, so the line from 0 to 1 is cut into ${d} equal parts. The top number is ${n}: count ${partsW(n)} from 0.`,
    `Tap <b>Hop +${F(1,d)}</b> ${n===1?'once':n+' times'} and watch the yellow bubble.`],switchTo:barOf(n,d)});
/* a line with the hops already made: what fraction is Hoppy on? */
const readFrac=(n,d,quick)=>({quick,say:`Hoppy started on <b>0</b> and made these hops. What fraction is Hoppy on?`,
  tool:'line',setup:FL(d,{jumps:Array(n).fill(1),hideCounts:true,labels:'wholes'}),
  ask:{ans:F(n,d),choices:fopts([n,d],[[n+1,d],[n,d+1],[n-1,d],[d-n,d],[n,d-1]])},
  hints:[`Count the equal parts from 0 to 1. That’s the bottom number.`,`Now count the hops from 0. That’s the top number.`],
  watch:{say:`Let’s count the hops: ${count(n)}. The line from 0 to 1 has ${partsW(d)}, so Hoppy is on ${F(n,d)}.`,show:'hops'},
  switchTo:barOf(n,d),why:`${hopW(n)} of ${F(1,d)} from 0 is ${F(n,d)}: ${n} of the ${d} equal parts.`});

lesson({id:'line-fractions',group:'line',later:true,title:'Fractions on a number line',icon:'📍',concept:'fractions',ages:'7–10',
  blurb:'The line from 0 to 1 cut into equal parts, like a fraction bar. 3 hops of ¼ land on ¾!',
  make(){
    /* never ¾ again (the example), and never the halfway question's answer */
    const [[n1,d1],[n2,d2],[n3,d3]]=many(3,()=>{for(;;){const d=rnd(3,8),n=rnd(1,d-1);if(!(n===3&&d===4)&&2*n!==d)return[n,d]}});
    const dh=pick([6,8]),[nc,dc]=(()=>{for(;;){const d=rnd(5,8),n=rnd(1,d-1);if(2*n!==d)return[n,d]}})(),near0=2*nc<dc;
    return[
      {say:[`Fractions live on the number line too!`,`This bar is <b>one whole</b>, cut into 4 equal parts. Lay it along the number line, and it fits from <b>0</b> to <b>1</b>. Its cuts land on the ticks.`,
        `So the line from 0 to 1 is cut into 4 equal parts too: <b>quarters</b>.`],tool:'line',setup:FL(4,{bar:0})},
      hopTo(3,4,null,`Hoppy is on <b>0</b>. Each hop is <b>one quarter</b>. Hop until Hoppy lands on <b>${F(3,4)}</b>.`),
      {say:[`Hoppy made 3 hops of ${F(1,4)} and landed on <b>${F(3,4)}</b>.`,
        `On a number line, the <b>bottom</b> number says how many equal parts there are from 0 to 1. The <b>top</b> number counts the parts from 0.`]},
      {say:`Hoppy kept hopping, all the way to 1. How many hops of ${F(1,4)} make <b>one whole</b>?`,
        tool:'line',setup:FL(4,{jumps:[1,1,1,1],hideCounts:true}),ask:{ans:4,choices:opts(4,[3,5,1],1)},
        hints:[`Count the hops from 0 to 1.`,`The line from 0 to 1 is cut into 4 equal parts, and there’s one hop for each part.`],
        watch:{say:`Let’s count the hops: 1, 2, 3, 4. 4 quarters make one whole: ${F(4,4)} = 1.`,show:'hops'},
        why:`4 quarters make one whole: ${F(4,4)} = 1.`},
      {say:[`${F(4,4)} is the same as <b>1</b>: all 4 parts make one whole.`,`Now let’s try other fractions. The bottom number tells you how many parts to cut the line into.`]},
      placeAt(n1,d1),
      {say:`This line is cut into ${dh} equal parts. Put Hoppy <b>halfway</b> between 0 and 1.`,tool:'line',setup:FL(dh,{place:true}),goal:{kind:'at',n:dh/2,name:'Halfway'},
        done:`Halfway is ${F(dh/2,dh)}: half of the ${dh} parts. ${F(dh/2,dh)} = ${F(1,2)}.`,
        hints:[`Halfway is just as far from 0 as it is from 1.`,`The line has ${dh} equal parts. Half of ${dh} is ${dh/2}, so count ${dh/2} parts from 0.`],
        switchTo:{say:`Here is ${F(1,2)} as a bar, and the same bar cut into ${dh} parts. Halfway is where the colour ends.`,pic:P([{n:1,d:2},{n:dh/2,d:dh}],{edges:true,labels:false})}},
      {say:[`Halfway between 0 and 1 is ${F(1,2)}. A fraction <b>before</b> ${F(1,2)} is closer to 0. A fraction <b>past</b> ${F(1,2)} is closer to 1.`,
        `Hoppy is on <b>${F(nc,dc)}</b>. Is that closer to <b>0</b> or to <b>1</b>?`],
        tool:'line',setup:FL(dc,{place:true,start:nc,half:true}),ask:{ans:near0?CLOSE0:CLOSE1,choices:[CLOSE0,CLOSE1]},
        hints:[`Look at the dashed line at ${F(1,2)}, halfway between 0 and 1.`,`Is Hoppy before the dashed line, or past it?`],
        watch:{say:`Hoppy is ${near0?'before':'past'} the dashed line at ${F(1,2)}, so ${F(nc,dc)} is closer to ${near0?0:1}.`},
        why:`${F(nc,dc)} is ${near0?'less':'more'} than ${F(1,2)}, so it’s closer to ${near0?0:1}.`},
      hopTo(n2,d2,[1,2]),
      readFrac(n3,d3,[2,2])]}});
})();

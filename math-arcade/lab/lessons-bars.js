/* Fraction Bars Lab lessons (Hands-on Lab, Phase 4): fraction bars, ages about 7 to 11.
   Split a bar into equal parts (halves to eighths), compare fractions by lining bars up, and equal fractions.
   See ../shared/lab.js for the step format and ../shared/tools/bars.js for the tool.
   To add a lesson: copy one of these, change the words and numbers, and keep the skill ID 'fractions'. */
(()=>{
const {lesson}=Lab,{rnd,shuffle,pick}=Arcade,F=(n,d)=>LabTools.frac(n,d),P=(items,o)=>LabTools.barsPic(items,o);
const partsW=n=>n===1?'1 part':n+' parts';
const SAME='They’re the same';
/* n different values from mk(), so quick checks don't repeat the example */
function many(n,mk){const out=[],seen=new Set();let g=0;while(out.length<n&&g++<300){const v=mk(),k=String(v);if(!seen.has(k)){seen.add(k);out.push(v)}}return out}
/* fraction answer choices: the answer plus likely mistakes. A mistake is never the same amount as the answer (2⁄4 next to ½). */
function fopts(ans,mistakes){const [an,ad]=ans,out=[F(an,ad)],seen=new Set([an+'/'+ad]);
  for(const [n,d] of mistakes){if(out.length>=4)break;if(!(n>=1&&d>=2&&n<d&&d<=12)||seen.has(n+'/'+d)||n*ad===an*d)continue;seen.add(n+'/'+d);out.push(F(n,d))}
  return shuffle(out)}
/* two fractions that look clearly different when lined up (at least 1⁄12 of a bar apart) */
const partName=d=>LabTools.partName(d,true);
const apart=(a,b,c,d)=>Math.abs(a/b-c/d)>=1/12;
/* which is bigger: a⁄b or c⁄d? The two fractions in a random order, then "They're the same" */
const bigger=(a,b,c,d,quick)=>{
  /* the same amount (½ and 2⁄4): the colour ends in the same place */
  if(a*d===c*b)return{quick,say:`Which is bigger, <b>${F(a,b)}</b> or <b>${F(c,d)}</b>?`,ask:{ans:SAME,choices:[...shuffle([F(a,b),F(c,d)]),SAME]},
    hints:[`Look at where the colour stops on each bar.`,`Does one colour reach further, or do they stop in the same place?`],
    watch:{say:`Look at the dashed lines: the colour ends in the same place. ${F(a,b)} and ${F(c,d)} are the same amount.`,show:'edges'},
    switchTo:{say:`Here are the two bars lined up, with a dashed line where each colour ends.`,pic:P([{n:a,d:b},{n:c,d:d}],{edges:true,labels:false})},
    why:`${F(a,b)} = ${F(c,d)}. The colour ends in the same place, so they’re the same amount.`};
  const big=a*d>c*b?[a,b]:[c,d],small=big[0]===a&&big[1]===b?[c,d]:[a,b];
  const why=b===d?`The parts are the same size, and ${F(big[0],big[1])} has more of them coloured.`
    :a===c?`Both have ${a} coloured, but ${partName(big[1])} are bigger parts than ${partName(small[1])}.`
    :`Lined up, the colour for ${F(big[0],big[1])} reaches further.`;
  return{quick,say:`Which is bigger, <b>${F(a,b)}</b> or <b>${F(c,d)}</b>?`,ask:{ans:F(big[0],big[1]),choices:[...shuffle([F(a,b),F(c,d)]),SAME]},
    hints:[`Look at where the colour stops on each bar.`,`The colour that reaches further to the right is the bigger fraction.`],
    watch:{say:`Look at the dashed lines. The colour for ${F(big[0],big[1])} reaches further, so ${F(big[0],big[1])} is bigger than ${F(small[0],small[1])}.`,show:'edges'},
    switchTo:{say:`Here are the two bars lined up, with a dashed line where each colour ends.`,pic:P([{n:a,d:b},{n:c,d:d}],{edges:true,labels:false})},
    why:`${F(big[0],big[1])} is bigger than ${F(small[0],small[1])}. ${why}`}};

/* ---- lessons ---- */
lesson({id:'bars-split',group:'bars',title:'Split a bar into equal parts',icon:'🍫',concept:'fractions',ages:'7–9',
  blurb:'Cut a bar into halves, thirds, quarters … up to eighths, then colour and name a fraction.',
  make(){const [[n1,d1],[n2,d2],[n3,d3]]=many(3,()=>{const d=rnd(3,8);return[rnd(1,d-1),d]});
    return[
      {say:[`Hi! I’m Pip. This is a <b>fraction bar</b>. The whole bar is <b>one whole</b>.`,`A <b>fraction</b> is a part of a whole, when the whole is cut into <b>equal parts</b>.`],
        tool:'bars',setup:{bars:[{d:1}]}},
      {say:`Equal parts are all the same size. Which bar is cut into 2 <b>equal</b> parts?`,pic:P([{parts:[3,7],label:'A'},{d:2,label:'B'}]),
        ask:{ans:'B',choices:['A','B']},hints:[`Look at the two parts in each bar. Are they the same size?`,`One bar has a small part and a big part.`],
        watch:{say:`In bar <b>B</b>, both parts are the same size. Bar A has a small part and a big part.`},
        why:`In bar B both parts are the same size. Those are <b>halves</b>.`},
      {say:`Your turn! Split the bar into <b>2 equal parts</b>. Tap <b>2</b> next to <b>Parts</b>.`,tool:'bars',setup:{bars:[{d:1,split:true,shade:true}]},
        goal:{kind:'split',bar:0,n:2},done:`2 equal parts are called <b>halves</b>.`,
        hints:[`Find the number buttons next to <b>Parts</b>.`,`Tap the <b>2</b>.`]},
      {say:`Now colour <b>one half</b>. Tap one part.`,goal:{kind:'shade',bar:0,n:1,d:2},done:`That’s one half. We write it ${F(1,2)}.`,
        hints:[`Tap one of the two parts.`,`Just one part needs colour.`]},
      {say:[`In ${F(1,2)}, the <b>bottom</b> number says how many equal parts the whole is cut into.`,`The <b>top</b> number says how many parts we coloured.`]},
      {say:`Make <b>${F(n1,d1)}</b>. Split the bar into <b>${d1} equal parts</b>, then colour <b>${n1}</b>.`,tool:'bars',setup:{bars:[{d:1,split:true,shade:true}]},
        goal:{kind:'shade',bar:0,n:n1,d:d1},done:`${n1} of ${d1} equal parts: ${F(n1,d1)}.`,
        hints:[`The bottom number is ${d1}. Tap <b>${d1}</b> next to Parts.`,`Now tap parts to colour them, until ${n1} ${n1===1?'is':'are'} coloured.`],
        switchTo:{say:`Here is ${F(n1,d1)}: ${partsW(d1)}, ${n1} coloured. Make yours look the same.`,pic:P([{n:n1,d:d1}],{labels:false})}},
      {say:[`Parts have names: 2 equal parts are <b>halves</b>, 3 are <b>thirds</b>, 4 are <b>quarters</b> (or fourths), then fifths, sixths, sevenths and eighths.`,
        `Look: the more parts the bar is cut into, the <b>smaller</b> each part is.`],
        pic:P([{n:1,d:2},{n:1,d:4},{n:1,d:8}],{labels:false})},
      {quick:[1,2],say:`Make <b>${F(n2,d2)}</b> on the bar.`,tool:'bars',setup:{bars:[{d:1,split:true,shade:true}]},
        goal:{kind:'shade',bar:0,n:n2,d:d2},done:`That’s ${F(n2,d2)}.`,
        hints:[`The bottom number is ${d2}: split the bar into ${d2} equal parts.`,`The top number is ${n2}: colour ${n2} ${n2===1?'part':'parts'}.`],
        switchTo:{say:`Here is ${F(n2,d2)}. Make yours look the same.`,pic:P([{n:n2,d:d2}],{labels:false})}},
      {quick:[2,2],say:`What fraction of this bar is coloured?`,tool:'bars',setup:{bars:[{d:d3,n:n3}],hideCounts:true},
        ask:{ans:F(n3,d3),choices:fopts([n3,d3],[[d3-n3,d3],[n3,d3-n3],[n3+1,d3],[n3,d3+1],[n3-1,d3],[n3,d3-1]])},
        hints:[`Count all the equal parts. That’s the bottom number.`,`Now count the coloured parts. That’s the top number.`],
        watch:{say:`Let’s count all the parts: there are ${d3}. ${n3} ${n3===1?'is':'are'} coloured. That’s ${F(n3,d3)}.`,show:'parts'},
        why:`${n3} coloured out of ${d3} equal parts is ${F(n3,d3)}.`}]}});

lesson({id:'bars-compare',group:'bars',title:'Which is bigger? Line them up',icon:'📏',concept:'fractions',ages:'7–10',video:'cake',
  blurb:'Line the bars up at the left, then see whose colour reaches further. Is ½ bigger than ¼?',
  make(){
    /* the child colours both of these: different bottom numbers, clearly different sizes */
    const [a,b,c,d]=(()=>{for(;;){const b=rnd(2,6),d=pick([3,4,5,6,8].filter(x=>x!==b)),a=rnd(1,b-1),c=rnd(1,d-1);if(apart(a,b,c,d))return[a,b,c,d]}})();
    /* quick check 1: same bottom number;  quick check 2: same top number, and the bars need lining up first */
    const qd=rnd(5,8),[q1,q2]=shuffle(Array.from({length:qd-1},(_,k)=>k+1)).slice(0,2);
    /* about 1 time in 3, quick check 1 is two equal fractions instead, so "They’re the same" is sometimes right */
    const eq=rnd(1,3)===1?pick(EQ):null,Q1=eq?shuffle([[eq[0],eq[1]],[eq[0]*eq[2]/eq[1],eq[2]]]):[[q1,qd],[q2,qd]];
    const [sn,sd1,sd2]=(()=>{for(;;){const n=rnd(1,3),x=rnd(n+1,8),y=rnd(n+1,8);if(x!==y&&apart(n,x,n,y))return[n,x,y]}})();
    return[
      {say:[`Which is more of a bar, ${F(1,2)} or ${F(1,4)}? To compare fractions, we <b>line the bars up</b>.`,`The bars must be the same size, and their left ends must start at the same place.`],
        tool:'bars',setup:{bars:[{d:2,n:1},{d:4,n:1,off:.2}]}},
      {say:`The bottom bar has slid away. <b>Drag it to the left</b>, or tap <b>Slide to line up</b>, so the left ends match.`,
        goal:{kind:'lined'},done:`Now both bars start at the same place.`,
        hints:[`Drag the bottom bar to the left until its left end is right under the top bar’s left end.`,`Or tap the <b>◀ Slide to line up</b> button.`]},
      bigger(1,2,1,4),
      {say:[`When the <b>top</b> numbers are the same, look at the bottom: halves are bigger parts than quarters, so ${F(1,2)} is bigger than ${F(1,4)}.`,
        `When the <b>bottom</b> numbers are the same, the parts are the same size, so <b>more coloured parts</b> is bigger.`]},
      {say:`Colour <b>${F(a,b)}</b> on the top bar and <b>${F(c,d)}</b> on the bottom bar.`,tool:'bars',setup:{bars:[{d:b,shade:true},{d,shade:true}]},
        goal:{kind:'all',goals:[{kind:'shade',bar:0,n:a,d:b},{kind:'shade',bar:1,n:c,d}]},done:`${F(a,b)} on top and ${F(c,d)} below.`,
        hints:[`Top bar: colour ${a} ${a===1?'part':'parts'}. Bottom bar: colour ${c}.`,`Tap a part to colour up to it. Tap the last coloured part to take it back.`],
        switchTo:{say:`Here’s what they look like. Make yours the same.`,pic:P([{n:a,d:b},{n:c,d}],{labels:false})}},
      bigger(a,b,c,d),
      {...bigger(Q1[0][0],Q1[0][1],Q1[1][0],Q1[1][1],[1,2]),tool:'bars',setup:{bars:Q1.map(([n,d])=>({d,n}))}},
      {say:`Last one! Line these bars up first. Drag the bottom bar to the left, or tap <b>Slide to line up</b>.`,
        tool:'bars',setup:{bars:[{d:sd1,n:sn},{d:sd2,n:sn,off:.22}]},goal:{kind:'lined'},done:`Lined up!`,
        hints:[`Drag the bottom bar to the left until the left ends match.`,`Or tap the <b>◀ Slide to line up</b> button.`]},
      bigger(sn,sd1,sn,sd2,[2,2])]}});

/* fractions that can be made with up to 8 parts, and a bigger number of parts that fits them */
const EQ=[[1,2,4],[1,2,6],[1,2,8],[1,3,6],[2,3,6],[1,4,8],[3,4,8]];
lesson({id:'bars-equal',group:'bars',title:'Equal fractions',icon:'🟰',concept:'fractions',ages:'8–11',video:'sandwich',
  blurb:'½ = 2⁄4 = 4⁄8: different fractions can be the same amount of the bar.',
  make(){const [e1,e2,e3]=shuffle(EQ.filter(x=>x[2]!==4||x[0]!==1||x[1]!==2)).slice(0,3);
    const k1=e1[2]/e1[1],k2=e2[2]/e2[1],k3=e3[2]/e3[1];
    return[
      {say:[`Can two different fractions be the <b>same amount</b>? Let’s find out!`,`Both bars show ${F(1,2)}.`],
        tool:'bars',setup:{bars:[{d:2,n:1},{d:2,n:1,split:true}],parts:[2,3,4,5,6,7,8]}},
      {say:`Split the bottom bar into <b>4 equal parts</b>. Watch the colour!`,goal:{kind:'split',bar:1,n:4},
        done:`The colour stayed the same size, but now it’s 2 of 4 parts: ${F(2,4)}.`,
        hints:[`Tap <b>4</b> next to Parts, under the bottom bar.`,`Look for the 4 under the bottom bar.`]},
      {say:`So ${F(1,2)} is the same as how many quarters?`,ask:{ans:2,choices:[1,2,3,4]},
        hints:[`Count the coloured parts on the bottom bar.`,`Each half was cut into 2 quarters.`],
        watch:{say:`Look at the dashed lines: the colour ends in the same place. ${F(1,2)} = ${F(2,4)}.`,show:'edges'},
        why:`${F(1,2)} = ${F(2,4)}. Each half was cut into 2 quarters.`},
      {say:`Now split the bottom bar into <b>8 equal parts</b>.`,goal:{kind:'split',bar:1,n:8},
        done:`${F(4,8)}! So ${F(1,2)} = ${F(2,4)} = ${F(4,8)}.`,hints:[`Tap <b>8</b> next to Parts.`,`It’s the last number button.`]},
      {say:[`Fractions that are the same amount are called <b>equal fractions</b> (or equivalent fractions).`,
        `Cut every part into 2 and there are twice as many parts, and twice as many coloured: ${F(1,2)} = ${F(2,4)}.`,
        `But ${F(1,2)} doesn’t fit into 3 equal parts: a bar cut into thirds can’t show ${F(1,2)}.`]},
      {say:`The bottom bar has ${partsW(e1[2])}. Colour it to show the <b>same amount</b> as ${F(e1[0],e1[1])}.`,
        tool:'bars',setup:{bars:[{d:e1[1],n:e1[0]},{d:e1[2],shade:true}],guide:true},goal:{kind:'same',bar:1,as:0},
        done:`${F(e1[0],e1[1])} = ${F(e1[0]*k1,e1[2])}.`,
        hints:[`Each top part is the same as ${k1} bottom parts.`,`${e1[0]} top ${e1[0]===1?'part is':'parts are'} the same as ${e1[0]*k1} bottom parts. Colour ${e1[0]*k1}.`],
        switchTo:{say:`Here they are lined up. The dashed lines end in the same place.`,pic:P([{n:e1[0],d:e1[1]},{n:e1[0]*k1,d:e1[2]}],{edges:true,labels:false})}},
      {quick:[1,2],say:`Show the same amount as ${F(e2[0],e2[1])} on the bottom bar, using <b>${partsW(e2[2])}</b>.`,
        tool:'bars',setup:{bars:[{d:e2[1],n:e2[0]},{d:1,split:true,shade:true}],guide:true},goal:{kind:'same',bar:1,as:0,d:e2[2]},
        done:`${F(e2[0],e2[1])} = ${F(e2[0]*k2,e2[2])}.`,
        hints:[`First split the bottom bar into ${e2[2]} equal parts.`,`Each top part is the same as ${k2} bottom parts, so colour ${e2[0]*k2}.`],
        switchTo:{say:`Here they are lined up. Make the bottom bar look like this.`,pic:P([{n:e2[0],d:e2[1]},{n:e2[0]*k2,d:e2[2]}],{edges:true,labels:false})}},
      {quick:[2,2],say:`Which fraction is the same amount as <b>${F(e3[0],e3[1])}</b>?`,
        tool:'bars',setup:{bars:[{d:e3[1],n:e3[0]}]},
        ask:{ans:F(e3[0]*k3,e3[2]),choices:fopts([e3[0]*k3,e3[2]],[[e3[0],e3[2]],[e3[0]*k3+1,e3[2]],[e3[0]*k3-1,e3[2]],[e3[0]+1,e3[1]+1],[e3[0]*k3,e3[2]+1]])},
        hints:[`Split each part of ${F(e3[0],e3[1])} into ${k3}. How many parts now? How many coloured?`,`${e3[1]} parts × ${k3} = ${e3[2]} parts, and ${e3[0]} coloured × ${k3} = ${e3[0]*k3} coloured.`],
        watch:{say:`Cut every part into ${k3}: ${e3[1]} × ${k3} = ${e3[2]} parts, and ${e3[0]} × ${k3} = ${e3[0]*k3} coloured. So ${F(e3[0],e3[1])} = ${F(e3[0]*k3,e3[2])}.`,show:'parts'},
        switchTo:{say:`Here’s ${F(e3[0],e3[1])} with each part cut into ${k3}.`,pic:P([{n:e3[0],d:e3[1]},{n:e3[0]*k3,d:e3[2]}],{edges:true,labels:false})},
        why:`Cut every part of ${F(e3[0],e3[1])} into ${k3} and you get ${F(e3[0]*k3,e3[2])}: the same amount.`}]}});
})();

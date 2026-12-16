/* Array Lab lessons (Hands-on Lab, Phase 5a): the array builder, ages about 7 to 10.
   Build rows × columns, turn an array (3 × 4 = 4 × 3), and the break-apart trick (7 × 6 = 5 × 6 + 2 × 6).
   See ../shared/lab.js for the step format and ../shared/tools/array.js for the tool.
   To add a lesson: copy one of these, change the words and numbers, and keep the skill ID 'times'. */
(()=>{
const {lesson,near,count,skip}=Lab,{rnd,shuffle}=Arcade,AP=(r,c,o)=>LabTools.arrayPic(r,c,o),J=(t,s)=>LabTools.jumps(t,s);
const rowsW=n=>n===1?'1 row':n+' rows';
/* two arrays side by side: r × c and the same array turned */
const both=(r,c)=>`<div class="arpics">${AP(r,c,{labels:true})}${AP(c,r,{labels:true})}</div>`;
/* n different values from mk(), so quick checks don't repeat the example */
function many(n,mk){const out=[],seen=new Set();let g=0;while(out.length<n&&g++<300){const v=mk(),k=String(v);if(!seen.has(k)){seen.add(k);out.push(v)}}return out}
/* number answer choices: the answer, likely mistakes, and near numbers */
function opts(ans,mistakes=[],lo=1,hi=999){const s=new Set([ans]);for(const m of mistakes)if(m!==ans&&m>=lo&&m<=hi&&s.size<4)s.add(m);
  for(const v of near(ans,lo,6,hi))if(s.size<4)s.add(v);return shuffle([...s])}
/* written answer choices (times facts): the answer plus mistakes, none of them worth the same as the answer */
function topts(ans,mistakes){const out=[ans],seen=new Set([ans]);for(const m of mistakes){if(out.length>=4)break;if(!seen.has(m)){seen.add(m);out.push(m)}}return shuffle(out)}
/* an array that isn't a square, with no more than `most` dots */
const notSquare=(r1,r2,c1,c2,most=99)=>()=>{for(;;){const r=rnd(r1,r2),c=rnd(c1,c2);if(r!==c&&r*c<=most)return[r,c]}};

/* ---- shared step makers ---- */
const buildIt=(r,c,quick,lead)=>({quick,say:lead||`Make <b>${rowsW(r)} of ${c}</b>. Use ＋ next to Rows and Columns, or tap a dot to make it the corner.`,
  tool:'array',setup:{rows:1,cols:1,build:true},goal:{kind:'size',r,c},done:`${rowsW(r)} of ${c}.`,
  hints:[`Rows go across. You need ${rowsW(r)}.`,`Each row needs ${c} dots, so you need ${c} columns going down.`],
  switchTo:{say:`Here are ${rowsW(r)} of ${c}. Make yours look the same.`,pic:AP(r,c)}});
const askTotal=(r,c,quick,lead)=>({quick,say:lead||`How many dots are there in all?`,ask:{ans:r*c,choices:opts(r*c,[r+c,r*c+c,r*c-c])},
  hints:[`Count by ${c}s, one row at a time.`,`Count by ${c}s: ${c}, ${2*c}, … Say one number for each row.`],
  watch:{say:`Watch me count by ${c}s, one row at a time: ${skip(c,r)}. That’s <b>${r*c}</b>.`,show:'rows'},
  switchTo:{say:`Here are the rows as jumps of ${c} on a number line. Each row is one jump.`,pic:J(r*c,c)},
  why:`${rowsW(r)} of ${c} is <b>${r} × ${c} = ${r*c}</b>.`});

/* ---- the lessons ---- */
lesson({id:'array-build',group:'array',title:'Build rows × columns',icon:'🔳',concept:'times',ages:'7–9',
  blurb:'Dots in rows and columns. 3 rows of 4 is 3 × 4: count by the row!',
  make(){const [[r1,c1],[rb,cb],[r2,c2],[r3,c3]]=many(4,notSquare(2,5,3,6,30));
    return[
      {say:[`Hi! I’m Pip. This is an <b>array</b>: dots in straight <b>rows</b> and <b>columns</b>.`,`<b>Rows</b> go across ↔. <b>Columns</b> go down ↕.`],
        tool:'array',setup:{rows:2,cols:5}},
      {say:`How many <b>rows</b> does this array have?`,tool:'array',setup:{rows:r1,cols:c1,hideCounts:true},
        ask:{ans:r1,choices:opts(r1,[c1,r1+1,r1-1])},
        hints:[`Rows go across, like people standing side by side.`,`Count the lines of dots going across, from top to bottom.`],
        watch:{say:`Let’s count the rows: ${count(r1)}. There are <b>${r1}</b>.`,show:'rownum'},
        why:`There are ${rowsW(r1)}, with ${c1} dots in each row.`},
      buildIt(rb,cb,null,`Your turn! Make <b>${rowsW(rb)} of ${cb}</b>. Use ＋ next to Rows and Columns, or tap a dot to make it the corner.`),
      askTotal(rb,cb),
      {say:[`An array shows a times fact. <b>${rb} × ${cb}</b> means ${rowsW(rb)} of ${cb}.`,`Count by the row: ${skip(cb,rb)}. So ${rb} × ${cb} = ${rb*cb}.`]},
      buildIt(r2,c2,[1,2]),
      askTotal(r2,c2,[1,2],`So what is <b>${r2} × ${c2}</b>?`),
      {quick:[2,2],say:`Which times fact does this array show?`,tool:'array',setup:{rows:r3,cols:c3,hideCounts:true},
        ask:{ans:`${r3} × ${c3}`,choices:topts(`${r3} × ${c3}`,[`${r3} + ${c3}`,`${r3+1} × ${c3}`,`${r3} × ${c3+1}`,`${r3} × ${r3}`])},
        hints:[`Count the rows first. That’s the first number.`,`Then count the dots in one row. That’s the second number.`],
        watch:{say:`Let’s count the rows: ${count(r3)}. Each row has ${c3} dots. That’s ${r3} × ${c3}.`,show:'rownum'},
        why:`${rowsW(r3)} of ${c3}: ${r3} × ${c3} = ${r3*c3}.`}]}});

lesson({id:'array-turn',group:'array',title:'Turn an array',icon:'🔄',concept:'times',ages:'7–10',
  blurb:'Turn 3 rows of 4 on its side and you get 4 rows of 3. Same dots: 3 × 4 = 4 × 3.',
  make(){const [a,b]=notSquare(2,4,3,6)(),[p,q]=notSquare(2,5,6,9)(),m=rnd(6,9),n=rnd(2,5);
    return[
      {say:[`Here are <b>${rowsW(a)} of ${b}</b>.`,`What happens if we <b>turn</b> the array on its side?`],tool:'array',setup:{rows:a,cols:b,turn:true}},
      askTotal(a,b,null,`First, how many dots are there?`),
      {say:`Now tap <b>↻ Turn it</b> to turn the array.`,goal:{kind:'turned'},done:`Now it’s ${rowsW(b)} of ${a}.`,
        hints:[`Find the <b>↻ Turn it</b> button under the array.`,`Tap <b>↻ Turn it</b> once.`]},
      {say:`Now it’s ${rowsW(b)} of ${a}. How many dots are there now?`,ask:{ans:a*b,choices:opts(a*b,[a*b+a,a*b-a,a+b])},
        hints:[`Did turning it add any dots, or take any away?`,`Count by ${a}s, one row at a time.`],
        watch:{say:`Count by ${a}s: ${skip(a,b)}. Still <b>${a*b}</b>!`,show:'rows'},
        switchTo:{say:`Here are both arrays. The same dots, just turned.`,pic:both(a,b)},
        why:`Turning doesn’t add or take away dots. ${b} × ${a} = ${a*b} too.`},
      {say:[`So <b>${a} × ${b} = ${b} × ${a}</b>. You can swap the numbers in a times fact, and the answer stays the same.`,
        `That’s handy: if you know ${a} × ${b}, you also know ${b} × ${a}.`],pic:both(a,b)},
      {quick:[1,2],say:`This array shows <b>${p} × ${q}</b>. Which fact is the same as ${p} × ${q}?`,tool:'array',setup:{rows:p,cols:q,hideCounts:true},
        ask:{ans:`${q} × ${p}`,choices:topts(`${q} × ${p}`,[`${p} + ${q}`,`${q} × ${q}`,`${p} × ${p}`,`${q} × ${p+1}`])},
        hints:[`Imagine turning the array on its side.`,`Turned, ${rowsW(p)} of ${q} becomes ${rowsW(q)} of ${p}.`],
        watch:{say:`Turn it in your head: ${rowsW(p)} of ${q} becomes ${rowsW(q)} of ${p}. Same dots, so ${p} × ${q} = ${q} × ${p}.`},
        switchTo:{say:`Here it is, turned.`,pic:both(p,q)},
        why:`${p} × ${q} = ${q} × ${p} = ${p*q}. Swapping the numbers doesn’t change the answer.`},
      {quick:[2,2],say:`You know <b>${m} × ${n} = ${m*n}</b>. So what is <b>${n} × ${m}</b>?`,tool:'array',setup:{rows:m,cols:n,total:true},
        ask:{ans:m*n,choices:opts(m*n,[m*n+m,m*n-n,m+n])},
        hints:[`${n} × ${m} is the same array, turned.`,`Swapping the numbers doesn’t change the answer.`],
        watch:{say:`Turn ${rowsW(m)} of ${n} on its side and you get ${rowsW(n)} of ${m}. The same ${m*n} dots.`},
        switchTo:{say:`Here are both arrays.`,pic:both(m,n)},
        why:`${n} × ${m} = ${m} × ${n} = ${m*n}.`}]}});

lesson({id:'array-break',group:'array',title:'The break-apart trick',icon:'✂️',concept:'times',ages:'8–10',
  blurb:'Big facts in two easy pieces: 7 × 6 = 5 × 6 + 2 × 6.',
  make(){const [[a,b],[a2,b2],[a3,b3]]=many(3,()=>[rnd(6,9),rnd(3,9)]),t=5*b,u=(a-5)*b;
    return[
      {say:[`<b>${a} × ${b}</b> is a big fact. Here are ${rowsW(a)} of ${b}.`,`Here’s a trick: <b>break the array apart</b> into two smaller arrays that are easier.`],
        tool:'array',setup:{rows:a,cols:b,cut:true}},
      {say:`Cut the array under row <b>5</b>. Tap a dot in row 5, or use ▼ Lower.`,goal:{kind:'cut',top:5},
        done:`The top part is ${rowsW(5)} of ${b}. The bottom part is ${rowsW(a-5)} of ${b}.`,
        hints:[`Count 5 rows down from the top.`,`Tap any dot in the 5th row. The cut goes under it.`],
        switchTo:{say:`Here it is with the cut under row 5. Make yours the same.`,pic:AP(a,b,{cut:5})}},
      {say:`What is <b>5 × ${b}</b>? That’s the yellow top part.`,ask:{ans:t,choices:opts(t,[t+b,t-b,5+b])},
        hints:[`Count the top part by ${b}s, one row at a time.`,`5 × ${b} is half of 10 × ${b}, which is ${10*b}.`],
        watch:{say:`Count the top part by ${b}s: ${skip(b,5)}. 5 × ${b} = <b>${t}</b>.`,show:'rows'},
        why:`5 × ${b} = ${t}.`},
      {say:`What is <b>${a-5} × ${b}</b>? That’s the blue bottom part.`,ask:{ans:u,choices:opts(u,[u+b,u-b,a-5+b])},
        hints:[`Count the bottom part by ${b}s.`,`There ${a-5===1?'is':'are'} ${rowsW(a-5)} of ${b} in the bottom part.`],
        watch:{say:`Count the bottom part by ${b}s: ${skip(b,a-5)}. ${a-5} × ${b} = <b>${u}</b>.`,show:'rows'},
        why:`${a-5} × ${b} = ${u}.`},
      {say:`So <b>${a} × ${b}</b> = ${t} + ${u} = ?`,ask:{ans:a*b,choices:opts(a*b,[t+a-5,a*b+b,a*b-b])},
        hints:[`Add the two parts together.`,`${t} + ${u}: add the tens, then the ones.`],
        watch:{say:`The top part is ${t} and the bottom part is ${u}. ${t} + ${u} = <b>${a*b}</b>.`,show:'parts'},
        switchTo:{say:`Here are the two parts, with their facts.`,pic:AP(a,b,{cut:5,labels:true})},
        why:`${a} × ${b} = 5 × ${b} + ${a-5} × ${b} = ${t} + ${u} = ${a*b}.`},
      {say:[`That’s the <b>break-apart trick</b>: ${a} × ${b} = 5 × ${b} + ${a-5} × ${b}.`,
        `5 rows are easy: 5 × ${b} is half of 10 × ${b}. Then add the rows that are left.`],pic:AP(a,b,{cut:5,labels:true})},
      {quick:[1,2],say:`Break <b>${a2} × ${b2}</b> into <b>5 × ${b2}</b> and <b>${a2-5} × ${b2}</b>. Put the cut under row 5.`,
        tool:'array',setup:{rows:a2,cols:b2,cut:true,total:true},goal:{kind:'cut',top:5},done:`5 × ${b2} = ${5*b2} and ${a2-5} × ${b2} = ${(a2-5)*b2}.`,
        hints:[`Count 5 rows down from the top.`,`Tap any dot in the 5th row.`],
        switchTo:{say:`Here it is with the cut under row 5. Make yours the same.`,pic:AP(a2,b2,{cut:5})}},
      {quick:[1,2],say:`So what is <b>${a2} × ${b2}</b>?`,ask:{ans:a2*b2,choices:opts(a2*b2,[5*b2+a2-5,a2*b2+b2,a2*b2-b2])},
        hints:[`Add the two parts: ${5*b2} + ${(a2-5)*b2}.`,`Add the tens, then the ones.`],
        watch:{say:`${5*b2} + ${(a2-5)*b2} = <b>${a2*b2}</b>.`,show:'parts'},
        why:`${a2} × ${b2} = ${5*b2} + ${(a2-5)*b2} = ${a2*b2}.`},
      {quick:[2,2],say:`This array is cut under row 5. Which is the same as <b>${a3} × ${b3}</b>?`,tool:'array',setup:{rows:a3,cols:b3,at:5,hideCounts:true},
        ask:{ans:`5 × ${b3} + ${a3-5} × ${b3}`,choices:topts(`5 × ${b3} + ${a3-5} × ${b3}`,[`5 × ${b3} + ${a3} × ${b3}`,`5 × ${b3} + ${a3-5}`,`${a3-5} × ${b3} + ${b3}`])},
        hints:[`Count the rows in the top part, then in the bottom part.`,`Top: ${rowsW(5)} of ${b3}. Bottom: ${rowsW(a3-5)} of ${b3}.`],
        watch:{say:`The top part is 5 rows of ${b3}: 5 × ${b3}. The bottom part is ${rowsW(a3-5)} of ${b3}: ${a3-5} × ${b3}. Add them.`,show:'rownum'},
        why:`${a3} × ${b3} = 5 × ${b3} + ${a3-5} × ${b3} = ${5*b3} + ${(a3-5)*b3} = ${a3*b3}.`}]}});
})();

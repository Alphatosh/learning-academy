/* 📏 Ruler Room answer-key check. Run from the repo root: node measure-lab/tests/rulerkeys.js
   Thousands of questions at every level. Each answer is worked out again here from what the picture shows, not from the
   room's own sums:
   - units: how many cubes, clips or sticks fit (a clip is 2 cubes and a craft stick 4), never past the 12 the picture holds;
   - rulers: the thing fits on the ruler, and its length is the end minus the start;
   - real things: about how long each is, against a table written out here, with the unit that fits best;
   - metres and millimetres: every amount turned into millimetres and compared;
   - shapes: every side measured again from the corners, and the way round added up from them;
   - every question has exactly one right answer, choices never look or sound the same, and explanations name the right answer;
   - choices on the millimetre ruler are at least 3 mm apart; every skill has a Learn card. */
const path=require('path'),X=require(path.join(__dirname,'../ruler/ruler.js')),V=require(path.join(__dirname,'../../shared/voice.js'));
let bad=0,n=0;const fail=m=>{bad++;if(bad<40)console.log('FAIL',m)};
const CUBES={cube:1,clip:2,stick:4},MM={mm:1,cm:10,m:1000};
/* about how long, in millimetres: [least, most] an everyday one could be; and the unit a grown-up would use */
const REAL={bus:[9000,14000,'m'],door:[1950,2150,'m'],bed:[1850,2150,'m'],giraffe:[4300,5700,'m'],pool:[25000,25000,'m'],rink:[56000,61000,'m'],field:[90000,120000,'m'],tree:[8000,30000,'m'],guitar:[900,1100,'m'],
  crayon:[80,100,'cm'],pencil:[175,195,'cm'],spoon:[150,200,'cm'],banana:[150,220,'cm'],book:[200,310,'cm'],shoe:[170,230,'cm'],
  ant:[2,10,'mm'],rice:[5,9,'mm'],loonie:[1.9,2,'mm'],ladybug:[5,10,'mm'],mosquito:[3,9,'mm']};
for(const t of X.THINGS){const r=REAL[t.id],v=t.v*MM[t.u];n++;if(!r)fail(`no real size written out for ${t.id}`);else if(v<r[0]*.95||v>r[1]*1.05||t.u!==r[2])fail(`${t.id}: ${t.v} ${t.u} isn't a real size`)}
const mm=s=>{let m,t=0;const re=/(\d+(?:\.\d+)?) (mm|cm|m)\b/g;while((m=re.exec(s)))t+=Math.round(+m[1]*MM[m[2]]);return t};
/* every side of a shape, measured from its corners */
const sidesOf=sh=>sh.pts.map(([x,y],i)=>{const [a,b]=sh.pts[(i+1)%sh.pts.length];return Math.hypot(a-x,b-y)});
const clockwise=sh=>sh.pts.reduce((s,[x,y],i)=>{const [a,b]=sh.pts[(i+1)%sh.pts.length];return s+(x*b-a*y)},0)>0;
function shapeOK(sh,w){sidesOf(sh).forEach((s,i)=>{if(Math.abs(s-sh.sides[i])>1e-6)fail(`${w}: side ${i} is ${s} but says ${sh.sides[i]}`);
    if(sh.labels[i]&&sh.labels[i]!=='?'&&sh.labels[i]!==`${sh.sides[i]} cm`)fail(`${w}: label ${sh.labels[i]}`)});if(!clockwise(sh))fail(`${w}: corners go the wrong way, so labels would sit inside`)}
/* the right answer, worked out from the picture and the question's words */
const TRUE={
 count:q=>q.pic.row.L/CUBES[q.pic.row.unit],lay:q=>q.pic.lay.L/CUBES[q.pic.lay.unit],lay2:q=>q.pic.lay.L/CUBES[q.pic.lay.unit],gaps:()=>'right',
 more:q=>{const c=q.pic.rows.L/CUBES.clip,t=q.pic.rows.L/CUBES[q.pic.rows.show];return t>c?'more':t<c?'fewer':'same'},
 which:q=>{const [a,b]=q.ask.match(/\d+/g).map(Number),L=a*CUBES.clip;if(L!==q.pic.rows.L)fail('which: the picture is another length');return Object.keys(CUBES).find(u=>L/CUBES[u]===b)},
 read:q=>q.pic.ruler.L,slide:q=>q.pic.ruler.s+q.pic.ruler.L-q.pic.ruler.s,cut:q=>mm(q.ask)/10,diff:q=>{const o=q.pic.two,f=k=>o.find(x=>x.kind===k).L,[,a,b]=q.ask.match(/longer is the (\w+) than the (\w+)/);return f(a)-f(b)},
 unit:q=>REAL[q.thing][2],unitmm:q=>REAL[q.thing][2],
 about:q=>q.choices.filter(c=>{const v=mm(c.w),r=REAL[q.thing];return v>=r[0]*.95&&v<=r[1]*1.05}).map(c=>c.id).join('|'),
 conv:q=>mm(q.ask)/(/^How many metres/.test(q.ask)?1000:10),convmm:q=>mm(q.ask)/(/^How many centimetres/.test(q.ask)?10:1),
 longer:q=>{const [a,b]=q.ask.match(/\d+ (?:mm|cm|m)\b/g).map(mm);return a>b?'m':b>a?'cm':'same'},
 round:q=>Math.round(sidesOf(q.pic.shape).reduce((a,b)=>a+b)),two:q=>Math.round(sidesOf(q.pic.shape).reduce((a,b)=>a+b)),shape:q=>Math.round(sidesOf(q.pic.shape).reduce((a,b)=>a+b)),
 side:q=>{const p=mm(q.ask)/10;if(q.form==='square')return p/4;return p-q.pic.shape.labels.filter(l=>l!=='?').reduce((s,l)=>s+mm(l)/10,0)},
 readmm:q=>q.pic.mm.L,cutmm:q=>mm(q.ask)};
const kinds=new Set();
for(const L of X.LEVELS){
  if(L.learn.some(c=>c.id.includes('-')))fail(`level ${L.n}: a Learn card id has a dash`);
  for(const c of L.learn){n++;if(!c.show)fail(`card ${c.id}: nothing to show`);if(/\d (mm|cm|m)\b/.test(c.say))fail(`card ${c.id}: write the unit in full, it's read aloud`);
    if(c.show&&c.show.shape)shapeOK(X.shape(c.show.shape),'card '+c.id);
    if(c.show&&c.show.shape&&c.show.shape.hide!=null&&X.shape(c.show.shape).per!==c.show.shape.P)fail(`card ${c.id}: the way round is wrong`)}
  for(const type of new Set(L.types)){let last=null,runs=0;const seen=new Set(),pos=new Set();
    for(let i=0;i<5000;i++){const q=X.question({type,level:L.n,last});n++;kinds.add(type);const w=`${type} "${q.ask}"`;
      if(q.key===last)runs++;last=q.key;seen.add(q.key);
      if(String(TRUE[type](q))!==String(q.ans))fail(`${w}: says ${q.ans}, the picture says ${TRUE[type](q)}`);
      if(!X.check(q,q.ans))fail(`${w}: the answer doesn't check`);
      if(!X.SKILLS[q.skill])fail(`${w}: no skill ${q.skill}`);
      if(/\d (mm|cm|m)\b/.test(q.say)||q.choices.some(c=>/\d (mm|cm|m)\b/.test(c.say)))fail(`${w}: a unit isn't said in full`);
      const p=q.pic||{},o=p.row||p.lay||p.rows||p.ways;
      if(o&&(o.L>12||o.L%CUBES[o.unit||'clip']))fail(`${w}: ${o.L} cubes long doesn't fit the units or the picture`);
      if(o&&o.also&&o.L%CUBES[o.also])fail(`${w}: the paper clips don't fit exactly`);
      if(p.ruler&&(p.ruler.s+p.ruler.L>12||(type==='slide')!==(p.ruler.s>0)||p.ruler.s>5))fail(`${w}: off the ruler, or starts in the wrong place`);
      if(p.two&&p.two.some(x=>x.L<2||x.L>12))fail(`${w}: off the ruler`);
      if(p.mm&&(p.mm.L%10===0||p.mm.L<12||p.mm.L>94))fail(`${w}: ${p.mm.L} mm`);
      if(p.cut&&(Math.abs(p.cut.start-q.ans)<2||q.ans>(p.cut.mm?100:12)))fail(`${w}: the plank starts too close, or can't be made`);
      if(p.shape)shapeOK(p.shape,w);
      if(p.ways&&(new Set(p.ways.order).size!==3||q.n<4))fail(`${w}: three different ways, with gaps wide enough to see`);
      if(q.mode==='pick'){const ids=q.choices.map(c=>String(c.id));if(new Set(ids).size!==ids.length)fail(`${w}: two choices the same: ${ids}`);
        if(ids.filter(v=>X.check(q,v)).length!==1)fail(`${w}: not exactly one right choice: ${ids} (${q.ans})`);pos.add(ids.indexOf(String(q.ans)));
        const says=q.choices.filter(c=>c.say).map(c=>V.key(c.say));if(new Set(says).size!==says.length)fail(`${w}: two choices sound the same`);
        if(['count','read','slide','diff','conv','round','two','shape','side','readmm','convmm'].includes(type)&&q.choices.length!==4)fail(`${w}: ${q.choices.length} choices`);
        if(q.choices.some(c=>typeof c.id==='number'&&!(c.id>0)))fail(`${w}: a choice isn't a length`);
        if(type==='readmm')for(const a of q.choices)for(const b of q.choices)if(a!==b&&Math.abs(a.id-b.id)<3)fail(`${w}: choices too close: ${ids}`)}
      const slip=q.mode==='pick'?q.choices.filter(c=>!X.check(q,c.id)).map(c=>c.id):[q.ans>1?q.ans-1:q.ans+1,q.ans+1];
      for(const v of slip){const t=X.explain(q,v),s=X.explainSay(q,v);if(!t||!s||/undefined|NaN/.test(t+s))fail(`${w}: broken explanation "${t}"`);if(/\d (mm|cm|m)\b/.test(s))fail(`${w}: a unit isn't said in full in "${s}"`);
        /* sums written in an explanation are right */
        for(const m of t.matchAll(/((?:\d+ \+ )+\d+) = (\d+)/g))if(m[1].split(' + ').reduce((a,b)=>a+ +b,0)!==+m[2])fail(`${w}: "${m[0]}"`);
        for(const m of t.matchAll(/(\d+) take away (\d+) is (\d+)/g))if(m[1]-m[2]!==+m[3])fail(`${w}: "${m[0]}"`);
        for(const m of t.matchAll(/(\d+(?:\.\d+)? (?:mm|cm|m)) (?:is|make) (\d+(?:\.\d+)? (?:mm|cm|m))\b/g))if(m[0].includes('is')&&mm(m[1])!==mm(m[2])||/make 1 /.test(m[0])&&mm(m[1])!==mm(m[2]))fail(`${w}: "${m[0]}"`);
        for(const m of t.matchAll(/(\d+) little marks? past the (\d+)/g))if(+m[2]*10+ +m[1]!==q.ans)fail(`${w}: "${m[0]}"`)}}
    if(seen.size<3)fail(`${type}: only ${seen.size} different questions`);if(runs)fail(`${type}: the same question twice in a row, ${runs} times`);
    if(pos.size&&type!=='unit'&&type!=='unitmm'&&type!=='more'&&pos.size<X.question({type,level:L.n}).choices.length)fail(`${type}: the right answer is never in some places`)}}
for(const t of Object.keys(TRUE))if(!kinds.has(t))fail(`${t}: never asked`);
for(const[id,s]of Object.entries(X.SKILLS)){const L=X.levelOf(s.level);n++;if(!L||!L.learn.find(c=>c.id===s.card))fail(`${id}: no Learn card ${s.card} in level ${s.level}`)}
let g=-9;for(const L of X.LEVELS){n++;if(L.stage<g)fail(`level ${L.n} is for a lower grade than the one before`);g=L.stage}
console.log(bad?`\n${bad} problem(s) in ${n} checks.`:`OK: ${n} questions and facts checked across ${X.LEVELS.length} levels and ${kinds.size} kinds of question`);
process.exit(bad?1:0);

/* 🐭 Compare It answer-key check. Run from the repo root: node measure-lab/tests/comparekeys.js
   Thousands of questions at every level, checking that each has exactly one right answer a child could see or test:
   - taller, longer and order questions: sizes at least 2 units apart (3 when there are two), and one answer;
   - lining up: the shorter thing starts farther along, so its far end sticks out past the longer one's (that's the trick),
     and it still fits on the picture;
   - the balance: one thing at least 3 times heavier than the other (masses checked against a table written out here),
     and "big but light" pairs really are bigger-looking and lighter;
   - pouring: what each container holds differs by 1.6 times or more, the pour test spills exactly when the left one holds
     more, and "tall but holds less" pairs really are taller;
   - every choice has a different spoken name, and every skill has a Learn card. */
const path=require('path');
const X=require(path.join(__dirname,'../compare/compare.js'));
let bad=0,n=0;const fail=m=>{bad++;if(bad<40)console.log('FAIL',m)};
/* rough masses in grams, written out again here */
const G={leaf:1,balloon:3,strawberry:15,egg:60,apple:180,teddy:250,ball:430,books:1500,brick:2500,melon:5000};
for(const t of X.THINGS)if(G[t.id]!==t.g)fail(`${t.id}: ${t.g} g, the table says ${G[t.id]}`);
for(const L of X.LEVELS){
  if(L.learn.some(c=>c.id.includes('-')))fail(`level ${L.n}: a Learn card id has a dash`);
  for(const c of L.learn){const s=c.show;if(!s)fail(`level ${L.n} card ${c.id}: nothing to show`);
    if(s&&s.weigh)for(const id of s.weigh)if(!X.THING[id])fail(`card ${c.id}: no thing ${id}`);
    if(s&&s.pots)for(const k of s.pots)if(!X.POTS.find(p=>p.kind===k))fail(`card ${c.id}: no container ${k}`);
    if(s&&s.weigh){const [a,b]=s.weigh.map(id=>X.THING[id]);if(Math.max(a.g,b.g)<3*Math.min(a.g,b.g))fail(`card ${c.id}: too close to weigh`)}
    if(s&&s.pots){const [a,b]=s.pots.map(k=>X.vol(X.POTS.find(p=>p.kind===k)));if(Math.max(a,b)<1.6*Math.min(a,b))fail(`card ${c.id}: too close to pour`)}}
  for(const type of new Set(L.types)){let last=null;
    for(let i=0;i<5000;i++){const q=X.question({type,level:L.n,last});n++;last=q.key;const it=q.items;
      const names=it.map(x=>x.w);if(new Set(names).size!==names.length)fail(`${type}: two things have the same name: ${names}`);
      if(new Set(it.map(x=>x.id)).size!==it.length)fail(`${type}: two things have the same id`);
      if(!X.check(q,q.ans))fail(`${type}: the answer doesn't check`);
      if(q.mode==='order'){const seq=q.ans.split(',');if(seq.length!==3||new Set(seq).size!==3)fail(`${type}: order needs all three`);
        const f=type==='orderL'?x=>x.len:x=>x.h,v=seq.map(id=>f(it.find(x=>x.id===id)));
        const up=v.every((x,k)=>k===0||x>v[k-1]),down=v.every((x,k)=>k===0||x<v[k-1]);if(!up&&!down)fail(`${type}: not in order: ${v}`);
        if(/shortest to/.test(q.ask)!==up)fail(`${type}: the question and the order disagree`);
        for(const a of v)for(const b of v)if(a!==b&&Math.abs(a-b)<2)fail(`${type}: sizes too close: ${v}`);continue}
      const ans=it.find(x=>x.id===q.ans);if(!ans){fail(`${type}: answer not among the things`);continue}
      for(const x of it)if(x!==ans&&X.check(q,x.id))fail(`${type}: a wrong one checks as right`);
      if(q.pic==='up'){const hs=it.map(x=>x.h),gap=it.length===2?3:2;
        for(const a of hs)for(const b of hs)if(a!==b&&Math.abs(a-b)<gap)fail(`${type}: heights too close: ${hs}`);
        if(new Set(hs).size!==hs.length)fail(`${type}: two the same height`);
        const want=/taller|tallest/.test(q.ask)?Math.max(...hs):Math.min(...hs);if(ans.h!==want)fail(`${type}: wrong answer for "${q.ask}"`)}
      if(q.pic==='long'){const ls=it.map(x=>x.len);for(const a of ls)for(const b of ls)if(a!==b&&Math.abs(a-b)<3)fail(`${type}: lengths too close: ${ls}`);
        const want=/longer/.test(q.ask)?Math.max(...ls):Math.min(...ls);if(ans.len!==want)fail(`${type}: wrong answer for "${q.ask}"`);
        for(const x of it)if((x.off||0)+x.len>12)fail(`${type}: ${x.w} runs off the picture`);
        if(q.lineup){const s=it.reduce((a,b)=>b.len<a.len?b:a),b=it.reduce((a,c)=>c.len>a.len?c:a);
          if(!(s.off+s.len>b.len))fail(`lineup: the short one's end must stick out past the long one's (${s.off}+${s.len} vs ${b.len})`);if(b.off)fail('lineup: the long one starts at the line')}
        else if(it.some(x=>x.off))fail(`${type}: only line-up questions start off the line`)}
      if(q.pic==='weigh'){const [a,b]=it,hv=a.g>b.g?a:b,lt=hv===a?b:a;if(hv.g<3*lt.g)fail(`weigh: ${a.w} and ${b.w} are too close`);
        if((/heavier/.test(q.ask)?hv:lt)!==ans)fail(`weigh: wrong answer for "${q.ask}"`);
        if((q.skill==='meas.cmp.biglight')!==(lt.size>hv.size))fail('weigh: big-but-light skill on the wrong pair')}
      if(q.pic==='pots'){const [a,b]=it,mo=a.v>b.v?a:b,le=mo===a?b:a;if(mo.v<1.6*le.v)fail(`pots: ${a.w} and ${b.w} are too close`);
        if(a.v!==a.wd*a.wd*a.ht||b.v!==b.wd*b.wd*b.ht)fail('pots: volume is width × width × height');
        if((/more/.test(q.ask)?mo:le)!==ans)fail(`pots: wrong answer for "${q.ask}"`);
        const spills=a.v/(b.wd*b.wd)>b.ht;if(spills!==(a.v>b.v))fail('pots: the pour test would show the wrong thing');
        if((q.skill==='meas.cmp.tallthin')!==(le.ht>mo.ht))fail('pots: tall-but-less skill on the wrong pair')}}}}
/* both tricky kinds of pair come up often */
let bl=0,tt=0;for(let i=0;i<2000;i++){if(X.question({type:'heavier',level:3}).skill==='meas.cmp.biglight')bl++;if(X.question({type:'holdsmore',level:4}).skill==='meas.cmp.tallthin')tt++}
if(bl<600||tt<600)fail(`tricky pairs are too rare: big-but-light ${bl}, tall-but-less ${tt} of 2000`);
for(const[id,s]of Object.entries(X.SKILLS)){const L=X.levelOf(s.level);n++;if(!L||!L.learn.find(c=>c.id===s.card))fail(`${id}: no Learn card ${s.card} in level ${s.level}`)}
console.log(bad?`\n${bad} problem(s) in ${n} checks.`:`OK: ${n} questions checked across ${X.LEVELS.length} levels`);
process.exit(bad?1:0);

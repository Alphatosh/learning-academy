/* 🕐 Tell the Time and the Measure Lab's rules: answer-key check. Run from the repo root: node measure-lab/tests/clockkeys.js
   1. The clock maths (shared/milli.js): hands geared like a real clock, dragging, and how times are written and said,
      checked against tables written out by hand here.
   2. The grade rules: levels and rooms open at or below the player's grade, or when the one before is mastered (3 stars),
      and the grade moves up each September 1.
   3. The questions: thousands of each kind at every level, each with exactly one right answer, choices that never read or
      sound the same, times the level teaches, explanations that name the right time, and a Learn card for every skill. */
const path=require('path');
const M=require(path.join(__dirname,'../shared/milli.js'));
global.Measure=M;
const X=require(path.join(__dirname,'../clock/clock.js'));
let bad=0,n=0;const fail=m=>{bad++;if(bad<40)console.log('FAIL',m)};const eq=(a,b,m)=>{n++;if(a!==b)fail(`${m}: got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`)};

/* ---------- 1. The clock ---------- */
eq(M.hourAngle(M.mk(3,0)),90,'3:00 short hand on the 3');eq(M.minAngle(M.mk(3,0)),0,'3:00 long hand on the 12');
eq(M.hourAngle(M.mk(3,30)),105,'3:30 short hand halfway between 3 and 4');eq(M.minAngle(M.mk(3,30)),180,'3:30 long hand on the 6');
eq(M.hourAngle(M.mk(12,0)),0,'12:00');eq(M.hourAngle(M.mk(9,45)),292.5,'9:45');eq(M.minAngle(M.mk(9,45)),270,'9:45 long hand on the 9');
eq(M.hourOf(M.mk(12,30)),12,'12:30 is in the 12 hour');eq(M.hourOf(0),12,'0 is 12 o\'clock');
/* dragging the long hand past the 12 moves the hour on; back past it moves the hour back */
eq(M.moveMinute(M.mk(3,55),5),M.mk(4,5),'3:55 → long hand to 1 is 4:05');eq(M.moveMinute(M.mk(4,5),55),M.mk(3,55),'4:05 → back to 11 is 3:55');
eq(M.moveMinute(M.mk(12,50),10),M.mk(1,10),'12:50 → 1:10');eq(M.moveMinute(M.mk(1,10),50),M.mk(12,50),'1:10 → 12:50');
eq(M.dragMinute(M.mk(3,0),178,5),M.mk(3,30),'drag long hand to 178° snaps to 30');eq(M.dragHour(M.mk(3,0),180,5),M.mk(6,0),'drag short hand to the 6');
eq(M.dragHour(M.mk(3,30),106),M.mk(3,30),'short hand halfway between 3 and 4 keeps half past 3');eq(M.dragHour(M.mk(5,50),180),M.mk(5,50),'at 50 minutes, pointing at the 6 is 5:50');eq(M.dragHour(M.mk(5,50),150),M.mk(4,50),'pointing at the 5 is 4:50');eq(M.dragMinute(M.mk(3,0),359,1),M.mk(3,0),'359° rounds to the 12');
const W={[M.mk(3,0)]:"3 o'clock",[M.mk(3,30)]:'half past 3',[M.mk(3,15)]:'quarter past 3',[M.mk(3,45)]:'quarter to 4',[M.mk(12,45)]:'quarter to 1',
  [M.mk(4,25)]:'25 minutes past 4',[M.mk(4,50)]:'10 minutes to 5'};
for(const[t,w]of Object.entries(W))eq(M.words(+t),w,'words for '+M.digital(+t));
const D={[M.mk(4,25)]:'four twenty-five',[M.mk(4,7)]:'four oh seven',[M.mk(11,0)]:"eleven o'clock",[M.mk(12,59)]:'twelve fifty-nine',[M.mk(9,10)]:'nine ten'};
for(const[t,w]of Object.entries(D))eq(M.digitalSay(+t),w,'saying '+M.digital(+t));
eq(M.digital(M.mk(4,7)),'4:07','4:07 has a zero');eq(M.digital(0),'12:00','12:00');

/* ---------- 2. Grades and opening ---------- */
eq(M.schoolYear(new Date(2026,8,1)),2026,'Sept 1 2026 starts 2026');eq(M.schoolYear(new Date(2026,7,31)),2025,'Aug 31 2026 is still 2025');
eq(M.gradeNow({g:1,y:2025},new Date(2026,9,1)),2,'Grade 1 set in 2025 is Grade 2 in Oct 2026');eq(M.gradeNow({g:6,y:2020},new Date(2026,9,1)),6,'stays at Grade 6');
eq(M.gradeNow({g:-2,y:2026},new Date(2027,0,5)),-2,'Preschool stays until September');eq(M.gradeNow(null),null,'no grade');
const LV=[{n:1,stage:1},{n:2,stage:1},{n:3,stage:2}];
eq(M.levelOpen(LV,1,{},null,false),true,'first level always open');eq(M.levelOpen(LV,2,{1:2},null,false),false,'2 stars is progressing, not mastered');
eq(M.levelOpen(LV,2,{1:3},null,false),true,'3 stars opens the next');eq(M.levelOpen(LV,3,{},1,false),false,'Grade 1 player: Grade 2 level shut');
eq(M.levelOpen(LV,3,{},2,false),true,'Grade 2 player: Grade 2 level open');eq(M.levelOpen(LV,3,{},null,true),true,'unlocked');
const RM=[{id:'a',stage:-2},{id:'b',stage:1,after:'a'}];
eq(M.roomOpen(RM,'b',{a:false},0,false),false,'K player: Grade 1 room shut');eq(M.roomOpen(RM,'b',{a:true},0,false),true,'mastering the room before opens it');
eq(M.roomOpen(RM,'b',{a:false},1,false),true,'Grade 1 player: open');eq(M.word(2),'Progressing','2 stars');eq(M.word(3),'Mastered','3 stars');

/* ---------- 3. Questions ---------- */
for(const L of X.LEVELS){
  if(!L.learn.length)fail(`level ${L.n} has no Learn cards`);
  if(L.learn.some(c=>c.id.includes('-')))fail(`level ${L.n}: a Learn card id has a dash (the route splits on it)`);
  for(const c of L.learn)if(c.t==null||!c.say)fail(`level ${L.n} card ${c.id} needs a time and words`);
  for(const type of L.types){let last=null;
    for(let i=0;i<4000;i++){const q=X.question({type,level:L.n,last});n++;
      if(q.key===last)fail(`L${L.n} ${type}: the same question twice in a row`);last=q.key;
      if(!L.mins.includes(M.minOf(q.ans)))fail(`L${L.n} ${type}: ${M.digital(q.ans)} isn't a time this level teaches`);
      if(!X.check(q,String(q.ans)))fail(`L${L.n} ${type}: the answer doesn't check`);
      if(q.mode==='pick'){const ids=q.choices.map(c=>c.id);
        if(q.choices.length!==4)fail(`L${L.n} ${type}: ${q.choices.length} choices`);
        if(ids.filter(x=>x===q.ans).length!==1)fail(`L${L.n} ${type}: the answer must be in the choices exactly once`);
        if(new Set(ids).size!==ids.length)fail(`L${L.n} ${type}: two choices are the same time`);
        const ws=ids.map(t=>X.shown(t,L)),ss=ids.map(t=>X.said(t,L));
        if(new Set(ws).size!==4||new Set(ss).size!==4)fail(`L${L.n} ${type}: two choices read or sound the same: ${ws}`);
        for(const t of ids)if(!L.mins.includes(M.minOf(t)))fail(`L${L.n} ${type}: wrong choice ${M.digital(t)} isn't a time this level teaches`);
        for(const t of ids)if(t!==q.ans&&X.check(q,String(t)))fail(`L${L.n} ${type}: a wrong choice checks as right`);
        const wrong=ids.find(t=>t!==q.ans),ex=X.explain(q,String(wrong));
        if(!ex.includes(L.show==='digital'||M.minOf(q.ans)%15?M.digital(q.ans):M.words(q.ans).replace(/ o'clock$/,' o\'clock')))fail(`L${L.n} ${type}: the explanation doesn't name ${M.digital(q.ans)}: ${ex}`)}
      else{if(q.start===q.ans)fail(`L${L.n} set: the clock starts at the answer`);
        if(q.ans%q.snap)fail(`L${L.n} set: the answer can't be reached in steps of ${q.snap}`)}}}}
/* the set tool can reach every time a level asks for: the long hand to its minutes, then the short hand to where it sits */
for(const L of X.LEVELS)for(let h=1;h<=12;h++)for(const m of L.mins){const want=M.mk(h,m);let t=M.mk(6,0);
  t=M.dragMinute(t,m*6,L.snap);t=M.dragHour(t,M.hourAngle(want));n++;if(t!==want)fail(`L${L.n}: can't set ${M.digital(want)} by dragging (got ${M.digital(t)})`)}
/* the next-hour slip counts against its own skill, and every skill has a Learn card */
{const q=X.question({type:'read',level:2});const h=M.hourOf(q.ans),m=M.minOf(q.ans);
  if(m===30)eq(X.missOf(q,String(M.mk(M.nextHour(h),30))),'meas.clock.hourhand','reading the next hour at half past');}
for(const[id,s]of Object.entries(X.SKILLS)){const L=X.levelOf(s.level);n++;if(!L||!L.learn.find(c=>c.id===s.card))fail(`${id}: no Learn card ${s.card} in level ${s.level}`)}

console.log(bad?`\n${bad} problem(s) in ${n} checks.`:`OK: ${n} checks (clock maths, grades and opening, ${X.LEVELS.length} levels of questions)`);
process.exit(bad?1:0);

/* 🕐 Tell the Time: the levels, Learn cards and question maker. Plain data and functions with no page code, so the same file
   runs in the browser (window.Clock) and in Node (require('./clock.js')): measure-lab/tests/clockkeys.js makes thousands of
   questions and checks that each has exactly one right answer, that no two choices read or sound the same, and that every
   explanation names the right time.

   What we teach, by grade (common ground; see plans/measure-lab-plan.md):
   - Grade 1: o'clock, then half past (Common Core 1.MD.3; Ontario Grade 1 and 2 time). The short hand moves too.
   - Grade 2: quarter past and quarter to, then counting by fives and digital clocks (Common Core 2.MD.7; Ontario Grade 3).
   - Grade 3: to the minute, minutes and hours (Common Core 3.MD.1; Saskatchewan SS3.1, how minutes, hours and days relate).
   Saskatchewan reads analog and digital clocks formally in Grade 4 (SS4.1); its 24-hour clock and how long things take
   come in the next levels of this room (planned, not built).
   Times are minutes after 12:00 (0 to 719), from shared/milli.js. Skill IDs: meas.clock.<level id>, and
   meas.clock.hourhand when a child reads the next hour too soon (the short hand is between two numbers). */
(function(W){
const M=typeof Measure!=='undefined'?Measure:require('../shared/milli.js');
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const {mk,hourOf,minOf,nextHour,digital,digitalSay,words,wordsSay}=M;
const T=(h,m)=>mk(h,m);

/* ---------- Levels ----------
   mins: the minutes a time can have; snap: the step the hands move in when dragged; show: how times are written
   ('words' like "half past 3", or 'digital' like "3:25"); stage: the grade it's for (shared/milli.js STAGES);
   sk and cc: Saskatchewan and Common Core outcome codes it serves. */
const ALL=Array.from({length:60},(_,i)=>i),FIVES=ALL.filter(m=>m%5===0);
const LEVELS=[
 {n:1,id:'oclock',name:"O'clock",blurb:'The short hand and the long hand, and times like 3 o\'clock.',stage:1,mins:[0],snap:5,show:'words',types:['read','set'],sk:'SS3.1, SS4.1',cc:'1.MD.3',
  learn:[{id:'hands',e:'🕐',title:'Two hands',t:T(3,0),tool:true,say:'A clock has two hands. The short hand shows the hour. The long hand shows the minutes. Drag the long hand round the clock, and watch the short hand move too.'},
   {id:'oclock',e:'🕒',title:"O'clock",t:T(3,0),say:"When the long hand points straight up to the 12, it's o'clock. The short hand points to the hour. This clock says 3 o'clock."},
   {id:'more',e:'🕖',title:'Another one',t:T(7,0),tool:true,say:"Here the short hand points to the 7, and the long hand points to the 12. It's 7 o'clock. Drag the short hand to another number, and say the time."}]},
 {n:2,id:'half',name:'Half past',blurb:'Halfway round the clock: half past 3.',stage:1,mins:[0,30],snap:5,show:'words',types:['read','set'],sk:'SS3.1, SS4.1',cc:'1.MD.3',
  learn:[{id:'halfway',e:'🕞',title:'Halfway round',t:T(3,30),say:'When the long hand goes halfway round the clock, to the 6, that is 30 minutes, half an hour. We say half past. This clock says half past 3.'},
   {id:'between',e:'↔️',title:'The short hand moves too',t:T(3,30),tool:true,say:'At half past 3, the short hand is halfway between the 3 and the 4. It has gone past the 3 but not reached the 4, so it is still half past 3. Drag the long hand and watch.'}]},
 {n:3,id:'quarter',name:'Quarter past and quarter to',blurb:'A quarter of the way round, and a quarter of an hour left.',stage:2,mins:[0,15,30,45],snap:5,show:'words',types:['read','set'],sk:'SS3.1, SS4.1',cc:'2.MD.7',
  learn:[{id:'qpast',e:'🕒',title:'Quarter past',t:T(3,15),say:'A quarter of the way round, to the 3, is 15 minutes. That is a quarter of an hour. This clock says quarter past 3.'},
   {id:'qto',e:'🕓',title:'Quarter to',t:T(3,45),say:'Three quarters of the way round, to the 9, is 45 minutes. There is a quarter of an hour left before 4 o\'clock, so we say quarter to 4. The short hand is nearly at the 4.'},
   {id:'quarters',e:'🍕',title:'Four quarters',t:T(3,0),tool:true,say:'An hour has four quarters, like a pizza cut in four. O\'clock, quarter past, half past, quarter to, and o\'clock again. Drag the long hand to each one.'}]},
 {n:4,id:'five',name:'Count by fives',blurb:'Every number is 5 minutes. Digital clocks too.',stage:2,mins:FIVES,snap:5,show:'digital',types:['read','set','match'],sk:'SS4.1',cc:'2.MD.7',
  learn:[{id:'fives',try:'Try it. Drag the long hand round the clock.',e:'🖐️',title:'Count by fives',t:T(4,25),five:true,tool:true,say:'For the long hand, each number is 5 more minutes. The 1 is 5, the 2 is 10, the 3 is 15, all the way round to the 12, which is 60 minutes, a whole hour. When the long hand is on the 5, it is 25 minutes past.'},
   {id:'digital',e:'⌚',title:'Digital clocks',t:T(4,25),lcd:true,say:'A digital clock shows the hour, then two dots, then the minutes. Four twenty-five means 25 minutes after 4 o\'clock. It is the same time as the clock with hands.'}]},
 {n:5,id:'minute',name:'To the minute',blurb:'The little marks, and the hour just before the next one.',stage:3,mins:ALL,snap:1,show:'digital',types:['read','set','match'],sk:'SS3.1, SS4.1',cc:'3.MD.1',
  learn:[{id:'marks',try:'Try it. Drag the long hand from mark to mark.',e:'📏',title:'The little marks',t:T(4,7),five:true,tool:true,say:'Between the numbers are little marks, and each one is 1 minute. To read four oh seven, count by fives to the 1, that is 5, then 2 more marks: 7 minutes.'},
   {id:'nearly',e:'🕔',title:'Nearly the next hour',t:T(4,52),say:'At four fifty-two, the short hand is nearly at the 5, but it has not reached it yet, so the hour is still 4.'},
   {id:'units',try:'Try it. Drag the long hand round the clock.',e:'⏳',title:'Minutes and hours',t:T(2,0),tool:true,say:'60 minutes make 1 hour. 30 minutes is half an hour, and 15 minutes is a quarter of an hour. 24 hours make a whole day, and 7 days make a week.'}]}];
const levelOf=n=>LEVELS.find(L=>L.n===n);

const SKILLS={};
LEVELS.forEach(L=>SKILLS['meas.clock.'+L.id]={name:L.name==="O'clock"?"Telling o'clock times":L.name==='Count by fives'?'Counting the minutes by fives':L.name==='To the minute'?'Telling the time to the minute':'Telling '+L.name.toLowerCase()+' times',level:L.n,card:L.learn[0].id});
SKILLS['meas.clock.hourhand']={name:'Which hour it is when the short hand is between two numbers',level:2,card:'between'};
const coachPick=miss=>{const e=Object.entries(miss||{}).filter(([k,n])=>n>0&&SKILLS[k]).sort((a,b)=>b[1]-a[1])[0];return e?e[0]:null};

/* ---------- Writing and saying a time at a level ---------- */
const shown=(t,L)=>L.show==='digital'?digital(t):words(t);
const said=(t,L)=>L.show==='digital'?digitalSay(t):wordsSay(t);
/* why a clock shows a time, by where its hands point */
function why(t,L){const dg=L&&L.show==='digital'&&minOf(t)%15===0?` That's ${digital(t)}.`:'';return why0(t)+dg}
function why0(t){const h=hourOf(t),m=minOf(t),n=nextHour(h);
  if(m===0)return`The long hand is on the 12 and the short hand points to the ${h}, so it's ${h} o'clock.`;
  if(m===30)return`The long hand is on the 6, halfway round, and the short hand is halfway between the ${h} and the ${n}, so it's half past ${h}.`;
  if(m===15)return`The long hand is on the 3, a quarter of the way round, and the short hand is just past the ${h}, so it's quarter past ${h}.`;
  if(m===45)return`The long hand is on the 9, three quarters of the way round, and the short hand is nearly at the ${n}, so it's quarter to ${n}.`;
  const k=Math.floor(m/5),pt=k===0?'12':String(k);
  if(m%5===0)return`The short hand has gone past the ${h}, so the hour is ${h}. The long hand is on the ${pt}. Count by fives: ${Array.from({length:k},(_,i)=>(i+1)*5).join(', ')}. That's ${m} minutes, so it's ${digital(t)}.`;
  return`The short hand has gone past the ${h}, so the hour is ${h}. The long hand is ${m%5} little mark${m%5>1?'s':''} past the ${pt}${k?`: count by fives to ${k*5}, then on by ones`:''}. That's ${m} minutes, so it's ${digital(t)}.`}
const sayDigits=s=>s.replace(/(\d+):(\d\d)/g,(x,h,mm)=>digitalSay(mk(+h,+mm)));

/* ---------- Questions ----------
   read:  a clock with hands; pick its time from 4 (written as the level writes times)
   set:   "Set the clock to half past 4": drag the hands, then Check
   match: a digital clock; pick the clock with hands that shows the same time */
function timeAt(L,avoid){let t;do t=mk(1+Math.floor(Math.random()*12),pick(L.mins));while(t===avoid);return t}
/* Wrong choices that teach: the next hour (the short hand read too soon), the hands swapped, the number the long hand points
   to read as minutes, quarter past and quarter to mixed up; then other times the level uses. All different when written. */
function wrongs(t,L,n){const h=hourOf(t),m=minOf(t),ok=x=>L.mins.includes(minOf(x)),out=[],add=x=>{x=((x%720)+720)%720;
    if(x!==t&&ok(x)&&!out.includes(x)&&shown(x,L)!==shown(t,L)&&!out.some(y=>shown(y,L)===shown(x,L)))out.push(x)};
  if(m>0)add(mk(nextHour(h),m));
  if(m%5===0){const k=m/5;add(mk(k===0?12:k,(h%12)*5))}
  if(m%5===0&&m>=10)add(mk(h,m/5));
  if(m===15)add(mk(h,45));if(m===45)add(mk(h,15));
  if(m===0)add(mk(12,0)),add(mk(h,30));
  let guard=0;while(out.length<n-1&&guard++<400)add(mk(1+Math.floor(Math.random()*12),pick(L.mins)));
  return out.slice(0,n-1)}
/* To the minute there are 720 times. Each is recorded once, as a choice, so level 5 says a time as a piece of its own after a
   colon ("Set the clock to this time: Four oh seven."), and the same recording fits every sentence (shared/voice.js, split). */
const capT=s=>s.charAt(0).toUpperCase()+s.slice(1),exact=L=>L.n===5;
const itsSay=(t,L)=>exact(L)?`Now it says: ${capT(said(t,L))}.`:`It's ${said(t,L)}`;
function question(o){const L=levelOf(o.level)||LEVELS[0],type=o.type||'read',n=4;let t,key,g=0;
  do{t=timeAt(L);key=type+':'+t}while(key===o.last&&g++<20);
  const skill='meas.clock.'+L.id,level=L.n;
  if(type==='set'){const t0=pick([0,mk(6,0),mk(9,0),mk(3,0)].filter(x=>x!==t));
    return{type,key,skill,level,mode:'set',t,start:t0,snap:L.snap,five:L.n>=4,ans:t,
      ask:`Set the clock to ${shown(t,L)}.`,say:`Set the clock to ${exact(L)?'this time: '+capT(said(t,L)):said(t,L)}. Drag the hands, then tap Check.`}}
  const ts=shuffle([t,...wrongs(t,L,n)]);
  if(type==='match')return{type,key,skill,level,mode:'pick',t,ans:t,pic:{lcd:t},choices:ts.map(x=>({id:x,w:'',say:''})),
    ask:`Which clock shows ${digital(t)}?`,say:exact(L)?`Which clock shows this time: ${capT(digitalSay(t))}?`:`Which clock shows ${digitalSay(t)}?`};
  return{type:'read',key,skill,level,mode:'pick',t,ans:t,pic:{clock:t},choices:ts.map(x=>({id:x,w:shown(x,L),say:said(x,L)})),
    ask:'What time does the clock show?',say:'What time does the clock show?'}}
const check=(q,v)=>Number(v)===q.ans;
/* the skill a wrong answer counts against: the next hour read too soon is its own skill */
const missOf=(q,v)=>{v=Number(v);return v===mk(nextHour(hourOf(q.ans)),minOf(q.ans))&&minOf(q.ans)>0?'meas.clock.hourhand':q.skill};
function explain(q,v){const L=levelOf(q.level)||LEVELS[0];v=Number(v);
  const said0=q.mode==='set'?`You set ${shown(v,L)}. `:q.type==='match'?`That clock shows ${shown(v,L)}. `:'';
  const soon=v===mk(nextHour(hourOf(q.ans)),minOf(q.ans))&&minOf(q.ans)>0?` The short hand hasn't reached the ${nextHour(hourOf(q.ans))} yet, so the hour is still ${hourOf(q.ans)}.`:'';
  return said0+why(q.ans,L)+soon}
const explainSay=(q,v)=>{const s=explain(q,v);return sayDigits(q.level!==5?s:s.replace(/^You set (\d+:\d\d)/,'You set it to: $1').replace(/^That clock shows (\d+:\d\d)/,'That clock shows: $1').replace(/, so it's (\d+:\d\d)/,'. So the time is: $1'))
  .replace(/: ([a-z]+ [a-z]+[a-z' -]*)\./g,(x,t)=>q.level===5&&/^(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) /.test(t)?`: ${capT(t)}.`:x)};

/* ---------- 🏁 Clock Race: 8 right answers reach the flag; a slip gives Tock the tortoise one step ---------- */
const GOAL=8,HEAD=2;

Object.assign(W,{itsSay,LEVELS,SKILLS,GOAL,HEAD,levelOf,coachPick,question,check,missOf,explain,explainSay,why,shown,said,wrongs});
})(typeof window!=='undefined'?(window.Clock=window.Clock||{}):module.exports);

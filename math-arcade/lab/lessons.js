/* Grouping Lab lessons (Hands-on Lab, Phase 1): Counters & rings, ages about 5 to 9.
   Each lesson's make() builds fresh steps with new numbers every time. See ../shared/lab.js for the step format.
   To add a lesson: copy one of these, change the words and numbers, and give it a skill ID from Arcade.CONCEPTS. */
(()=>{
const {lesson,near,count,skip}=Lab,{rnd,pick,shuffle}=Arcade,J=(t,s)=>LabTools.jumps(t,s);
/* two different (a,b) pairs, so quick checks don't repeat the example */
function pairs(n,mk){const out=[],seen=new Set();let g=0;while(out.length<n&&g++<200){const p=mk(),k=p.join();if(!seen.has(k)){seen.add(k);out.push(p)}}return out}

/* ---- shared step makers ---- */
const buildEqual=(R,S,quick)=>({quick,say:`Put <b>${S} fish</b> in each of the ${R} rings. Tap a fish, or drag it into a ring.`,
  tool:'rings',setup:{fish:R*S,size:S,rings:R},goal:'equal',done:`Every ring has ${S}.`,
  hints:[`Every ring needs ${S} fish. Count as you go: ${count(S)}.`,`Start with ring 1. Tap fish until it shows ${S}. Then fill ring 2.`],
  switchTo:{say:`Each ring is like one jump of ${S} on a number line. Fill each ring with ${S}.`,pic:J(R*S,S)}});
const askTotal=(R,S,quick)=>({quick,say:`How many fish are there <b>in all</b>?`,ask:{ans:R*S,choices:near(R*S,1)},
  hints:[`Count by ${S}s, one ring at a time.`,`Ring 1 has ${S}. Ring 2 has ${S} more: ${S} + ${S} = ${2*S}. Keep going.`],
  watch:{say:`Watch me count by ${S}s: ${skip(S,R)}. There are <b>${R*S}</b> fish in all.`,show:'skip'},
  switchTo:{say:`Here are the same fish as jumps of ${S} on a number line. Where do the jumps end?`,pic:J(R*S,S)},
  why:`${R} groups of ${S} make ${R*S}: ${R} × ${S} = ${R*S}.`});
const buildGroups=(N,S,quick,extra='')=>({quick,say:`Make groups of <b>${S}</b>. Tap <b>＋ New ring</b>, then fill it with ${S} fish. Keep going!${extra}`,
  tool:'rings',setup:{fish:N,size:S,rings:0,add:true,maxRings:6},goal:'groups',done:'Every ring is a full group.',
  hints:[`Make rings of ${S} until there aren’t ${S} fish left in the pond.`,`Tap ＋ New ring. Then tap fish until that ring shows ${S} of ${S}.`],
  switchTo:{say:`Each full ring is one jump of ${S}. Count the jumps, then build the same rings.`,pic:J(N,S)}});
const askGroups=(N,S,quick)=>{const g=Math.floor(N/S);return{quick,say:`How many <b>groups of ${S}</b> did you make?`,ask:{ans:g,choices:near(g,1)},
  hints:[`Count the full rings.`,`Point to each ring and count: one, two…`],
  watch:{say:`Let’s count the rings together: ${count(g)}. That’s <b>${g}</b> groups.`,show:'groups'},
  switchTo:{say:`Here are the groups as jumps of ${S}. Count the big jumps.`,pic:J(N,S)},why:`There ${g===1?'is':'are'} ${g} group${g===1?'':'s'} of ${S}.`}};
const askLeft=(N,S,quick)=>{const r=N%S;return{quick,say:`How many fish are <b>left over</b> in the pond?`,ask:{ans:r,choices:shuffle(near(r,0,4,S-1))},
  hints:[`Look in the pond and count the fish still there.`,`They didn’t make a full group of ${S}. Count them: one, two…`],
  watch:{say:r?`Let’s count the pond: ${count(r)}. <b>${r}</b> left over.`:`The pond is empty, so <b>0</b> are left over.`,show:'left'},
  switchTo:{say:`The little hops at the end are the leftovers.`,pic:J(N,S)},why:r?`${r} fish didn’t make a full group, so ${r} ${r===1?'is':'are'} left over.`:`No fish are left over.`}};
const askEach=(N,R,quick)=>{const q=N/R;return{quick,say:`How many fish are in <b>each</b> ring?`,ask:{ans:q,choices:near(q,1)},
  hints:[`Count the fish in ring 1.`,`Every ring is the same, so you only need to count one ring.`],
  watch:{say:`Let’s count ring 1: ${count(q)}. Each ring has <b>${q}</b>.`,show:'each'},
  switchTo:{say:`Here it is as ${R} jumps of ${q}: ${skip(q,R)}.`,pic:J(N,q)},why:`${N} shared into ${R} rings is ${q} each.`}};
const buildShare=(N,R,quick)=>({quick,say:`Share <b>${N} fish</b> fairly into <b>${R} rings</b>. Fair means every ring gets the same.`,
  tool:'rings',setup:{fish:N,rings:R},goal:'share',done:'That’s fair: every ring is the same.',
  hints:[`Give one fish to each ring. Then go round again.`,`Ring 1, ring 2${R>2?', ring 3':''}${R>3?', ring 4':''}: one fish each, round and round until the pond is empty.`]});
/* "17 ÷ 5 = ?" with answers like "3 r 2" */
function askRem(N,S,quick){const g=Math.floor(N/S),r=N%S,f=(a,b)=>`${a} r ${b}`,o=new Set([f(g,r)]);
  for(const [a,b] of shuffle([[g+1,r],[g-1,r+S],[g,r+1],[g,Math.max(0,r-1)],[r,g]]))if(a>=0&&o.size<4)o.add(f(a,b));
  return{quick,say:`So what is <b>${N} ÷ ${S}</b>?`,ask:{ans:f(g,r),choices:shuffle([...o])},
  hints:[`The first number is how many full groups. The r number is how many are left over.`,`You made ${g===1?'1 group':g+' groups'}. Now count the pond.`],
  watch:{say:`${g} full group${g===1?'':'s'}, and ${r} left in the pond. So ${N} ÷ ${S} = <b>${g} r ${r}</b>.`,show:'groups'},
  switchTo:{say:`Count the big jumps of ${S}, then the little hops left over.`,pic:J(N,S)},why:`${N} ÷ ${S} = ${g} r ${r}.`}}

/* ---- the lessons ---- */
lesson({id:'equal-groups',title:'Make equal groups',icon:'🧮',concept:'times',ages:'5–8',
  blurb:'Put the same number of fish in every ring, then count them all. That’s times!',
  make(){const [[R,S],[R2,S2],[R3,S3]]=pairs(3,()=>[rnd(2,4),rnd(2,5)]);
    return[
      {say:[`Hi! I’m Pip. Let’s make <b>equal groups</b>.`,`Equal groups means every ring holds the <b>same</b> number of fish.`]},
      buildEqual(R,S),askTotal(R,S),
      {say:[`${R} groups of ${S} is ${R*S}. In math we write <b>${R} × ${S} = ${R*S}</b>.`,`The × sign means “groups of”.`]},
      buildEqual(R2,S2,[1,2]),askTotal(R2,S2,[1,2]),
      {...askTotal(R3,S3),quick:[2,2],tool:'rings',setup:{fish:R3*S3,size:S3,rings:R3,filled:true},say:`Here are <b>${R3} rings</b> with <b>${S3}</b> in each. How many fish in all?`}]}});

lesson({id:'groups-of',title:'How many groups?',icon:'🐟',concept:'share',ages:'6–9',
  blurb:'You know the group size. Make rings to find how many groups fit.',
  make(){const [[g,S],[g2,S2],[g3,S3]]=pairs(3,()=>{const S=rnd(2,5);return[rnd(2,Math.min(4,Math.floor(20/S))),S]});
    return[
      {say:[`This time we know how big each group is.`,`Let’s find out <b>how many groups</b> we can make.`]},
      buildGroups(g*S,S),askGroups(g*S,S),
      {say:[`${g*S} fish make ${g} groups of ${S}.`,`In math we write <b>${g*S} ÷ ${S} = ${g}</b>. The ÷ sign means “split into groups”.`]},
      buildGroups(g2*S2,S2,[1,2]),askGroups(g2*S2,S2,[1,2]),
      buildGroups(g3*S3,S3,[2,2]),askGroups(g3*S3,S3,[2,2])]}});

lesson({id:'leftovers',title:'Leftovers',icon:'🧺',concept:'share',ages:'7–9',
  blurb:'17 fish in groups of 5: 3 groups and 2 left over. Learn what “r” means.',
  make(){const [[N2,S2],[N3,S3]]=pairs(2,()=>{const S=rnd(2,5),g=rnd(2,Math.min(5,Math.floor(19/S))),r=rnd(1,S-1);return[g*S+r,S]}).filter(([n,s])=>!(n===17&&s===5)).concat([[13,4],[11,3]]).filter((p,k,a)=>a.findIndex(q=>q.join()===p.join())===k).slice(0,2);
    return[
      {say:[`Sometimes the fish don’t all fit in groups. Some are <b>left over</b>.`,`Let’s try <b>17 fish</b> in groups of <b>5</b>.`]},
      buildGroups(17,5,null,' When there aren’t 5 left, stop.'),askGroups(17,5),askLeft(17,5),
      {say:[`17 fish make 3 groups of 5, with 2 left over.`,`We write <b>17 ÷ 5 = 3 r 2</b>. The <b>r</b> stands for <b>remainder</b>: the ones left over.`]},
      buildGroups(N2,S2,[1,2],` When there aren’t ${S2} left, stop.`),askRem(N2,S2,[1,2]),
      buildGroups(N3,S3,[2,2],` When there aren’t ${S3} left, stop.`),askRem(N3,S3,[2,2])]}});

lesson({id:'fair-share',title:'Share fairly',icon:'🤝',concept:'share',ages:'5–8',
  blurb:'Deal the fish out one at a time until every ring has the same.',
  make(){const [[R,q],[R2,q2],[R3,q3]]=pairs(3,()=>[rnd(2,4),rnd(2,5)]);
    return[
      {say:[`Now let’s <b>share fairly</b>.`,`Fair means every ring gets the <b>same</b> number of fish.`]},
      buildShare(R*q,R),askEach(R*q,R),
      {say:[`${R*q} fish shared into ${R} rings is ${q} each.`,`We write <b>${R*q} ÷ ${R} = ${q}</b>. Check it: ${R} × ${q} = ${R*q}.`]},
      buildShare(R2*q2,R2,[1,2]),askEach(R2*q2,R2,[1,2]),
      buildShare(R3*q3,R3,[2,2]),askEach(R3*q3,R3,[2,2])]}});
})();

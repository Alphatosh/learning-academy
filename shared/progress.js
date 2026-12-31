/* Each child's progress, worked out for the grown-ups' page (grown-ups.html). It only reads, and only what the rooms save.
   Load shared/profiles.js, academy-map.js, skill-names.js, levels.js, burrow.js, mastery.js and together.js first.
     Progress.child('p1')     {id, name, grade, headline, line, week, mastered, masteredWeek, practise, next, worlds, last, ...}

   What it will and won't say (every sentence on the page has to be something the saves can carry):
     - Mastered: 3 stars in a level's game, or its sticker. Progressing: 2 stars. Just started: 1 star, or practised, or a miss there.
     - Not tried yet is only ever "not tried yet". It never counts against a child.
     - More practice: a level that isn't mastered yet where a skill was missed MISSES times or more with no good practice round since, or
       where the best game so far is 1 star of 3. A miss or two is never mentioned. Practising the skill clears its misses.
     - Try next: the next level in a room they've been in, or a room they haven't tried that suits their grade.
     - Time played is counted by shared/profiles.js while a room is open and in use, from the same update on.
     - Days played are recorded from Dec 30, 2026 on. Before that only the last visit to each room is known, so the page says so.
   Everything is read through read() below, so a family account could later hand it the same keys from a cloud save. */
window.Progress=(()=>{
const P=window.Profiles,MAP=window.AcademyMap,M=window.Mastery,DAY=86400000;
const MISSES=3,QUIET=14;
const read=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
/* A world's save for one player: its own key once the world has moved to profiles, or (for the first player only) the old
   shared key of a world not opened since then. */
function save(w,id,k,d){if(P.isAdopted(w.prefix))return read(w.prefix+id+'.'+k,d);
  const first=P.list()[0];return first&&first.id===id?read(w.prefix+k,d):d}

/* ---------- School grade: the one the Measure Lab keeps ({g, y}); it moves up each September 1 ---------- */
const GRADES=[[-2,'Preschool'],[-1,'Pre-K'],[0,'Kindergarten'],...[1,2,3,4,5,6].map(g=>[g,'Grade '+g])];
const gradeName=g=>(GRADES.find(x=>x[0]===g)||[,''])[1];
const schoolYear=(d=new Date())=>d.getMonth()>=8?d.getFullYear():d.getFullYear()-1;
function grade(id){const s=read('meas-'+id+'.grade',null);if(!s||typeof s.g!=='number')return null;const y=typeof s.y==='number'?s.y:schoolYear();
  return Math.max(-2,Math.min(6,s.g+Math.max(0,schoolYear()-y)))}
function setGrade(id,g){try{localStorage.setItem('meas-'+id+'.grade',JSON.stringify(g==null?null:{g,y:schoolYear()}))}catch(e){}}
const short=g=>g===0?'K':gradeName(g);
const range=([a,b])=>a===b?gradeName(a):a>=1?`Grades ${a} to ${b}`:`${short(a)} to ${short(b)}`;

/* ---------- Dates ---------- */
const midnight=t=>{const d=new Date(t);return new Date(d.getFullYear(),d.getMonth(),d.getDate())};
const daysAgo=t=>Math.round((midnight(Date.now())-midnight(t))/DAY);
function when(t){if(!t)return'';const g=daysAgo(t),d=new Date(t);
  return g<=0?'today':g===1?'yesterday':g<7?`${g} days ago`:'on '+d.toLocaleDateString(undefined,{month:'short',day:'numeric',year:d.getFullYear()===new Date().getFullYear()?undefined:'numeric'})}
const spent=m=>m<60?`${m} min`:`${Math.floor(m/60)} hr${m%60?` ${m%60} min`:''}`;
const times=n=>n===1?'once':n===2?'twice':n+' times';
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;

/* The Hands-on Lab keeps its mini-games' best stars by name; its levels are those games in order */
const LABGAMES=['groups','line','tens','bars','array','scale','coins'];
/* Rooms with levels that open only after another room's first star, and rooms that need something in the house */
const NEEDS={'writing-workshop/sentence/':'writing-workshop/trace/','writing-workshop/fixit/':'writing-workshop/sentence/','writing-workshop/story/':'writing-workshop/fixit/',
  'measure-lab/clock/':'measure-lab/compare/','measure-lab/ruler/':'measure-lab/compare/'},EXTRA=new Set(['music-studio/play/','music-studio/sing/']);

/* One room, level by level */
function roomOf(x,id,misses,tokens,won,stickerTimes){const r=x.room,names=(window.LEVELS||{})[r.path]||[];
  const lab=r.path==='math-arcade/lab/'?obj(save(x.world,id,'lab',{})).games||{}:null;
  const levels=names.map(L=>{const stars=lab?+((lab[LABGAMES[+L.k-1]]||{}).best)||0:x.stars[L.k]||0;
    const miss=(L.s||[]).map(s=>({id:s,n:+misses[s]||0,name:(MAP.skill(s,x.world.id).name||'')})).filter(m=>m.n>0).sort((a,b)=>b.n-a.n);
    const mastered=x.got.has(L.k)||stars>=3,practised=!!(L.t&&L.t in tokens);
    const state=mastered?'mastered':stars===2?'progressing':stars||practised||miss.length?'started':'new';
    const t=mastered?((won[r.path]||{})[L.k]||(stickerTimes[r.path]||{})[L.k]||0):0;
    return{key:L.k,name:L.n,token:L.t,grade:L.g,stars,practised,miss,state,when:t,href:`${r.path}index.html${lab?`#game-${LABGAMES[+L.k-1]}`:`#${L.k}`}`}});
  const done=levels.filter(l=>l.state==='mastered').length,progressing=levels.filter(l=>l.state==='progressing').length,started=levels.filter(l=>l.state==='started').length;
  return{room:r,world:x.world,levels,total:levels.length,done,progressing,started,played:x.played,tried:!!(x.played||done||progressing||started)}}

function child(id){const p=P.list().find(q=>q.id===id);if(!p)return null;const name=P.label(p),g=grade(id);
  const won=P.wonMap?P.wonMap(id):{},days=P.daysMap?P.daysMap(id):{since:'',d:{}},clock=P.timeMap?P.timeMap(id):{since:'',d:{}},stk=obj(read('burrow-'+id+'.stickers',{})).got||{},ST=(window.Burrow||{}).STICKERS||{},stickerTimes={};
  for(const[s,t]of Object.entries(stk))if(ST[s]&&ST[s].room){const r=stickerTimes[ST[s].room]=stickerTimes[ST[s].room]||{};r[String(ST[s].level!=null?ST[s].level:s)]=+t||0}
  const cache={},saves=w=>cache[w.id]=cache[w.id]||{stars:+save(w,id,'stars',0)||0,miss:obj(save(w,id,'miss',{})),tokens:obj(save(w,id,'tokens',{})),learned:obj(save(w,id,'learned',{}))};
  const rooms=M.all(id).map(x=>{const s=saves(x.world);return roomOf(x,id,s.miss,s.tokens,won,stickerTimes)});
  /* the Training Arena has skills, not levels: which ones were learned there */
  const arena=rooms.find(r=>r.room.path==='math-arcade/arena/');
  if(arena){const s=saves(arena.world);arena.skills=Object.keys(s.learned).map(k=>MAP.skill(k,'arcade')).filter(k=>k.room===arena.room&&k.name).map(k=>k.name);if(arena.skills.length)arena.tried=true}
  const worlds=MAP.WORLDS.map(w=>{const rs=rooms.filter(r=>r.world===w),S=saves(w);
    return{w,rooms:rs,stars:S.stars,total:rs.reduce((a,r)=>a+r.total,0),done:rs.reduce((a,r)=>a+r.done,0),progressing:rs.reduce((a,r)=>a+r.progressing,0),started:rs.reduce((a,r)=>a+r.started,0),
      last:Math.max(0,...rs.map(r=>r.played)),tried:rs.some(r=>r.tried)||S.stars>0}});
  const all=rooms.flatMap(r=>r.levels.map(l=>({r,l}))),mastered=all.filter(x=>x.l.state==='mastered');
  const latest=mastered.filter(x=>x.l.when).sort((a,b)=>b.l.when-a.l.when),masteredWeek=latest.filter(x=>daysAgo(x.l.when)<7);
  const lastRoom=rooms.filter(r=>r.played).sort((a,b)=>b.played-a.played)[0]||null,/* a day with a full minute in rooms counts too: a child can work in a room without saving anything. Opening one and leaving doesn't. */
    clockDay=Object.keys(clock.d).filter(k=>Object.values(obj(clock.d[k])).reduce((a,s)=>a+(+s||0),0)>=60).sort().pop(),last=Math.max(lastRoom?lastRoom.played:0,clockDay?+new Date(clockDay+'T00:00:00'):0);

  /* ---------- The last seven days ---------- */
  const now=Date.now(),week=Array.from({length:7},(_,i)=>{const t=midnight(now);t.setDate(t.getDate()-(6-i));const key=P.dayOf(t),set=new Set((days.d[key]||[]));
    rooms.forEach(r=>{if(r.played&&P.dayOf(r.played)===key)set.add(r.room.path);r.levels.forEach(l=>{if(l.when&&P.dayOf(l.when)===key)set.add(r.room.path)})});
    const secs=Object.values(obj(clock.d[key])).reduce((a,s)=>a+(+s||0),0),mins=secs>=60?Math.round(secs/60):0;
    return{t:+t,key,rooms:[...set].map(x=>MAP.roomAt(x)).filter(Boolean),mins,played:set.size>0||mins>0,known:!!days.since&&key>=days.since}});
  const daysPlayed=week.filter(d=>d.played).length,weekKnown=week.every(d=>d.known),minsWeek=week.reduce((a,d)=>a+d.mins,0),minsKnown=week.every(d=>d.mins||!d.played||(clock.since&&d.key>=clock.since));

  /* ---------- More practice ---------- */
  const practise=[];
  /* a skill's name inside a sentence: "The “d” sound" → "the “d” sound", but "Alberta" stays */
  const low=t=>/^(The|A|An|Words|Which|What|Why|How|[A-Z][a-z]+ing)\b/.test(t)?t.charAt(0).toLowerCase()+t.slice(1):t;
  const missed=(n,ms)=>`Missed ${times(n)}${ms.length?`, mostly ${ms.slice(0,2).map(m=>low(m.name)).join(' and ')}`:''}.`;
  for(const r of rooms){
    for(const l of r.levels){if(l.state==='mastered')continue;const big=l.miss.filter(m=>m.n>=MISSES),n=l.miss.reduce((a,m)=>a+m.n,0),hard=l.stars===1;
      if(!big.length&&!hard)continue;
      const one=((window.LEVELS[r.room.path]||[]).find(L=>L.k===l.key)||{s:[]}).s;   // a level with one skill needs no "mostly"
      const why=[big.length?missed(n,one&&one.length>1?big:[]):'',hard?'1 of 3 stars in the game.':''].filter(Boolean).join(' ');
      practise.push({r,l,title:l.name,why,href:l.href,weight:n+(hard?3:0)})}
    /* skills with no level of their own: a room's mixed skills, and the Training Arena's */
    if(r.total&&r.done===r.total)continue;const own=new Set(r.levels.flatMap(l=>((window.LEVELS[r.room.path]||[]).find(L=>L.k===l.key)||{}).s||[]));
    for(const[s,n]of Object.entries(saves(r.world).miss)){if(!(+n>=MISSES)||own.has(s))continue;const k=MAP.skill(s,r.world.id);if(k.room!==r.room||!k.name)continue;
      practise.push({r,l:null,title:k.name,why:missed(+n,[]),href:r.room.path+'index.html'+(r.room.path==='math-arcade/arena/'?'#'+s:''),weight:+n})}}
  practise.sort((a,b)=>b.weight-a.weight||b.r.played-a.r.played);

  /* ---------- Try next ---------- */
  const flagged=new Set(practise.map(x=>x.l||x.r)),next=[];
  const open=r=>{const need=NEEDS[r.room.path];if(!need)return true;if(r.world.id==='meas'&&g!=null&&g>=1)return true;const n=rooms.find(x=>x.room.path===need);
    return r.world.id==='meas'?n.done===n.total:n.levels.some(l=>l.stars>0)};
  const on=rooms.filter(r=>r.total&&r.tried).sort((a,b)=>b.played-a.played||b.done-a.done).map(r=>{const i=r.levels.findIndex(l=>l.state!=='mastered');if(i<0)return null;
    const l=r.levels[i],before=r.levels[i-1];if(flagged.has(l))return null;
    /* in these worlds a level opens once the one before it has been practised, and a game can be won without that */
    if(before&&['code','phys','bio','chem'].includes(r.world.id)&&!save(r.world,id,'unlock',false)&&!obj(save(r.world,id,String(before.token).split('.')[1]+'-done',{}))[before.key])
      return{r,l:before,title:before.name,why:`Do the practice round here to open “${l.name}”.`,href:before.href+'-practice',ahead:false};
    const why=l.state==='progressing'?'2 of 3 stars. A 3-star game masters it.':before?`${name} mastered “${before.name}”. This is the next level.`:
      l.state==='started'?`${name} has started this level. The game is next.`:`${name} opened this room but hasn’t finished a level yet.`;
    const above=g!=null&&l.grade!=null&&l.grade>g;return{r,l,title:l.name,why:why+(above?` It’s a ${gradeName(l.grade)} level.`:''),href:l.href,ahead:g!=null&&l.grade!=null&&l.grade>g+1}}).filter(Boolean)
    .sort((a,b)=>a.ahead-b.ahead);
  /* With no grade set, go by the room played last */
  const about=g!=null?[g,g]:lastRoom?lastRoom.room.grades:null,fits=r=>!about||!r.room.grades||(r.room.grades[0]<=about[1]&&r.room.grades[1]>=about[0]);
  /* the room whose grades sit closest around the child's */
  const near=(r,at)=>r.room.grades?Math.abs((r.room.grades[0]+r.room.grades[1])/2-at):9,at=g!=null?g:about?(about[0]+about[1])/2:-1;
  const fresh=rooms.filter(r=>r.total&&!r.tried&&!EXTRA.has(r.room.path)&&fits(r)&&open(r)).sort((a,b)=>near(a,at)-near(b,at)),newWorld=fresh.filter(r=>!worlds.find(w=>w.w===r.world).tried);
  const brief=r=>r.room.skill.split(/[:(]/)[0].trim();
  const start=r=>{const l=(g!=null&&r.levels.find(l=>l.grade===g&&r.world.id==='meas'))||r.levels[0];
    return{r,l,fresh:true,title:r.room.name,why:`${brief(r)}. Not tried yet. For ${range(r.room.grades)}.`,href:r.room.path+'index.html'}};
  const tried=rooms.some(r=>r.tried)||worlds.some(w=>w.tried);
  if(!tried){/* brand new: reading, math and one more, at the grade if it's set, else rooms that start at the beginning */
    const ok=rooms.filter(r=>r.total&&!EXTRA.has(r.room.path)&&r.room.grades&&r.room.grades[0]<=at&&r.room.grades[1]>=at&&open(r)),used=new Set();
    for(const set of[['reading','write'],['arcade','meas'],['sci','phys','geo','code','music']]){const r=ok.filter(r=>set.includes(r.world.id)&&!used.has(r)).sort((a,b)=>set.indexOf(a.world.id)-set.indexOf(b.world.id)||near(a,at)-near(b,at))[0];
      if(r){used.add(r);next.push({...start(r),why:`${brief(r)}. For ${range(r.room.grades)}.`})}}}
  else{next.push(...on.slice(0,practise.length?1:2));const f=newWorld[0]||fresh[0];if(f)next.push(start(f));if(next.length<2)next.push(...on.slice(next.filter(x=>!x.fresh).length).slice(0,2-next.length))}

  /* ---------- Something to do together (shared/together.js), away from the screen ----------
     For what needs practice first, then levels they've started, then what they mastered last (nothing they haven't met yet); for a new child, their first rooms. */
  const T=window.TOGETHER||{},together=[],offer=(room,k,about)=>{const t=(T[room.path]||{})[k];
    if(t&&!together.some(x=>x.about===about))together.push({text:t.replace(/\{n\}/g,()=>name),about,room})};
  practise.forEach(x=>offer(x.r.room,x.l?x.l.key:(x.href.split('#')[1]||''),x.title));
  if(tried)on.filter(x=>x.l.state!=='new').forEach(x=>offer(x.r.room,x.l.key,x.l.name));else next.forEach(x=>offer(x.r.room,x.l.key,x.title));
  latest.forEach(x=>offer(x.r.room,x.l.key,x.l.name));if(!together.length)mastered.slice(-3).forEach(x=>offer(x.r.room,x.l.key,x.l.name));
  together.splice(5);

  /* ---------- The headline ---------- */
  const sinceLast=last?daysAgo(last):null;let mood,headline;
  if(!tried){mood='new';headline=`${name} hasn’t played yet`}
  else if(sinceLast!=null&&sinceLast>QUIET){mood='quiet';headline=`${name} last played ${when(last)}`}
  else if(practise.length&&!masteredWeek.length&&mastered.length<all.length&&practise.length>=2){mood='stuck';headline=`${practise.length===2?'Two':practise.length===3?'Three':'A few'} things are tricky right now`}
  else if(practise.length){mood='mixed';headline=masteredWeek.length||mastered.length?`Going well, with ${practise.length===1?'one thing':practise.length+' things'} to practise`:'Getting started, with something to practise'}
  else if(!mastered.length){mood='start';headline=`${name} is just getting started`}
  else{mood='well';headline='Going well'}
  const bits=[];
  if(tried){if(sinceLast!=null&&sinceLast<7)bits.push(weekKnown?`Played on ${daysPlayed} of the last 7 days`:`Last played ${when(last)}`);else if(sinceLast!=null&&mood!=='quiet')bits.push(`Last played ${when(last)}`);
    bits.push(mastered.length?`${plural(mastered.length,'level')} mastered so far${masteredWeek.length?`, ${masteredWeek.length===mastered.length?'all':masteredWeek.length} this week`:''}`:'No levels mastered yet')}
  const line=bits.length?bits.join('. ')+'.':g==null?`Set ${name}’s grade to get suggestions that fit, or let ${name} choose a building in the town.`:`Start with a room below, or let ${name} choose a building in the town.`;
  return{id,p,name,grade:g,tried,mood,headline,line,week,weekKnown,minsWeek,minsKnown,together,since:days.since,daysPlayed,last,lastRoom,levels:all.length,mastered,masteredWeek,latest,practise,next,rooms,worlds,stars:worlds.reduce((a,w)=>a+w.stars,0)}}
return{child,grade,setGrade,gradeName,GRADES,range,when,spent}})();

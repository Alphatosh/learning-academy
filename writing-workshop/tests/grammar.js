/* The small English grammar and word lists shared by the Writing Workshop answer-key checks
   (tests/sentencekeys.js for 🧩 Sentence Builder, tests/fixitkeys.js for 🔧 Punctuation Fix-It).

   Part 1 is the Sentence Builder grammar: it reads a list of words (and an end mark) and says whether it is a
   sensible sentence of the shapes the levels use (who + doing, is/can, describing words, where words, asking
   sentences, and/but joins, "and" lists) with simple sense rules (only animals and people nap or run, only a dog
   yaps, a thing can only be IN something bigger that holds things...). setSem(false) turns the sense rules off.

   Part 2 adds what Punctuation Fix-It needs: commas as their own tokens (lists of three: "a cat, a dog and a pig"),
   shouts ("Look out!", "Wow, a big fox!"), short forms (can't, don't, isn't, it's, I'm), names of people and
   places, and talking in quotation marks (Sam said, "I can run."). correct(text) says whether a whole written
   sentence, with its capitals and punctuation, is right. The extra words never appear in Sentence Builder's tiles,
   so they don't change what that check finds.

   Part 3 adds 📖 Make Your Own Story's sentences: the past-tense story words (was, lived, lost, felt, came...),
   story openers (Once there was..., One day, ..., Then, Now, At last, ...), the heroes' names and the story nouns
   and describing words, each with simple sense rules (only an animal can feel sad, only a kite can be lost here,
   up goes with a tree, under with a log or a bush). Every story word is new to the grammar's verbs, so nothing
   Sentence Builder or Fix-It uses can be read by Part 3. */
const W=require('../shared/writing.js'),SB=W.SENTENCE;
const isCap=SB.isCap;

/* ---------- word lists (plans/writing-workshop-plan.md §4 and §5) ---------- */
const SHORT='cat dog pig bug hen fox duck frog bus cup bed mud den hat tub sun box van jam big red wet hot sad leg '+
  'nap dig hop sit run swim yap peck set sing';
const DOLCH=('a and away big blue can come down find for funny go help here I in is it jump little look make me my not one '+
  'play red run said see the three to two up we where yellow you all am are at ate be black brown but came did do eat four '+
  'get good have he into like must new no now on our out please pretty ran ride saw say she so soon that there they this '+
  'too under want was well went what white who will with yes').split(' ');
const NAMES=['Sam','Pam'];                                   /* Sentence Builder */
const FIX_NAMES=['Sam','Pam','Ben','Meg','Kim','Jen'];       /* people: none is also an ordinary word (no Rose, Bill, Pat) */
const PLACES=['Ontario','Regina','Manitoba','Spain','Rome'];       /* places: none is also an ordinary word */
const SHOUTS=['ouch','wow','oh','yay','hooray','stop','asked'];   /* shout words, plus "asked" for talking */
/* short forms: what they stand for (the first word keeps the capital) */
const SHORTFORM={"can't":['can'],"don't":['do'],"isn't":['is'],"it's":['it','is'],"i'm":['I','am']};
const LIST=new Set([...SHORT.split(' '),...DOLCH.map(w=>w.toLowerCase()),...NAMES.map(w=>w.toLowerCase())]);
const onList=w=>{w=w.toLowerCase();return LIST.has(w)||(/s$/.test(w)&&LIST.has(w.slice(0,-1)))||(/es$/.test(w)&&LIST.has(w.slice(0,-2)))};
const FIX_LIST=new Set([...LIST,...FIX_NAMES.map(w=>w.toLowerCase()),...PLACES.map(w=>w.toLowerCase()),...SHOUTS]);
const onFixList=w=>{w=w.toLowerCase();if(SHORTFORM[w])return true;return FIX_LIST.has(w)||(/s$/.test(w)&&FIX_LIST.has(w.slice(0,-1)))||(/es$/.test(w)&&FIX_LIST.has(w.slice(0,-2)))};

/* ---------- lexicon ---------- */
/* nouns: k = kind (animal, person, thing, place, vehicle, sky, food, any), size 1 (bug) to 9 (sun),
   box = things can be IN it, bird = for peck/sing */
const LEX={};const add=(ws,e)=>ws.split(' ').forEach(w=>LEX[w]={w,...e});
const N=(k,size,o={})=>({c:'n',k,size,...o});
add('cat dog pig fox',N('animal',3));add('hen duck',N('animal',3,{bird:1}));add('bug',N('animal',1));add('frog',N('animal',2));
add('bed',N('thing',5,{box:1}));add('cup',N('thing',2,{box:1}));add('hat',N('thing',2,{box:1}));add('box',N('thing',3,{box:1}));
add('tub',N('thing',4,{box:1}));add('bus van',N('vehicle',6,{box:1}));add('den',N('place',5,{box:1}));add('sun',N('sky',9));
add('jam cake pie',N('food',1,{bare:1}));add('mud',N('place',5,{box:1,bare:1}));   /* jam, cake, mud need no "the" */
add('leg',N('thing',1));
add('the a',{c:'det'});
add('i',{c:'pro',agr:'non',k:'person',size:4,cap:1});add('you we',{c:'pro',agr:'non',k:'person',size:4});
add('he she',{c:'pro',agr:'3sg',k:'person',size:4});add('it',{c:'pro',agr:'3sg',k:'any',size:1});
add('sam pam',{c:'name',agr:'3sg',k:'person',size:4,cap:1});
/* Fix-It only (never in Sentence Builder's tiles) */
add('my its',{c:'det'});add('me',{c:'obj',k:'person',size:4});
add(FIX_NAMES.slice(2).join(' ').toLowerCase(),{c:'name',agr:'3sg',k:'person',size:4,cap:1});
add(PLACES.join(' ').toLowerCase(),{c:'name',agr:'3sg',k:'place',size:10,box:1,cap:1});
let SEM=true;   /* false = grammar only (used by --show) */
const setSem=b=>{SEM=b};
const anim=x=>x.k==='animal'||x.k==='person';
const A=(w,ok)=>LEX[w]={w,c:'adj',ok:x=>!SEM||x.k==='any'||ok(x)};
A('big',()=>true);A('little',()=>true);A('red',()=>true);A('hot',()=>true);A('wet',x=>x.k!=='sky');A('sad',anim);
const LOC=(w,ok)=>LEX[w]={w,c:'loc',ok:x=>!SEM||x.k==='any'||ok(x)};
LOC('up',x=>anim(x)||x.k==='sky');LOC('here',()=>true);
/* verbs: subj = who can do it; obj: undefined (none), 'opt' or 'req' */
const V=(base,subj,o={})=>{const e={c:'v',base,subj:x=>!SEM||x.k==='any'||subj(x),...o};LEX[base]={...e,s:0};
  LEX[base+(/[sxz]$|sh$|ch$|go$/.test(base)?'es':'s')]={...e,s:1}};
['nap','run','hop','dig','swim','jump','play'].forEach(v=>V(v,anim));V('sit',x=>x.k!=='sky');   /* things sit on things too */
V('yap',x=>x.head==='dog');V('peck',x=>!!x.bird);V('set',x=>x.k==='sky');V('sing',x=>x.k==='person'||!!x.bird);
V('go',x=>anim(x)||x.k==='vehicle');V('see',anim,{obj:'opt'});V('like',anim,{obj:'req'});
add('can',{c:'can'});add('is',{c:'is'});add('in on',{c:'prep'});add('and but',{c:'conj'});
/* Fix-It only */
add('do',{c:'can',agr:'non'});add('am',{c:'is',only:'i'});add('are',{c:'is',agr:'non'});add('to',{c:'prep'});
add('said',{c:'say'});add('asked',{c:'say',ask:1});
const L=w=>w==null?null:LEX[w.toLowerCase()]||null;

/* ---------- grammar ---------- */
/* a noun phrase: I / Sam / the (adj) (adj) noun, or a list joined with "and" (then plural):
   two things "X and Y" (no comma), three or more "X, Y and Z" (commas between, one before "and" allowed) */
const all=(np,f)=>np.members.every(m=>f(m));
const size=np=>Math.max(...np.members.map(m=>m.size));
function npSimple(t,i){const e=L(t[i]),out=[];if(!e)return out;
  if(e.c==='pro'||e.c==='name')out.push({end:i+1,np:{agr:e.agr,members:[{...e,head:t[i].toLowerCase()}]}});
  if(e.c==='n'&&e.bare)out.push({end:i+1,np:{agr:'3sg',members:[{...e,head:t[i].toLowerCase()}]}});
  if(e.c==='det'){let j=i+1;const adjs=[];while(L(t[j])&&L(t[j]).c==='adj'&&adjs.length<2){adjs.push(L(t[j]));j++}
    const nn=L(t[j]);if(nn&&nn.c==='n'){const m={...nn,head:t[j].toLowerCase()};if(adjs.every(a=>a.ok(m)))out.push({end:j+1,np:{agr:'3sg',members:[m]}})}}
  return out}
function NP(t,i){const out=npSimple(t,i);
  for(const r of out.slice())if((t[r.end]||'').toLowerCase()==='and')for(const r2 of npSimple(t,r.end+1))
    out.push({end:r2.end,np:{agr:'non',members:[...r.np.members,...r2.np.members]}});
  /* lists of three or more, with commas (Fix-It) */
  (function more(ends){for(const r of ends){if(t[r.end]!==',')continue;
    for(const r2 of npSimple(t,r.end+1)){const ms=[...r.np.members,...r2.np.members];
      let a=r2.end;if(t[a]===',')a++;   /* a comma before "and" is allowed too */
      if((t[a]||'').toLowerCase()==='and')for(const r3 of npSimple(t,a+1))out.push({end:r3.end,np:{agr:'non',members:[...ms,...r3.np.members]}});
      more([{end:r2.end,np:{members:ms}}])}}})(npSimple(t,i));
  return out}
/* in: the place holds things and is bigger. on: anything but the sky, on something no more than a little smaller
   (a cat can sit on a hat, but a bed can't be on a cat). to: to a place or a person (Fix-It). */
function ppOk(x,prep,y){if(!SEM)return true;if(y.members.length>1)return false;const Y=y.members[0];if(Y.k==='any')return true;
  if(x.members.some(m=>m.k==='sky'))return false;const sx=x.members.some(m=>m.k==='any')?1:size(x);
  if(prep==='to')return Y.k==='place'||Y.k==='person';
  return prep==='in'?!!Y.box&&Y.size>sx:Y.k!=='sky'&&Y.size>=sx-1}
function PP(t,i,x){const out=[];if(!(L(t[i])&&L(t[i]).c==='prep'))return out;
  for(const r of npSimple(t,i+1))if(ppOk(x,t[i].toLowerCase(),r.np))out.push(r.end);return out}
/* after a verb: an object (if it takes one), then a where-phrase or "up"/"here" */
function tails(t,j,subj,v){const starts=[];if(v.obj!=='req')starts.push(j);
  if(v.obj)for(const r of NP(t,j))starts.push(r.end);
  const ends=[];for(const s of starts){ends.push(s);ends.push(...PP(t,s,subj));const l=L(t[s]);if(l&&l.c==='loc'&&all(subj,l.ok))ends.push(s+1);
    /* a where word on its own at the end: "The bus can go in." "The duck swims on." */
    if(l&&l.c==='prep'&&t[s].toLowerCase()!=='to')ends.push(s+1)}
  return ends}
function pred(t,j,subj){const out=[],e=L(t[j]);if(!e)return out;
  if((e.c==='adj'||e.c==='loc')&&all(subj,e.ok))out.push(j+1);
  out.push(...PP(t,j,subj));
  if(subj.members.some(m=>m.k==='any'))for(const r of npSimple(t,j))out.push(r.end);   /* It is a cup. */
  return out}
const agrees=(e,subj)=>(!e.agr||e.agr===subj.agr)&&(!e.only||(subj.members.length===1&&subj.members[0].head===e.only));
function VP(t,i,subj){const e=L(t[i]),out=[];if(!e)return out;
  if(e.c==='v'&&(e.s?subj.agr==='3sg':subj.agr==='non')&&all(subj,e.subj))out.push(...tails(t,i+1,subj,e));
  if(e.c==='can'&&agrees(e,subj)){const v=L(t[i+1]);if(v&&v.c==='v'&&!v.s&&all(subj,v.subj))out.push(...tails(t,i+2,subj,v))}
  if(e.c==='is'&&(e.agr||e.only?agrees(e,subj):subj.agr==='3sg'))out.push(...pred(t,i+1,subj));
  return out}
function clause(t,i){const out=[];for(const r of NP(t,i))out.push(...VP(t,r.end,r.np));return out}
function statement(t,end){for(const e of clause(t,0)){if(e===end)return true;
    if(L(t[e])&&L(t[e]).c==='conj'&&clause(t,e+1).includes(end))return true}return false}
function question(t,end){const q=L(t[0]);if(!q)return false;
  if(q.c==='can')for(const r of NP(t,1)){const v=L(t[r.end]);if(agrees(q,r.np)&&v&&v.c==='v'&&!v.s&&all(r.np,v.subj)&&tails(t,r.end+1,r.np,v).includes(end))return true}
  if(q.c==='is'&&q.w==='is')for(const r of NP(t,1))if(r.np.agr==='3sg'&&pred(t,r.end,r.np).includes(end))return true;
  return false}
/* Sentence Builder: the whole thing: capital first (and nowhere else but I and names), a period after a telling
   sentence, a question mark after an asking one */
function sensible(t){if(!t.length||!isCap(t[0]))return false;
  for(let i=1;i<t.length-1;i++){const e=L(t[i]);if(isCap(t[i])&&!(e&&e.cap))return false;if(e&&e.cap&&!isCap(t[i]))return false}
  const m=t[t.length-1],body=t.slice(0,-1);if(body.some(w=>!L(w)))return false;
  return m==='.'?statement(body,body.length):m==='?'?question(body,body.length):false}
/* why a grammar-only order isn't sensible (for --show): the sense rules it breaks */
function whyNot(t){SEM=false;const g=sensible(t);SEM=true;return g?'breaks a sense rule':'not a sentence'}

/* ====================== Part 2: Punctuation Fix-It ====================== */
/* shouts: a shout word, then nothing, or a comma and who or what it's about: "Look out, Sam!" "Oh no, the cup!" */
const INTJ=[['look','out'],['help'],['ouch'],['wow'],['oh','no'],['yay'],['hooray'],['stop']];
function shout(t){const lw=t.map(w=>w.toLowerCase());
  for(const I of INTJ){if(I.some((w,k)=>lw[k]!==w))continue;let i=I.length;if(i===t.length)return true;
    if(t[i]!==',')continue;i++;if(lw[i]==='my'&&L(t[i+1])&&L(t[i+1]).c==='n'&&i+2===t.length)return true;
    if(npSimple(t,i).some(r=>r.end===t.length))return true}
  return false}
/* words that make a telling sentence a possible "!" too (a warning or a strong feeling). Fix-It's period and
   question-mark levels avoid them, so "." and "!" are never both right. */
const STRONG=new Set(['hot','sad','help','stop','look','wow','no','yes']);

/* A written word as it appears on screen, split into its parts: "I → ['"','I'], run." → ['run','.','"'],
   said, → ['said',','], can't stays whole. */
function split(word){const m=/^("?)(.*?)([.,?!]*)("?)$/.exec(word);const out=[];if(m[1])out.push('"');if(m[2])out.push(m[2]);
  for(const c of m[3])out.push(c);if(m[4])out.push('"');return out}
const fine=text=>text.trim().split(/\s+/).flatMap(split);
/* short forms → the words they stand for (keeping a capital on the first) */
function expand(ws){return ws.flatMap(w=>{const s=SHORTFORM[w.toLowerCase()];if(!s)return[w];
  return s.map((x,k)=>k?x:isCap(w)?x[0].toUpperCase()+x.slice(1):x.toLowerCase())})}
const MARK=/^[.?!]$/;
/* capitals: the first word (and the first word inside quotation marks), I, names and places; nothing else */
function capsOk(ws,first){for(let i=0;i<ws.length;i++){const w=ws[i];if(w===','||MARK.test(w)||w==='"')continue;const e=L(w);
    if(first.has(i)){if(!isCap(w))return false;continue}
    if(e&&e.cap){if(!isCap(w))return false;continue}
    if(isCap(w))return false}
  return true}
/* one plain sentence (words, commas and one end mark at the end) */
function plain(t){if(t.length<2)return false;const m=t[t.length-1],body=t.slice(0,-1);
  if(!MARK.test(m)||body.some(w=>MARK.test(w)||w==='"'))return false;
  if(story(body))return m==='.';   /* Part 3: Make Your Own Story's sentences are telling sentences */
  if(body.some(w=>w!==','&&!L(w)))return shout(body)&&m==='!'&&body.every(w=>w===','||L(w)||INTJ.flat().includes(w.toLowerCase()));
  if(shout(body))return m==='!';
  if(m==='?')return question(body,body.length);
  if(!statement(body,body.length))return false;
  return m==='.'||(m==='!'&&body.some(w=>STRONG.has(w.toLowerCase())))}
/* Is this whole written sentence right, capitals and punctuation included? */
function correct(text){let t;try{t=expand(fine(text))}catch(e){return false}
  if(!t.length)return false;
  if(!t.includes('"')){if(!capsOk(t,new Set([0])))return false;return plain(t)}
  /* talking: <who> said|asked , " <a sentence with its own end mark> " */
  const q1=t.indexOf('"'),q2=t.lastIndexOf('"');
  if(q1===q2||q2!==t.length-1||t.slice(q1+1,q2).includes('"'))return false;
  const who=t.slice(0,q1-2),verb=t[q1-2],comma=t[q1-1],inner=t.slice(q1+1,q2);
  if(comma!==','||!L(verb)||L(verb).c!=='say'||!who.length)return false;
  if(!capsOk(t,new Set([0,q1+1])))return false;
  if(!NP(who,0).some(r=>r.end===who.length&&r.np.members.every(anim)))return false;
  if(!plain(inner))return false;
  if(L(verb).ask&&inner[inner.length-1]!=='?')return false;
  return true}

/* ====================== Part 3: Make Your Own Story ====================== */
/* the heroes' names: capitals like other names (none is also an ordinary word) */
const STORY_NAMES=['Rafi','Lulu','Tobi','Nina','Bodo','Mimi'];
add(STORY_NAMES.join(' ').toLowerCase(),{c:'name',agr:'3sg',k:'animal',size:3,cap:1});
/* the story lexicon (kept apart from LEX: "nap" is a noun here, a verb in Sentence Builder) */
const S3={};const sadd=(ws,e)=>ws.split(' ').forEach(w=>S3[w]={w,...e});
sadd('fox frog turtle bunny bear hen bird owl',{c:'n',k:'animal'});
sadd(STORY_NAMES.join(' ').toLowerCase(),{c:'name',k:'animal'});
sadd('kite',{c:'n',k:'thing'});sadd('basket box bag jar',{c:'n',k:'thing',holds:1});
sadd('storm',{c:'n',k:'weather'});sadd('rainbow',{c:'n',k:'weather',out:1});
sadd('party nap',{c:'n',k:'event'});sadd('cake',{c:'n',k:'food',bare:1});
/* places: where an animal lives (home) or a spot something can be (spot), with the where words that fit */
const SP=(w,k,preps,o={})=>S3[w]={w,c:'n',k,preps:preps.split(' '),...o};
SP('woods','home','in',{pl:1});SP('sea','home','by');SP('farm','home','on');SP('hill','home','on');SP('town','home','in');SP('pond','home','by');
SP('tree','spot','up by');SP('grass','spot','in');SP('log','spot','under on');SP('rocks','spot','by on',{pl:1});SP('bush','spot','in under');
SP('roof','spot','on');SP('mud','spot','in');
/* describing words and what they can describe */
const SA=(ws,kinds,o={})=>ws.split(' ').forEach(w=>S3[w]={w,c:'adj',kinds:kinds.split(' '),...o});
SA('little big small','animal thing weather event home spot');SA('red blue new','thing');
SA('happy kind brave sad scared wise glad hungry safe','animal');SA('dark loud','weather');SA('cold wet','animal weather');
SA('fun long good short','event');SA('bright pretty','weather');SA('empty','thing',{holds:1});SA('stuck','animal',{where:1});
const fits=(a,x)=>a.kinds.includes(x.k)&&(!a.holds||x.holds);
const STORY_WORDS=new Set([...Object.keys(S3),...('once there was called lived one day lost looked for it up under by came felt '+
  'so very saw stuck then helped now had everyone sang danced played ate at last ran went walked home out smiled laughed').split(' ')]);
const lw=w=>(w||'').toLowerCase();
/* a story noun phrase: a name, everyone, it, or a/the + up to 2 describing words + a noun (cake needs no a/the) */
function snp(t,i){const out=[],e=S3[lw(t[i])];
  if(e&&e.c==='name')out.push({end:i+1,x:{k:'animal',name:1}});
  if(lw(t[i])==='everyone')out.push({end:i+1,x:{k:'animal',every:1}});
  if(lw(t[i])==='it')out.push({end:i+1,x:{k:'thing',it:1}});
  if(e&&e.c==='n'&&e.bare)out.push({end:i+1,x:e});
  const d=lw(t[i]);if(d==='a'||d==='the'){let j=i+1;const adjs=[];while(S3[lw(t[j])]&&S3[lw(t[j])].c==='adj'&&adjs.length<2){adjs.push(S3[lw(t[j])]);j++}
    const n=S3[lw(t[j])];if(n&&n.c==='n'&&!n.bare&&!(d==='a'&&n.pl)&&adjs.every(a=>fits(a,n)&&!a.where))out.push({end:j+1,x:n,det:d,adjs})}
  return out}
/* where: in|on|by|up|under + a place of the right sort that takes that word */
function spp(t,i,kind){const out=[],p=lw(t[i]);if(!['in','on','by','up','under'].includes(p))return out;
  for(const r of snp(t,i+1))if(r.x.k===kind&&r.x.preps&&r.x.preps.includes(p)&&r.det)out.push(r.end);return out}
const OBJ={lost:x=>x.k==='thing'&&!x.it,saw:x=>x.k==='animal'&&!x.every,had:x=>x.k==='event',helped:x=>x.k==='animal'&&!!x.name,ate:x=>x.k==='food'};
/* what comes after the subject x */
function svp(t,i,x){const out=[],v=lw(t[i]),animal=x.k==='animal'&&!x.it;
  if(v==='was'||v==='felt'){let j=i+1;if(['so','very'].includes(lw(t[j])))j++;const a=S3[lw(t[j])];
    if(a&&a.c==='adj'&&fits(a,x)&&(v==='was'||animal)&&!x.every){out.push(j+1);if(a.where)out.push(...spp(t,j+1,'spot'))}}
  if(v==='lived'&&animal&&!x.every)out.push(...spp(t,i+1,'home'));
  if(OBJ[v]&&animal)for(const r of snp(t,i+1))if(OBJ[v](r.x))out.push(r.end);
  if(v==='looked'&&animal&&lw(t[i+1])==='for'&&lw(t[i+2])==='it'){out.push(i+3);out.push(...spp(t,i+3,'spot'))}
  if(v==='came'&&x.k==='weather'){out.push(i+1);if(x.out&&lw(t[i+1])==='out')out.push(i+2)}
  if(['came','ran','went','walked'].includes(v)&&animal&&lw(t[i+1])==='home')out.push(i+2);
  if(['sang','danced','played','smiled','laughed'].includes(v)&&animal)out.push(i+1);
  return out}
const OPEN=[[],['then'],['then',','],['now'],['one','day',','],['at','last',',']];
/* a whole story sentence (words and commas, no end mark) */
function story(t){const n=t.length,l=t.map(lw);
  if(l[0]==='once'&&l[1]==='there'&&l[2]==='was')for(const r of snp(t,3))
    if(r.det==='a'&&r.x.k==='animal'&&!r.x.name&&l[r.end]==='called'&&S3[l[r.end+1]]&&S3[l[r.end+1]].c==='name'&&r.end+2===n)return true;
  for(const o of OPEN){if(o.some((w,k)=>l[k]!==w))continue;
    for(const r of snp(t,o.length)){if(r.x.it)continue;if(svp(t,r.end,r.x).includes(n))return true}}
  return false}

module.exports={SHORT,DOLCH,NAMES,FIX_NAMES,PLACES,SHORTFORM,LIST,onList,onFixList,LEX,L,setSem,
  NP,npSimple,statement,question,sensible,whyNot,shout,STRONG,split,fine,expand,correct,
  STORY_NAMES,S3,STORY_WORDS,story};

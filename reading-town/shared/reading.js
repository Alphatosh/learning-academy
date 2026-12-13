/* Reading Town content: letters, their sounds, picture words, question makers and explanations.
   Uses the shared core in academy.js. Skill IDs: read.letter.<l> (a missed letter), read.sounds.<level> (a finished practice). */
window.Reading=(()=>{
const A=Academy;

/* Pictures that have no exact emoji are drawn here. Drawings carry no letters, so they never give the answer away. */
const DRAW={
 igloo:'<svg viewBox="0 0 100 100"><path d="M8 82 H92" stroke="#7aa6cf" stroke-width="4" stroke-linecap="round"/><path d="M12 82 A38 38 0 0 1 88 82 Z" fill="#eef6ff" stroke="#6b93bb" stroke-width="3"/><path d="M17 66 H83 M24 52 H76 M36 41 H64 M30 66 V82 M70 66 V82 M44 52 V66 M58 52 V66 M50 41 V52 M37 52 V41" stroke="#9fbcd8" stroke-width="2.5" fill="none"/><path d="M38 82 V70 A12 12 0 0 1 62 70 V82 Z" fill="#2b3a4a"/></svg>',
 insect:'<svg viewBox="0 0 100 100"><g stroke="#2a2a2a" stroke-width="3" stroke-linecap="round" fill="none"><path d="M40 46 L22 36 M40 54 L20 56 M42 62 L26 76 M60 46 L78 36 M60 54 L80 56 M58 62 L74 76"/><path d="M45 22 Q40 10 32 8 M55 22 Q60 10 68 8"/></g><circle cx="50" cy="26" r="9" fill="#3b2f2f"/><ellipse cx="50" cy="45" rx="11" ry="10" fill="#4b8a3a"/><ellipse cx="50" cy="68" rx="15" ry="19" fill="#5fae47"/><path d="M50 50 V86" stroke="#2f6b25" stroke-width="2.5"/><circle cx="46" cy="25" r="2.2" fill="#fff"/><circle cx="54" cy="25" r="2.2" fill="#fff"/></svg>',
 inch:'<svg viewBox="0 0 100 100"><rect x="6" y="50" width="88" height="30" rx="4" fill="#ffd34d" stroke="#a07800" stroke-width="2.5"/><g stroke="#5a4300" stroke-width="2.5"><path d="M14 50 V70 M34 50 V62 M54 50 V70 M74 50 V62 M86 50 V70"/></g><path d="M14 36 H54" stroke="#7b4fd6" stroke-width="4"/><path d="M14 28 V44 M54 28 V44" stroke="#7b4fd6" stroke-width="4" stroke-linecap="round"/><path d="M22 30 L14 36 L22 42 M46 30 L54 36 L46 42" stroke="#7b4fd6" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 nest:'<svg viewBox="0 0 100 100"><ellipse cx="38" cy="54" rx="10" ry="12" fill="#8fd0f0"/><ellipse cx="54" cy="52" rx="10" ry="12" fill="#a8dcf5"/><ellipse cx="66" cy="56" rx="9" ry="11" fill="#8fd0f0"/><path d="M12 58 Q50 98 88 58 Z" fill="#9a6a3a"/><g stroke="#6b4422" stroke-width="3" fill="none" stroke-linecap="round"><path d="M12 58 Q50 70 88 58"/><path d="M18 68 Q50 82 82 68"/><path d="M28 80 Q50 88 72 80"/><path d="M10 60 L22 56 M78 56 L92 62 M30 62 L44 70 M56 70 L72 62"/></g></svg>',
 under:'<svg viewBox="0 0 100 100"><rect x="10" y="30" width="80" height="9" rx="3" fill="#9a6a3a"/><path d="M18 39 V88 M82 39 V88" stroke="#7a4f28" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="74" r="14" fill="#e8412c"/><path d="M38 70 Q50 64 62 70" stroke="#fff" stroke-width="3" fill="none"/><path d="M50 46 V56 M44 51 L50 57 L56 51" stroke="#7b4fd6" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 jellyfish:'<svg viewBox="0 0 100 100"><path d="M18 50 Q18 14 50 14 Q82 14 82 50 Q74 46 66 50 Q58 46 50 50 Q42 46 34 50 Q26 46 18 50Z" fill="#c69cff" stroke="#8a5ae0" stroke-width="2.5"/><g stroke="#a77ef0" stroke-width="4" fill="none" stroke-linecap="round"><path d="M28 52 Q22 66 30 78 Q36 88 28 94"/><path d="M42 52 Q36 68 44 80"/><path d="M58 52 Q64 68 56 82"/><path d="M72 52 Q78 66 70 78 Q64 88 72 94"/></g><circle cx="40" cy="34" r="3" fill="#3a2366"/><circle cx="60" cy="34" r="3" fill="#3a2366"/></svg>',
 quilt:'<svg viewBox="0 0 100 100"><g stroke="#fff" stroke-width="2"><rect x="12" y="14" width="25" height="24" fill="#e8412c"/><rect x="37" y="14" width="26" height="24" fill="#ffcf3d"/><rect x="63" y="14" width="25" height="24" fill="#1f6fc0"/><rect x="12" y="38" width="25" height="24" fill="#55a447"/><rect x="37" y="38" width="26" height="24" fill="#ff8fb1"/><rect x="63" y="38" width="25" height="24" fill="#e8412c"/><rect x="12" y="62" width="25" height="24" fill="#1f6fc0"/><rect x="37" y="62" width="26" height="24" fill="#55a447"/><rect x="63" y="62" width="25" height="24" fill="#ffcf3d"/></g><rect x="12" y="14" width="76" height="72" fill="none" stroke="#5a3ea8" stroke-width="3" stroke-dasharray="4 3"/></svg>',
 zigzag:'<svg viewBox="0 0 100 100"><path d="M8 70 L24 30 L40 70 L56 30 L72 70 L92 30" stroke="#7b4fd6" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'};

/* Letters. kind: stretch (can be held: sss), stop (can't: always given with a word), vowel (short sound only).
   say = what the computer voice is asked to say for the sound (only in the opt-in "sound" style);
   show = how the sound is written for kids; nm = the letter name for speech.
   words = picture words, checked against the accuracy rules in plans/reading-town-plan.md:
   - no word starting with a blend or digraph; short vowels only; hard c and g.
   - amb:1 = the picture could be named another way (cat/kitty, dog/puppy, gift/present, 0 read as "oh"), or young
     children may not know its name (❓, 🌋). It is only used in a question when the sound is on and the question is
     spoken aloud. Letters with no plain picture (j, v and qu) are left out of questions when the sound is off;
     their Learn cards still teach them.
   - x is taught as the "ks" sound at the END of a word, so its words start with other letters. */
const L=(l,kind,say,show,words)=>({l,U:l==='qu'?'Qu':l.toUpperCase(),nm:l==='qu'?'Q U':l.toUpperCase(),kind,say,show,ex:words[0].w,words});
const LETTERS={
 s:L('s','stretch','sss','sss',[{w:'sun',e:'☀️'},{w:'sock',e:'🧦'},{w:'seal',e:'🦭'}]),
 a:L('a','vowel','aa','a-a-a',[{w:'apple',e:'🍎'},{w:'ant',e:'🐜',amb:1},{w:'axe',e:'🪓',amb:1}]),
 t:L('t','stop','tuh','t-t-t',[{w:'tiger',e:'🐯'},{w:'tent',e:'⛺'},{w:'turtle',e:'🐢'}]),
 p:L('p','stop','puh','p-p-p',[{w:'pig',e:'🐷'},{w:'pizza',e:'🍕'},{w:'penguin',e:'🐧'}]),
 i:L('i','vowel','ih','i-i-i',[{w:'igloo',d:'igloo'},{w:'insect',d:'insect',amb:1},{w:'iguana',e:'🦎',amb:1}]),
 n:L('n','stretch','nnn','nnn',[{w:'nest',d:'nest',amb:1},{w:'nose',e:'👃'},{w:'nine',e:'9️⃣'}]),
 m:L('m','stretch','mmm','mmm',[{w:'moon',e:'🌙'},{w:'mouse',e:'🐭',amb:1},{w:'monkey',e:'🐒',amb:1}]),
 d:L('d','stop','duh','d-d-d',[{w:'duck',e:'🦆'},{w:'door',e:'🚪'},{w:'dog',e:'🐶',amb:1}]),
 g:L('g','stop','guh','g-g-g',[{w:'goat',e:'🐐'},{w:'guitar',e:'🎸'},{w:'gift',e:'🎁',amb:1}]),
 o:L('o','vowel','ah','o-o-o',[{w:'octopus',e:'🐙'},{w:'otter',e:'🦦',amb:1},{w:'olive',e:'🫒',amb:1}]),
 c:L('c','stop','kuh','c-c-c',[{w:'car',e:'🚗'},{w:'cow',e:'🐮'},{w:'cat',e:'🐱',amb:1}]),
 k:L('k','stop','kuh','k-k-k',[{w:'kite',e:'🪁'},{w:'key',e:'🔑'},{w:'kangaroo',e:'🦘'}]),
 e:L('e','vowel','eh','e-e-e',[{w:'egg',e:'🥚'},{w:'elephant',e:'🐘'},{w:'elf',e:'🧝',amb:1}]),
 u:L('u','vowel','uh','u-u-u',[{w:'umbrella',e:'☂️'},{w:'up',e:'⬆️',amb:1},{w:'under',d:'under',amb:1}]),
 r:L('r','stretch','rrr','rrr',[{w:'rocket',e:'🚀'},{w:'rainbow',e:'🌈'},{w:'robot',e:'🤖'}]),
 h:L('h','stop','huh','h-h-h',[{w:'hat',e:'🎩'},{w:'house',e:'🏠'},{w:'helicopter',e:'🚁'}]),
 b:L('b','stop','buh','b-b-b',[{w:'bee',e:'🐝'},{w:'bus',e:'🚌'},{w:'banana',e:'🍌'}]),
 f:L('f','stretch','fff','fff',[{w:'fish',e:'🐟'},{w:'fox',e:'🦊'},{w:'fire',e:'🔥'}]),
 l:L('l','stretch','lll','lll',[{w:'lion',e:'🦁'},{w:'lemon',e:'🍋'},{w:'leaf',e:'🍁'}]),
 j:L('j','stop','juh','j-j-j',[{w:'jellyfish',d:'jellyfish',amb:1},{w:'jeans',e:'👖',amb:1},{w:'juice',e:'🧃',amb:1}]),
 v:L('v','stretch','vvv','vvv',[{w:'volcano',e:'🌋',amb:1},{w:'violin',e:'🎻',amb:1},{w:'van',e:'🚐',amb:1}]),
 w:L('w','stop','wuh','w-w-w',[{w:'watermelon',e:'🍉'},{w:'worm',e:'🪱'},{w:'watch',e:'⌚',amb:1}]),
 x:L('x','stop','ks','ks',[{w:'fox',e:'🦊'},{w:'six',e:'6️⃣'},{w:'box',e:'📦',amb:1}]),
 y:L('y','stop','yuh','y-y-y',[{w:'yo-yo',e:'🪀'},{w:'yarn',e:'🧶',amb:1},{w:'yawn',e:'🥱',amb:1}]),
 z:L('z','stretch','zzz','zzz',[{w:'zebra',e:'🦓'},{w:'zero',e:'0️⃣',amb:1},{w:'zigzag',d:'zigzag',amb:1}]),
 qu:L('qu','stop','kwuh','kw',[{w:'question',e:'❓',amb:1},{w:'queen',e:'👸',amb:1},{w:'quilt',d:'quilt',amb:1}])};

const ORDER=['s','a','t','p','i','n','m','d','g','o','c','k','e','u','r','h','b','f','l','j','v','w','x','y','z','qu'];
const LEVELS=[
 {n:1,letters:ORDER.slice(0,6),built:true,note:'Lets kids build words early: sat, pin, tap, nap.'},
 {n:2,letters:ORDER.slice(6,12),built:true},
 {n:3,letters:ORDER.slice(12,19),built:true},
 {n:4,letters:ORDER.slice(19),built:true},
 {n:5,letters:ORDER,built:true,name:'Review garden',note:'All letters, mixed. Missed letters come up more often.'}];

/* Letters that make the same first sound never appear as choices together: c, k and qu all start with "k". */
const SAME=[['c','k','qu']];
const clash=(a,b)=>a===b||SAME.some(g=>g.includes(a)&&g.includes(b));
const startOf=o=>o.w.startsWith('qu')?'qu':o.w[0];
const isEnd=x=>x.l==='x';
const asIn=x=>isEnd(x)?'at the end of':'as in';

/* Speech style: 'sound' says the sound then a word ("sss, as in sun"); 'word' says only words.
   Default is 'word': on the first real phone test (Android, Nov 2026) 20 of 26 letter sounds came out wrong.
   Grown-ups can switch on the sound test page. */
const style=()=>A.get('read-soundstyle','word');
/* Use the spoken sound only if the grown-up chose that style and didn't mark this letter wrong on the sound check. */
const useSound=x=>style()==='sound'&&A.get('read-soundcheck',{})[x.l]!=='bad';
const cap=s=>s[0].toUpperCase()+s.slice(1);
const list=ws=>ws.slice(0,-1).join(', ')+' and '+ws[ws.length-1];
function soundLine(x,word){const w=word||x.ex;
  if(!useSound(x))return isEnd(x)?`${w}. ${w}. Listen to the end.`:`${w}. ${w}.`;
  if(isEnd(x))return`${x.say}, at the end of ${w}.`;
  return x.kind==='stretch'?`${x.say}. ${x.say}, as in ${w}.`:`${x.say}, as in ${w}.`}
function learnLine(x){const ws=list(x.words.map(o=>o.w));
  if(isEnd(x))return useSound(x)?`${x.nm}. ${x.nm} says ${x.say}, at the end of ${ws}.`:`${x.nm}. ${ws} end with this letter.`;
  return !useSound(x)?`${x.nm}. ${ws} start with this letter.`:`${x.nm}. ${x.nm} says ${x.say}, as in ${ws}.`}
function learnText(x){return`<b>${x.l}</b> says <b>${x.show}</b>, ${asIn(x)} ${list(x.words.map(o=>o.w))}.`}

/* A picture: emoji or drawing, with an aria-label. */
function pic(o,cls=''){return o.d?`<span class="pic ${cls}" role="img" aria-label="${o.w}">${DRAW[o.d]}</span>`:`<span class="pic emo ${cls}" role="img" aria-label="${o.w}">${o.e}</span>`}

/* Can this picture sit beside target letter t as a wrong choice? Not if it starts (or, for x, ends) with t's sound. */
function okDistractor(o,t,W){if(o.w===W.w)return false;
  if(clash(startOf(o),t))return false;
  if(t==='x'&&o.w.endsWith('x'))return false;
  return true}

/* Question types: hear (word or sound plays, tap the letter), pic (see a picture, tap its first letter),
   letter (see a letter, tap the picture that starts with it). x asks about the END of the word.
   With the sound off, hear becomes pic and two-name pictures are left out. */
function question({letters,type,n=3,last,focus=[]}){
  const on=A.soundOn();if(type==='hear'&&!on)type='pic';
  const usable=x=>LETTERS[x].words.filter(o=>on||!o.amb);
  /* With the sound off, only letters that have a plain picture can be asked about. */
  const targets=letters.filter(l=>usable(l).length),fo=focus.filter(l=>targets.includes(l));
  let id,tries=0;
  do{id=fo.length&&Math.random()<.5?A.pick(fo):A.pick(targets);tries++}while(id===last&&targets.length>1&&tries<20);
  const x=LETTERS[id],W=A.pick(usable(id)),end=isEnd(x),se=end?'ends':'starts';
  /* Wrong choices: no two letters (or pictures) that share a first sound, like c and k, ever appear together. */
  const pool=[];for(const o of A.shuffle(letters.slice()))if(!clash(o,id)&&!pool.some(p=>clash(p,o)))pool.push(o);
  const q={type,x,W,id,skill:'read.letter.'+id};
  if(type==='letter'){const picks=[];
    for(const o of pool){if(picks.length>=n-1)break;const c=usable(o).filter(w=>okDistractor(w,id,W)&&!picks.some(p=>p.w===w.w||clash(startOf(p),startOf(w))));if(c.length)picks.push(A.pick(c))}
    q.choices=A.shuffle([W,...picks]);q.ans=W.w;
    q.text=`Which picture ${end?'ends':'starts'} with ${useSound(x)?'this sound':'this letter'}?`;
    q.speak=(!useSound(x)?`Which picture ${se} with the letter ${x.nm}?`:`Which picture ${se} with ${x.say}?`)+' '+q.choices.map(o=>o.w).join(', ')+'?'}
  else{q.choices=A.shuffle([id,...pool.slice(0,n-1)]);q.ans=id;
    if(type==='hear'&&!useSound(x)){q.text=`Listen. Which letter does it ${end?'end':'start'} with?`;q.speak=`${W.w}. ${W.w}. Which letter does ${W.w} ${end?'end':'start'} with?`}
    else if(type==='hear'){q.text=end?'Listen. Which letter makes the sound at the end?':'Listen. Which letter makes this sound?';
      q.speak=soundLine(x,W.w)+(end?' Which letter makes the end sound?':' Which letter?')}
    else{q.text=`Which letter does this ${end?'end':'start'} with?`;q.speak=`Which letter does ${W.w} ${end?'end':'start'} with?`}}
  q.amb=!!(W.amb||(q.type==='letter'&&q.choices.some(o=>o.amb)));
  q.explain=`${cap(W.w)} ${se} with <b>${x.l}</b>. ${x.l} says <b>${x.show}</b>, ${asIn(x)} ${W.w}.`;
  q.explainSay=!useSound(x)?`${cap(W.w)} ${se} with the letter ${x.nm}.`:`${cap(W.w)} ${se} with ${x.nm}. ${x.nm} says ${x.say}, ${asIn(x)} ${W.w}.`;
  return q}

/* ===================== ⛵ Rhyme Harbor ===================== */
/* Rhymes are heard, so Rhyme Harbor only ever speaks whole words, never word parts like "uck".
   Each picture word has rime (the end that rhymes) and v (its vowel sound). Two words rhyme when their rimes match.
   alt = other names a child might give the picture, each with its rime; a picture with any alt is "two-name" (amb).
   Two-name pictures are used ONLY where every picture's name is written under it (Rookies, or sound off), because
   a child who calls 🐔 "chicken" would otherwise find no rhyme. Sprouts with sound on see plain pictures only, and
   each picture lights up as its name is spoken. Wrong choices never rhyme with, or share a vowel with, the rhyming
   pictures under ANY of their names. The answer-key check (tests/rhymekeys.js) tests all of this. */
Object.assign(DRAW,{
 rug:'<svg viewBox="0 0 100 100"><g stroke="#b07a3a" stroke-width="3" stroke-linecap="round"><path d="M14 30 V22 M22 30 V22 M30 30 V22 M38 30 V22 M46 30 V22 M54 30 V22 M62 30 V22 M70 30 V22 M78 30 V22 M86 30 V22 M14 70 V78 M22 70 V78 M30 70 V78 M38 70 V78 M46 70 V78 M54 70 V78 M62 70 V78 M70 70 V78 M78 70 V78 M86 70 V78"/></g><rect x="10" y="30" width="80" height="40" rx="4" fill="#e8412c"/><rect x="18" y="37" width="64" height="26" rx="3" fill="none" stroke="#ffcf3d" stroke-width="4"/><path d="M50 40 L60 50 L50 60 L40 50Z" fill="#1f6fc0"/></svg>',
 pan:'<svg viewBox="0 0 100 100"><ellipse cx="42" cy="56" rx="32" ry="16" fill="#3a3f47"/><ellipse cx="42" cy="52" rx="27" ry="11" fill="#5b626d"/><path d="M72 54 L96 46" stroke="#7a4f28" stroke-width="8" stroke-linecap="round"/><path d="M20 48 Q30 44 40 46" stroke="#9aa2ad" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>',
 fan:'<svg viewBox="0 0 100 100"><path d="M50 58 V84 M34 88 H66" stroke="#5b626d" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="40" r="30" fill="none" stroke="#9aa2ad" stroke-width="3"/><g fill="#3fa3ff"><path d="M50 40 Q44 18 54 14 Q62 22 50 40Z"/><path d="M50 40 Q72 38 74 48 Q64 56 50 40Z"/><path d="M50 40 Q38 58 28 52 Q30 42 50 40Z"/></g><circle cx="50" cy="40" r="5" fill="#26282e"/></svg>',
 wig:'<svg viewBox="0 0 100 100"><path d="M40 86 H60 M50 86 V70" stroke="#9aa2ad" stroke-width="6" stroke-linecap="round"/><ellipse cx="50" cy="52" rx="18" ry="20" fill="#f1d3b5"/><g fill="#ff9a2e"><circle cx="34" cy="36" r="11"/><circle cx="46" cy="28" r="11"/><circle cx="58" cy="28" r="11"/><circle cx="68" cy="38" r="11"/><circle cx="28" cy="50" r="10"/><circle cx="72" cy="52" r="10"/><circle cx="28" cy="64" r="9"/><circle cx="72" cy="66" r="9"/></g></svg>',
 mop:'<svg viewBox="0 0 100 100"><path d="M64 8 L44 64" stroke="#b07a3a" stroke-width="6" stroke-linecap="round"/><g stroke="#c9ced6" stroke-width="5" stroke-linecap="round"><path d="M44 64 L26 92 M44 64 L34 94 M44 64 L42 95 M44 64 L50 95 M44 64 L58 93 M44 64 L64 90"/></g><rect x="36" y="58" width="16" height="9" rx="3" fill="#1f6fc0" transform="rotate(20 44 62)"/></svg>',
 top:'<svg viewBox="0 0 100 100"><path d="M50 10 V26" stroke="#7a4f28" stroke-width="7" stroke-linecap="round"/><path d="M18 40 Q50 18 82 40 L50 90Z" fill="#e8412c"/><path d="M18 40 Q50 18 82 40 Q50 56 18 40Z" fill="#ffcf3d"/><path d="M30 56 L70 56 M38 70 L62 70" stroke="#fff" stroke-width="4"/></svg>'});
const RW=(w,pic,rime,v,o={})=>({w,...(pic.startsWith('d:')?{d:pic.slice(2)}:{e:pic}),rime,v,amb:o.alt?1:0,alt:o.alt||[]});
const FAMS={
 at:[RW('hat','🎩','at','a'),RW('bat','🦇','at','a'),RW('cat','🐱','at','a',{alt:[['kitty','itty'],['kitten','itten']]}),RW('rat','🐀','at','a',{alt:[['mouse','ouse']]})],
 uck:[RW('duck','🦆','uck','u'),RW('truck','🚚','uck','u'),RW('puck','🏒','uck','u',{alt:[['hockey','ockey'],['stick','ick']]})],
 an:[RW('pan','d:pan','an','a'),RW('fan','d:fan','an','a'),RW('van','🚐','an','a',{alt:[['bus','us']]}),RW('can','🥫','an','a',{alt:[['tin','in'],['soup','oup']]})],
 ig:[RW('pig','🐷','ig','i'),RW('wig','d:wig','ig','i',{alt:[['hair','air']]})],
 op:[RW('stop','🛑','op','o'),RW('mop','d:mop','op','o',{alt:[['broom','oom']]}),RW('top','d:top','op','o',{alt:[['cone','one'],['toy','oy']]})],
 en:[RW('ten','🔟','en','e'),RW('pen','🖊️','en','e'),RW('hen','🐔','en','e',{alt:[['chicken','icken']]})]};
/* Cargo that rhymes with nothing above, with different ends. bee is two-name (a child may say "bug"). */
const POOL=[RW('sun','☀️','un','u'),RW('fish','🐟','ish','i'),RW('moon','🌙','oon','oo'),RW('bee','🐝','ee','ee',{alt:[['bug','ug']]}),RW('car','🚗','ar','ar'),
 RW('cake','🎂','ake','ay'),RW('sock','🧦','ock','o'),RW('bell','🔔','ell','e'),RW('egg','🥚','eg','e'),RW('cow','🐮','ow','ow'),
 RW('kite','🪁','ite','eye'),RW('nose','👃','ose','oh'),RW('drum','🥁','um','u'),RW('ring','💍','ing','i')];
const RLEVELS=[
 {n:1,fams:['at'],types:['load']},{n:2,fams:['uck'],types:['load']},{n:3,fams:['an'],types:['load']},
 {n:4,fams:['ig','op','en'],types:['load']},
 {n:5,fams:['at','uck','an','ig','op','en'],types:['load','pair','odd'],name:'Mixed sea'}];
const names=o=>[[o.w,o.rime],...o.alt];
const vowelOf=r=>(r.match(/^[aeiouy]+/)||[r])[0];
const vowels=o=>[o.v,...o.alt.map(([,r])=>vowelOf(r))];
/* Do two pictures rhyme under any of their names? Same picture never counts. */
const rhymeAny=(a,b)=>a.w!==b.w&&names(a).some(([,r])=>names(b).some(([,s])=>r===s));
const shareName=(a,b)=>names(a).some(([x])=>names(b).some(([y])=>x===y));
const shareVowel=(a,b)=>vowels(a).some(x=>vowels(b).includes(x));
const rimeLabel=f=>'-'+f;
function famWords(f){return FAMS[f]}
function rhymeLearn(f){const ws=FAMS[f].map(o=>o.w);return{text:`${cap(list(ws))} rhyme. They all end with <b>${rimeLabel(f)}</b>.`,say:`${ws.join(', ')}. They rhyme! They all sound the same at the end.`}}
/* Pick k cargo pictures that, under every name, don't rhyme with the "keep" pictures or share their vowel,
   and don't rhyme or share a vowel with each other. */
function cargo(cands,keep,k){const out=[];
  for(const c of A.shuffle(cands.slice())){if(out.length>=k)break;
    const vs=[...keep,...out];
    if(vs.some(o=>o.w===c.w||shareName(o,c)||rhymeAny(o,c)||shareVowel(o,c)))continue;
    out.push(c)}
  return out}
/* plain: leave out two-name pictures (Sprouts with the sound on, where names aren't written). */
function rhymeQ({lv,type,n=3,last,plain=false}){
  const ok=o=>!plain||!o.amb,need=type==='odd'?n-1:2;
  let fs=lv.fams.filter(x=>FAMS[x].filter(ok).length>=need);if(!fs.length){plain=false;fs=lv.fams.filter(x=>FAMS[x].length>=need)}
  let f,tries=0;do{f=A.pick(fs);tries++}while(f===last&&fs.length>1&&tries<20);
  const fam=FAMS[f].filter(ok),others=[...POOL,...lv.fams.filter(x=>x!==f).flatMap(x=>FAMS[x])].filter(ok);
  const q={type,fam:f,skill:'read.rhyme.'+f,rime:rimeLabel(f),plain};
  if(type==='load'){const [T,Ans]=A.shuffle(fam.slice());const d=cargo(others,[T,Ans],n-1);
    Object.assign(q,{T,A:Ans,choices:A.shuffle([Ans,...d]),ans:Ans.w,text:'Which one rhymes with this?',ask:`Which one rhymes with ${T.w}?`});
    q.explain=`<b>${cap(Ans.w)}</b> rhymes with <b>${T.w}</b>. They both end with <b>${q.rime}</b>.`;
    q.explainSay=`${cap(Ans.w)} rhymes with ${T.w}. ${T.w}, ${Ans.w}.`}
  else if(type==='pair'){const P=A.shuffle(fam.slice()).slice(0,2),d=cargo(others,P,n-2);
    Object.assign(q,{P,choices:A.shuffle([...P,...d]),ans:P.map(o=>o.w).sort(),text:'Which two rhyme? Tap two.',ask:'Which two rhyme?'});
    q.explain=`<b>${cap(P[0].w)}</b> and <b>${P[1].w}</b> rhyme. They both end with <b>${q.rime}</b>.`;
    q.explainSay=`${cap(P[0].w)} and ${P[1].w} rhyme.`}
  else{const M=A.shuffle(fam.slice()).slice(0,n-1),[O]=cargo(others,M,1);
    Object.assign(q,{M,O,choices:A.shuffle([...M,O]),ans:O.w,text:"Which one doesn't rhyme?",ask:'Which one does not rhyme?'});
    q.explain=`<b>${cap(O.w)}</b> doesn't rhyme. ${cap(list(M.map(o=>o.w)))} ${M.length===2?'both':'all'} end with <b>${q.rime}</b>.`;
    q.explainSay=`${cap(O.w)} does not rhyme. ${M.map(o=>o.w).join(', ')} rhyme.`}
  q.speak=`${q.ask} ${q.choices.map(o=>o.w).join(', ')}.`;
  return q}

return{LETTERS,LEVELS,ORDER,DRAW,pic,question,soundLine,learnLine,learnText,style,useSound,cap,clash,startOf,
  rhyme:{FAMS,POOL,LEVELS:RLEVELS,question:rhymeQ,learn:rhymeLearn,rhymeAny,shareName,shareVowel,names,vowels,famWords,rimeLabel}};
})();

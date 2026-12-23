/* Reading Town content: letters, their sounds, picture words, question makers and explanations.
   Uses the shared core in academy.js. Skill IDs: read.letter.<l>, read.rhyme.<family>, read.build.<a|i|o|u|e|sh|ch|th|ck>,
   read.sight.<word>, read.story.<story> (missed); tokens read.sounds.<level>, read.wind.<level>, read.crane.<level>, read.fuel.<level>,
   read.mark.<book>. */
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

/* ===================== ⛵ Rhyme Harbour ===================== */
/* Rhymes are heard, so Rhyme Harbour only ever speaks whole words, never word parts like "uck".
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


/* ===================== 🧱 Builder's Yard ===================== */
/* Word building (blending). A picture is shown, its word is spoken (whole words only), and the child puts letter
   blocks in the slots. A digraph (sh, ch, th, ck) is ONE block, because it makes one sound.
   tiles = the blocks that build the word, in order. fam = the skill the word practises (its short vowel, or its
   digraph). hard:1 = a child may not know the picture's name, or could name it another way (🐛 bug or caterpillar,
   ☕ mug or cup, 🐔 hen or chicken, 🐀 rat or mouse): it is only used when the sound is on and the word is spoken. With the sound off only plain
   pictures are used, so ch (no plain picture) isn't asked about then; its Learn card still teaches it.
   Extra blocks never let the child build another real word (KNOWN) that the word's own blocks couldn't already
   make (so a few words, like rat, get one extra block where two were asked for), never sound like a block of the word (c, k and ck all say "k"), and are never one of its own letters.
   The answer-key check (tests/yardkeys.js) tests all of this. */
Object.assign(DRAW,{
 bib:'<svg viewBox="0 0 100 100"><path d="M36 14 Q50 30 64 14" stroke="#e8412c" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M30 18 Q22 20 24 32 Q20 60 30 80 Q50 92 70 80 Q80 60 76 32 Q78 20 70 18 Q64 36 50 36 Q36 36 30 18Z" fill="#8fd0f0" stroke="#3a7fb0" stroke-width="3"/><path d="M50 50 L54 58 L62 58 L56 63 L58 71 L50 66 L42 71 L44 63 L38 58 L46 58Z" fill="#ffcf3d"/></svg>',
 zip:'<svg viewBox="0 0 100 100"><rect x="30" y="6" width="40" height="88" rx="6" fill="#1f6fc0"/><g fill="#c9ced6"><rect x="40" y="10" width="10" height="5" rx="1"/><rect x="50" y="17" width="10" height="5" rx="1"/><rect x="40" y="24" width="10" height="5" rx="1"/><rect x="50" y="31" width="10" height="5" rx="1"/><rect x="40" y="38" width="10" height="5" rx="1"/></g><path d="M44 46 L56 46 L54 62 L46 62Z" fill="#9aa2ad" stroke="#5b626d" stroke-width="2"/><rect x="45" y="62" width="10" height="20" rx="4" fill="#5b626d"/><path d="M50 62 V94" stroke="#174f8a" stroke-width="3"/></svg>',
 pot:'<svg viewBox="0 0 100 100"><path d="M40 26 Q50 18 60 26" stroke="#3a3f47" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="18" y="30" width="64" height="8" rx="4" fill="#5b626d"/><path d="M22 38 H78 V76 Q78 86 68 86 H32 Q22 86 22 76Z" fill="#3a3f47"/><path d="M22 46 H10 M78 46 H90" stroke="#3a3f47" stroke-width="7" stroke-linecap="round"/><path d="M42 14 Q38 8 42 2 M58 14 Q54 8 58 2" stroke="#b8c0cc" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
 cup:'<svg viewBox="0 0 100 100"><ellipse cx="46" cy="84" rx="36" ry="7" fill="#c9ced6"/><path d="M20 36 H72 L66 76 Q64 82 58 82 H34 Q28 82 26 76Z" fill="#fff" stroke="#5b626d" stroke-width="3"/><path d="M71 44 Q86 44 84 58 Q82 70 68 68" stroke="#5b626d" stroke-width="5" fill="none"/><path d="M24 44 H70" stroke="#e8412c" stroke-width="5"/></svg>',
 net:'<svg viewBox="0 0 100 100"><path d="M70 50 L94 94" stroke="#b07a3a" stroke-width="7" stroke-linecap="round"/><ellipse cx="44" cy="34" rx="30" ry="22" fill="none" stroke="#5b626d" stroke-width="5"/><path d="M16 38 Q24 80 44 86 Q64 80 72 38" fill="rgba(143,208,240,.25)" stroke="#9aa2ad" stroke-width="2"/><g stroke="#9aa2ad" stroke-width="2" fill="none"><path d="M24 42 L60 84 M36 48 L66 72 M30 60 L52 84 M64 42 L28 84 M52 48 L22 72 M58 60 L36 84"/></g></svg>',
 chin:'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="46" rx="28" ry="34" fill="#f1d3b5" stroke="#c99f7a" stroke-width="2"/><path d="M22 34 Q24 8 50 10 Q76 8 78 34 Q66 20 50 22 Q34 20 22 34Z" fill="#7a4a1f"/><circle cx="40" cy="42" r="3.5" fill="#2b2b2b"/><circle cx="60" cy="42" r="3.5" fill="#2b2b2b"/><path d="M42 60 Q50 66 58 60" stroke="#b5544a" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="76" rx="11" ry="5" fill="#ffcf3d" opacity=".75"/><path d="M84 92 L62 80 M62 80 L72 78 M62 80 L68 88" stroke="#7b4fd6" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 chip:'<svg viewBox="0 0 100 100"><path d="M14 52 Q20 24 50 22 Q82 24 86 50 Q84 74 54 80 Q20 82 14 52Z" fill="#f4c542" stroke="#c48f12" stroke-width="3"/><g fill="#d9a21c"><circle cx="36" cy="44" r="3"/><circle cx="58" cy="38" r="2.5"/><circle cx="66" cy="60" r="3"/><circle cx="42" cy="64" r="2.5"/></g><path d="M24 52 Q50 40 76 54" stroke="#fff3c4" stroke-width="3" fill="none" opacity=".8"/></svg>',
 moth:'<svg viewBox="0 0 100 100"><g fill="#c8b89a" stroke="#8a7656" stroke-width="2.5"><path d="M48 46 Q20 14 10 34 Q8 54 46 56Z"/><path d="M52 46 Q80 14 90 34 Q92 54 54 56Z"/><path d="M47 56 Q22 62 24 80 Q36 86 48 62Z"/><path d="M53 56 Q78 62 76 80 Q64 86 52 62Z"/></g><ellipse cx="50" cy="56" rx="5" ry="20" fill="#6b5a3e"/><path d="M48 38 Q40 22 32 20 M52 38 Q60 22 68 20" stroke="#6b5a3e" stroke-width="2.5" fill="none" stroke-linecap="round"/><g fill="#8a7656"><circle cx="26" cy="36" r="4"/><circle cx="74" cy="36" r="4"/></g></svg>'});
const YW=(w,pic,tiles,fam,o={})=>({w,...(pic.startsWith('d:')?{d:pic.slice(2)}:{e:pic}),tiles,fam,hard:o.hard?1:0});
const sp=w=>w.split('');
const YARD=[
 YW('cat','🐱',sp('cat'),'a'),YW('hat','🎩',sp('hat'),'a'),YW('bat','🦇',sp('bat'),'a'),YW('van','🚐',sp('van'),'a',{hard:1}),
 YW('map','🗺️',sp('map'),'a'),YW('can','🥫',sp('can'),'a',{hard:1}),YW('rat','🐀',sp('rat'),'a',{hard:1}),YW('pan','d:pan',sp('pan'),'a'),
 YW('pig','🐷',sp('pig'),'i'),YW('pin','📌',sp('pin'),'i'),YW('six','6️⃣',sp('six'),'i'),YW('lip','👄',sp('lip'),'i',{hard:1}),
 YW('wig','d:wig',sp('wig'),'i',{hard:1}),YW('bib','d:bib',sp('bib'),'i',{hard:1}),YW('zip','d:zip',sp('zip'),'i',{hard:1}),
 YW('dog','🐶',sp('dog'),'o'),YW('fox','🦊',sp('fox'),'o'),YW('box','📦',sp('box'),'o'),YW('log','🪵',sp('log'),'o',{hard:1}),
 YW('mop','d:mop',sp('mop'),'o',{hard:1}),YW('pot','d:pot',sp('pot'),'o',{hard:1}),YW('top','d:top',sp('top'),'o',{hard:1}),
 YW('sun','☀️',sp('sun'),'u'),YW('bus','🚌',sp('bus'),'u'),YW('bug','🐛',sp('bug'),'u',{hard:1}),YW('cup','d:cup',sp('cup'),'u'),
 YW('nut','🌰',sp('nut'),'u',{hard:1}),YW('mug','☕',sp('mug'),'u',{hard:1}),YW('rug','d:rug',sp('rug'),'u',{hard:1}),
 YW('bed','🛏️',sp('bed'),'e'),YW('hen','🐔',sp('hen'),'e',{hard:1}),YW('net','d:net',sp('net'),'e',{hard:1}),YW('pen','🖊️',sp('pen'),'e'),
 YW('web','🕸️',sp('web'),'e'),YW('leg','🦵',sp('leg'),'e'),YW('ten','🔟',sp('ten'),'e'),
 YW('ship','🚢',['sh','i','p'],'sh',{hard:1}),YW('fish','🐟',['f','i','sh'],'sh'),YW('chip','d:chip',['ch','i','p'],'ch',{hard:1}),
 YW('chin','d:chin',['ch','i','n'],'ch',{hard:1}),YW('bath','🛁',['b','a','th'],'th'),YW('moth','d:moth',['m','o','th'],'th',{hard:1}),
 YW('duck','🦆',['d','u','ck'],'ck'),YW('sock','🧦',['s','o','ck'],'ck')];
const YFAMS={a:{label:'a',vowel:1},i:{label:'i',vowel:1},o:{label:'o',vowel:1},u:{label:'u',vowel:1},e:{label:'e',vowel:1},
 sh:{label:'sh',nm:'S H',ex:'shoe'},ch:{label:'ch',nm:'C H',ex:'cheese'},th:{label:'th',nm:'T H',ex:'thumb'},ck:{label:'ck',nm:'C K',ex:'rock',end:1}};
const YLEVELS=[{n:1,fams:['a']},{n:2,fams:['i']},{n:3,fams:['o']},{n:4,fams:['u']},{n:5,fams:['e']},
 {n:6,fams:['a','i','o','u','e'],name:'Mixed yard'},{n:7,fams:['sh','ch','th','ck'],name:'Digraph Yard'}];
/* Real words a child could build by mistake. Used to keep extra blocks from making a second real word. */
const KNOWN=new Set(('bad bag ban bat bed beg bet bib bid big bin bit bog bop bot bud bug bun bus but cab can cap cat cob cod cog cop cot cub cud cup cut '+
 'dab dad dam den dig dim din dip dog dot dub dud dug led lug sin sap fan fat fax fed fib fig fin fit fix fog fox fun fur gag gap gas gem get got gum gun gut '+
 'had ham has hat hem hen her hex hid him hip his hit hog hop hot hub hug hum hut jab jam jet jig job jog jot jug jut keg kid kin kit '+
 'lab lad lag lap leg let lid lip lit log lot mad man map mat men met mix mob mom mop mud mug mum nab nag nap net nip nod not nut '+
 'pad pal pan pat peg pen pet pig pin pit pod pop pot pub pug pun pup put rag ram ran rap rat red rib rid rig rim rip rob rod rot rub rug rum run rut '+
 'sad sag sat set sip sit six sob sod son sub sum sun tab tag tan tap tax ten tin tip top tot tub tug tux van vat vet wag wax web wed wet wig win wit '+
 'wok won yak yam yes yet yum zap zip zit and ant art arm act add elf end gel ink its tar ask ear eat egg ham kip '+
 'ship shop shot shut shed shin chip chin chop chat chap chum chug chit bath path math moth with thin than then that them this '+
 'duck sock rock back pack sack shock mock thud jack rack peck kick lick pick sick tick neck deck dock lock luck muck puck suck tuck '+
 'fish dish wish cash bash dash mash rash gush hush mush rush lush much rich such mesh hash gosh posh '+
 'kitty mouse bus car tin jar pot hog lips mouth hair pup puppy wood broom pan mug cup mat ant worm chicken boat crisp tub '+
 'acorn cap toy cone hat bird box ox fix mix wax six fox pox').split(' ').filter(Boolean));
const SOUND={c:'k',k:'k',ck:'k'};
const sameSound=(a,b)=>a===b||(SOUND[a]&&SOUND[a]===SOUND[b]);
const CONS='b c d f g h j k l m n p r s t v w z'.split(' '),VOWS='a e i o u'.split(' ');
/* Every real word (other than the target) that a set of blocks can build in n slots. */
function buildable(tiles,n){const out=new Set();
  const go=(left,acc)=>{if(acc.length===n){const s=acc.join('');if(KNOWN.has(s))out.add(s);return}
    left.forEach((t,i)=>go(left.filter((_,j)=>j!==i),[...acc,t]))};
  go(tiles,[]);return out}
/* Can block t sit beside word W as an extra? */
function okExtra(t,W,have){if(W.tiles.some(x=>sameSound(x,t)||x===t||x.includes(t)))return false;
  if(have.includes(t))return false;
  const before=buildable([...W.tiles,...have],W.tiles.length),after=buildable([...W.tiles,...have,t],W.tiles.length);
  for(const s of after)if(!before.has(s))return false;return true}
function yardWords(fams,plain){return YARD.filter(o=>fams.includes(o.fam)&&(!plain||!o.hard))}
/* extra = how many extra blocks (0, 1 or 2). plain = leave out pictures whose name must be heard (sound off). */
function yardQ({lv,extra=0,last,plain=false,focus=[]}){
  let ws=yardWords(lv.fams,plain);if(!ws.length)ws=yardWords(lv.fams,false);
  const fw=ws.filter(o=>focus.includes(o.fam));
  let W,tries=0;do{W=fw.length&&Math.random()<.5?A.pick(fw):A.pick(ws);tries++}while(W.w===last&&ws.length>1&&tries<20);
  const ex=[];for(const t of A.shuffle([...CONS,...VOWS,...(lv.n===7?['sh','ch','th','ck']:[])])){if(ex.length>=extra)break;if(okExtra(t,W,ex))ex.push(t)}
  const q={W,fam:W.fam,skill:'read.build.'+W.fam,slots:W.tiles.length,tiles:A.shuffle([...W.tiles,...ex]),extra:ex,
    text:'Build the word.',speak:`Build the word ${W.w}. ${W.w}.`};
  q.explain=`<b>${cap(W.w)}</b> is built ${W.tiles.map(t=>`<b>${t}</b>`).join(' · ')}.`;
  q.explainSay=`This is ${W.w}. ${W.w}.`;
  return q}
/* What tapping a block says. Words only by default (Reading Town decision): the letter's name and a word with it.
   A letter's own sound is used only if a grown-up chose "sound, then a word" and didn't mark it wrong. */
function tileSay(t){const x=LETTERS[t];
  if(x)return useSound(x)?`${x.say}. ${x.say}.`:isEnd(x)?`${x.nm}, at the end of ${x.ex}.`:`${x.nm}, as in ${x.ex}.`;
  const f=YFAMS[t];return f?`${f.nm}, ${f.end?'at the end of':'as in'} ${f.ex}.`:t}
/* What "Blend it" says for each block: the letter's sound when the grown-up chose that style, otherwise nothing
   (the block just lights up), because the computer voice says most single sounds wrongly. */
function tileSound(t){const x=LETTERS[t];return x&&useSound(x)?x.say:''}
function yardLearn(f){const ws=YARD.filter(o=>o.fam===f).map(o=>o.w),F=YFAMS[f];
  if(F.vowel){const x=LETTERS[f];return{text:`These words all have <b>${f}</b> in the middle. Here ${f} says <b>${x.show}</b>, as in ${x.ex}: ${list(ws)}.`,
    say:`${list(ws)}. They all have the letter ${x.nm} in the middle.`}}
  const a=f[0],b=f[1];
  return{text:`<b>${a}</b> and <b>${b}</b> together make one sound, <b>${f}</b>, so they go in one block. ${F.end?'It comes at the end':'Listen for it'}: ${list(ws)}.`,
    say:`${list(ws)}. The letters ${F.nm} make one sound together.`}}

/* ===================== 🏁 Sight-Word Speedway ===================== */
/* Very common words read on sight (plan §4). With the sound on, the word is spoken (alone, then in its short
   sentence) and the child taps it from 3 (Sprouts) or 4 (Rookies) written words. With the sound off, the word is
   shown and the child taps the SAME word among look-alikes, which still trains looking at every letter.
   say = a short original sentence that uses the word; it is shown and spoken in Learn and after each answer.
   look = look-alike words (some outside the lists) mixed in as wrong choices: was/saw, on/no, the/then.
   Rules (checked by tests/speedkeys.js):
   - a wrong choice never sounds like the word (to/two, will/well, and/an) and is never spoken with it (in its sentence or the prompt),
     so a child who taps a word they just heard in the sentence is never "right by accident";
   - every choice is different, and exactly one is the word.
   The plan's Set 3 lists "said" twice (it is already in Set 2), so Set 3 has 14 words. */
const SW=(w,say,look)=>({w,say,look:look.split(' ')});
const SIGHT={
 the:SW('the','Pet the cat.','then they he'),a:SW('a','Get a hat.','an at as'),I:SW('I','I can hop.','in it is'),
 is:SW('is','Dad is wet.','in it his'),it:SW('it','Hit it!','in is at'),in:SW('in','Hop in!','is it on'),
 to:SW('to','Run to Mom.','do go so'),and:SW('and','Cats and dogs ran.','hand sand land'),my:SW('my','Pat my dog.','me may by'),
 see:SW('see','See Sam run.','she seed bee'),go:SW('go','Go, go, go!','do got so'),we:SW('we','We ran.','me he wet'),
 can:SW('can','Pigs can dig.','car man cat'),up:SW('up','Get up!','us pup cup'),no:SW('no','Oh no!','on not so'),
 you:SW('you','Thank you!','your yes yell'),he:SW('he','He sat.','she the her'),she:SW('she','She ran.','he see shed'),
 me:SW('me','Hug me.','my we men'),like:SW('like','Cats like milk.','look lick bike'),look:SW('look','Look at Dad.','like book took'),
 said:SW('said','Mom said hi.','sand sail slid'),was:SW('was','Sam was sad.','saw as wax'),for:SW('for','Dad got gifts for Mom.','of from far'),
 of:SW('of','Pigs eat lots of mud.','if for on'),on:SW('on','Hop on!','no an one'),are:SW('are','Pigs are pink.','arm car ear'),
 yes:SW('yes','Yes, Mom!','you yet eyes'),do:SW('do','Do not run.','to go so'),here:SW('here','Sit here.','her there where'),
 they:SW('they','They ran.','the then them'),have:SW('have','Pigs have tails.','has hive gave'),come:SW('come','Come back!','came some cone'),
 play:SW('play','Pups play.','pay plan clay'),this:SW('this','Pet this cat.','that his the'),what:SW('what','What fun!','that want where'),
 where:SW('where','Where did Dad hide?','here there when'),little:SW('little','Little ducks swim.','lift lit title'),
 big:SW('big','Big dogs bark.','bag dig pig'),down:SW('down','Sit down.','town own dog'),went:SW('went','Sam went home.','want wet west'),
 will:SW('will','Mom will help.','wall with hill'),with:SW('with','Sit with Dad.','will wish this'),there:SW('there','Sit there.','three these where')};
const SETS={1:'the a I is it in to and my see go we can up no',2:'you he she me like look said was for of on are yes do here',
 3:'they have come play this what where little big down went will with there'};
const SLEVELS=[{n:1,words:SETS[1].split(' '),name:'Set 1'},{n:2,words:SETS[2].split(' '),name:'Set 2'},{n:3,words:SETS[3].split(' '),name:'Set 3'},
 {n:4,words:[1,2,3].flatMap(k=>SETS[k].split(' ')),name:'Grand Prix',mixed:1}];
/* Words that sound the same, or nearly the same in some accents. Never a target and a choice together. */
const ALIKE=[['to','two','too'],['for','four','fore'],['I','eye'],['no','know'],['here','hear'],['there','their'],['see','sea'],
 ['one','won'],['by','buy','bye'],['son','sun'],['and','an','end'],['will','well'],['then','than'],['where','wear','were'],['be','bee'],['are','our'],['said','sad']];
const soundsLike=(a,b)=>a.toLowerCase()===b.toLowerCase()||ALIKE.some(g=>g.includes(a)&&g.includes(b));
const wordsIn=s=>s.toLowerCase().match(/[a-z']+/g)||[];
/* What is spoken for a word: the word, its sentence, then the word again. */
const spoken=W=>`${W.w}. ${W.say} Find ${W.w}.`;
const inSay=(W,c)=>wordsIn(spoken(W)).includes(c.toLowerCase());
/* Can c be a wrong choice for W beside the choices already picked? */
const okWrong=(c,W,have)=>!soundsLike(c,W.w)&&!inSay(W,c)&&!have.some(h=>h===c||soundsLike(h,c));
/* n = 3 or 4 choices. looks = how many look-alikes (at least 1 when one fits). match = sound off: show the word. */
/* word = ask this word (used when the sound or band changes mid-question). */
function sightQ({lv,n=4,looks=1,last,focus=[],match=false,word}){
  const ws=lv.words,fo=focus.filter(w=>ws.includes(w));let w=ws.includes(word)?word:null,tries=0;
  if(!w)do{w=fo.length&&Math.random()<.5?A.pick(fo):A.pick(ws);tries++}while(w===last&&ws.length>1&&tries<20);
  const W=SIGHT[w],ch=[W.w];
  for(const c of A.shuffle(W.look.slice())){if(ch.length>looks)break;if(okWrong(c,W,ch))ch.push(c)}
  for(const c of A.shuffle(ws.slice())){if(ch.length>=n)break;if(okWrong(c,W,ch))ch.push(c)}
  /* Very rarely a small level runs short: top up from every sight word. */
  for(const c of A.shuffle(Object.keys(SIGHT))){if(ch.length>=n)break;if(okWrong(c,W,ch))ch.push(c)}
  const q={W,w,skill:'read.sight.'+w,choices:A.shuffle(ch),ans:w,match,looks:ch.filter(c=>W.look.includes(c))};
  q.text=match?'Find the same word.':'Listen. Tap the word you hear.';
  q.speak=match?'':spoken(W);
  return q}
/* Why a look-alike is different: point at the first letter that differs, or the length. */
function sightHint(w,p){if(!p||p===w)return'';const ls=k=>k===1?'1 letter':k+' letters';
  if(w[0].toLowerCase()!==p[0].toLowerCase())return`<b>${cap(w)}</b> starts with <b>${w[0]}</b>. <b>${cap(p)}</b> starts with <b>${p[0]}</b>.`;
  if(w.length!==p.length)return`<b>${cap(w)}</b> has ${ls(w.length)}. <b>${cap(p)}</b> has ${ls(p.length)}.`;
  for(let i=1;i<w.length;i++)if(w[i]!==p[i])return`Look at letter ${i+1}: <b>${w}</b> has <b>${w[i]}</b>, <b>${p}</b> has <b>${p[i]}</b>.`;
  return''}
/* The sentence with the word marked, for the screen. */
function sightSay(W){return W.say.replace(new RegExp(`\\b(${W.w})\\b`,'i'),'<mark>$1</mark>')}

/* ===================== 📚 Story Library ===================== */
/* Rookie shelf (plan §5): short original stories that use ONLY Builder's Yard words plus Sight-Word Speedway words,
   so a child who has been through the town can read every word. Characters are animals from the Yard (the pig, the
   cat, the fox...), because names like Sam aren't on either list. Each story is read aloud with each word lighting
   up, then has 3 questions (who, what, where), answered by tapping a picture. Every picture has its name written
   under it and spoken as it lights up.
   A question: text, ans (a Yard word with a picture), wrong (3 or more Yard words), proof (words copied from ONE
   sentence of the story that show the answer; it lights up after a wrong answer and with a Bookmark).
   Rules (checked by tests/librarykeys.js): every story and title word is a Yard or sight word; question words are too,
   plus "who"; 3–5 sentences; the proof is in one sentence and holds the answer and no wrong choice; putting a wrong
   choice in place of the answer in the proof never gives words found in the story; who-questions use animals and
   where-questions use places; pictures that look alike (cup/mug, pot/pan, bus/van) never appear together. */
const ST=(id,title,lines,qs)=>({id,title,lines,qs:qs.map(([type,text,ans,wrong,proof])=>({type,text,ans,wrong:wrong.split(' '),proof}))});
const STORIES={
 hat:ST('hat','The Big Hat',['The pig is in the sun.','"I like my big hat," said the pig.','A little cat is on the hat!','"No, no, cat!" said the pig.'],[
  ['who','Who is on the hat?','cat','pig dog fox','a little cat is on the hat'],
  ['what','What is the cat on?','hat','bed rug box','cat is on the hat'],
  ['where','Where is the pig?','sun','bath bus log','the pig is in the sun']]),
 fox:ST('fox','The Fox in the Box',['Look! A fox is in a box.','The box is on the bed.','"I like this box," said the fox.'],[
  ['who','Who is in the box?','fox','cat pig dog','a fox is in a box'],
  ['what','What is on the bed?','box','hat cup sock','the box is on the bed'],
  ['where','Where is the box?','bed','rug bus log','box is on the bed']]),
 duck:ST('duck','The Duck in the Bath',['A duck is in the bath.','A little bug is on a cup.','"Look here!" said the bug.','"Come and play!" said the duck.'],[
  ['who','Who is in the bath?','duck','pig cat fox','a duck is in the bath'],
  ['what','What is the bug on?','cup','hat box sock','bug is on a cup'],
  ['where','Where is the duck?','bath','bed bus log','duck is in the bath']]),
 pot:ST('pot','The Fish in the Pot',['The cat can see a fish in a pot.','"I like fish!" said the cat.','"No, no!" said the fish.','The fish went down in the pot.'],[
  ['who','Who can see the fish?','cat','dog hen fox','the cat can see a fish'],
  ['what','What is in the pot?','fish','bug sock nut','a fish in a pot'],
  ['where','Where is the fish?','pot','bath cup box','fish in a pot']]),
 bat:ST('bat','The Little Bat',['A little bat is up on a log.','The bat can see a big web.','A bug is in the web!','"Go, bug, go!" said the bat.'],[
  ['who','Who is on the log?','bat','rat cat hen','bat is up on a log'],
  ['what','What is in the web?','bug','nut sock pin','a bug is in the web'],
  ['where','Where is the bat?','log','bed bus ship','bat is up on a log']]),
 map:ST('map','The Rat and the Map',['The rat and the fox have a map.','"Where will we go?" said the fox.','"We will go to the ship," said the rat.','They went up on the ship.'],[
  ['who','Who is with the rat?','fox','pig dog hen','the rat and the fox have a map'],
  ['what','What do the rat and the fox have?','map','box net pen','the rat and the fox have a map'],
  ['where','Where will they go?','ship','bus log bed','we will go to the ship']]),
 sock:ST('sock','The Dog and the Sock',['The dog is on the rug.','The dog can see a sock in a box.','"I like this sock!" said the dog.','The dog will play with the sock.'],[
  ['who','Who can see the sock?','dog','cat pig fox','the dog can see a sock'],
  ['what','What is in the box?','sock','hat cup pen','a sock in a box'],
  ['where','Where is the dog?','rug','bed bath log','the dog is on the rug']]),
 nut:ST('nut','The Hen and the Nut',['A hen can see a nut.','The nut is on a big log.','"Yes! I like this!" said the hen.','The hen will go up on the log.'],[
  ['who','Who can see a nut?','hen','duck cat pig','a hen can see a nut'],
  ['what','What is on the log?','nut','bug cup hat','the nut is on a big log'],
  ['where','Where is the nut?','log','bed rug box','nut is on a big log']]),
 wig:ST('wig','The Pig in the Wig',['We are on the bus.','I can see a pig in a wig!','The pig is in the sun.','Look, the pig can see me!'],[
  ['who','Who is in the sun?','pig','cat hen dog','the pig is in the sun'],
  ['what','What is on the pig?','wig','hat sock cup','a pig in a wig'],
  ['where','Where are we?','bus','ship bed log','we are on the bus']]),
 mop:ST('mop','The Cat and the Mop',['The cat is on the rug.','"I will mop," said the cat.','A rat is on the mop!','"Go, rat!" said the cat.','"No! I like this mop!" said the rat.'],[
  ['who','Who will mop?','cat','pig dog fox','i will mop said the cat'],
  ['what','What is the rat on?','mop','bed box log','rat is on the mop'],
  ['where','Where is the cat?','rug','bed bus bath','the cat is on the rug']]),
 ten:ST('ten','The Pig Is Ten',['The pig is on a little bed.','The pig is ten!','The hen is here with a bib.','The duck is here with a big cup.','"Yes!" said the pig.'],[
  ['who','Who is ten?','pig','hen duck cat','the pig is ten'],
  ['what','What is with the duck?','cup','bib hat pot','the duck is here with a big cup'],
  ['where','Where is the pig?','bed','rug bath bus','the pig is on a little bed']]),
 ship:ST('ship','The Fox on the Ship',['We went on a big ship.','A fox is on the ship with a map.','"I can see a fish!" said the fox.','"Where?" said the dog.','"There! It is in the net," said the fox.'],[
  ['who','Who is on the ship with a map?','fox','cat pig hen','a fox is on the ship with a map'],
  ['what','What can the fox see?','fish','bug nut duck','i can see a fish said the fox'],
  ['where','Where is the fish?','net','pot cup bath','it is in the net']])};
/* key = the book's route and save key: '1'…'4' here, 'p1'…'p4' on the Pro shelf. */
const BOOKS=[{n:1,key:'1',name:'In and On',stories:['hat','fox','duck']},{n:2,key:'2',name:'Look and See',stories:['pot','bat','map']},
 {n:3,key:'3',name:'Here and There',stories:['sock','nut','wig']},{n:4,key:'4',name:'Big and Little',stories:['mop','ten','ship']}];
/* The words a Rookie-shelf story may use. */
const LIBWORDS=new Set([...YARD.map(o=>o.w),...Object.keys(SIGHT).map(w=>w.toLowerCase())]);
const QWORDS=new Set([...LIBWORDS,'who']);
const ANIMALS='cat pig dog fox hen duck bug rat bat'.split(' '),PLACES='sun bath bus van bed rug log box pot cup ship net'.split(' ');
const LOOKALIKE=[['cup','mug'],['pot','pan'],['bus','van']],WEAK=['zip','chip','chin','moth'];
const PICW=Object.fromEntries(YARD.map(o=>[o.w,o]));
/* Plain lower-case words. Apostrophes are dropped (that's → thats), so a Pro-shelf proof can be copied from a sentence. */
const norm=s=>(s.toLowerCase().replace(/'/g,'').match(/[a-z]+/g)||[]).join(' ');
const storyText=S=>norm(S.lines.join(' '));
/* Which sentence holds the proof (−1 if none). */
const proofLine=(S,Q)=>S.lines.findIndex(l=>(' '+norm(l)+' ').includes(' '+Q.proof+' '));
/* Words of a sentence, with where each starts (for lighting words as they are spoken). */
function tokens(line){const out=[];const re=/[A-Za-z]+(?:'[A-Za-z]+)*/g;let m;while((m=re.exec(line)))out.push({w:m[0],at:m.index});return out}
/* One question. qi = which of the story's 3 questions; n = 3 (Sprouts) or 4 (Rookies) picture choices. */
function libQ({S,qi,n=4}){const Q=S.qs[qi];
  const wrong=A.shuffle(Q.wrong.slice()).slice(0,n-1);
  const choices=A.shuffle([Q.ans,...wrong]).map(w=>PICW[w]);
  const q={S,Q,qi,type:Q.type,choices,ans:Q.ans,skill:'read.story.'+S.id,text:Q.text,line:proofLine(S,Q)};
  q.speak=`${Q.text} ${choices.map(o=>o.w).join(', ')}.`;
  q.explainSay=q.line>=0?`The story says: ${S.lines[q.line].replace(/["]/g,'')}`:'';
  return q}

/* ---------- 📘 Pro shelf (plan §5, ages 8–11) ----------
   Original stories of 2–3 short paragraphs that the child reads alone; tapping any word says it. Each story has 4
   questions, answered by tapping one of 4 written choices:
     find: the answer is written in one sentence of the story (its proof);
     word: what a word in the story means, worked out from its sentence;
     why:  why something happened (the proof is the sentence with the clue);
     next: what will most likely happen next (the proof is the clue sentence).
   A question: [type, text, answer, proof, tip, 'wrong | why it is wrong' ×3]. The proof is words copied from ONE
   sentence (lower case, no punctuation); it lights up after a slip and with a Bookmark. The tip explains the answer
   for why, word and next questions. Every wrong choice carries its own reason, shown if the child picks it.
   Rules (checked by tests/librarykeys.js, Pro section): exactly one defensible answer; a find-question's answer is
   written in its proof sentence and no wrong choice is; a word-question's word is in its proof sentence and in no
   choice, and the answer doesn't give the word away; the answer is never the one long choice; 2–3 paragraphs. */
const PS=(id,title,paras,qs)=>{let k=0;const para=paras.map(p=>p.map(()=>k++));
  return{id,title,pro:true,paras,para,lines:paras.flat(),qs:qs.map(([type,text,ans,proof,tip,...wr])=>
    ({type,text,ans,proof,tip,wrong:wr.map(s=>s.split(' | ')[0]),why:wr.map(s=>s.split(' | ')[1])}))}};
const PRO_STORIES={
 kite:PS('kite','Nell and the Stuck Kite',[
  ['Nell ran across the park with her red kite.','The wind pulled it high above the trees.','Then the string snapped, and the kite drifted down into an oak tree.'],
  ['Nell stared up at it.','The kite was caught on a branch, too high to reach.','"I need something long," she said.','Her brother Arlo looked around and spotted a rake leaning against the shed.']],[
  ['find','What broke and made the kite fall?','The string','then the string snapped and the kite drifted down into an oak tree','',
   'The wind | The wind pulled the kite up high. It didn\'t break.','A branch | The branch caught the kite after it fell.','The kite\'s tail | The story never says the tail broke.'],
  ['word','In the story, what does "drifted" mean?','Moved slowly through the air','then the string snapped and the kite drifted down into an oak tree','After the string snapped, the kite floated gently down into the tree. That is what drifted means.',
   'Shot straight up into the sky | The kite was coming down, not shooting up.','Tore into pieces | Nothing in the story says the kite tore.','Stayed in one place | The kite moved down into the tree.'],
  ['why','Why did Nell say she needed something long?','The kite was too high to reach.','the kite was caught on a branch too high to reach','The kite was stuck on a branch she couldn\'t reach, so she needed something long to get it down.',
   'She wanted to fly the kite higher. | The kite was stuck in a tree, not flying.','She wanted to sweep up leaves. | Nell wanted her kite back, not to tidy up.','She wanted to measure the tree. | Nothing in the story is about measuring.'],
  ['next','What will Arlo most likely do next?','Use the rake to reach the kite','her brother arlo looked around and spotted a rake leaning against the shed','Nell needs something long, and a rake is long. Arlo has just spotted one.',
   'Rake the leaves into a pile | Nell needs her kite back, not a pile of leaves.','Fly the kite high over the whole park | The kite is still stuck in the tree.','Buy a new kite at a shop | They are trying to get Nell\'s kite back.']]),
 lost:PS('lost','The Missing Library Book',[
  ['Omar had to return his library book on Friday.','On Thursday night, he looked for it everywhere.','It was not on his desk, and it was not under his bed.'],
  ['His sister Lena was reading on the sofa.','Omar noticed a library sticker on the back of her book.','The cover had a green dragon on it, just like his.'],
  ['"That\'s my book!" said Omar, smiling.','Lena laughed.','"Sorry, I borrowed it," she said.','"I just have one chapter left."']],[
  ['find','When did Omar have to return the book?','On Friday','omar had to return his library book on friday','',
   'On Thursday night | That is when Omar looked for the book.','On Monday morning | Monday is not in the story.','Next month | The book was due much sooner than that.'],
  ['word','In the story, what does "noticed" mean?','Saw','omar noticed a library sticker on the back of her book','To notice something is to see it and pay attention to it. The sticker was Omar\'s clue.',
   'Peeled off | Omar didn\'t take the sticker off. He saw it.','Forgot about | The sticker was Omar\'s clue, so he didn\'t forget it.','Drew | Nothing in the story says Omar drew anything.'],
  ['why','Why did Omar smile?','He had found his missing book.','thats my book said omar smiling','Lena was reading his lost library book, so Omar was happy to have found it.',
   'Lena told him a really funny joke. | Lena laughed after Omar spoke. Nobody told a joke.','The book was under his bed. | Omar looked under his bed, and it wasn\'t there.','He had finished his homework. | The story isn\'t about homework.'],
  ['next','What will Lena most likely do next?','Finish it, then give it back to Omar','i just have one chapter left','Lena said sorry and has only one chapter left, so she will finish it and hand it back.',
   'Hide the book from Omar | She said sorry, so she isn\'t trying to keep it.','Start the book again from the beginning | She has just one chapter left to read.','Throw the book in the trash | It is a library book, and she is enjoying it.']]),
 storm:PS('storm','The Night the Lights Went Out',[
  ['Dark clouds rolled over Juno\'s house, and thunder boomed.','Rain hammered on the windows.','Suddenly, every light in the house went out.'],
  ['Dad found a flashlight in the kitchen drawer and clicked it on.','"The storm has cut the power," he said.','"It will come back soon."'],
  ['Juno and Dad played cards on the rug by the flashlight.','After a while, its light began to flicker and grow weak.','"The batteries are running out," said Juno.','Dad opened the drawer again and took out a new pack of batteries.']],[
  ['find','What did Dad find in the kitchen drawer first?','A flashlight','dad found a flashlight in the kitchen drawer and clicked it on','',
   'A pack of batteries | Dad took those out later, when the light grew weak.','A deck of cards | They played cards, but the drawer gave them a flashlight first.','A candle | There is no candle in the story.'],
  ['word','In the story, what does "hammered" mean?','Hit hard and loudly','rain hammered on the windows','Hammered means hit again and again, hard and loud, like a hammer does.',
   'Fell softly and quietly | It was a loud storm, with booming thunder.','Was fixed with a hammer | Rain can\'t use tools. Here it means hit hard.','Stopped falling | The storm kept going.'],
  ['why','Why did Juno and Dad play cards by the flashlight?','It was the only light they had.','suddenly every light in the house went out','Every light in the house had gone out in the storm, so the flashlight was the only way to see the cards.',
   'It was a bright and sunny afternoon. | It was a dark, stormy night, and the lights were out.','The cards could glow in the dark. | Cards don\'t glow. They needed the flashlight to see.','Dad wanted to use up the old batteries. | Nothing says Dad wanted the batteries used up.'],
  ['next','What will Dad most likely do next?','Put the new batteries in the flashlight','dad opened the drawer again and took out a new pack of batteries','The flashlight is running out of power, and Dad has just taken out new batteries.',
   'Throw the old flashlight in the trash | He took out new batteries to fix it.','Turn on all the lamps | The power hasn\'t come back yet.','Go outside to play in the rain | It is a storm, and they are inside playing cards.']]),
 snow:PS('snow','The Snow Fort',[
  ['When Priya woke up, the yard was white.','Snow had fallen all night, and it was deep enough to reach her knees.','School was closed for the day.'],
  ['Priya and her friend Ben decided to build a fort.','They rolled big snowballs and stacked them into a wall.','By lunchtime, the wall was as tall as Ben.'],
  ['Then the sun came out, and the air grew warm.','Drops of water began to drip from the top of the wall.']],[
  ['find','How tall was the wall by lunchtime?','As tall as Ben','by lunchtime the wall was as tall as ben','',
   'As tall as a house | The story says the wall was as tall as Ben.','Up to Priya\'s knees | That is how deep the snow was.','Taller than the school | The story compares the wall to Ben.'],
  ['word','In the story, what does "stacked" mean?','Piled one on another','they rolled big snowballs and stacked them into a wall','To stack things is to pile them one on top of another, like blocks in a tower.',
   'Threw at each other | They were building a wall, not having a snowball fight.','Melted in the sun | The sun came out later, after the wall was built.','Hid under the snow | They used the snowballs to build a wall.'],
  ['why','Why was school closed for the day?','There was too much snow.','snow had fallen all night and it was deep enough to reach her knees','Snow fell all night and came up to Priya\'s knees, so it was too deep to get to school.',
   'It was the weekend. | School isn\'t open on weekends, so it wouldn\'t need to close.','The power was cut. | Nothing in this story says the power went out.','Priya had a bad cold that day. | Priya was well enough to build a fort all morning.'],
  ['next','What will most likely happen to the wall now?','It will keep on melting.','drops of water began to drip from the top of the wall','The sun is out, the air is warm, and water is dripping. The snow wall is melting.',
   'It will grow taller by itself. | Snow doesn\'t grow, and this wall is dripping.','More snow will fall on it. | The sun is out, and the air is warm.','It will turn into hard ice. | Warm air melts snow. It doesn\'t freeze it.']]),
 beans:PS('beans','Two Bean Plants',[
  ['Tomas and his grandma planted two bean seeds in two pots.','They put one pot on a sunny windowsill.','They put the other pot in a dark closet.'],
  ['Every morning, Tomas gave both pots the same amount of water.','After two weeks, the bean on the windowsill had wide green leaves and a strong stem.','The bean in the closet was pale yellow, with a thin, floppy stem.'],
  ['"Plants need light to grow well," said Grandma.','Tomas carried the pale bean to the windowsill.']],[
  ['find','Where did they put the second pot?','In a dark closet','they put the other pot in a dark closet','',
   'On the kitchen table | The story says the other pot went in a dark closet.','Out in the yard | The story never says a pot went outside.','Under the bed | The story never says a pot went under a bed.'],
  ['word','In the story, what does "floppy" mean?','Soft and bending over','the bean in the closet was pale yellow with a thin floppy stem','A floppy stem is soft and droops over. It can\'t hold the plant up well.',
   'Stiff and straight | That is how the strong stem on the windowsill was.','Covered in spots | The story says nothing about spots.','Bright and shiny | The closet bean was pale, not bright.'],
  ['why','Why did the closet bean grow pale and weak?','It did not get any light.','plants need light to grow well said grandma','The closet was dark, and Grandma said plants need light to grow well.',
   'It got less water. | Tomas gave both pots the same amount of water.','It was planted later. | Both seeds were planted at the same time.','Its pot was a little too small. | Only the light was different. The seeds and water were the same.'],
  ['next','What will most likely happen to the pale bean now?','It will turn greener and stronger.','tomas carried the pale bean to the windowsill','Now the pale bean gets sunlight, and Grandma said plants need light to grow well.',
   'It will stay pale forever. | Now it has light, which plants need to grow well.','It will grow best in the closet. | Tomas just moved it out of the dark closet.','It will never need water again. | Plants need water as well as light.']]),
 chrysalis:PS('chrysalis','The Class Caterpillar',[
  ['Miss Reyes brought a caterpillar to class in a box with fresh leaves.','Every day, it munched the leaves and grew fatter.','The class gave it new leaves each morning.'],
  ['One Monday, the caterpillar hung upside down from a twig and stopped moving.','By Tuesday, it had made a hard green case around itself.','"That is a chrysalis," said Miss Reyes.','"Inside, the caterpillar is changing."'],
  ['Two weeks later, the chrysalis began to wiggle.','A crack appeared near its bottom, and something folded and damp pushed out.']],[
  ['find','What did the caterpillar hang from?','A twig','one monday the caterpillar hung upside down from a twig and stopped moving','',
   'A leaf | It ate the leaves, but it hung from a twig.','The lid of the box | The story says it hung from a twig.','A piece of string | There is no string in this story.'],
  ['word','In the story, what does "munched" mean?','Chewed and ate','every day it munched the leaves and grew fatter','To munch is to chew and eat. The caterpillar grew fatter because it ate so much.',
   'Painted them green | The caterpillar grew fatter, so it was eating.','Slept on | It grew fatter, so it was eating the leaves.','Threw them away | The caterpillar kept the leaves and ate them.'],
  ['why','Why did the caterpillar stop moving on Monday?','It was about to make its chrysalis.','by tuesday it had made a hard green case around itself','A caterpillar hangs still before it changes. By the next day, it had made its chrysalis.',
   'It had run out of leaves to eat. | The class gave it new leaves each morning.','It had fallen down off its twig. | It was hanging from the twig, not fallen off.','It had grown too big for its box. | Nothing says the box was too small. The next day it made a chrysalis.'],
  ['next','What will most likely come out of the chrysalis?','A butterfly','inside the caterpillar is changing','A caterpillar changes inside its chrysalis and comes out as a butterfly, with folded, damp wings.',
   'A bigger caterpillar | Miss Reyes said it was changing inside.','A baby bird | Birds hatch from eggs, not from a chrysalis.','A green leaf | Leaves grow on plants, not inside a chrysalis.']]),
 swim:PS('swim','Kai and the Big Race',[
  ['Kai stood at the edge of the pool, waiting for his first swimming race.','His legs felt wobbly, and his stomach fluttered.','Five other swimmers lined up beside him.'],
  ['The whistle blew, and Kai dived in.','He kicked hard and pulled through the water with long strokes.','Halfway down the pool he felt tired, but he heard his mom cheering.'],
  ['Kai kept going and touched the wall in third place.','The coach held up ribbons for the first three swimmers.','"Kai!" she called, smiling.']],[
  ['find','In what place did Kai finish the race?','Third','kai kept going and touched the wall in third place','',
   'Fifth | Kai was third, so only two swimmers finished before him.','Second | The story says he touched the wall in third place.','Last | Three swimmers finished after him.'],
  ['word','In the story, what does "fluttered" mean?','Felt light and jumpy inside','his legs felt wobbly and his stomach fluttered','Fluttered means moved quickly and lightly, like wings. A fluttery stomach is how being nervous can feel.',
   'Felt full of food | Kai was waiting for a race, not eating.','Hurt from a cut | Nothing in the story says Kai was hurt.','Felt calm and still inside | His legs were wobbly too. He was nervous, not calm.'],
  ['why','Why did Kai keep going when he felt tired?','His mom was cheering him on.','halfway down the pool he felt tired but he heard his mom cheering','He was tired, but hearing his mom cheer gave him the push to keep swimming.',
   'The race was already over. | He was only halfway down the pool.','His legs felt wobbly. | That was before the race started.','The coach was pushing him along. | The coach was not in the water with him.'],
  ['next','What will the coach most likely do next?','Give Kai a ribbon','the coach held up ribbons for the first three swimmers','Ribbons are for the first three swimmers. Kai came third, and the coach is calling his name.',
   'Give Kai a gold cup for winning | Kai came third, not first.','Ask Kai to swim the race again | The race is over.','Send Kai home without a ribbon | Ribbons are for the first three, and Kai came third.']]),
 play:PS('play','Ava the Lion',[
  ['Ava had the part of the lion in the class play.','For weeks, she practised her lines at home in front of the mirror.','She knew every word by heart.'],
  ['On the night of the play, Ava peeked out from behind the curtain.','The hall was packed with parents.','Suddenly her mind went blank, and she could not remember her first line.'],
  ['Her friend Sam whispered, "Roar first, and then the words will come."','Ava took a deep breath and stepped onto the stage.']],[
  ['find','Where did Ava practise her lines?','At home, by a mirror','for weeks she practised her lines at home in front of the mirror','',
   'Behind the curtain | That is where she peeked out on the night of the play.','In the school hall | The hall is where the play was.','At Sam\'s house | The story says she practised at home.'],
  ['word','In the story, what does "packed" mean?','Very full','the hall was packed with parents','Packed means so full that there is hardly any room left.',
   'Empty | Her mind went blank because so many people were there.','Put in a suitcase | That is another meaning. Here it means full of people.','Very dark | The story says nothing about the hall being dark.'],
  ['why','Why did Ava forget her first line?','Seeing the crowd made her nervous.','the hall was packed with parents','She knew her lines, but seeing the hall packed with people made her nervous, and her mind went blank.',
   'She had never learned any of her lines. | She knew every word by heart.','Sam told her the wrong words. | Sam spoke after she forgot, to help her.','The hall was empty and quiet. | The hall was packed with parents.'],
  ['next','What will Ava most likely do first on the stage?','Roar like a lion','her friend sam whispered roar first and then the words will come','Sam said to roar first, and Ava is playing the lion. Then the words will come.',
   'Run off the stage | She took a deep breath and stepped on, ready to try.','Sing a song about the sea | Nothing in the story is about a song.','Ask Sam to play the lion | She stepped onto the stage herself.']])};
const PRO_BOOKS=[{n:1,key:'p1',pro:true,name:'Lost and Found',stories:['kite','lost']},{n:2,key:'p2',pro:true,name:'Wild Weather',stories:['storm','snow']},
 {n:3,key:'p3',pro:true,name:'Growing Things',stories:['beans','chrysalis']},{n:4,key:'p4',pro:true,name:'Brave Days',stories:['swim','play']}];
const PRO_TYPES=['find','word','why','next'];
/* One Pro question: all 4 written choices, shuffled. Each choice: {w: its text, ok, why (for a wrong one)}. */
function proQ({S,qi}){const Q=S.qs[qi];
  const choices=A.shuffle([{w:Q.ans,ok:true},...Q.wrong.map((w,i)=>({w,ok:false,why:Q.why[i]}))]);
  const q={S,Q,qi,type:Q.type,pro:true,choices,ans:Q.ans,skill:'read.story.'+S.id,text:Q.text,line:proofLine(S,Q)};
  q.speak=`${Q.text} ${choices.map(o=>o.w).join('. ')}.`;
  return q}
/* Both shelves: find a story's book, and whether a book is open (book 1 of each shelf always is). */
const shelfOf=B=>B.pro?PRO_BOOKS:BOOKS;
function findStory(id){for(const [st,bs] of [[STORIES,BOOKS],[PRO_STORIES,PRO_BOOKS]])if(st[id])return{S:st[id],B:bs.find(b=>b.stories.includes(id))};return null}
function bookOpen(B){const sh=shelfOf(B),i=sh.indexOf(B);return i===0||A.get('read-unlock',false)||(A.get('read-story-best',{})[sh[i-1].key]||0)>0}

return{LETTERS,LEVELS,ORDER,DRAW,pic,question,soundLine,learnLine,learnText,style,useSound,cap,clash,startOf,
  sight:{WORDS:SIGHT,SETS,LEVELS:SLEVELS,ALIKE,soundsLike,inSay,spoken,okWrong,question:sightQ,hint:sightHint,mark:sightSay},
  rhyme:{FAMS,POOL,LEVELS:RLEVELS,question:rhymeQ,learn:rhymeLearn,rhymeAny,shareName,shareVowel,names,vowels,famWords,rimeLabel},
  library:{STORIES,BOOKS,LIBWORDS,QWORDS,ANIMALS,PLACES,LOOKALIKE,WEAK,PICW,norm,storyText,proofLine,tokens,question:libQ,
    find:findStory,isOpen:bookOpen,shelfOf,pro:{STORIES:PRO_STORIES,BOOKS:PRO_BOOKS,TYPES:PRO_TYPES,question:proQ}},
  yard:{WORDS:YARD,FAMS:YFAMS,LEVELS:YLEVELS,KNOWN,question:yardQ,learn:yardLearn,words:yardWords,buildable,okExtra,sameSound,tileSay,tileSound}};
})();

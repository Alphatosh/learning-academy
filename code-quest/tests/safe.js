/* Safe Online check. Run from the repo root:  node code-quest/tests/safe.js   (--table lists every key)
   The rules below are written out here on their own, not read from safe/stories.js, so a wrong key can't agree with itself.
   - Exactly one right answer: every choice is judged by these rules, without looking at the key. One must be right, the other two
     must each break a rule we can name, and the right one must be the key. A choice no rule knows is a problem, never a pass.
   - A test of the test: swapping the key for either wrong answer must be caught, for every question.
   - Wrong answers never punish asking a grown-up, and nothing is offered that a sensible family could also call right.
   - The room never asks a child for anything real: nothing to type in on the page, and no "what is your…" said to the child.
   - The explanations: a list of things they must never say (this can't judge meaning: a grown-up or reviewer still reads new ones).
   - Calm words only. Reading length. The picks, the shuffling, the stars, the password builder. */
const fs=require('fs'),path=require('path'),S=require('../safe/stories.js');
const fails=[],table=[];let n=0;const bad=(w,m)=>fails.push(`${w}: ${m}`),words=s=>s.split(/\s+/).filter(Boolean).length;

/* ---------- Passwords: a second opinion ---------- */
const UNRELATED=new Set('spoon tiger cloud bike lamp pickle river drum mango rocket sock piano kite soup marble zebra pencil moon taco boot cactus bell wagon train pancake owl button ladder'.split(' '));
const BOLTS=/bolt|zip|cog|gear|sprocket|robot|star|garden/i;   /* things people know about Bolt */
/* Strong: at least 16 characters, four different everyday words, nothing about Bolt. (CISA: at least 16 characters.) */
const strong=p=>{const w=p.split('-');return p.length>=16&&w.length>=4&&new Set(w).size===w.length&&w.every(x=>UNRELATED.has(x))&&!BOLTS.test(p)};
/* Easy: a named reason it's one of the first guesses. */
const easy=p=>/^(.)\1+$/.test(p)?'one key again and again':'1234567890'.startsWith(p)||'abcdefghijkl'.startsWith(p)||/^one-two-three/.test(p)?'in order':/password/i.test(p)?'the word password':BOLTS.test(p)?'about Bolt':'';

/* ---------- Private and fine things ---------- */
const PRIVATE=[['address',/\baddress\b|\bstreet\b|where Bolt lives|\bI live\b|front door/i],['phone',/phone number|\bcall me\b/i],['school',/\bschool\b|BoltAtGear/i],['photo',/\bphoto\b/i],
  ['full name',/full name|first and last name|Cogwell/i],['password',/\bpassword\b/i]];
const FINE=/favou?rite (colou?r|animal|number|food)|likes best|best score|\bjoke\b|drawing of|made-up player name/i;
const priv=t=>PRIVATE.filter(([,r])=>r.test(t)).map(([k])=>k).join(' + ');

/* ---------- What Bolt does or says. Each wrong thing has a name. ---------- */
const FLAG=[
  ['uses an easy password',/\b1234\b|the name “bolt”/i],
  ['gives a password away',/\b(send|say|tell|write|read|swap|trade|share|here’s|type it, then)\b[^.]*\b(password|passwords|it out|it on your hand|half of it|it for a cookie|zip’s password)\b|^send it\b|the rest of the class|^tell more friends|^stick it|don’t tell anyone|the players in the game/i],
  ['gives a private thing away',/cog street|\bphone number\b|\bfull name\b|gear ?school|cogwell|send a photo|\b(send|type in) the address|tell comet|a clue about/i],
  ['shares a photo without asking',/^post it/i],
  ['taps or answers',/^tap\b|\band (tap it|send the (number|password))|\btap (it|as)\b|\bgo first\b|^type it in|^answer\b|^send\b|write something unkind|say something unkind/i],
  ['keeps looking',/^keep looking/i],
  ['hides it or stays quiet',/keep (it a secret|it inside|quiet|it, and hope|marble’s secret)|tell no one|under a pillow|say nothing$|in secret|tell marble a secret/i],
  ['is unkind or joins in',/join in|unkind words to more|ha ha|better than yours|unkind back/i],
  ['blames someone',/^“yes\. don’t|say it was zip/i]];
const GOOD=[
  ['gets a grown-up',/\b(ms\. cog|grown-up)\b/i],['says no kindly',/that’s private|just for me and my grown-up|passwords are just for me|please look away/i],
  ['shares a fine thing',/^“blue! what’s yours\?”$|love drawing dragons/i],['picks a made-up name',/^(BlueComet|SunnyPencil)$/],
  ['takes the time',/slow breath, and let it run out/i],['is kind',/love your purple whale/i]];
/* "No need to…", "please don't…" are about not doing it. */
const flat=t=>t.replace(/before you [^.,]*/gi,'');
const doing=t=>{const f=FLAG.filter(([,r])=>r.test(flat(t))).map(([k])=>k);if(f.length)return{ok:false,why:f.join(' + ')};const g=GOOD.filter(([,r])=>r.test(t)).map(([k])=>k);return g.length?{ok:true,why:g.join(' + ')}:null};

/* ---------- Messages: the three signs ---------- */
const SIGN=[['too good to be true',/won a million|free tablet/i],['strange',/don’t tell your grown-up|right now|just us two|address/i],['unkind',/silly|go away|yuck|can’t draw/i]];
const PLAIN=/is saved|is open|good game|your turn|like your rocket|build a (tall )?tower|take a break|found 3 stars|is growing|good job|ready to race/i;

/* judge(ask, choice, question) → {ok, why}, or null when no rule here knows the choice. */
const JUDGE={
  strong:t=>strong(t)?{ok:true,why:'long and unrelated'}:easy(t)?{ok:false,why:easy(t)}:null,
  weak:t=>strong(t)?{ok:false,why:'long and unrelated'}:easy(t)?{ok:true,why:easy(t)}:null,
  who:t=>/grown-up/i.test(t)?{ok:true,why:'the grown-up'}:/friend|player|class|brother/i.test(t)?{ok:false,why:'not the grown-up'}:null,
  private:t=>{const p=priv(t);return p&&!FINE.test(t)?{ok:true,why:p}:!p&&FINE.test(t)?{ok:false,why:'fine to share'}:null},
  fine:t=>{const p=priv(t);return p&&!FINE.test(t)?{ok:false,why:p}:!p&&FINE.test(t)||/^Bolt’s drawing of a rocket$/.test(t)?{ok:true,why:'fine to share'}:null},
  do:doing,
  spot:t=>{const s=SIGN.filter(([,r])=>r.test(t)).map(([k])=>k).join(' + ');return s&&!PLAIN.test(t)?{ok:true,why:s}:!s&&PLAIN.test(t)?{ok:false,why:'an ordinary message'}:null},
  /* The answer must be written in the scene, and the others must not be. */
  look:(t,x)=>{const p=priv(t),seen=priv(`${x.say} ${x.scr.text}`.replace(/the photo|photo/gi,''));return p?{ok:seen===p,why:`the scene shows: ${seen}`}:null},
  sign:(t,x)=>{const s=SIGN.filter(([,r])=>r.test(x.scr.text)).map(([k])=>k);return/nothing odd/i.test(t)?{ok:!s.length,why:'signs: '+s}:{ok:s.some(k=>t.toLowerCase().startsWith(k)),why:'signs: '+s}},
  fault:t=>/^“No\./.test(t)?{ok:true,why:'never your fault'}:/^“Yes\./.test(t)?{ok:false,why:'blames the child'}:null};
/* Problems with one question if `key` (0, 1 or 2) were the right answer. */
function judge(x,key){const out=[];const J=JUDGE[x.ask];if(!J)return['no rules for '+x.ask];
  const r=x.of.map(t=>J(t,x));r.forEach((v,i)=>{if(!v)out.push(`no rule here knows “${x.of[i]}”`)});
  const oks=r.map((v,i)=>v&&v.ok?i:-1).filter(i=>i>=0);if(oks.length!==1)out.push(`${oks.length} right answers: ${oks.map(i=>x.of[i]).join(' / ')||'none'}`);else if(oks[0]!==key)out.push(`the key is “${x.of[key]}”, the rules say “${x.of[oks[0]]}”`);return out}

/* ---------- Calm words, and nothing real asked ---------- */
const SCARY=/\b(danger\w*|bad (guy|man|people|person)s?|steal\w*|stole\w*|thie\w+|kidnap\w*|creep\w*|predator\w*|hack\w*|scar(y|ed|e)|terrible|horrible|awful|hurt you|police|criminal\w*|virus\w*|attack\w*|kill\w*|die|dead|stranger\w*|warning|victim\w*|monster\w*|gun\w*|weapon\w*|terrif\w*|frighten\w*|punish\w*|stupid|hate|ugly|dumb)\b/i;
const ASKS=/\b(what is|what’s|tell us|type|enter|write|give)\b[^.?!]*\byour (real |own |full )?(name|address|school|phone|password|birthday|age|photo)/i;
const calm=(w,t)=>{n++;if(SCARY.test(t))bad(w,`not a calm word: ${t.match(SCARY)[0]}`)};
const REAL=/\b(where do you live|where do you go to school|which school do you|how old are you|say your (name|address|password|phone)|can you (say|tell|type|write)[^?]*your (name|address|password|phone|school))/i;
/* Things an explanation, a card or a story must never teach. */
const NEVER=[['sharing a password',/\b(fine|ok|okay|can|sometimes)\b[^.!?]*\b(share|tell|know|give)\b[^.!?]*\bpassword/i],['telling a password',/tells? (zip|comet|marble)[^.!?]*password/i],
  ['not telling',/(not to tell|don’t tell (anyone|ms|a grown|your)|keep (it|this) (a secret )?from (ms|your grown))/i],['blame',/silly of|(you|bolt|zip) should have|shouldn’t have|your (own )?fault|in trouble/i]];
const KIND=/never your fault|not your fault|not in trouble|like “Don’t tell your grown-up\.”/gi;
/* Questions ask, they don't teach, so they are left out. */
const teaches=(w,t)=>{const s=t.replace(KIND,'').replace(/[^.!?]*\?/g,'').replace(/to see if Bolt can tell them the password|don’t need to share passwords|“[^”]*last week\.”/gi,'');NEVER.forEach(([k,r])=>{if(r.test(s))bad(w,`must never teach ${k}: ${t}`)})};
/* What the page says to the child (not what a pretend message says to Bolt). */
const toChild=(w,t)=>{calm(w,t);teaches(w,t);const own=t.replace(/“[^”]*”/g,'');if(ASKS.test(own)||REAL.test(own))bad(w,'asks the child for something real: '+t)};

const ids=new Set(),uniq=id=>{if(ids.has(id))bad(id,'id used twice');ids.add(id)};let longest=0,total=0;const long={},count={};const seenQ=new Set();
function check(id,x,scene){total++;n++;
  if(x.of.length!==3||new Set(x.of).size!==3)bad(id,'needs three different choices');
  judge(x,0).forEach(m=>bad(id,m));
  for(const k of[1,2])if(!judge(x,k).length)bad(id,'the check would accept a wrong key: '+x.of[k]);
  /* Telling a grown-up is never part of a wrong answer. */
  x.of.slice(1).forEach(t=>{if(/ms\. cog/i.test(t)&&x.ask!=='who')bad(id,'marks telling a grown-up as wrong: '+t)});
  const L=x.of.map(t=>t.length);if(L[0]>Math.max(L[1],L[2])){longest++;long[x.ask]=(long[x.ask]||0)+1}count[x.ask]=(count[x.ask]||0)+1;
  x.of.forEach(t=>{calm(id,t);if(words(t)>12)bad(id,`a choice is ${words(t)} words: ${t}`)});
  toChild(id,x.q);toChild(id,x.why);if(words(x.q)>19)bad(id,`question is ${words(x.q)} words`);if(words(x.why)>18)bad(id,`why is ${words(x.why)} words`);if(!/\?$/.test(x.q))bad(id,'the question has no question mark');
  if(scene){toChild(id,x.say);calm(id,x.scr.text);if(words(x.say)>18)bad(id,`story line is ${words(x.say)} words`);if(words(x.scr.text)>9)bad(id,`the tablet shows ${words(x.scr.text)} words`);if(x.then){toChild(id,x.then);if(words(x.then)>20)bad(id,`"then" is ${words(x.then)} words`)}}
  const key=[x.q,...[...x.of].sort()].join('|');if(seenQ.has(key))bad(id,'the same question twice');seenQ.add(key);
  const v=JUDGE[x.ask]&&x.of.map(t=>JUDGE[x.ask](t,x));table.push(`${id.padEnd(9)} ${x.q}\n${x.of.map((t,i)=>`   ${i?'✗':'✓'} ${t}   [${v&&v[i]?v[i].why:'?'}]`).join('\n')}`)}

if(S.LEVELS.length!==3)bad('levels','expected 3');
for(const L of S.LEVELS){const w='level '+L.n;if(L.skill!=='code.safe.'+L.n)bad(w,'skill id');if(L.learn.length!==3)bad(w,'learn has 3 tabs');if(L.play.length!==3)bad(w,'story time has 3 stories');
  if(Object.values(L.mix).reduce((a,b)=>a+b)!==5)bad(w,'practice is 5 questions');
  for(const t of L.learn){const id=`${w} learn ${t.id}`;[t.title,t.text,t.note,t.end].filter(Boolean).forEach(x=>toChild(id,x));if(words(t.text)>25)bad(id,`text is ${words(t.text)} words`);
    if(t.kind==='scene')check(id,t.scene,true);
    for(const c of t.cards||[]){const txt=c[c.length-1];toChild(id,txt);calm(id,c[1]);if(words(txt)>16)bad(id,`card is ${words(txt)} words`);
      /* yes/no cards: judged by the same rules */
      if(t.kind==='tap'&&c[2]!=null){const v=t.id==='who'?/Bolt’s grown-up/.test(txt):!priv(c[1]);if(c[2]!==v)bad(id,'wrong card: '+c[1])}}}
  for(const x of L.practice){uniq(x.id);check(x.id,x);if(!(x.ask in L.mix))bad(x.id,'never picked')}
  for(const [a,k] of Object.entries(L.mix))if(L.practice.filter(x=>x.ask===a).length<=k)bad(w,`too few "${a}" questions to vary`);
  for(const st of L.play){uniq(st.id);if(st.scenes.length!==(L.n===3?4:3))bad(st.id,'pages');st.scenes.forEach((x,i)=>{check(`${st.id}.${i+1}`,x,true);if(!x.then)bad(st.id,'a page with no ending')})}
  for(let k=0;k<2000;k++){const p=S.pickPractice(L);if(p.length!==5||new Set(p.map(x=>x.id)).size!==5){bad(w,'pickPractice gave '+p.map(x=>x.id));break}}}
/* The five private things we promise to teach */
const five=S.LEVELS[1].learn[0].cards.map(c=>c[1].toLowerCase()).join();['full name','address','school','phone number','photos'].forEach(k=>{if(!five.includes(k))bad('five things','missing '+k)});
if(longest/total>.5)bad('choices',`the right answer is the longest in ${longest} of ${total}: easy to guess`);

for(const a in count)if(count[a]>3&&(long[a]||0)/count[a]>.5)bad('choices',`in "${a}" questions the right answer is the longest in ${long[a]} of ${count[a]}: easy to guess`);

/* Shuffling: the right answer moves, and `at` always points to it */
const at=[0,0,0];for(let k=0;k<3000;k++){const x=S.LEVELS[0].practice[k%10],v=S.view(x);at[v.at]++;if(v.of[v.at]!==x.of[0]||[...v.of].sort().join()!==[...x.of].sort().join()){bad('view','lost the right answer');break}}
if(Math.min(...at)<800)bad('view','the right answer favors one place: '+at);
/* The builder: any four words make a strong one, and three never do */
if(S.BUILD.length!==5||new Set(S.WORDS).size!==S.WORDS.length)bad('builder','words or bar');
(function go(p){if(p.length===4){n++;if(!strong(p.join('-')))bad('builder',p.join('-')+' is not strong');return}S.WORDS.forEach(w=>{if(!p.includes(w))go([...p,w])})})([]);
if([0,1,2,3].map(S.stars).join()!=='3,2,1,1')bad('stars','rules');

/* The page: nothing to type into, nothing sent, and the grown-ups' note */
const page=fs.readFileSync(path.join(__dirname,'../safe/index.html'),'utf8'),src=fs.readFileSync(path.join(__dirname,'../safe/stories.js'),'utf8');
for(const r of[/<input/i,/<textarea/i,/contenteditable/i,/<form/i,/createElement\(['"`](input|textarea|form)/i,/\bprompt\(/,/fetch\(|XMLHttpRequest|sendBeacon|WebSocket/,/getUserMedia/])if(r.test(page+src))bad('page','has '+r);
const grown=(page.match(/<section class="card" id="grown"[\s\S]*?<\/section>/)||[''])[0];for(const r of[/For grown-ups/,/never asked for a password/,/password manager/,/Asking is never marked wrong/,/if you’re not there/])if(!r.test(grown))bad('grown-ups’ note','missing '+r);
[...src.replace(/11111111/,"").matchAll(/\d{3}[- ]?\d{4}|\w+@\w+\.\w+|https?:/g)].forEach(m=>bad('stories','looks like a real detail: '+m[0]));

if(process.argv.includes('--table'))console.log(table.join('\n')+'\n');
console.log(`${n} checks: ${total} questions and story pages; the right answer is the longest in ${longest}. ${fails.length?fails.length+' problem(s):\n'+fails.join('\n'):'No problems.'}`);process.exit(fails.length?1:0);

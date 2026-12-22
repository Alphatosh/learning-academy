/* Inside a Computer content and models (no page code here, so tests/inside.js can check it in Node).
   PARTS     what each part is and does. kind: 'in' (brings things in), 'out' (sends things out), 'inside' (in the box).
   BOX/wire  where each part is drawn, and the wire a signal follows between two parts.
   LEVELS    1 Meet the parts · 2 In and out · 3 Memory and storage · 4 Computer detective.
             practice questions: {id, ask:'part', q, a, why} (tap a part) or {id, ask:'pick', of:[…], q, a, why} (tap a word).
             play, levels 1–3 (trips): {id, title, icon, end:{…}, hops:[{a:part, ask, done}]}: tap the part each clue asks for.
             play, level 4 (cases): {id, title, fault}: run tests, then find the part that isn't working.
   TESTS     the detective's tests. A test works only if every part on its trip works (works(), suspects()).
   lab()     the memory and storage lab: draw, save, power off and on, open.
   What we simplify is in the grown-ups' notes on the page. Skill IDs: code.inside.<level>. */
(function(root){
const PARTS={
  screen:{name:'screen',icon:'🖥️',kind:'out',does:'It shows you words, pictures and videos.',fact:'It is made of tiny dots of light called pixels. Most screens have more than a million!'},
  keyboard:{name:'keyboard',icon:'⌨️',kind:'in',does:'You press its keys to type letters and numbers.',fact:'Each key sends its own signal, so the computer knows which one you pressed.'},
  mouse:{name:'mouse',icon:'🖱️',kind:'in',does:'You slide it to move the pointer, and click it to choose things.',fact:'Many laptops have a touchpad that does the same job.'},
  processor:{name:'processor',icon:'⚙️',kind:'inside',does:'It follows the instructions in programs, super fast.',fact:'It can follow billions of instructions every second. It doesn’t think like you do: it does just what the program says, like Bolt.'},
  memory:{name:'memory',icon:'📝',kind:'inside',does:'It holds what the computer is using right now.',fact:'It’s like the top of a desk. It is very quick, but it goes blank when the power is off.'},
  storage:{name:'storage',icon:'🗄️',kind:'inside',does:'It keeps your saved things, even when the power is off.',fact:'It’s like a big bookshelf. It has lots more room than memory, but it is slower.'},
  camera:{name:'camera',icon:'📷',kind:'in',does:'It takes pictures of what is in front of it.',fact:'It turns light into signals the computer can use.'},
  microphone:{name:'microphone',icon:'🎤',kind:'in',does:'It picks up sounds, like your voice.',fact:'It turns sound into signals the computer can use.'},
  speaker:{name:'speaker',icon:'🔊',kind:'out',does:'It plays sounds that you can hear.',fact:'Part of it shakes very fast to make the sound.'},
  printer:{name:'printer',icon:'🖨️',kind:'out',does:'It puts words and pictures on paper.',fact:'Many printers use tiny dots of ink.'}};
const SIX=['screen','keyboard','mouse','processor','memory','storage'];
const TEN=[...SIX,'camera','microphone','speaker','printer'];
const SEVEN=[...SIX,'speaker'];
/* Level 4: memory is in the picture but has been checked already (the words say so), so it is never a suspect. */
const SUSPECTS=SEVEN.filter(p=>p!=='memory');

/* The picture: boxes in a 600-wide drawing. Extras sit in a row under the desk. */
const BOX={screen:[10,10,340,245],keyboard:[10,300,240,150],mouse:[262,300,92,150],
  processor:[396,24,178,128],memory:[396,166,178,128],storage:[396,308,178,128],
  camera:[10,480,136,130],microphone:[158,480,136,130],speaker:[306,480,136,130],printer:[454,480,136,130]};
const HUB=[[372,88],[396,88]];
const WIRE={screen:[[350,130],[372,130],...HUB],keyboard:[[130,300],[130,277],[372,277],...HUB],mouse:[[308,300],[308,277],[372,277],...HUB],
  memory:[[485,166],[485,152]],storage:[[574,372],[584,372],[584,88],[574,88]],
  camera:[[78,480],[78,465],[372,465],...HUB],microphone:[[226,480],[226,465],[372,465],...HUB],speaker:[[372,480],...HUB],printer:[[522,480],[522,465],[372,465],...HUB]};
/* Every wire goes to the processor, except the one between memory and storage. null: no wire. */
function wire(a,b){if(a===b)return null;if(b==='processor')return WIRE[a]||null;if(a==='processor')return WIRE[b]?[...WIRE[b]].reverse():null;
  if(a==='memory'&&b==='storage')return[[485,294],[485,308]];if(a==='storage'&&b==='memory')return[[485,308],[485,294]];return null}

const h=(a,ask,done,show)=>({a,ask,done,show});
const q=(id,a,text,why)=>({id,ask:'part',q:text,a,why});
const IO=['in','out'],MS=['memory','storage'];
const io=(id,a,text,why)=>({id,ask:'pick',of:IO,q:text,a,why});
const ms=(id,a,text,why)=>({id,ask:'pick',of:MS,q:text,a,why});

const LEVELS=[
{n:1,name:'Meet the parts',sub:'What each part of a computer does',icon:'🖥️',skill:'code.inside.1',parts:SIX,mix:{part:5},
 learn:[{id:'meet',title:'Tap every part',kind:'explore',text:'A computer is a team of parts. Tap each one to find out what it does.'},
  {id:'box',title:'Look inside the box',kind:'explore',only:['processor','memory','storage'],text:'We took the side off the box, so you can see in. Tap the three parts inside.',note:'On a laptop, tablet or phone, the same parts are hidden in one thin case. Only a grown-up opens a real computer, and only when it’s unplugged.'},
  {id:'key',title:'Follow a key press',kind:'keys',text:'Press a letter. Its signal goes from the keyboard to the processor, then to the screen.'}],
 practice:[
  q('I1-1','screen','Which part shows you words and pictures?','The screen shows you words, pictures and videos.'),
  q('I1-2','screen','Which part do you look at to watch a cartoon?','You watch cartoons on the screen.'),
  q('I1-3','keyboard','Which part has a key for every letter?','The keyboard has a key for every letter, from A to Z.'),
  q('I1-4','keyboard','Which part do you type your name on?','You press the keys on the keyboard to type your name.'),
  q('I1-5','mouse','Which part do you slide to move the pointer?','When you slide the mouse, the pointer moves too.'),
  q('I1-6','mouse','Which part do you hold in one hand and click?','You hold the mouse in one hand and click its button.'),
  q('I1-7','processor','Which part follows the instructions in a program?','The processor follows instructions, one after another, super fast.'),
  q('I1-8','processor','Every key press goes to this part, and it does what the program says. Which part?','The processor gets each key press and follows the program.'),
  q('I1-9','memory','Which part holds what the computer is using right now?','Memory holds what the computer is using right now.'),
  q('I1-10','memory','Which part holds things for now, but forgets them when the power is off?','Memory forgets when the power is off. Storage does not.'),
  q('I1-11','storage','Which part keeps your saved photos, even with the power off?','Storage keeps saved things, even with the power off.'),
  q('I1-12','storage','You saved a drawing. Which part keeps it safe until next week?','Storage keeps saved things until you want them again.')],
 play:[
  {id:'I1-p1',title:'Type the letter B',icon:'🅱️',end:{screen:'B'},hops:[
   h('keyboard','You want a B in your story. Which part do you type it on?','The keyboard sends a signal: “B was pressed!”'),
   h('processor','Which part gets the signal and follows the program?','The processor follows the program: put a B in the story.'),
   h('screen','Which part shows you the B?','There it is! The screen shows your B.')]},
  {id:'I1-p2',title:'Move the pointer',icon:'👆',end:{screen:'➤'},hops:[
   h('mouse','You want to move the pointer. Which part do you slide?','The mouse sends a signal: “I moved!”'),
   h('processor','Which part gets the signal and works out the pointer’s new place?','The processor works out where the pointer goes now.'),
   h('screen','Which part shows you the pointer in its new place?','The screen shows the pointer in its new place.')]},
  {id:'I1-p3',title:'Type a name, then click Done',icon:'✅',end:{screen:'✓'},hops:[
   h('keyboard','First you type a name. Which part do you use?','The keyboard sends a signal for each letter.'),
   h('processor','Where do the signals go, to be worked on?','The processor follows the program for each letter.'),
   h('screen','Which part shows you the letters?','The screen shows the name: BOLT.','BOLT'),
   h('mouse','Now slide the pointer to Done, and click. Which part do you use?','Click! The mouse sends a new signal.'),
   h('processor','Which part gets the click and follows the program?','The processor follows the program for Done.'),
   h('screen','Which part shows you a big green tick?','Done! In, work it out, out again. Computers do this all day long.')]}]},

{n:2,name:'In and out',sub:'Parts that bring things in, and parts that send things out',icon:'🔄',skill:'code.inside.2',parts:TEN,mix:{pick:3,part:2},
 learn:[{id:'more',title:'Meet four more parts',kind:'explore',only:['camera','microphone','speaker','printer'],text:'More parts can join the team. Tap the four new ones in the bottom row.'},
  {id:'inout',title:'In or out?',kind:'inout',text:'Some parts bring things IN to the computer. Some send things OUT to you. Press a button to light them up.'},
  {id:'touch',title:'A touch screen does both',kind:'cards',text:'A tablet or phone has a touch screen. It does two jobs!',cards:[['👆','IN','You tap it. Your tap goes in to the computer.'],['👀','OUT','It shows you pictures. They come out to you.']],end:'So ask: is something going in to the computer, or coming out to me?'}],
 practice:[
  io('I2-1','in','You type your name. Is that going in or coming out?','You are sending letters in to the computer.'),
  io('I2-2','in','You talk into the microphone. Is your voice going in or coming out?','The microphone brings your voice in to the computer.'),
  io('I2-3','in','You click a button with the mouse. Is the click going in or coming out?','Your click goes in to the computer.'),
  io('I2-4','in','You tap a picture on a touch screen. Is the tap going in or coming out?','Your tap goes in, so the computer knows what you chose.'),
  io('I2-5','in','The camera takes your photo. Is the photo going in or coming out?','The camera brings the picture in to the computer.'),
  io('I2-6','out','The speaker plays a song. Is the song going in or coming out?','The song comes out of the computer, so you can hear it.'),
  io('I2-7','out','The screen shows a cartoon. Is the cartoon going in or coming out?','The cartoon comes out of the computer, so you can see it.'),
  io('I2-8','out','The printer prints a map. Is the map going in or coming out?','The map comes out of the computer, on paper.'),
  io('I2-9','out','You hear a beep when you win. Is the beep going in or coming out?','The beep comes out of the computer, through the speaker.'),
  q('I2-10','microphone','Which part brings sounds in?','The microphone brings sounds in, like your voice.'),
  q('I2-11','speaker','Which part sends sounds out?','The speaker sends sounds out, so you can hear them.'),
  q('I2-12','camera','Which part takes a photo and brings it in?','The camera takes photos and brings them in.'),
  q('I2-13','printer','Which part sends your picture out on paper?','The printer sends words and pictures out on paper.')],
 play:[
  {id:'I2-p1',title:'Sing, then hear it back',icon:'🎶',end:{speaker:'🎵'},hops:[
   h('microphone','You sing a song. Which part picks up your voice?','The microphone turns your voice into signals.'),
   h('processor','Where do the signals go, to be worked on?','The processor follows the program: play the song back.'),
   h('speaker','Which part lets you hear your song?','The speaker plays your song. Lovely singing!')]},
  {id:'I2-p2',title:'Take a photo of Bolt',icon:'📸',end:{screen:'🤖'},hops:[
   h('camera','Say cheese, Bolt! Which part takes the picture?','The camera turns the picture into signals.'),
   h('processor','Where do the signals go, to be worked on?','The processor follows the program: get the photo ready.'),
   h('screen','Which part lights up with the photo, so you can see it?','The screen shows the photo. Good smile, Bolt!')]},
  {id:'I2-p3',title:'Make a poster',icon:'📜',end:{screen:'📜',printer:'📜'},hops:[
   h('keyboard','You type the words for a poster. Which part do you use?','The keyboard sends each letter in.'),
   h('processor','Where do the signals go, to be worked on?','The processor puts the words on the poster.'),
   h('screen','Which part lights up, so you can check the poster?','The screen shows the poster. It looks great!'),
   h('mouse','Now you slide the pointer to Print, and click. Which part do you use?','Click! That signal goes in too.'),
   h('processor','Which part gets the click and follows the program?','The processor follows the program for Print.'),
   h('printer','Which part puts the poster on paper?','The printer sends your poster out on paper. Hang it up!')]}]},

{n:3,name:'Memory and storage',sub:'What the computer is using now, and what it keeps',icon:'🗄️',skill:'code.inside.3',parts:SIX,mix:{pick:5},
 learn:[{id:'desk',title:'A desk and a bookshelf',kind:'cards',text:'A computer has two places to put things.',cards:[['📝','Memory','Like the top of your desk. It holds what you are using right now. When the power goes off, it’s wiped clean!'],['🗄️','Storage','Like a big bookshelf. It keeps your saved things, even with the power off.']],end:'Opening something copies it from the shelf to the desk. Saving copies it from the desk to the shelf.'},
  {id:'power',title:'What if the power goes off?',kind:'lab',text:'Draw a star. Then turn the power off and on. Now try it again, but press Save first!'},
  {id:'trip',title:'A stop at memory',kind:'watch',trip:'I3-d1',text:'In Level 1 we left out a stop. When you type, your letter also goes to memory, so the computer can remember it while you work. Press ▶ to watch.'}],
 demo:{id:'I3-d1',title:'Type the letter A',icon:'🅰️',end:{screen:'A'},hops:[
   h('keyboard','','You press A. The keyboard sends a signal.'),
   h('processor','','The processor follows the program: add an A to the story.'),
   h('memory','','Memory holds the A with the rest of your story.'),
   h('processor','','The processor gets the story ready to show.'),
   h('screen','','The screen shows your A.')]},
 practice:[
  ms('I3-1','memory','You are typing a story, and you haven’t saved it yet. Where is it?','It’s in memory, with the things you are using right now. Save it to keep it!'),
  ms('I3-2','memory','Which one goes blank when the power goes off?','Memory goes blank when the power is off. Storage does not.'),
  ms('I3-3','storage','Which one keeps your photos while the computer is off?','Storage keeps saved things, even with the power off.'),
  ms('I3-4','storage','You saved a drawing on this computer last week. Where is it kept?','Saved things are kept in storage.'),
  ms('I3-5','memory','You open a game. Where is it copied to, so you can play it now?','It’s copied to memory, where the processor can get at it quickly.'),
  ms('I3-6','storage','You press Save. Where does the copy go?','Saving puts a copy in storage, so it isn’t lost.'),
  ms('I3-7','memory','Which one is like the top of a desk?','Memory is like a desk: it holds what you are using right now.'),
  ms('I3-8','storage','Which one is like a big bookshelf?','Storage is like a bookshelf: things wait there until you need them.'),
  ms('I3-9','memory','A game is counting your points as you play. Where is the number?','It’s in memory, because the game is using it right now.'),
  ms('I3-10','storage','You closed a game on this computer. Where does the game wait until next time?','Games wait in storage until you open them again.')],
 play:[
  {id:'I3-p1',title:'Save your story',icon:'💾',end:{memory:'📖',storage:'📖'},start:{screen:'📖',memory:'📖'},hops:[
   h('mouse','Your story is open. Slide the pointer to Save, and click. Which part do you use?','Click! The mouse sends a signal.'),
   h('processor','Which part gets the click and follows the Save program?','The processor follows the program for Save.'),
   h('memory','You are using the story right now. Which part inside the box is holding it?','Memory is holding your story. But memory goes blank with no power!'),
   h('storage','Which part will keep a copy, even with the power off?','Storage keeps a copy. Your story is safe!')]},
  {id:'I3-p2',title:'Type the last word',icon:'✍️',end:{screen:'END',memory:'END'},hops:[
   h('keyboard','You type the word END. Which part do you use?','The keyboard sends the letters in.'),
   h('processor','Where do the signals go, to be worked on?','The processor follows the program: add END to the story.'),
   h('memory','You are still writing. Which part holds the new word for now?','Memory holds the word while you work.'),
   h('processor','Which part follows the program again, to get the page ready to show?','The processor gets the page ready.'),
   h('screen','Which part shows you the page?','The screen shows END. Don’t forget to save!')]},
  {id:'I3-p3',title:'Open a saved drawing',icon:'🖼️',end:{screen:'🦋',memory:'🦋',storage:'🦋'},start:{storage:'🦋'},hops:[
   h('mouse','Slide the pointer to your drawing, and click to open it. Which part do you use?','Click! The mouse sends a signal.'),
   h('processor','Which part gets the click and follows the Open program?','The processor follows the program for Open.'),
   h('storage','You saved the drawing last week. Which part kept it?','Storage kept it safe all week.'),
   h('memory','You want to use it now. Which part does it get copied to?','Now a copy is in memory, ready to use.'),
   h('processor','Which part follows the program to get the picture ready to show?','The processor gets the picture ready.'),
   h('screen','Which part shows you the drawing?','There’s your butterfly! What a trip.')]}]},

{n:4,name:'Computer detective',sub:'Use clues to find the part that isn’t working',icon:'🕵️',skill:'code.inside.4',parts:SEVEN,only:SUSPECTS,mix:{case:5},
 learn:[{id:'clue',title:'What still works?',kind:'clues',fault:'keyboard',text:'Bolt’s computer has a problem. If a test works, every part on its trip is fine. If a test fails, one part on its trip isn’t working. (Memory has been checked already. It’s fine.)'},
  {id:'two',title:'Two tests are better than one',kind:'cards',text:'You press a key and no letter shows up. Is it the keyboard, or the screen? One test can’t tell you!',cards:[['🖱️','Try a click','The picture on the screen changes. So the screen is fine!'],['⌨️','So it must be…','The keyboard! It’s the only part left that could be stopping the letter.']],end:'Programmers find bugs the same way: change one thing at a time, and look at what still works.'},
  {id:'try',title:'Solve a case',kind:'case',case:{id:'I4-d1',title:'A case to try',fault:'screen'},text:'Run some tests. When only one part is left that could be the trouble, tap it in the picture.'}],
 practice:['keyboard','mouse','screen','speaker','storage'].map((f,i)=>({id:'I4-'+(i+1),ask:'case',fault:f})),
 play:[{id:'I4-p1',title:'Bolt’s computer',fault:'speaker'},{id:'I4-p2',title:'The library computer',fault:'mouse'},{id:'I4-p3',title:'Grandpa’s computer',fault:'storage'}]}];

/* ---------- The detective's model ---------- */
const TESTS=[
  {id:'type',icon:'⌨️',name:'Press a letter key',yes:'The letter shows up on the screen.',no:'No letter shows up.',trip:['keyboard','processor','screen']},
  {id:'click',icon:'🖱️',name:'Click a picture',yes:'The picture on the screen changes.',no:'Nothing changes on the screen.',trip:['mouse','processor','screen']},
  {id:'beep',icon:'🎹',name:'Press a key to make a beep',yes:'You hear a beep.',no:'You hear nothing.',trip:['keyboard','processor','speaker']},
  {id:'song',icon:'🎵',name:'Click to play a song',yes:'You hear the song.',no:'You hear nothing.',trip:['mouse','processor','speaker']},
  {id:'open',icon:'🖼️',name:'Click to open a saved drawing',yes:'The drawing opens on the screen.',no:'No drawing opens.',trip:['mouse','processor','storage','processor','screen']}];
const testOf=id=>TESTS.find(t=>t.id===id);
/* A test needs just the parts on its trip, the same trip the child reads on its button. */
const needs=t=>new Set(t.trip);
const works=(fault,t)=>!needs(t).has(fault);
/* results: [{id, ok}]. The parts that could still be the trouble (exactly one part isn't working). */
const suspects=(results,cleared=[])=>SUSPECTS.filter(p=>!cleared.includes(p)&&results.every(r=>works(p,testOf(r.id))===r.ok));
const cleared=results=>{const s=new Set();results.forEach(r=>{if(r.ok)needs(testOf(r.id)).forEach(p=>s.add(p))});return SUSPECTS.filter(p=>s.has(p))};
/* The shortest list of tests, with at least one that fails, that leaves only this part. The failed test comes first. */
function evidence(fault){const all=TESTS.map(t=>({id:t.id,ok:works(fault,t)}));
  const sets=[[]];all.forEach(r=>{sets.slice().forEach(s=>sets.push([...s,r]))});
  return sets.filter(s=>{const x=suspects(s);return s.some(r=>!r.ok)&&x.length===1&&x[0]===fault}).sort((a,b)=>a.length-b.length||cost(a)-cost(b))[0].sort((a,b)=>a.ok-b.ok)}
const cost=s=>s.reduce((n,r)=>n+TESTS.findIndex(t=>t.id===r.id),0);
const the=p=>(p==='memory'||p==='storage'?'':'the ')+PARTS[p].name;
const listOf=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
/* Why it must be this part, from the tests that were run (lit: parts the Flashlight showed are fine). For example:
   “Click a picture” worked, so the mouse, processor and screen are fine. “Press a letter key” failed. That leaves the keyboard.
   Only call it when suspects(results, lit) is just this part. */
function explain(fault,results,lit=[]){const nm=r=>`“${testOf(r.id).name}”`,ok=results.filter(r=>r.ok),bad=results.filter(r=>!r.ok),fine=cleared(ok).filter(p=>!lit.includes(p));
  const say=[ok.length?`${ok.length===1?nm(ok[0])+' worked':'Some tests worked'}, so ${fine.length?`the ${listOf(fine.map(p=>PARTS[p].name))} are fine. `:'those parts are fine. '}`:'',lit.length?`The flashlight showed that ${listOf(lit.map(the))} ${lit.length>1?'are':'is'} fine. `:''].join('');
  const alone=set=>{const x=SUSPECTS.filter(p=>!cleared(ok).includes(p)&&!lit.includes(p)&&set.every(r=>testOf(r.id).trip.includes(p)));return x.length===1&&x[0]===fault};
  if(!bad.length)return say+`That leaves only ${the(fault)}.`;
  const one=bad.find(r=>alone([r]));if(one)return say+`${nm(one)} failed. That leaves ${the(fault)}.`;
  for(let i=0;i<bad.length;i++)for(let j=i+1;j<bad.length;j++)if(alone([bad[i],bad[j]]))return say+`${nm(bad[i])} and ${nm(bad[j])} both failed. The only part left on both trips is ${the(fault)}.`;
  return say+`The only part left on every failed trip is ${the(fault)}.`}

/* ---------- The memory and storage lab ---------- */
const labStart=()=>({on:true,mem:false,sto:false,shown:false});
/* Returns {s: new state, say}. Actions: draw, save, power, open. */
function lab(s,act){const n={...s};
  if(act==='power'){if(s.on){const lost=s.mem&&!s.sto;n.on=n.mem=n.shown=false;return{s:n,say:lost?'Power off. Memory went blank, and the star wasn’t saved. It’s gone!':s.sto?'Power off. Memory went blank, but storage still has your star.':'Power off. Memory is blank.'}}
    n.on=true;return{s:n,say:s.sto?'Power on. Your star is waiting in storage. Press Open!':'Power on. There’s nothing in storage. Draw a new star.'}}
  if(!s.on)return{s:n,say:'The power is off. Turn it on first.'};
  if(act==='draw'){n.mem=n.shown=true;return{s:n,say:'You drew a star. It’s in memory, because you are using it now.'}}
  if(act==='save'){if(!s.mem)return{s:n,say:'There’s nothing to save yet. Draw a star first.'};n.sto=true;return{s:n,say:'Saved! Now storage has a copy of your star.'}}
  if(act==='open'){if(!s.sto)return{s:n,say:'There’s nothing in storage to open.'};n.mem=n.shown=true;return{s:n,say:'Open! The star was copied from storage to memory, and it’s on the screen.'}}
  return{s:n,say:''}}

const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
/* Five practice questions for a level. No answer comes up twice for "tap the part" questions; in/out and memory/storage are mixed. */
function pickPractice(lv){const out=[];
  for(const [ask,n] of Object.entries(lv.mix)){const pool=shuffle(lv.practice.filter(x=>x.ask===ask)),used={};const cap=ask==='pick'?Math.ceil(n/2):1;
    for(const x of pool){const k=x.a||x.fault;if(out.filter(o=>o.ask===ask).length>=n)break;if((used[k]||0)>=cap)continue;used[k]=(used[k]||0)+1;out.push(x)}}
  return shuffle(out)}
/* Stars for a trip or a case: none wrong 3, one wrong 2, more 1. */
const stars=slips=>slips===0?3:slips===1?2:1;

const I={PARTS,SIX,TEN,SEVEN,SUSPECTS,BOX,wire,LEVELS,TESTS,testOf,needs,works,suspects,cleared,evidence,explain,labStart,lab,pickPractice,stars,the,listOf};
root.Inside=I;if(typeof module!=='undefined'&&module.exports)module.exports=I;
})(typeof window!=='undefined'?window:globalThis);

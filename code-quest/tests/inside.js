/* Inside a Computer check. Run from the repo root:  node code-quest/tests/inside.js   (--table lists every key)
   The facts below are written out here on their own, not read from inside/parts.js, so a wrong key can't agree with itself.
   - Practice: every question matches the facts for one answer only, and that answer is its key; its "why" names the answer.
   - Trips: every clue matches the facts for its stop only and doesn't name it; every hop follows a real wire; a trip starts at a part
     that brings things in, and ends at one that sends things out (or in storage, for Save).
   - Cases: one broken part at a time, worked out only from the trip printed on each test's button. The five tests always leave one part,
     each practice case's clues leave one part (and one clue fewer doesn't), and the explanation names the right parts.
   - The memory and storage lab: every sequence of 7 presses. Memory is always blank after power off; storage never is.
   - The picks: 5 questions, never the same one twice. Sizes, wording lengths, wires that touch their parts, and star rules. */
const I=require('../inside/parts.js');const fails=[],table=[];let n=0;const bad=(w,m)=>fails.push(`${w}: ${m}`);
const words=s=>s.split(/\s+/).filter(Boolean).length;

/* What makes each answer right, in the words questions use. */
const FACT={
  screen:/shows? you|look at to watch|lights up/i,
  keyboard:/\btype\b[^.?]*(your name|a name|on\?|word|words)|key for every letter|\btype it on|First you type|type the word/i,
  mouse:/\bslide\b|hold in one hand and click/i,
  processor:/follows? the|follows the instructions|does what the program says|to be worked on|works out/i,
  memory:/using (it |the story )?right now|use it now|for now|forgets them/i,
  storage:/even with the power off|safe until|kept it|saved the drawing last week/i,
  camera:/takes? (a photo|the picture)/i,microphone:/brings sounds in|picks up your voice/i,
  speaker:/sends sounds out|lets you hear/i,printer:/on paper/i};
/* The question itself is the sentence that ends in "?" (the lines before it only set the scene), except where the scene is the clue. */
const asked=t=>{const s=t.match(/[^.?!]+[.?!]+/g).map(x=>x.trim());return s};
function facts(id,text,key,among){n++;const hit=k=>FACT[k].test(text)&&among.includes(k);
  if(!hit(key))bad(id,`no fact here says “${key}”: ${text}`);
  /* Another part's fact may set the scene, but then the asking sentence must fit the key alone. */
  const others=among.filter(k=>k!==key&&hit(k));
  if(others.length){const s=asked(text),last=s[s.length-1],prev=s.length>1?s[s.length-2]:'';const narrow=[last,prev+' '+last].find(t=>FACT[key].test(t)&&!among.some(k=>k!==key&&FACT[k].test(t)));
    if(!narrow)bad(id,`could also be ${others.join(', ')}: ${text}`)}}
const IN=/^(You (type|talk|click|tap)|The camera takes)/,OUT=/^(The (speaker plays|screen shows|printer prints)|You hear)/;
const MEM=/haven’t saved|goes blank|so you can play it now|top of a desk|as you play/,STO=/while the computer is off|last week|You press Save|bookshelf|You closed/;

/* Levels */
if(I.LEVELS.length!==4)bad('levels','expected 4');const ids=new Set(),uniq=id=>{if(ids.has(id))bad(id,'id used twice');ids.add(id)};
for(const L of I.LEVELS){const w='level '+L.n;
  if(L.skill!=='code.inside.'+L.n)bad(w,'skill id');if(L.learn.length!==3)bad(w,'learn has 3 tabs');if(L.play.length!==3)bad(w,'play has 3');
  if(Object.values(L.mix).reduce((a,b)=>a+b)!==5)bad(w,'practice is 5 questions');
  for(const t of L.learn){if(words(t.text)>40)bad(w+' learn '+t.id,`text is ${words(t.text)} words`);(t.only||[]).forEach(p=>{if(!L.parts.includes(p))bad(t.id,'part not in the picture: '+p)})}
  for(const x of L.practice){uniq(x.id);n++;
    if(x.ask==='case'){if(!I.SEVEN.includes(x.fault))bad(x.id,'fault');continue}
    if(words(x.q)>20)bad(x.id,`question is ${words(x.q)} words`);if(words(x.why)>16)bad(x.id,`why is ${words(x.why)} words`);
    table.push(`${x.id.padEnd(6)} ${String(x.a).padEnd(11)} ${x.q}`);
    if(x.ask==='part'){if(!L.parts.includes(x.a))bad(x.id,'answer not in the picture');facts(x.id,x.q,x.a,L.parts);
      if(new RegExp('\\b'+x.a+'\\b','i').test(x.q))bad(x.id,'the question names its answer');if(!new RegExp(x.a,'i').test(x.why))bad(x.id,'the why does not name the answer')}
    else{if(x.of.length!==2||!x.of.includes(x.a))bad(x.id,'choices');
      const [A,B]=x.of[0]==='in'?[IN,OUT]:[MEM,STO],a=A.test(x.q),b=B.test(x.q);
      if(a===b)bad(x.id,'the facts here do not settle it: '+x.q);else if(x.of[a?0:1]!==x.a)bad(x.id,`key is ${x.a}, the facts say ${x.of[a?0:1]}`);
      const say=x.of[0]==='in'?(x.a==='in'?/\bin\b/:/\bout\b/):x.a==='memory'?/memory/i:/storage/i;if(!say.test(x.why))bad(x.id,'the why does not say the answer')}}
  for(let k=0;k<2000;k++){const p=I.pickPractice(L);if(p.length!==5||new Set(p.map(x=>x.id)).size!==5){bad(w,'pickPractice gave '+p.map(x=>x.id));break}
    if(L.mix.part===5&&new Set(p.map(x=>x.a)).size!==5){bad(w,'the same answer twice');break}
    if(L.mix.pick&&new Set(p.filter(x=>x.ask==='pick').map(x=>x.a)).size!==2){bad(w,'two-way questions all have the same answer');break}}}

/* Trips */
const INPUT=['keyboard','mouse','camera','microphone'],OUTPUT=['screen','speaker','printer'];
for(const L of I.LEVELS.slice(0,3))for(const t of [...L.play,...(L.demo?[L.demo]:[])]){uniq(t.id);const demo=t===L.demo,seq=t.hops.map(h=>h.a);n++;
  table.push(`${t.id.padEnd(6)} ${seq.join(' → ')}`);
  if(!INPUT.includes(seq[0]))bad(t.id,'must start with a part that brings things in');
  if(!OUTPUT.includes(seq[seq.length-1])&&!(seq[seq.length-1]==='storage'&&/Save/.test(t.title)))bad(t.id,'must end with a part that sends things out');
  const from=[];seq.forEach((a,i)=>{const h=t.hops[i],id=`${t.id} stop ${i+1}`;if(!L.parts.includes(a))bad(id,'not in the picture');
    if(i&&!OUTPUT.includes(seq[i-1])&&!I.wire(seq[i-1],a))bad(id,`no wire from ${seq[i-1]} to ${a}`);
    if(i&&OUTPUT.includes(seq[i-1])&&!INPUT.includes(a))bad(id,'after something comes out, the next thing must come in');
    if(OUTPUT.includes(a)&&seq[i-1]!=='processor')bad(id,'only the processor sends things out');
    if(INPUT.includes(a)&&seq[i+1]!=='processor')bad(id,'everything that comes in goes to the processor');
    if(words(h.done)>16)bad(id,`done is ${words(h.done)} words`);
    if(!demo){if(words(h.ask)>20)bad(id,`clue is ${words(h.ask)} words`);if(new RegExp('\\b'+a+'\\b','i').test(h.ask))bad(id,'the clue names the answer');if(!/\?$/.test(h.ask))bad(id,'the clue is a question');facts(id,h.ask,a,L.parts)}
    from.push(a)});
  for(const k of Object.keys({...t.end,...t.start}))if(!L.parts.includes(k))bad(t.id,'shows something in a part that is not there: '+k)}

/* Cases: what each test needs, written out again */
const NEED={type:'keyboard screen',click:'mouse screen',beep:'keyboard speaker',song:'mouse speaker',open:'mouse storage screen'};
const ALL=['keyboard','mouse','screen','speaker','storage','processor'];
const truth=(fault,test)=>!(fault==='processor'||NEED[test].split(' ').includes(fault));
if(I.TESTS.map(t=>t.id).join()!==Object.keys(NEED).join())bad('tests','ids');
if([...I.SUSPECTS].sort().join()!==[...ALL].sort().join())bad('SUSPECTS','parts');
if(!/Memory has been checked/.test(I.LEVELS[3].learn[0].text)||I.LEVELS[3].only!==I.SUSPECTS)bad('level 4','memory is not a suspect, so the words must say so and it must not be tappable');
/* The child can only use the trip printed on the button, so it must be exactly what the test needs. */
for(const t of I.TESTS)if([...new Set(t.trip)].sort().join()!==(NEED[t.id]+' processor').split(' ').sort().join())bad('test '+t.id,'the printed trip is not what it needs');
const left=rs=>ALL.filter(p=>rs.every(r=>truth(p,r.id)===r.ok)).sort();
for(const t of I.TESTS){t.trip.forEach((a,i)=>{if(i&&!I.wire(t.trip[i-1],a))bad('test '+t.id,`no wire ${t.trip[i-1]} to ${a}`)});
  for(const f of ALL){n++;if(I.works(f,t)!==truth(f,t.id))bad('test '+t.id,`with a broken ${f}`)}}
const cases=[...I.LEVELS[3].practice,...I.LEVELS[3].play,...I.LEVELS[3].learn.filter(t=>t.fault||t.case).map(t=>t.case||{id:'learn '+t.id,fault:t.fault})];
for(const c of cases){const f=c.fault;if(!/^I4-\d|learn/.test(c.id))uniq(c.id);
  const all=I.TESTS.map(t=>({id:t.id,ok:truth(f,t.id)}));
  /* every set of tests the child could run, in the page's words: suspects() must match, and never drop the real one */
  for(let m=0;m<32;m++){n++;const rs=all.filter((_,i)=>m>>i&1),s=[...I.suspects(rs)].sort();if(s.join()!==left(rs).join())bad(c.id,'suspects');if(!s.includes(f))bad(c.id,'lost the real fault')}
  if(left(all).join()!==f)bad(c.id,`five tests leave ${left(all)}`);
  const ev=I.evidence(f);if(left(ev).join()!==f)bad(c.id,`clues leave ${left(ev)}`);ev.forEach((_,i)=>{if(left(ev.filter((_,j)=>j!==i)).length===1)bad(c.id,'a clue is not needed')});
  if(ev.some(r=>r.ok!==truth(f,r.id)))bad(c.id,'a clue is false');if(ev[0].ok)bad(c.id,'the failed test comes first');
  /* The explanation, read as a child would, for every order the tests can be run in and every Flashlight: the parts it
     calls fine must be on a trip that worked, and the failed tests it names must leave only this part. */
  const NAME=Object.fromEntries(I.TESTS.map(t=>[t.name,t.id]));
  const read=(rs,lit,w)=>{n++;const x=I.explain(f,rs,lit),the=f==='storage'?f:'the '+f;if(!x.endsWith(the+'.'))bad(w,'does not end with the answer: '+x);
    const fine=ALL.filter(p=>new RegExp('\\b'+p+'\\b').test((x.match(/[^.]*(is|are) fine/g)||[]).join())),okp=ALL.filter(p=>lit.includes(p)||rs.some(r=>r.ok&&(NEED[r.id]+' processor').split(' ').includes(p)));
    fine.filter(p=>!okp.includes(p)).forEach(p=>bad(w,`says ${p} is fine without a clue: ${x}`));okp.filter(p=>!fine.includes(p)).forEach(p=>bad(w,`does not say ${p} is fine: ${x}`));
    const named=(x.match(/“[^”]+”/g)||[]).map(z=>NAME[z.slice(1,-1)]),fails=named.filter(id=>!truth(f,id));named.forEach(id=>{if(!rs.some(r=>r.id===id))bad(w,'names a test that was not run: '+x)});
    const use=/every failed trip/.test(x)?rs.filter(r=>!r.ok).map(r=>r.id):fails,rest=ALL.filter(p=>!fine.includes(p)&&use.every(id=>(NEED[id]+' processor').split(' ').includes(p)));
    if(rest.join()!==f)bad(w,`its words leave ${rest.join(', ')}: ${x}`)};
  const walk=(rs,lit)=>{const s=left(rs).filter(p=>!lit.includes(p));if(s.length===1){read(rs,lit,`${c.id} after ${rs.map(r=>r.id)} ${lit}`);return}all.filter(r=>!rs.some(z=>z.id===r.id)).forEach(r=>walk([...rs,r],lit))};
  walk([],[]);ALL.filter(p=>p!==f).forEach(p=>walk([],[p]));read(ev,[],c.id+' clues');
  table.push(`${c.id.padEnd(9)} ${f.padEnd(9)} ${ev.map(r=>r.id+(r.ok?'✓':'✗')).join(' ')}`)}
if(I.LEVELS[3].play.some(c=>ALL.some(p=>c.title.toLowerCase().includes(p))))bad('case titles','give the answer away');

/* The lab */
const ACT=['draw','save','open','power'];(function go(s,d,ever){n++;if(d===7)return;for(const a of ACT){const r=I.lab(s,a),t=r.s;if(!r.say)bad('lab','no words for '+a);
  if(!t.on&&(t.mem||t.shown))bad('lab','memory must be blank with the power off');if(s.sto&&!t.sto)bad('lab','storage lost something');if(t.sto&&!s.sto&&!(a==='save'&&s.mem))bad('lab','storage filled itself');
  if(a==='open'&&s.on&&s.sto&&!t.mem)bad('lab','Open copies to memory');if(t.shown&&!t.mem)bad('lab','the screen shows something memory does not hold');
  if(a==='power'&&s.on&&s.mem&&!s.sto&&!/gone/.test(r.say))bad('lab','losing the star must be said');go(t,d+1)}})(I.labStart(),0);

/* The picture: wires touch their parts, parts don't overlap, and every part is big enough to tap on a phone (308 px wide card) */
const B=I.BOX,on=(p,[x,y,w,h])=>p[0]>=x&&p[0]<=x+w&&p[1]>=y&&p[1]<=y+h;
for(const k of I.TEN){n++;if(k!=='processor'){const w=I.wire(k,'processor');if(!on(w[0],B[k])||!on(w[w.length-1],B.processor))bad(k,'wire does not touch');}
  if(Math.min(B[k][2],B[k][3])*308/600<44)bad(k,'smaller than 44 px on a phone');
  for(const j of I.TEN)if(j!==k){const [a,b,c,d]=B[k],[e,f,g,h]=B[j];if(a<e+g&&e<a+c&&b<f+h&&f<b+d)bad(k,'overlaps '+j)}
  const p=I.PARTS[k];if(p.kind!==(INPUT.includes(k)?'in':OUTPUT.includes(k)?'out':'inside'))bad(k,'kind');if(words(p.does)>14||words(p.fact)>30)bad(k,'too many words')}
if([0,1,2,3].map(I.stars).join()!=='3,2,1,1')bad('stars','rules');

if(process.argv.includes('--table'))console.log(table.join('\n')+'\n');
console.log(`${n} checks: ${ids.size} questions, trips and cases. ${fails.length?fails.length+' problem(s):\n'+fails.join('\n'):'No problems.'}`);process.exit(fails.length?1:0);

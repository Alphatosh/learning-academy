/* Answer-key check for Music Studio. Run from the repo root:  node music-studio/tests/keys.js
   Generates thousands of questions for every room, level, band and question type and checks that each one
   has exactly one right answer, that the answer matches the picture, and that the explanations are true. */
const store={};
global.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};
global.window=global;global.AudioContext=function(){};/* so 'hear' questions are made */global.matchMedia=()=>({matches:false});global.document={readyState:'complete',querySelectorAll:()=>[],documentElement:{classList:{toggle(){}},dataset:{}},addEventListener(){}};
require('../shared/academy.js');require('../shared/music.js');
const M=window.Music,R=M.ROOMS,fails=[];let n=0;
const bad=(msg,q)=>{if(fails.length<30)fails.push(msg+' :: '+JSON.stringify({id:q&&q.id,text:q&&q.text,ans:q&&q.ans}))};
const LINES={64:1,67:1,71:1,74:1,77:1},SPACES={65:1,69:1,72:1,76:1};
/* Staff: the drawing must put line notes on lines and space notes in spaces. */
for(const m of [60,62,64,65,67,69,71,72,74,76,77]){const svg=M.staff(m),cy=+/class="head [^"]*" cx="[\d.]+" cy="([\d.-]+)"/.exec(svg)[1];
  const onLine=[20,32,44,56,68].includes(cy);if(LINES[m]&&!onLine||SPACES[m]&&onLine)bad('staff position '+m+' y='+cy);
  if(m===60&&!/class="ledger" d="M[\d.]+ 80H/.test(svg))bad('middle C needs a ledger line');
  const said=M.SPOT[m];if(LINES[m]&&!/line/.test(said)||SPACES[m]&&!/space/.test(said))bad('words for '+m+': '+said)}
for(const band of ['rookie','pro'])for(const id of ['keys','notes','rhythm'])for(const lv of R[id].levels)for(const type of [...new Set(R[id].order.concat(R[id].playTypes||[]))])
 for(let i=0;i<4000;i++){const q=R[id].question(lv,{type,band,last:null});n++;
  if(q.answer==='keys'){const ws=[];for(let m=60;m<=72;m++)ws.push(m);const ok=ws.filter(q.ok);
    if(!ok.length||ok.some(m=>!M.isWhite(m)||M.letter(m)!==q.id)||ok.length!==q.rights.length)bad('keys find',q);
    if(!(lv.notes.includes(q.id)))bad('find outside level',q);continue}
  const vs=q.choices.map(c=>c.v);if(new Set(vs).size!==vs.length)bad('duplicate choices',q);
  if(vs.filter(v=>v===q.ans).length!==1)bad('answer not exactly once',q);
  if(band==='rookie'&&vs.length>4)bad('too many rookie choices',q);
  if(id==='keys'){if(M.letter(q.play)!==q.ans)bad('key name',q);if(!lv.notes.includes(q.ans))bad('outside level',q)}
  if(id==='notes'){if(!lv.notes.includes(q.id))bad('note outside level',q);
    if(type==='read'&&M.letter(q.id)!==q.ans)bad('read ans',q);
    if(type==='where'){if(+q.ans!==q.id)bad('where ans',q);const ls=vs.map(v=>M.letter(+v));if(ls.filter(l=>l===M.letter(q.id)).length!==1)bad('two choices with the asked letter',q)}}
  if(id==='rhythm'){const units=lv.units;
    if(type==='say'&&(!units.includes(q.ans)||!vs.every(v=>units.includes(v))))bad('say',q);
    if(type!=='say'){const bar=q.id.split(' '),beats=bar.reduce((s,u)=>s+M.U[u].beats,0);
      if(beats!==4)bad('bar is not 4 beats',q);if(!bar.every(u=>units.includes(u)))bad('unit outside level',q);
      if(type==='count'&&+q.ans!==bar.reduce((s,u)=>s+M.claps(u),0))bad('clap count',q);
      if(q.ear){vs.forEach(v=>{if(v.split(' ').reduce((s,u)=>s+M.U[u].beats,0)!==4)bad('choice not 4 beats',q)});
        const sig=vs.map(v=>M.onsets(v.split(' ')).map(o=>o.t).join(','));if(new Set(sig).size!==sig.length)bad('two rhythm choices sound the same',q)}}}}
/* The music facts the rooms rely on. */
const facts=[[M.U.q.beats===1&&M.claps('q')===1,'ta'],[M.U.ee.beats===1&&M.claps('ee')===2,'ti-ti'],[M.U.h.beats===2&&M.claps('h')===1,'ta-a'],[M.U.r.beats===1&&M.claps('r')===0,'shh'],
  [M.letter(60)==='C'&&M.letter(62)==='D'&&M.letter(77)==='F'&&!M.isWhite(61)&&M.isWhite(64)&&M.isWhite(65),'note names']];
facts.forEach(([ok,what])=>{if(!ok)bad('fact: '+what)});
console.log(`${n} questions checked. ${fails.length?fails.length+' problem(s):\n'+fails.join('\n'):'No problems.'}`);process.exit(fails.length?1:0);

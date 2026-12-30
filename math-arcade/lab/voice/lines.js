/* Lines for the recorded voice in the Hands-on Lab: everything Pip can say in every number set of every lesson and
   mini-game (Lab.SETS, in ../../shared/lab.js), the ends of the games, and the sticker for My Burrow after 3 stars.
   What the tools say about a build that isn't right yet is in heard.json (made by toolsay.js, next to this file).
   Run from the repo root:  node math-arcade/lab/voice/lines.js  prints them as JSON. */
const vm=require('vm'),fs=require('fs'),path=require('path'),LAB=path.join(__dirname,'..');
/* the Lab's own files, in the order its page loads them, with a tiny stand-in for the browser */
const ctx={console,Math,JSON,Promise,setTimeout,clearTimeout,Set,Map,localStorage:{getItem:()=>null,setItem(){},removeItem(){},key:()=>null,length:0},
  matchMedia:()=>({matches:false}),document:{addEventListener(){},querySelectorAll:()=>[],querySelector:()=>null,documentElement:{dataset:{}}}};
ctx.window=ctx;vm.createContext(ctx);
for(const m of fs.readFileSync(path.join(LAB,'index.html'),'utf8').matchAll(/<script src="([^"]+)"><\/script>/g))
  if(!/profiles\.js$|voice\.js$|clips\.js$/.test(m[1]))vm.runInContext(fs.readFileSync(path.join(LAB,m[1]),'utf8'),ctx,{filename:m[1]});
const {Lab,Burrow}=ctx,out=new Set(),say=x=>[].concat(x||[]).forEach(t=>{if(typeof t==='string'&&t)out.add(Lab.spoken(t))});
for(const p of [...Lab.PRAISE,'That’s it!','Watch me help.','Your turn! Press “I’m done” when it looks right.','Try again.','That’s a new best!','Get 7 or 8 right first time for 3 stars.','Top marks!'])say(p);
const plays=[...Lab.LESSONS.map(l=>[l.id,()=>l.make()]),...Object.values(Lab.GAMES).map(g=>['game-'+g.id,()=>g.rounds()])];
for(const [id,make] of plays)for(let n=0;n<Lab.SETS;n++)for(const st of Lab.numbers(id,n,make)){
  say(st.say);say(st.hints);say(st.done);say(st.why);if(st.watch)say(st.watch.say);if(st.switchTo)say(st.switchTo.say);if(st.ask)say(`The answer is ${st.ask.ans}.`)}
/* the end of a lesson: Pip's story */
for(const l of Lab.LESSONS){const c=ctx.Arcade.CONCEPTS[l.concept];say(!c||c.cup!=='lab'?`Lesson done! You earned a star ⭐ and a Turbo Token for ${c?c.skill:'this skill'}.`:`Lesson done! You earned a star ⭐.`)}
for(const g of Lab.GROUPS){const S=g.story;say(S.end);for(const b of Object.values(S.beats))say(`📖 <b>${S.title}:</b> ${b}`)}say(Lab.FINALE);
/* the end of a mini-game (the same words as finish() in ../game.js) */
for(const G of Object.values(Lab.GAMES)){say(G.intro);say(`${G.title} done!`)}
for(let got=0;got<=8;got++){const s=got>=7?3:got>=5?2:1,w=`${s} ${s===1?'star':'stars'}`;
  say(got>=4?`You got ${got} of 8 right first time and earned ${w}.`:`You finished all 8 rounds and earned ${w}${got?`, with ${got} right first time`:''}.`)}
for(const id of Object.keys(Burrow.STICKERS).filter(id=>id.startsWith('lab-')))say(`Pip gives you a sticker for your burrow: the ${Burrow.STICKERS[id].name}!`);
/* what the tools say about counts a child can reach in many ways (toolsay.js finds the rest) */
const many=(n,w,ws=w+'s')=>`${n} ${n===1?w:ws}`;say('Tap Undo.');
for(let n=0;n<=19;n++){say(`You have ${many(n,'one')}.`);if(n<10)say(`You have ${many(n,'ten')}.`);if(n)say(`Hoppy made ${many(n,'hop')}.`);if(n>9)say(`There are ${n} ones.`)}
for(let n=1;n<=9;n++)for(const v of ['adding','taking away'])say(`That’s too many: ${v} ${n} needs ${many(n,'hop')}.`),say(`${v[0].toUpperCase()+v.slice(1)} ${n} needs ${many(n,'hop')}.`);
for(const [id,make] of plays)for(let n=0;n<Lab.SETS;n++)for(const st of Lab.numbers(id,n,make))if(st.goal&&st.goal.kind==='build'){const g=st.goal.n;
  say(`${g} needs ${many(Math.floor(g/10),'ten')}.`);say(`${g} needs ${many(g%10,'one')}.`)}
module.exports=[...out];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));

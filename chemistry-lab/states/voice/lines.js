/* Lines for the recorded voice that play can't easily reach: every sentence in this room's content file
   (states.js: levels, questions, reasons, goals) and the fixed lines around them. heard.json (found by playing,
   shared/voice-make/harvest.js) has the rest.  Run from the repo root:  node chemistry-lab/states/voice/lines.js  prints them as JSON. */
const path=require('path'),{fromScripts}=require('../../../shared/voice-make/strings.js');
const out=fromScripts([path.join(__dirname,'..','states.js')]);
for(const t of ['Good prediction. Now press Test to find out.','You predicted it!','Surprise!','Not quite.','Here is the reason:','Yes!','You did it!'])out.add(t);
/* the end of each game: "State Sort done! You got 9 stars." (states/index.html) */
for(const g of ['State Sort','Particle Party'])out.add(`${g} done!`);for(let n=1;n<=12;n++)out.add(`You got ${n} star${n>1?'s':''}.`);
/* 3 stars the first time also gives the level's sticker for My Burrow (shared/burrow.js) */
{const vm=require('vm'),fs=require('fs'),b={window:{},localStorage:{getItem:()=>null,setItem(){}}};vm.createContext(b);
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..','..','shared','burrow.js'),'utf8'),b);const S=b.window.Burrow.STICKERS;
  for(const id of Object.keys(S).filter(k=>k.startsWith('states-')))out.add(`Ozzie gives you a sticker for your burrow: the ${S[id].name}!`)}
/* the thermometer cards and Particle Party: every temperature, goal, step and hint (states/index.html) */
{const S=require('../states.js'),said=t=>t.replace(/−(\d)/g,'minus $1').replace(/ °C/g,' degrees'),fmt=n=>`${n<0?'−'+-n:n} °C`,N={solid:'a solid',liquid:'a liquid',gas:'a gas'};
  const name=(sub,t,salt)=>S.SUBSTANCES[S.subOf(sub,salt)].names[S.stateAt(sub,t,salt)],temps=new Set();
  for(const sub of Object.keys(S.SUBSTANCES)){let L;try{L=S.ladder(sub)}catch(e){L=[]}for(const t of [...(L||[]),-25,-20,-15,-10,-5,5,20,40,60,80,90,100,110,120])for(const salt of sub==='water'?[false,true]:[false])
    try{out.add(said(`${fmt(t)}: ${name(sub,t,salt)}, a ${S.stateAt(sub,t,salt)}.`))}catch(e){}}
  for(const L of S.LEVELS)for(const R of L.play||[])if(R.targets&&R.start){out.add(said(S.goal(R)));if(R.controls.includes('salt')&&!R.controls.includes('temp'))out.add(said(`It’s ${fmt(R.start.temp)} outside, and you can’t change that.`));
    R.targets.forEach((w,k)=>{for(const s of S.setups(R)){const st=S.stateOf(R,s);if(st!==w)out.add(said(S.advice(R,k,s).text));
      else if(k+1<R.targets.length)out.add(`Yes! It’s ${S.SUBSTANCES[S.subOf(R.sub,s.salt)].names[st]}. Now turn it into ${N[R.targets[k+1]]}.`)}})}}
module.exports=[...out];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));

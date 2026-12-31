/* Lines for the recorded voice that play can't easily reach: every sentence in this room's content file (quest.js:
   capitals, notes, clues, levels) and the fixed lines around them, every place on the free world map, every question the
   levels can ask, and the clue cards. heard.json (found by playing, shared/voice-make/harvest.js) has the rest.
   Run from the repo root:  node globe-trotters/quest/voice/lines.js  prints them as JSON. */
const path=require('path'),{fromScripts}=require('../../../shared/voice-make/strings.js');
const out=fromScripts([path.join(__dirname,'..','quest.js')]);
const Q=require('../quest.js'),K=require('../../countries/countries.js'),MAPS=require('../../countries/countriesmap.js').MAPS;
for(const t of ['Not quite.','Yes!','Great job!','You got it!','Super!','Tap Next.'])out.add(t);
/* Learn cards, for both bands, and the capital line for each country you can tap */
for(const L of Q.LEVELS)for(const band of ['rookie','pro'])for(const c of L.learn){const hl=c.hl.filter(id=>band==='pro'||K.C[id].rk);
  if(hl.length)out.add(`${c.title}. ${Q.cardSay(c,band)}`)}
for(const id of K.IDS)out.add(Q.capLine(id));
/* the free world map */
for(const [iso,info] of Object.entries(MAPS.world.info))out.add(Q.CAP[iso]?`${K.C[iso].w}. Its capital is ${Q.CAP[iso]}`+(/\.$/.test(Q.CAP[iso])?'':'.'):iso==='ZAF'||iso==='IDN'?`${K.C[iso].w}. ${Q.capLine(iso)}`:K.freeLine(iso,info));
out.add('This is the free map. Tap a country to hear its name, and the capital city of each country you learned.');
/* every question the levels can ask, its choices and its explanation */
for(const L of Q.LEVELS)for(const type of L.types)for(const band of ['rookie','pro'])for(let i=0;i<2000;i++){
  const q=Q.question({type,map:L.map,n:4,band});out.add(q.say);out.add('Not quite. '+q.explain+' Tap Next.');
  (q.choices||[]).forEach(c=>c.say&&out.add(c.say));
  if(q.mode==='tap')for(const id of Q.idsOf(L.map,band))out.add(`Not quite. That's ${K.the(id)}. ${q.explain} Tap Next.`)}
for(const [k,x] of Object.entries(Q.SKILLS))if(x.card)out.add(`Coach's pick: ${x.fact?x.name+'?':x.name} was tricky last time. Look again.`);
/* the clue cards: the first clue with the question, each later clue, and a slip on any country of that map */
for(const id of K.IDS){const card=Q.clueCard({map:'world',band:'pro',last:null}),cl=(()=>{let c;do c=Q.clueCard({map:K.C[id].map==='world'?'world':K.C[id].map,band:'pro',last:null});while(c.ans!==id);return c.clues.map(x=>x.t)})();void card;
  out.add(cl[0]+' Where am I? Tap the country on the map.');cl.slice(1).forEach(t=>out.add(t));
  for(let k=1;k<=cl.length;k++)out.add(cl.slice(0,k).join(' ')+' Where am I? Tap the country on the map.');
  for(const L of Q.LEVELS){if(L.map!=='world'&&Q.cardPool(L.map,'pro').includes(id))for(const v of Q.idsOf(L.map,'pro'))if(v!==id)out.add(`Not quite. That's ${K.the(v)}. I was in ${K.the(id)}. Tap Next.`);
    out.add(`Not quite. I was in ${K.the(id)}. Tap Next.`)}}
/* the end of practice and of the quest */
for(const got of [true,false])out.add((got?'Practice done! You earned a star and a compass.':'Practice done! You earned a star.')+' Tap Globe Quest to play.');
for(const s of [1,2,3])out.add(`Quest complete! You earned ${s} star${s>1?'s':''}. Tap Next to go on.`),out.add(`Quest complete! You earned ${s} star${s>1?'s':''}.`);
{const vm=require('vm'),fs=require('fs'),b={window:{},localStorage:{getItem:()=>null,setItem(){}}};vm.createContext(b);
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..','..','shared','burrow.js'),'utf8'),b);const S=b.window.Burrow.STICKERS;
  for(const id of Object.keys(S).filter(k=>k.startsWith('quest-')))out.add(`Quest complete! You earned 3 stars. Skye gives you a sticker for your burrow: the ${S[id].name}!`)}
module.exports=[...out];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));

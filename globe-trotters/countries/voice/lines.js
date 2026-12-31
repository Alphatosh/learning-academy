/* Lines for the recorded voice that play can't easily reach: every sentence in this room's content file
   (countries.js: countries, facts, levels) and the fixed lines around them, every place on the free world map, every
   question the levels can ask, and the map puzzle's lines. heard.json (found by playing, shared/voice-make/harvest.js)
   has the rest.  Run from the repo root:  node globe-trotters/countries/voice/lines.js  prints them as JSON. */
const path=require('path'),{fromScripts}=require('../../../shared/voice-make/strings.js');
const out=fromScripts([path.join(__dirname,'..','countries.js')]);
const X=require('../countries.js'),MAPS=require('../countriesmap.js').MAPS,P=require('../../shared/puzzle.js');
for(const t of ['Not quite.','Yes!','Great job!','You got it!','Super!','Tap Next.'])out.add(t);
/* Learn cards, for both bands (Rookies hear only the countries on their list) */
for(const L of X.LEVELS)for(const band of ['rookie','pro']){const ids=X.idsOf(L.map,band);
  for(const c of L.learn){const hl=c.hl.filter(id=>ids.includes(id));if(hl.length)out.add(`${c.title}. ${hl.map(id=>X.C[id].easy).join(' ')}`)}}
/* the free world map: what Skye says about every place you tap */
for(const [iso,info] of Object.entries(MAPS.world.info))out.add(X.freeLine(iso,info));
out.add('This is the free map of the whole world. Tap any country to hear its name and where it is.');
/* every question the levels can ask, its choices and its explanation (found by making many thousands) */
for(const L of X.LEVELS)for(const type of L.types)for(const band of ['rookie','pro'])for(let i=0;i<3000;i++){
  const q=X.question({type,map:L.map,n:4,band});out.add(q.say);out.add('Not quite. '+q.explainSay+' Tap Next.');
  (q.choices||[]).forEach(c=>c.say&&out.add(c.say));if(q.mode==='tap')for(const id of X.idsOf(L.map,band))out.add(`Not quite. That's ${X.the(id)}. ${q.explainSay} Tap Next.`)}
for(const id of X.IDS){out.add(X.C[id].w);out.add(`${['Yes!','Great job!','You got it!','Super!'][0]}`)}
/* the coach's pick on the level list */
for(const [k,x] of Object.entries(X.SKILLS))if(x.card)out.add(`Coach's pick: ${x.fact?x.name+'?':x.name} was tricky last time. Look again.`);
/* the end of practice and of the games */
for(const g of ['Map puzzle',"Skye's World Trip"])for(const got of [true,false])out.add((got?'Practice done! You earned a star and a compass.':'Practice done! You earned a star.')+` Tap ${g} to play.`);
for(const s of [1,2,3])out.add(`Your passport is full! You earned ${s} star${s>1?'s':''}.`);
/* 3 stars the first time also gives the level's sticker for My Burrow (shared/burrow.js) */
{const vm=require('vm'),fs=require('fs'),b={window:{},localStorage:{getItem:()=>null,setItem(){}}};vm.createContext(b);
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..','..','shared','burrow.js'),'utf8'),b);const S=b.window.Burrow.STICKERS;
  for(const id of Object.keys(S).filter(k=>k.startsWith('ctry-')))out.add(`Skye gives you a sticker for your burrow: the ${S[id].name}!`)}
/* the 🧩 map puzzle (shared/puzzle.js): the question for each piece, a slip, the hint, and the "done" lines */
for(const t of P.lines(X.IDS.map(X.the)))out.add(t);
for(const t of ['You put the Americas together!','You put Europe together!','You put Africa together!','You put Asia and Oceania together!'])for(const l of P.doneLines(t))out.add(l);
module.exports=[...out];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));

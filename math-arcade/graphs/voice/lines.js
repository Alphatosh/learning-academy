/* Every line the Graph Lab says, for shared/voice-make/make.py (run: node math-arcade/graphs/voice/lines.js).
   Questions and their explanations come from graphs.js itself (its spoken lines have no counts in them, so the list is short);
   the rest are the page's own lines in index.html. Random play (harvest.js) finds the same lines, more slowly. */
const G=require('../graphs.js'),out=new Set(G.allLines(600));
const add=(...l)=>l.forEach(x=>out.add(x));
add('Yes!','Great job!','You got it!','Super!','Try the other group.','Tap a thing first.','Set the graph first, then check.','Look again at the ones that do not match yet.',
  'Practice done! You earned a star.','Practice done! You earned a star and a head start. Tap Graph Grand Prix to race.','Practice done! You earned a star. Tap Graph Grand Prix to race.',
  'All sorted! Floats in one group, sinks in the other.','All sorted! Data you collect yourself is first-hand.','They are the same!','Now you can see which group has more.',
  'Five! The fifth line goes across.','Your picture graph matches the tally chart!','Your bar graph matches the tally chart!','Just as likely as blue.',
  'Each picture means one.','Each picture means two.','Count by 5s.','Count by 10s.','By colour.','By shape.','By size.',
  'If it keeps growing the same amount, extend the line to predict.','Heads.','Tails.','Red.','Blue.','Yellow.','Floats.','Sinks.','First-hand.','Second-hand.','Possible.');
for(const w of G.LIKE)add(w+'.');
for(let i=1;i<=10;i++)add(String(i));
for(const a of['Heads','Tails'])for(const b of['heads.','tails.'])add(`${a}, ${b}`);
for(const S of Object.values(G.SETS))for(const k of S.kinds)add(k.w+'.',`That one is ${k.one==='fish'?'a fish':'a '+k.one}.`);
for(const R of Object.values(G.RULES))for(const g of R.groups())for(const t of G.things(g,6))add(G.cap(t.w)+'.');
/* the shapes: every colour, shape and size */
for(const size of['big','small'])for(const col of['red','blue','yellow'])for(const shape of['circle','square','triangle'])add(G.cap(`${size} ${col} ${shape}`)+'.');
for(const t of['You count birds at your feeder','You read a chart in a library book','You measure your sunflower','You look at a weather website','You ask your class a question','Your teacher shows a graph from a newspaper'])add(t+'.');
for(const s of['Mastered!','Progressing!','You finished!'])add(`You won the Graph Grand Prix! ${s}`,`You won the Graph Grand Prix! ${s} The next level is open.`);
/* 3 stars the first time also gives the level's sticker for My Burrow (shared/burrow.js) */
{const vm=require('vm'),fs=require('fs'),path=require('path'),b={window:{},localStorage:{getItem:()=>null,setItem(){}}};vm.createContext(b);
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..','..','shared','burrow.js'),'utf8'),b);const S=b.window.Burrow.STICKERS;
  for(const id of Object.keys(S).filter(k=>k.startsWith('graphs-')))for(const o of['',' The next level is open.'])
    add(`You won the Graph Grand Prix! Mastered!${o} Tally gives you a sticker for your burrow: the ${S[id].name}!`)}
for(const k of Object.values(G.SKILLS))add(`Tally's pick: ${k.name} was tricky last time. Look again.`);
module.exports=[...out].sort();
if(require.main===module)console.log(JSON.stringify(module.exports));

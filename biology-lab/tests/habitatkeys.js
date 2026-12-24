/* Answer-key and biology checks for 🦊 Habitats & Adaptations. Run from the repo root:
     node biology-lab/tests/habitatkeys.js
   It loads habitats/habitats.js (the same file the page uses) and checks that:
   - every experiment's answer key is what its own model shows when it runs, that "about the same" really is the same, and
     that every other answer wins clearly (by at least 15%), so a careful child can't be marked wrong by a close call;
   - every Observe → Sort question has exactly one right answer in the hand-written tables (a habitat the animal lives in,
     beside habitats the table says it doesn't), and the right answers and "why" reasons are the ones written out below;
   - the tables are sound: known habitats only, nobody both lives and doesn't live somewhere, only clear winter cases
     (no bears, robins or Canada geese), and the hibernators are exactly the ones in the plan;
   - the models keep the facts in plans/biology-lab-plan.md true: each beak gathers far more of the food it's shaped for,
     a thicker layer of fat always stays warmer, fluffed feathers lose less heat, a matching colour always hides longer,
     hibernating makes the fat last the winter, and moths change only as a group, a little each generation, toward the
     colour that matches the bark (and not at all when neither hides better);
   - no sentence we show as true says an animal chose, wanted or tried to get a feature, and the spelling is Canadian;
   - every Habitat Hop card has exactly one right answer, and every Beak Buffet round can be won with exactly one beak.
   Exits with code 1 if anything fails. */
const H=require('../habitats/habitats.js');
let fails=0,checks=0;
const ok=(c,m)=>{checks++;if(!c){fails++;console.log('  ✗ '+m)}};

/* The right "why" answers and sort answers, written out again by hand (level → question → text). */
const RIGHT={
  1:['Shelter','boreal','prairie','It needs lots of space, with plenty of plants to eat','coast'],
  2:['A short, strong beak can pick up hard seeds and crack them open','It reaches deep inside a flower, where the nectar is','A thick layer of fat holds its body heat in, even in icy water',
     'Its colour matches the bark, so it blends in. That’s called camouflage','A thicker layer of fat holds in more heat'],
  3:['hibernate','Hibernating, its body cools and its heart slows, so it uses far less energy','White blends in with the snow, so hunters find it harder to see',
     'Fluffed feathers trap more air, and trapped air keeps heat in','migrate'],
  4:['Birds found dark moths less often on dark bark, so more survived and had young that looked like them','Pale moths blended in with the birch bark, so more of them survived to have young',
     'Neither colour hid better, so neither was more likely to survive','Each generation the change is small, so it takes many generations to add up',
     'Over many generations, birds whose beaks were better at opening cones got more food and raised more young']};

/* ---------- Tables ---------- */
console.log('Tables');
for(const [id,a] of Object.entries(H.ANIMALS)){
  ok(a.name&&a.kind&&H.KIND_ICON[a.kind],`${id}: needs a name and a known kind`);
  [...a.lives,...a.not].forEach(h=>ok(H.HABITATS[h],`${id}: unknown habitat ${h}`));
  ok(!a.lives.some(h=>a.not.includes(h)),`${id}: both lives and doesn't live in the same habitat`);
  ok(!/bear|robin|canadagoose/i.test(id+a.name),`${id}: bears, robins and Canada geese are left out (plan)`)}
for(const [id,w] of Object.entries(H.WINTER)){ok(H.ANIMALS[id],`winter: unknown animal ${id}`);ok(H.WAYS[w.way],`winter ${id}: unknown way ${w.way}`);ok(w.how&&w.how.length>20,`winter ${id}: needs a reason`)}
ok(Object.entries(H.WINTER).filter(([,w])=>w.way==='hibernate').map(([id])=>id).sort().join()==='bat,gsquirrel,woodchuck','the hibernators should be the ground squirrel, the little brown bat and the woodchuck');
['monarch','snowgoose','tern'].forEach(id=>ok(H.WINTER[id].way==='migrate',`${id} should migrate (plan)`));
['moose','chickadee','hare'].forEach(id=>ok(H.WINTER[id].way==='stay',`${id} should stay and cope (plan)`));
for(const [id,f] of Object.entries(H.FEATURES))ok(H.ANIMALS[id]&&f.line&&f.line.endsWith('.'),`feature ${id}: needs an animal and a sentence`);

/* ---------- Investigations ---------- */
const measure=(it,s)=>H.MEASURE[it.what](H.run(it.kind,s));
const ids=new Set();
for(const L of H.LEVELS){
  console.log(`Level ${L.n}: ${L.name}`);
  ok(L.skill.startsWith('bio.'),`level ${L.n}: skill ID ${L.skill} should start with bio.`);ok(!ids.has(L.skill),`level ${L.n}: skill ID ${L.skill} is used twice`);ids.add(L.skill);
  ok(L.practice.length===5,`level ${L.n}: has ${L.practice.length} questions, not 5`);ok(L.learn.length===3,`level ${L.n}: needs 3 Learn tabs`);
  L.practice.forEach((it,k)=>{const w=`level ${L.n} question ${k+1}`,cs=H.choices(it),key=H.outcome(it);
    ok(key!=null,`${w}: has no single right answer`);ok(cs.some(c=>c.id===key),`${w}: the right answer isn't one of the choices`);
    ok(new Set(cs.map(c=>c.label)).size===cs.length&&cs.length>=3,`${w}: needs 3 or more different choices`);ok(it.ask&&it.ask.length>20,`${w}: needs a question`);
    if(it.type==='sort'){
      if(it.sort==='habitat'){ok(it.opts.length===3,`${w}: needs 3 habitats`);
        const yes=it.opts.filter(h=>H.fits(it.animal,h)===true),no=it.opts.filter(h=>H.fits(it.animal,h)===false);
        ok(yes.length===1&&no.length===2,`${w}: the table should say the ${it.animal} lives in exactly one choice and not in the other two`);
        ok(key===RIGHT[L.n][k],`${w}: right answer ${key}, written out as ${RIGHT[L.n][k]}`)}
      else if(it.sort==='winter'){ok(H.WINTER[it.animal],`${w}: ${it.animal} isn't in the winter table`);ok(key===RIGHT[L.n][k],`${w}: right answer ${key}, written out as ${RIGHT[L.n][k]}`)}
      else{ok(it.opts.length===3&&/^[0-2]$/.test(it.key),`${w}: needs 3 choices and a key`);ok(it.opts[+it.key]===RIGHT[L.n][k],`${w}: right answer "${it.opts[+it.key]}", written out as "${RIGHT[L.n][k]}"`)}
      ok(H.sortWhy(it).length>20,`${w}: needs a reason`)}
    else{ok(key===it.key,`${w}: key says ${it.key}, the model shows ${key}`);
      ok(it.result&&it.why&&it.why.opts.length===3&&it.why.a>=0&&it.why.a<3&&new Set(it.why.opts).size===3,`${w}: needs a result and 3 different why choices with one right`);
      ok(it.why.opts[it.why.a]===RIGHT[L.n][k],`${w}: right reason "${it.why.opts[it.why.a]}", written out as "${RIGHT[L.n][k]}"`);
      if(it.b){const a=measure(it,it.a),b=measure(it,it.b),gap=Math.abs(a-b)/Math.max(Math.abs(a),Math.abs(b));
        if(key==='same')ok(gap<1e-9,`${w}: "about the same" but they differ by ${(gap*100).toFixed(1)}%`);else ok(gap>=0.15,`${w}: the winner only wins by ${(gap*100).toFixed(1)}%`)}
      else{const m=H.moths(it.a);ok(m.dark>=0.75||m.dark<=0.25||m.change<0.01,`${w}: the moth result (${(m.dark*100).toFixed(0)}% dark) isn't clear enough`)}}})}

/* ---------- The facts we keep true ---------- */
console.log('Facts');
const SUITS={seeds:'cracker',nectar:'straw',insects:'tweezers',fish:'scoop'};
for(const [f,b] of Object.entries(SUITS)){const n=H.beakCatch(b,f).n,others=H.BEAK_IDS.filter(x=>x!==b).map(x=>H.beakCatch(x,f).n);
  ok(others.every(o=>n>=2*o),`${H.BEAKS[b].name} should gather at least twice as much ${f} as any other beak`)}
const L=Object.keys(H.LAYERS);
for(let i=1;i<L.length;i++)ok(H.warm({layer:L[i]}).temp>H.warm({layer:L[i-1]}).temp,`${L[i]} should stay warmer than ${L[i-1]}`);
L.forEach(l=>{const t=H.warm({layer:l}).temp;ok(t>H.WATER&&t<H.START,`${l}: ${t} °C should be between the water and the start`)});
ok(H.feathers({plume:'fluffed'}).lost<H.feathers({plume:'flat'}).lost,'fluffed feathers should lose less heat');
for(const a of Object.keys(H.SPOTTERS))for(const b of Object.keys(H.BACKS)){const m=H.spot({animal:a,bg:b}).secs,match=H.SPOTTERS[a].colour===H.BACKS[b].colour;
  ok(match?m===H.HIDE_MATCH:m===H.HIDE_MISS,`${a} on ${b}: a match should hide longer`)}
ok(H.fat({strategy:'hibernate'}).madeIt&&!H.fat({strategy:'awake'}).madeIt,'hibernating should make the fat last the winter, and staying awake shouldn’t');
for(const bark of H.OPTIONS.bark)for(const start of H.OPTIONS.start){const m=H.moths({bark,start,gens:10});
  m.path.forEach((d,g)=>ok(d>0&&d<1,`${bark} from ${start}: every generation still has both colours`));
  for(let g=1;g<m.path.length;g++){const step=m.path[g]-m.path[g-1];
    if(bark==='mixed')ok(Math.abs(step)<1e-12,`mixed bark: the mix shouldn't change`);
    else ok(bark==='darkbark'?step>0:step<0,`${bark} from ${start}: the matching colour should grow every generation`);
    ok(Math.abs(step)<0.2,`${bark} from ${start}: one generation changes the mix by ${(step*100).toFixed(0)} points, too much for one step`)}
  if(bark!=='mixed')ok(H.moths({bark,start,gens:10}).change>H.moths({bark,start,gens:1}).change,`${bark}: 10 generations should change more than 1`)}

/* Words: nothing we show as true says an animal chose, wanted or tried to get a feature. Wrong choices may (they're there to be wrong). */
const shown=[];
H.LEVELS.forEach(Lv=>Lv.practice.forEach(it=>{shown.push(it.ask);if(it.result)shown.push(it.result);if(it.why&&it.why.opts)shown.push(it.why.opts[it.why.a]);if(it.type==='sort')shown.push(H.sortWhy(it));
  if(it.type==='sort'&&it.key!=null)shown.push(it.opts[+it.key])}));
Object.values(H.WINTER).forEach(w=>shown.push(w.how));Object.values(H.FEATURES).forEach(f=>shown.push(f.line));Object.values(H.ANIMALS).forEach(a=>shown.push(a.clue||'',a.eats,a.home));
Object.values(H.HABITATS).forEach(h=>shown.push(h.about));
for(const t of shown){ok(!/\b(chose|chooses|choose|wants?|wanted|tries|tried|trying)\b/i.test(t.replace(/No bird chose its beak\./,'')),`says an animal chose, wanted or tried: "${t}"`);
  ok(!/\b(color|colors|center|favorite|gray)\b/i.test(t),`US spelling: "${t}"`);
  ok(!/\bbears?\b/i.test(t),`mentions bears: "${t}"`)}

/* ---------- Games ---------- */
console.log('Games');
for(const Lv of H.LEVELS){const G=H.GAMES[Lv.game];ok(G,`level ${Lv.n}: unknown game ${Lv.game}`);ok(Lv.play.length>=2,`level ${Lv.n}: needs at least 2 rounds`);
  for(const r of Lv.play){const w=`level ${Lv.n} round ${r.id}`;
    if(Lv.game==='hop'){ok(r.cards.length===6,`${w}: needs 6 cards`);ok(new Set(r.cards.map(c=>c.a)).size===r.cards.length,`${w}: an animal is used twice`);
      r.cards.forEach(c=>{const right=H.cardChoices(c).filter(x=>H.cardRight(c,x));ok(right.length===1,`${w} ${c.a}: has ${right.length} right answers`);
        if(c.season!=='winter')ok(H.hopReady(c.a),`${w} ${c.a}: the table must say where it does and doesn't live for all 5 habitats`)});
      if(Lv.n===3)ok(r.cards.some(c=>c.season==='winter')&&r.cards.some(c=>c.season==='summer'),`${w}: the season dial needs summer and winter cards`)}
    else{const wins=H.buffetWins(r);ok(wins.length===1,`${w}: ${wins.length} beaks win; it should be exactly one`);
      const ns=H.BEAK_IDS.map(b=>H.beakCatch(b,r.food).n).sort((a,b)=>b-a);ok(ns[1]<r.target,`${w}: the second-best beak shouldn't reach the target`);
      if(typeof r.food!=='string'){const sum=Object.values(r.food).reduce((a,b)=>a+b,0);ok(Math.abs(sum-1)<1e-9,`${w}: the food mix should add up to 100%`)}
      console.log(`  ${r.id}: ${wins[0]} wins with ${H.beakCatch(wins[0],r.food).n} (target ${r.target}; next best ${ns[1]})`)}}}
ok(H.hopStars(0)===3&&H.hopStars(2)===2&&H.hopStars(3)===1,'Habitat Hop stars');ok(H.buffetStars(1)===3&&H.buffetStars(2)===2&&H.buffetStars(4)===1,'Beak Buffet stars');

console.log(fails?`\n${fails} of ${checks} checks failed.`:`\nAll ${checks} checks passed.`);
process.exit(fails?1:0);

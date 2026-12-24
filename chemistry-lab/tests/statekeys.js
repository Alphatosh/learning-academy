/* Answer-key, science and safety checks for 🧊 Solids, Liquids & Gases. Run from the repo root:
     node chemistry-lab/tests/statekeys.js
   It loads states/states.js (the same file the page uses), shared/chemistry.js (the lab rules) and states/index.html (the
   lesson words and the Try it at home card), and checks that:
   - every experiment's answer key is what its own model or table gives, its choices hold the key, and every other choice is
     false (for a two-lane question, each wrong choice really is wrong), with 3 different "why" choices and one right one;
   - no experiment, game or lesson temperature sits within 3 °C of a melting or boiling point, so nothing is a close call;
   - the tables keep the plan's facts true (water freezes at 0 °C and boils at 100 °C, salty water freezes lower, sand, salt
     and sugar are solids, nothing argued about is used, evaporation happens at any temperature and is faster when warmer,
     a cold glass gets wet outside and a warm one doesn't), and the words keep them true too (every boiling point says "at sea
     level", no right answer says particles melt or grow, water vapour is never something you can see);
   - every Particle Party round can be won, step by step, isn't won before the child changes anything, and Ozzie's advice after
     every possible miss points toward a right answer; every State Sort heap is sortable and uses only table things;
   - the lab rules match the plan (7 rules, the kitchen list word for word), and the Try it at home card uses only the
     kitchen list, with no fire, cleaning products or anything simulation-only.
   Exits with code 1 if anything fails. */
const fs=require('fs'),path=require('path');
const S=require('../states/states.js');
let fails=0,checks=0;
const ok=(c,m)=>{checks++;if(!c){fails++;console.log('  ✗ '+m)}};
const SUB=S.SUBSTANCES;
/* Is this temperature too close to a change for this substance (with or without salt)? */
function near(sub,temp,salt){const X=SUB[S.subOf(sub,salt)];return Math.abs(temp-X.melt)<S.NEAR||(X.boil!=null&&Math.abs(temp-X.boil)<S.NEAR)}
const hot=(sub,temp,salt)=>{const k=S.subOf(sub,salt);return S.HOTTEST[k]!=null&&temp>S.HOTTEST[k]};

/* ---------- Tables ---------- */
console.log('Tables');
ok(SUB.water.melt===0&&SUB.water.boil===100,'water must freeze at 0 °C and boil at 100 °C (at sea level)');
ok(SUB.salty.melt<SUB.sea.melt&&SUB.sea.melt<SUB.water.melt,'very salty water < sea water < plain water for freezing');
ok(SUB.salty.melt===-10&&SUB.sea.melt===-2,'salty water about −10 °C, sea water about −2 °C');
ok(SUB.chocolate.melt>=28&&SUB.chocolate.melt<=34,'chocolate should melt in a warm hand (about 32 °C)');
ok(SUB.butter.melt>=30&&SUB.butter.melt<=40,'butter should melt in a warm pan (about 35 °C)');
ok(SUB.iron.melt>1000&&SUB.iron.sim,'iron melts far hotter than any oven, and is simulation only');
ok(SUB.nitrogen.boil<-150&&SUB.nitrogen.sim,'nitrogen is a gas at room temperature, and simulation only');
for(const [k,X] of Object.entries(SUB)){ok(X.boil==null||X.boil>X.melt,`${k}: boils below where it melts`);
  ok(X.names.solid&&X.names.liquid,`${k}: needs names for solid and liquid`);ok(X.boil==null||X.names.gas,`${k}: needs a name for its gas`);
  for(const t of X.temps){ok(!near(k,t),`${k}: ladder temperature ${t} is within ${S.NEAR} °C of a change`);ok(!hot(k,t),`${k}: ${t} °C is hotter than it is ever heated`)}
  ok(X.boil!=null||!X.temps.some(t=>t>=95),`${k}: has no boiling point but its ladder goes near 100 °C`);
  ok(X.temps.every((t,i)=>i===0||t>X.temps[i-1]),`${k}: ladder must go from cold to hot`)}
for(const [k,T] of Object.entries(S.THINGS)){ok(['solid','liquid','gas'].includes(T.state),`${k}: unknown state`);
  ok(!S.LEFT_OUT.some(w=>T.name.toLowerCase().includes(w)),`${k}: "${T.name}" is one of the things left out of answer keys`);
  if(T.grains)ok(T.state==='solid',`${k}: grains are solids`)}
ok(['sand','salt','sugar'].every(k=>S.THINGS[k].state==='solid'),'sand, salt and sugar must be solids');
ok(S.THINGS.vapour.state==='gas'&&/invisible/.test(S.THINGS.vapour.name),'water vapour is an invisible gas');
ok(S.CYCLE.join()==='evaporate,condense,fall,collect','the water cycle is out of order');

/* ---------- Models ---------- */
console.log('Models');
ok(S.stateAt('water',-5)==='solid'&&S.stateAt('water',5)==='liquid'&&S.stateAt('water',120)==='gas','water states');
ok(S.stateAt('water',-5,true)==='liquid'&&S.stateAt('water',-15,true)==='solid','salt lowers the freezing temperature, but salty water still freezes');
for(const t of [-20,-5,5,20,40,80])ok(S.stateAt('water',t,true)!=='solid'||S.stateAt('water',t,false)==='solid','salt must never make water freeze sooner');
for(const t of [0,5,10,20,30]){const a=S.dryTime({temp:t,dish:'saucer'}),b=S.dryTime({temp:t+10,dish:'saucer'});ok(isFinite(a)&&a>0,`water must evaporate at ${t} °C`);ok(b<a,`warmer water must dry faster (${t} °C)`)}
for(const t of [10,20,30])ok(S.dryTime({temp:t,dish:'plate'})<S.dryTime({temp:t,dish:'saucer'})&&S.dryTime({temp:t,dish:'saucer'})<S.dryTime({temp:t,dish:'cup'}),'a wider dish must dry faster');
ok(S.wetOutside(2)&&S.wetOutside(5)&&!S.wetOutside(20)&&!S.wetOutside(50),'a cold glass gets wet outside, a room-temperature or warm one doesn’t');
ok(S.change('water',-15,20)==='melts'&&S.change('water',20,-18)==='freezes'&&S.change('water',90,110)==='boils'&&S.change('water',110,50)==='condenses','change names');
for(const k of Object.keys(SUB))for(const t of SUB[k].temps){const h=S.heatIn(k,t);ok(h>=0&&h<=1,`${k} at ${t}: heat ${h} out of 0–1`)}

/* ---------- Experiments ---------- */
const CH=['melts','freezes','boils','condenses','none'];
function lanesOf(it){return it.kind==='temp'?[it.a,it.b]:it.kind==='change'?[{sub:it.sub,temp:it.from,salt:it.salt},{sub:it.sub,temp:it.to,salt:it.salt}]:[]}
for(const L of S.LEVELS){console.log(`Level ${L.n}: ${L.name}`);
  ok(L.skill.startsWith('chem.'),`level ${L.n}: skill ${L.skill} should start with chem.`);
  ok(L.practice.length===5,`level ${L.n}: has ${L.practice.length} experiments, not 5`);
  ok(S.GAMES[L.game],`level ${L.n}: unknown game`);ok(L.learn.length===3,`level ${L.n}: needs 3 Learn tabs`);
  L.practice.forEach((it,k)=>{const w=`level ${L.n} experiment ${k+1}`,got=S.outcome(it),cs=S.choices(it);
    ok(got===it.key,`${w}: key says ${it.key}, the model shows ${got}`);
    ok(cs.some(c=>c.id===it.key),`${w}: the key isn't one of the choices`);
    ok(new Set(cs.map(c=>c.id)).size===cs.length&&cs.length>=3,`${w}: choices must be 3 or more and different`);
    ok(it.why&&it.why.opts.length===3&&it.why.a>=0&&it.why.a<3&&new Set(it.why.opts).size===3,`${w}: needs 3 different why choices and a right one`);
    ok(it.ask&&it.result,`${w}: needs a question and a result`);
    if(/−\d/.test(it.ask))ok(it.say&&/minus/.test(it.say),`${w}: a temperature below zero needs a "say" that reads "minus"`);
    for(const l of lanesOf(it)){ok(!near(l.sub,l.temp,l.salt),`${w}: ${l.temp} °C is within ${S.NEAR} °C of a change for ${l.sub}`);ok(!hot(l.sub,l.temp,l.salt),`${w}: ${l.sub} heated too far`);
      if(l.start!=null)ok(!near(l.sub,l.start,l.salt),`${w}: start ${l.start} °C is a close call`)}
    if(it.kind==='temp'){/* each lane starts in the other state, so the picture really shows a change or a clear "no change" */
      for(const l of [it.a,it.b])ok(l.start!=null,`${w}: each lane needs a start temperature`)}
    if(it.kind==='change'){ok(it.offer.includes(it.key)&&it.offer.every(o=>CH.includes(o)),`${w}: offered changes`);ok(S.change(it.sub,it.from,it.to)!=='jump',`${w}: jumps straight between solid and gas`)}
    if(it.kind==='evap'){const a=S.dryTime(it.a),b=S.dryTime(it.b);ok(Math.abs(a-b)/Math.max(a,b)>=0.3,`${w}: the dishes dry too close together to tell`);
      const diff=['temp','dish'].filter(k=>it.a[k]!==it.b[k]);ok(diff.length===1,`${w}: a fair test changes one thing (here ${diff.length})`)}
    if(it.kind==='temp'&&it.a.sub===it.b.sub){const diff=['temp','salt'].filter(k=>k==='salt'?!!it.a.salt!==!!it.b.salt:it.a[k]!==it.b[k]);ok(diff.length===1,`${w}: a fair test changes one thing`)}
    /* every right "why" and every result stays true */
    const right=it.why.opts[it.why.a];
    for(const t of [right,it.result])ok(!/particles?[^.]*\b(melt|melts|grow|grows|bigger|shrink|expand)\b/i.test(t)||/never|don’t|don't|not/.test(t),`${w}: says particles melt or grow: "${t}"`);
  });}

/* ---------- Words: boiling points, water vapour, particles ---------- */
console.log('Words');
const html=fs.readFileSync(path.join(__dirname,'../states/index.html'),'utf8'),hub=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const strings=[html,hub,...S.LEVELS.flatMap(L=>L.practice.flatMap(it=>[it.ask,it.say||'',it.result,it.why.q,it.why.opts[it.why.a]]))];
for(const t of strings){const re=/100 °C/g;let m;while((m=re.exec(t))){const around=t.slice(Math.max(0,m.index-120),m.index+120);ok(/sea level/.test(around),`a boiling point without "at sea level": …${around.replace(/\s+/g,' ').slice(60,200)}…`)}}
for(const t of strings)ok(!/(see|visible|white)[^.]{0,30}water vapour|water vapour[^.]{0,30}\b(you can see|is white|visible)\b/i.test(t.replace(/invisible/gi,'')),'water vapour must never be described as visible');
ok(!/steam is water vapour/i.test(strings.join(' ')),'never call the white cloud over a kettle water vapour');
ok(/never comes through the glass|never through the glass/.test(html),'the cold glass lesson says the water never comes through the glass');

/* ---------- Games ---------- */
console.log('Games');
const used=new Set();
for(const L of S.LEVELS)for(const r of L.play){
  if(L.game==='sort'){const w=`State Sort ${r.id}`;ok(r.things.every(t=>S.THINGS[t]),`${w}: unknown thing`);ok(new Set(r.things).size===r.things.length,`${w}: a thing repeats`);
    ok(new Set(r.things.map(t=>S.THINGS[t].state)).size===3,`${w}: needs all three states`);r.things.forEach(t=>used.add(t));
    ok(S.sortStars(0)===3&&S.sortStars(1)===2&&S.sortStars(4)===1,'sort stars');continue}
  const w=`Particle Party ${r.id}`,temps=S.ladder(r);
  ok(SUB[r.sub]&&r.targets.length>=1,`${w}: needs a substance and a target`);
  ok(r.controls.length>0&&r.controls.every(c=>c==='temp'||c==='salt'),`${w}: controls`);
  ok(!r.controls.includes('salt')||r.sub==='water','salt only changes water');
  ok(temps.includes(r.start.temp)||!r.controls.includes('temp'),`${w}: start temperature isn't on the ladder`);
  ok(S.stateOf(r,{temp:r.start.temp,salt:!!r.start.salt})!==r.targets[0],`${w}: already won before the child changes anything`);
  for(const {temp:t,salt} of S.setups(r))ok(!near(r.sub,t,salt),`${w}: ${t} °C${salt?' with salt':''} is a close call`);
  r.targets.forEach((t,step)=>{const sols=S.solutions(r,step);ok(sols.length>0,`${w}: step ${step+1} (${t}) can't be won`);
    if(step>0)ok(r.targets[step]!==r.targets[step-1],`${w}: two steps in a row want the same state`);
    /* every miss: the advice names a way that leads to a right answer */
    for(const s of S.setups(r)){if(S.stateOf(r,s)===t)continue;const ad=S.advice(r,step,s);ok(ad.dir!=='none',`${w}: no advice for ${JSON.stringify(s)}`);
      const fits=sols.some(x=>ad.dir==='up'?x.temp>s.temp&&(r.controls.includes('salt')||x.salt===s.salt):ad.dir==='down'?x.temp<s.temp&&(r.controls.includes('salt')||x.salt===s.salt)
        :ad.dir==='salt-on'?x.salt&&x.temp===s.temp:ad.dir==='salt-off'?!x.salt&&x.temp===s.temp:false);
      ok(fits,`${w}: step ${step+1}, advice "${ad.text}" at ${JSON.stringify(s)} doesn't lead to a right answer`);
      ok(ad.text&&ad.text.length<140,`${w}: advice too long`)}});
  ok(S.starsFor(r.targets.length,r.targets.length)===3,`${w}: a perfect round should give 3 stars`);
  console.log(`  ${r.id}: ${r.targets.map((t,s)=>`${t} via ${S.solutions(r,s).map(x=>x.temp+(x.salt?'+salt':'')).join('/')}`).join(', then ')}`)}
ok(used.size>=15,`State Sort uses only ${used.size} things`);

/* ---------- The lab rules and Try it at home ---------- */
console.log('Safety');
global.window={};global.Academy={get:()=>null,set(){},soundOn:()=>false};
require('../shared/chemistry.js');const C=global.window.Chem;
ok(C.RULES.length===7,'there must be 7 lab rules');
const KITCHEN='water, ice, salt, sugar, flour, sand, cooking oil, baking soda, vinegar, lemon juice, red cabbage, food colouring, drink crystals, coffee filters, a sieve, iron nails, a fridge magnet and paper clips';
ok(C.RULES[1][1].includes(KITCHEN),'rule 2 must give the plan’s kitchen list word for word');
ok(/grown-up/.test(C.RULES[0][1])&&/taste/.test(C.RULES[2][1])&&/goggles/.test(C.RULES[3][1])&&/cleaning products/.test(C.RULES[4][1])&&/fire/.test(C.RULES[5][1])&&/wash your hands/.test(C.RULES[6][1]),'the rules must keep the plan’s seven points');
const home=html.slice(html.indexOf('<section class="home"'),html.indexOf('</section>',html.indexOf('<section class="home"')));
ok(/id="homeRules"/.test(home)&&/C\.rules\(\)/.test(html),'the Try it at home card must show the lab rules');
const items=home.match(/<li>[\s\S]*?<\/li>/g)||[];ok(items.length>=3,'Try it at home needs its experiments and the grown-ups’ note');
const BANNED=['candle','match','lighter','bleach','ammonia','alcohol','dry ice','liquid nitrogen','iron','oven','stove','kettle water','boil','microwave','cleaning','glue'];
for(const li of items.slice(0,2))for(const b of BANNED)ok(!new RegExp('\\b'+b+'\\b','i').test(li),`Try it at home mentions "${b}"`);
ok(/Steam from a kettle burns/.test(home)&&/grown-up handles any hot water/.test(home),'the grown-ups’ note must keep the kettle warning');
ok(/1-844-POISON-X/.test(home)&&/1-844-764-7669/.test(home)&&/1-800-463-5060/.test(home),'the poison centre numbers must be on the card');
ok(/20 minutes/.test(home)&&/ice, butter/.test(home),'the burn first-aid line must say cool running water for about 20 minutes, and no ice or butter');
ok(/simOnly/.test(html),'Particle Party and the Free lab must mark simulation-only substances');

console.log(fails?`\n${fails} of ${checks} checks failed.`:`\nAll ${checks} checks passed.`);
process.exit(fails?1:0);

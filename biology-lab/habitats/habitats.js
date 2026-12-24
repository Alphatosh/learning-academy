/* 🦊 Habitats & Adaptations: the hand-written tables, the models, the levels, the experiments and the games.
   Plain data and plain functions, with no page code, so the same file runs in the browser (window.Habitats) and in Node
   (require('./habitats.js')): biology-lab/tests/habitatkeys.js checks every answer key against these tables and models.

   Every animal fact the keys use comes from a table below (HABITATS, ANIMALS, FEATURES, WINTER), never from a sum.
   The models are simple and their numbers are made up, but each one shows a true idea:
   - beakCatch(beak, food): how much food a beak tool gathers in a 20-second test. A beak shaped for a food gathers far more
     of it (RATE, per 10 seconds). Food can be a mix: {seeds:0.7, insects:0.3}.
   - warm(layer): a thermometer that starts at 30 °C goes into ice water (1 °C) for one minute, bare or wrapped in a layer
     of fat (like blubber). A thicker layer holds the heat in longer: T = water + (start − water) · e^(−t/τ).
   - feathers(layer): the heat a chickadee loses on a cold night with its feathers flat or fluffed up (trapped air keeps heat in).
   - spot(animal, background): how many seconds a hungry hunter takes to spot an animal. A colour that matches the
     background (camouflage) hides it far longer.
   - fat(strategy): how many days a ground squirrel's stored fat lasts in its burrow, awake or hibernating, through a
     120-day winter. Hibernating, its body cools and its heart slows, so it uses far less energy.
   - moths(s): a group of moths over generations. Birds find more of the moths that don't match the bark; the survivors
     have young that look like them, so the share of each colour changes a little each generation. No moth ever changes
     colour: the group changes because more of one kind survive.
   Skill IDs: bio.habitat (level 1), bio.features (2), bio.winter (3), bio.adapt (4). */
(function(root){

/* ---------- Habitats ---------- */
const HABITATS={
  boreal:{id:'boreal',name:'Boreal forest',icon:'🌲',about:'Huge forests of spruce, pine and fir trees with long, snowy winters. It stretches right across Canada.'},
  prairie:{id:'prairie',name:'Prairie',icon:'🌾',about:'Wide, open grassland with very few trees, hot summers and cold, windy winters.'},
  tundra:{id:'tundra',name:'Tundra',icon:'❄️',about:'The cold Arctic land where trees can’t grow. Under the top layer of soil, the ground stays frozen all year.'},
  wetland:{id:'wetland',name:'Wetland',icon:'💧',about:'A marsh, slough or pond with shallow water, cattails and reeds. Wetlands are found in forests and on the prairie, but a wetland is a habitat of its own.'},
  coast:{id:'coast',name:'Ocean coast',icon:'🌊',about:'Where the land meets the salty sea: rocky shores, beaches and tide pools.'}};
const HAB_IDS=Object.keys(HABITATS);
/* What every habitat gives the animals that live there. */
const NEEDS={food:{name:'Food',icon:'🍓',about:'something to eat'},water:{name:'Water',icon:'💧',about:'something to drink'},
  shelter:{name:'Shelter',icon:'🏠',about:'a safe place to rest, hide and raise young'},space:{name:'Space',icon:'↔️',about:'enough room to roam and find enough food'}};

/* ---------- Animals (only clear cases) ----------
   lives: where it lives. not: habitats it clearly doesn't live in. A question only offers habitats from these two lists,
   and Habitat Hop only uses animals whose lists cover all five, so every wrong tap really is wrong.
   kind: what sort of animal it is, for the card's little symbol. eats, home: what the habitat gives it. */
const ANIMALS={
  pronghorn:{name:'Pronghorn',kind:'mammal',lives:['prairie'],not:['boreal','tundra','wetland','coast'],
    eats:'grasses and other low plants',home:'wide open land, where it can see a coyote coming from far away',
    clue:'The fastest runner in North America. It needs wide, open grassland where it can see far.'},
  owl:{name:'Burrowing owl',kind:'bird',icon:'🦉',lives:['prairie'],not:['boreal','tundra','wetland','coast'],
    eats:'insects and mice',home:'an old burrow dug by a ground squirrel or a badger',
    clue:'A small owl that lives in a hole in the ground on open grassland.'},
  gsquirrel:{name:'Richardson’s ground squirrel',lower:'Richardson’s ground squirrel',kind:'mammal',lives:['prairie'],not:['boreal','tundra','wetland','coast'],
    eats:'seeds, grasses and roots',home:'burrows it digs under the grassland',
    clue:'Often called a gopher. It digs its burrows in open grassland.'},
  redsquirrel:{name:'Red squirrel',kind:'mammal',lives:['boreal'],not:['prairie','tundra','wetland','coast'],
    eats:'seeds from spruce and pine cones',home:'a nest high up in a tree',
    clue:'It chatters from the treetops and stores spruce cones for the winter.'},
  lynx:{name:'Canada lynx',lower:'Canada lynx',kind:'mammal',lives:['boreal'],not:['prairie','tundra','wetland','coast'],
    eats:'mostly snowshoe hares',home:'a den under fallen trees',
    clue:'A wild cat with big, furry paws that work like snowshoes in the deep forest snow.'},
  muskox:{name:'Muskox',kind:'mammal',lives:['tundra'],not:['boreal','prairie','wetland','coast'],
    eats:'grasses and willow leaves',home:'no den at all: its long, woolly coat keeps it warm out in the open',
    clue:'Shaggy and woolly, it lives where no trees grow and the winters are long and dark.'},
  lemming:{name:'Collared lemming',kind:'mammal',lives:['tundra'],not:['boreal','prairie','wetland','coast'],
    eats:'grasses and low willow plants',home:'tunnels under the snow in winter',
    clue:'A small, round rodent of the treeless Arctic. In winter its coat turns white.'},
  turtle:{name:'Painted turtle',kind:'reptile',icon:'🐢',lives:['wetland'],not:['boreal','prairie','tundra','coast'],
    eats:'water plants, insects and snails',home:'a pond or marsh, with logs to bask on in the sun',
    clue:'It warms up on logs in the sun and needs a pond or marsh with fresh water.'},
  muskrat:{name:'Muskrat',kind:'mammal',lives:['wetland'],not:['boreal','prairie','tundra','coast'],
    eats:'cattails and other marsh plants',home:'a little lodge it builds from cattails, out in the water',
    clue:'It swims well and builds a little house of cattails in the marsh.'},
  puffin:{name:'Atlantic puffin',lower:'Atlantic puffin',kind:'bird',lives:['coast'],not:['boreal','prairie','tundra','wetland'],
    eats:'small fish from the sea',home:'a burrow on a rocky island by the sea',
    clue:'A seabird with a colourful beak that dives into the sea for small fish.'},
  seastar:{name:'Sea star',kind:'sea animal',lives:['coast'],not:['boreal','prairie','tundra','wetland'],
    eats:'mussels and other shellfish',home:'wet rocks and tide pools at the shore',
    clue:'It clings to wet rocks at the shore with hundreds of tiny tube feet.'},
  seaotter:{name:'Sea otter',kind:'mammal',icon:'🦦',lives:['coast'],not:['boreal','prairie','tundra','wetland'],
    eats:'sea urchins, crabs and clams',home:'kelp beds in the sea near the shore',
    clue:'It floats on its back in the sea and has the thickest fur of any animal.'},
  moose:{name:'Moose',kind:'mammal',lives:['boreal','wetland'],not:[],eats:'leaves, twigs and water plants',home:'thick forest to hide in'},
  hare:{name:'Snowshoe hare',kind:'mammal',lives:['boreal'],not:['coast'],eats:'grasses in summer, twigs and bark in winter',home:'thick bushes to hide under'},
  chickadee:{name:'Black-capped chickadee',kind:'bird',lives:['boreal'],not:[],eats:'insects and seeds',home:'a hole in a tree'},
  bat:{name:'Little brown bat',kind:'mammal',lives:[],not:[],eats:'flying insects',home:'tree holes and buildings in summer'},
  woodchuck:{name:'Woodchuck',kind:'mammal',lives:[],not:[],eats:'grasses, clover and other plants',home:'a burrow'},
  beaver:{name:'Beaver',kind:'mammal',icon:'🦫',lives:['wetland'],not:[],eats:'bark, twigs and water plants',home:'a lodge of sticks and mud in a pond'},
  monarch:{name:'Monarch butterfly',kind:'insect',icon:'🦋',lives:[],not:[],eats:'nectar (its caterpillars eat milkweed)',home:'fields with milkweed and flowers'},
  snowgoose:{name:'Snow goose',kind:'bird',lives:[],not:[],eats:'grasses, roots and grain',home:'nests on the Arctic tundra in summer'},
  tern:{name:'Arctic tern',lower:'Arctic tern',kind:'bird',lives:[],not:[],eats:'small fish',home:'nests on Arctic shores in summer'},
  hummingbird:{name:'Ruby-throated hummingbird',kind:'bird',lives:[],not:[],eats:'nectar and tiny insects',home:'woods and gardens with flowers'},
  loon:{name:'Common loon',kind:'bird',lives:['wetland'],not:[],eats:'fish',home:'lakes'},
  crossbill:{name:'White-winged crossbill',kind:'bird',lives:['boreal'],not:[],eats:'seeds from inside spruce cones',home:'spruce forests'},
  seal:{name:'Harp seal',kind:'mammal',lives:['coast'],not:[],eats:'fish',home:'sea ice and cold seas'}};
const KIND_ICON={mammal:'🐾',bird:'🪶',reptile:'🐢',insect:'🦋','sea animal':'🐚'};
const icon=id=>ANIMALS[id].icon||KIND_ICON[ANIMALS[id].kind];
/* The animal's name inside a sentence: lower case, except names like Canada lynx and Arctic tern. */
const lname=id=>ANIMALS[id].lower||ANIMALS[id].name.toLowerCase();
/* An animal "fits" a habitat if it's in lives, "doesn't fit" if it's in not, and is unknown otherwise. */
const fits=(a,h)=>ANIMALS[a].lives.includes(h)?true:ANIMALS[a].not.includes(h)?false:null;
const hopReady=a=>HAB_IDS.every(h=>fits(a,h)!==null)&&ANIMALS[a].lives.length===1;

/* ---------- Getting through winter ----------
   Only clear cases: most of the group migrates (no robins or Canada geese, which often stay), true hibernators (no bears,
   whose winter sleep scientists describe in different ways), and animals that stay active all winter. */
const WAYS={migrate:{id:'migrate',name:'Migrates',icon:'🧭',about:'travels to a warmer place with more food for the winter'},
  hibernate:{id:'hibernate',name:'Hibernates',icon:'💤',about:'goes into a deep, cold sleep, using very little energy until spring'},
  stay:{id:'stay',name:'Stays and copes',icon:'🧣',about:'stays active all winter, with ways to keep warm and find food'}};
const WAY_IDS=Object.keys(WAYS);
const WINTER={
  monarch:{way:'migrate',how:'Monarchs from eastern Canada fly thousands of kilometres to mountain forests in Mexico, where the winter is mild enough for them to rest. In spring they start back north, and their great-grandchildren reach Canada in summer.'},
  snowgoose:{way:'migrate',how:'Snow geese fly south in huge flocks to places where the water and the plants aren’t frozen.'},
  tern:{way:'migrate',how:'Arctic terns fly all the way to the seas around Antarctica, the longest trip of any bird.'},
  hummingbird:{way:'migrate',how:'Ruby-throated hummingbirds fly south, because there are no flowers or flying insects to eat in a Canadian winter.'},
  owl:{way:'migrate',how:'Burrowing owls fly south in the fall, where there are still insects and mice to catch.'},
  gsquirrel:{way:'hibernate',how:'Richardson’s ground squirrels curl up deep in their burrows. Their bodies cool right down and their hearts beat very slowly.'},
  bat:{way:'hibernate',how:'Little brown bats hang in caves or old mines all winter, using the fat they stored in the fall.'},
  woodchuck:{way:'hibernate',how:'Woodchucks sleep deep in their burrows, with their bodies cold and their breathing slow, until spring.'},
  moose:{way:'stay',how:'Moose stay all winter. Long legs help them walk through deep snow, and they eat twigs and bark.'},
  chickadee:{way:'stay',how:'Chickadees stay all winter. They fluff up their feathers, shiver to make heat and eat seeds they hid in the fall.'},
  hare:{way:'stay',how:'Snowshoe hares stay all winter. Big feet keep them on top of the snow, and their coat turns white.'},
  redsquirrel:{way:'stay',how:'Red squirrels stay busy all winter, eating the spruce cones they stored in the fall.'},
  lynx:{way:'stay',how:'Lynx stay all winter, hunting snowshoe hares on their big, furry paws.'},
  muskox:{way:'stay',how:'Muskoxen stay out on the tundra all winter, kept warm by their long, thick, woolly coats.'},
  lemming:{way:'stay',how:'Collared lemmings stay active all winter in tunnels under the snow, where it’s much warmer than the air above.'},
  beaver:{way:'stay',how:'Beavers stay in their lodges and swim out under the ice to a pile of branches they stored in the pond.'}};

/* ---------- Body features (hand-written: the feature and what it helps with) ---------- */
const FEATURES={
  muskox:{feature:'a long, thick, woolly coat',line:'Its long, thick, woolly coat keeps it warm in the Arctic cold.'},
  loon:{feature:'webbed feet',line:'Its webbed feet push it through the water when it swims and dives.'},
  lynx:{feature:'big, furry paws',line:'Its big, furry paws work like snowshoes, so it can walk on top of deep snow.'},
  hummingbird:{feature:'a long, thin beak',line:'Its long, thin beak reaches deep inside flowers to sip nectar.'},
  beaver:{feature:'big front teeth that never stop growing',line:'Its big front teeth never stop growing, so they don’t wear away, even though it chews through trees.'},
  seal:{feature:'a thick layer of fat called blubber',line:'A thick layer of fat called blubber keeps it warm in icy water.'}};

/* ---------- Models ---------- */
const r1=x=>Math.round(x*10)/10;
/* Beak tools, each like a real bird's beak. RATE: how many pieces of each food it gathers in 10 seconds. */
const BEAKS={
  cracker:{id:'cracker',name:'Seed cracker',icon:'🥜',shape:'short, thick and strong',bird:'an evening grosbeak'},
  tweezers:{id:'tweezers',name:'Tweezers',icon:'🥢',shape:'thin and pointed',bird:'a brown creeper'},
  straw:{id:'straw',name:'Straw',icon:'🥤',shape:'long and thin',bird:'a hummingbird'},
  scoop:{id:'scoop',name:'Scoop',icon:'🥄',shape:'big, with a pouch underneath',bird:'a pelican'}};
const FOODS={seeds:{id:'seeds',name:'Seeds',unit:'seeds',icon:'🌻'},nectar:{id:'nectar',name:'Nectar',unit:'sips of nectar',icon:'🌸'},
  insects:{id:'insects',name:'Insects in bark',unit:'insects',icon:'🐛'},fish:{id:'fish',name:'Fish',unit:'fish',icon:'🐟'}};
const RATE={cracker:{seeds:8,nectar:0,insects:2,fish:1},tweezers:{seeds:2,nectar:1,insects:8,fish:1},
  straw:{seeds:0,nectar:9,insects:0,fish:0},scoop:{seeds:3,nectar:0,insects:0,fish:6}};
const BEAK_SECS=20;
/* food: an id ('seeds') or a mix ({seeds:0.7, insects:0.3}). Returns {n: whole pieces gathered in 20 s, at(t)}. */
const mix=food=>typeof food==='string'?{[food]:1}:food;
function beakCatch(beak,food){const m=mix(food),per10=Object.entries(m).reduce((s,[f,share])=>s+share*RATE[beak][f],0),n=Math.floor(per10*BEAK_SECS/10+1e-9);
  return{kind:'beak',beak,food:m,n,end:BEAK_SECS,at:t=>Math.min(n,Math.floor(n*Math.min(1,t/BEAK_SECS)+1e-9))}}

/* Thermometer in ice water. τ: how slowly it cools, in seconds. */
const LAYERS={none:{id:'none',name:'Bare',tau:15},thin:{id:'thin',name:'Thin layer of fat',tau:60},thick:{id:'thick',name:'Thick layer of fat',tau:150}};
const WATER=1,START=30,DIP=60;
function warm(s){const tau=LAYERS[s.layer].tau,T=t=>WATER+(START-WATER)*Math.exp(-t/tau);
  return{kind:'warm',layer:s.layer,temp:r1(T(DIP)),end:DIP,at:t=>r1(T(Math.min(t,DIP)))}}

/* A chickadee on a −30 °C night. loss: heat lost in a 15-hour night, in made-up units. */
const PLUMES={flat:{id:'flat',name:'Feathers flat',loss:10},fluffed:{id:'fluffed',name:'Feathers fluffed up',loss:6}};
const NIGHT=15;
function feathers(s){const perH=PLUMES[s.plume].loss,lost=perH*NIGHT;return{kind:'feathers',plume:s.plume,lost,end:NIGHT,at:t=>Math.round(perH*Math.min(t,NIGHT))}}

/* Camouflage. Each animal's colour, each background's colour; a match hides it for 12 s, a mismatch only 2 s. */
const SPOTTERS={palemoth:{id:'palemoth',name:'Pale moth',colour:'pale',hunter:'a bird'},darkmoth:{id:'darkmoth',name:'Dark moth',colour:'dark',hunter:'a bird'},
  whitehare:{id:'whitehare',name:'Hare in its white winter coat',colour:'pale',hunter:'a lynx'},brownhare:{id:'brownhare',name:'Hare in its brown summer coat',colour:'dark',hunter:'a lynx'}};
const BACKS={birch:{id:'birch',name:'Pale birch bark',colour:'pale'},darkbark:{id:'darkbark',name:'Dark bark',colour:'dark'},
  snow:{id:'snow',name:'Snow',colour:'pale'},ground:{id:'ground',name:'Brown forest floor',colour:'dark'}};
const HIDE_MATCH=12,HIDE_MISS=2;
function spot(s){const t=SPOTTERS[s.animal].colour===BACKS[s.bg].colour?HIDE_MATCH:HIDE_MISS;return{kind:'camo',...s,secs:t,end:t,at:x=>Math.min(x,t)}}

/* Winter fat: 100 units stored; a 120-day winter. */
const STRATS={awake:{id:'awake',name:'Stays awake',perDay:1.5},hibernate:{id:'hibernate',name:'Hibernates',perDay:0.2}};
const FAT=100,WINTER_DAYS=120;
function fat(s){const per=STRATS[s.strategy].perDay,lasts=FAT/per,left=Math.max(0,FAT-per*WINTER_DAYS);
  return{kind:'fat',strategy:s.strategy,lasts:r1(lasts),left:Math.round(left),madeIt:lasts>=WINTER_DAYS,end:WINTER_DAYS,at:d=>Math.max(0,FAT-per*Math.min(d,WINTER_DAYS))}}

/* Moths over generations. s: {bark: birch | darkbark | mixed, start: share that are dark (0–1), gens}.
   SURVIVE: the share of each kind that lives to have young each generation. */
const SURVIVE={match:0.8,miss:0.5,mixed:0.65};
function moths(s){const gens=s.gens||10,out=[s.start];let d=s.start;
  const sD=s.bark==='mixed'?SURVIVE.mixed:s.bark==='darkbark'?SURVIVE.match:SURVIVE.miss,sP=s.bark==='mixed'?SURVIVE.mixed:s.bark==='birch'?SURVIVE.match:SURVIVE.miss;
  for(let g=0;g<gens;g++){d=d*sD/(d*sD+(1-d)*sP);out.push(d)}
  return{kind:'moths',bark:s.bark,start:s.start,gens,path:out,dark:d,change:Math.abs(d-s.start),end:gens,at:g=>out[Math.min(gens,Math.floor(g))]}}
/* 'dark' if at least 65% end up dark, 'pale' if at most 35%, 'same' if the mix moved less than 5 points. */
function mothResult(m){return m.dark>=0.65?'dark':m.dark<=0.35?'pale':m.change<0.05?'same':'unclear'}

const MODEL={beak:s=>beakCatch(s.beak,s.food),warm,feathers,camo:spot,fat,moths};
const run=(kind,s)=>MODEL[kind](s);

/* ---------- Experiments: what each one measures and the prediction choices ---------- */
const MEASURE={more:r=>r.n,warmer:r=>r.temp,lessloss:r=>-r.lost,hidden:r=>r.secs,lasts:r=>r.lasts,change:r=>r.change};
const CHOICES={more:['A gathers more','B gathers more','About the same'],warmer:['A stays warmer','B stays warmer','About the same'],
  lessloss:['A loses less heat','B loses less heat','About the same'],hidden:['A stays hidden longer','B stays hidden longer','About the same'],
  lasts:['A’s fat lasts longer','B’s fat lasts longer','About the same'],change:['A changes more','B changes more','About the same']};
const SAME=0.03;
function outcome(item){if(item.type==='sort')return item.key!=null?item.key:sortKey(item);
  if(item.kind==='moths'&&!item.b)return mothResult(moths(item.a));
  const A=MEASURE[item.what](run(item.kind,item.a)),B=MEASURE[item.what](run(item.kind,item.b));
  if(Math.abs(A-B)<=SAME*Math.max(Math.abs(A),Math.abs(B)))return'same';return A>B?'a':'b'}
function choices(item){if(item.type==='sort')return sortChoices(item);
  if(item.kind==='moths'&&!item.b)return[{id:'dark',label:'Mostly dark moths'},{id:'pale',label:'Mostly pale moths'},{id:'same',label:'About the same mix as at the start'}];
  const c=item.labels||CHOICES[item.what];return[{id:'a',label:c[0]},{id:'b',label:c[1]},{id:'same',label:c[2]}]}

/* ---------- Observe → Sort questions ----------
   sort: 'habitat' (opts are habitat ids; key from ANIMALS), 'winter' (opts are ways; key from WINTER),
   'need' and 'idea' (hand-written choices with a key; the check script writes the right answers out again). */
function sortChoices(it){if(it.sort==='habitat')return it.opts.map(h=>({id:h,label:`${HABITATS[h].icon} ${HABITATS[h].name}`}));
  if(it.sort==='winter')return WAY_IDS.map(w=>({id:w,label:`${WAYS[w].icon} ${WAYS[w].name}`}));
  return it.opts.map((t,i)=>({id:String(i),label:t}))}
function sortKey(it){if(it.sort==='habitat'){const r=it.opts.filter(h=>fits(it.animal,h)===true);return r.length===1?r[0]:null}
  if(it.sort==='winter')return WINTER[it.animal]?WINTER[it.animal].way:null;return null}
/* The reason shown after a sort question. */
function sortWhy(it){if(it.why)return it.why;const a=ANIMALS[it.animal];
  if(it.sort==='habitat')return`The ${lname(it.animal)} eats ${a.eats} and needs ${a.home}. The ${HABITATS[sortKey(it)].name.toLowerCase()} gives it all of that.`;
  if(it.sort==='winter')return WINTER[it.animal].how;return''}

/* ---------- Levels ----------
   practice: 5 questions, each an experiment (Predict → Test → Explain) or an Observe → Sort question.
   Experiments: kind, what, a, b (moth runs: a only), key (checked by the test), ask, result (Dr. Wren's line after the test), why:{q, opts, a}.
   Sort questions: type:'sort', sort, animal, opts (or hand-written opts and key), ask, why (the reason shown after).
   play: the level's game. Habitat Hop: cards [{a: animal, season}]; Beak Buffet: {bird, food, target}. */
const LEVELS=[
{n:1,icon:'🏡',name:'What a habitat gives',sub:'Food, water, shelter and space',skill:'bio.habitat',ages:'8–9',game:'hop',
 learn:['needs','habitats','home'],
 practice:[
  {type:'sort',sort:'need',ask:'A burrowing owl raises its chicks in an old ground squirrel burrow. Which need does the burrow give the owl?',
   opts:['Shelter','Food','Water'],key:'0',why:'A burrow is shelter: a safe place to rest, hide from hawks and raise young.'},
  {type:'sort',sort:'habitat',animal:'redsquirrel',opts:['prairie','boreal','tundra'],ask:'A red squirrel eats seeds from spruce cones and nests high in a tree. Which habitat suits it?'},
  {type:'sort',sort:'habitat',animal:'pronghorn',opts:['boreal','coast','prairie'],ask:'A pronghorn eats grasses and low plants and needs wide, open land to run. Which habitat suits it?'},
  {type:'sort',sort:'need',ask:'A moose eats a huge amount of leaves and twigs every day. What does that tell you about the habitat a moose needs?',
   opts:['It needs lots of space, with plenty of plants to eat','It needs a habitat with no plants at all','A small pen would give it everything it needs'],key:'0',
   why:'A big animal that eats a lot of plants needs lots of space, so it can find enough food.'},
  {type:'sort',sort:'habitat',animal:'puffin',opts:['coast','prairie','boreal'],ask:'An Atlantic puffin dives into the sea for small fish and nests on rocky islands. Which habitat suits it?'}],
 play:[
  {id:'h1a',cards:[{a:'pronghorn'},{a:'redsquirrel'},{a:'muskox'},{a:'turtle'},{a:'puffin'},{a:'owl'}]},
  {id:'h1b',cards:[{a:'lynx'},{a:'lemming'},{a:'muskrat'},{a:'seaotter'},{a:'gsquirrel'},{a:'seastar'}]}]},
{n:2,icon:'🦆',name:'Built for it',sub:'Body features that help',skill:'bio.features',ages:'8–9',game:'beak',
 learn:['features','beaks','tests'],
 practice:[
  {kind:'beak',what:'more',a:{beak:'cracker',food:'seeds'},b:{beak:'straw',food:'seeds'},key:'a',labels:['Beak A gathers more seeds','Beak B gathers more seeds','About the same'],
   ask:'Beak A is short, thick and strong, like a seed cracker. Beak B is long and thin, like a straw. Which gathers more seeds in 20 seconds?',
   result:'The short, thick beak gathered far more seeds. The straw couldn’t pick up any.',
   why:{q:'Why did the short, thick beak do better with seeds?',opts:['A short, strong beak can pick up hard seeds and crack them open','A thick beak is better for every kind of food','The straw was too heavy to lift'],a:0}},
  {kind:'beak',what:'more',a:{beak:'straw',food:'nectar'},b:{beak:'tweezers',food:'nectar'},key:'a',labels:['Beak A gets more nectar','Beak B gets more nectar','About the same'],
   ask:'Nectar is a sweet drink deep inside a flower. Beak A is long and thin, like a straw. Beak B is thin and pointed, like tweezers. Which gets more nectar in 20 seconds?',
   result:'The long, thin beak sipped far more nectar.',
   why:{q:'Why is a long, thin beak good for nectar?',opts:['It reaches deep inside a flower, where the nectar is','It can crack the flower open like a seed','Nectar sticks to long beaks by magic'],a:0}},
  {kind:'warm',what:'warmer',a:{layer:'none'},b:{layer:'thick'},key:'b',
   ask:'Two thermometers go into ice water for one minute. A is bare. B is wrapped in a thick layer of fat, like a seal’s blubber. Which stays warmer?',
   result:'The thermometer wrapped in fat stayed much warmer.',
   why:{q:'How does blubber help a seal?',opts:['A thick layer of fat holds its body heat in, even in icy water','Fat makes the water around the seal warm','Blubber helps a seal see underwater'],a:0}},
  {kind:'camo',what:'hidden',a:{animal:'palemoth',bg:'birch'},b:{animal:'darkmoth',bg:'birch'},key:'a',labels:['Moth A stays hidden longer','Moth B stays hidden longer','About the same'],
   ask:'Both moths rest on pale birch bark. Moth A is pale. Moth B is dark. Which one does a hungry bird take longer to find?',
   result:'The bird found the dark moth right away. The pale moth stayed hidden much longer.',
   why:{q:'Why was the pale moth hard to find?',opts:['Its colour matches the bark, so it blends in. That’s called camouflage','Pale moths are too small to see','Birds don’t eat pale moths'],a:0}},
  {kind:'warm',what:'warmer',a:{layer:'thick'},b:{layer:'thin'},key:'a',
   ask:'Both thermometers are wrapped in fat and go into ice water for one minute. A has a thick layer. B has a thin layer. Which stays warmer?',
   result:'The thermometer with the thick layer stayed warmer.',
   why:{q:'Why did the thick layer work better?',opts:['A thicker layer of fat holds in more heat','A thin layer lets in warm water','Thick fat makes its own heat'],a:0}}],
 play:[
  {id:'b2a',bird:'an evening grosbeak',food:'seeds',target:12},
  {id:'b2b',bird:'a ruby-throated hummingbird',food:'nectar',target:12},
  {id:'b2c',bird:'a brown creeper',food:'insects',target:12},
  {id:'b2d',bird:'an American white pelican',food:'fish',target:10}]},
{n:3,icon:'❄️',name:'Getting through winter',sub:'Migrate, hibernate, or stay and cope',skill:'bio.winter',ages:'10–11',game:'hop',
 learn:['migrate','hibernate','cope'],
 practice:[
  {type:'sort',sort:'winter',animal:'bat',ask:'In summer, little brown bats catch flying insects at night. In winter there are no flying insects. What do they do?'},
  {kind:'fat',what:'lasts',a:{strategy:'awake'},b:{strategy:'hibernate'},key:'b',
   ask:'Two ground squirrels stored the same amount of fat for a 120-day winter in their burrows. Squirrel A stays awake. Squirrel B hibernates. Whose fat lasts longer?',
   result:'Squirrel B’s fat lasted all winter. Squirrel A’s ran out long before spring.',
   why:{q:'Why did hibernating make the fat last?',opts:['Hibernating, its body cools and its heart slows, so it uses far less energy','Hibernating squirrels eat snow for energy','Fat lasts longer in the dark'],a:0}},
  {kind:'camo',what:'hidden',a:{animal:'whitehare',bg:'snow'},b:{animal:'brownhare',bg:'snow'},key:'a',labels:['Hare A stays hidden longer','Hare B stays hidden longer','About the same'],
   ask:'It’s winter, and two snowshoe hares sit on the snow. Hare A has its white winter coat. Hare B still has its brown summer coat. Which does a lynx take longer to spot?',
   result:'The lynx spotted the brown hare right away. Every fall a snowshoe hare grows a white coat, and every spring a brown one. That’s a change with the seasons.',
   why:{q:'Why does a white winter coat help a snowshoe hare?',opts:['White blends in with the snow, so hunters find it harder to see','White fur is heavier, so the hare can’t be lifted','A white coat makes the hare run faster'],a:0}},
  {kind:'feathers',what:'lessloss',a:{plume:'flat'},b:{plume:'fluffed'},key:'b',labels:['Chickadee A loses less heat','Chickadee B loses less heat','About the same'],
   ask:'On a −30 °C night, chickadee A keeps its feathers flat. Chickadee B fluffs its feathers up. Which loses less body heat?',
   result:'The fluffed-up chickadee lost much less heat through the night.',
   why:{q:'Why do fluffed-up feathers help?',opts:['Fluffed feathers trap more air, and trapped air keeps heat in','Fluffing up makes the night shorter','Feathers make heat by rubbing together'],a:0}},
  {type:'sort',sort:'winter',animal:'snowgoose',ask:'Snow geese nest on the Arctic tundra in summer. In winter the ponds freeze and snow covers the plants. What do they do?'}],
 play:[
  {id:'h3a',cards:[{a:'gsquirrel',season:'winter'},{a:'lynx',season:'summer'},{a:'snowgoose',season:'winter'},{a:'chickadee',season:'winter'},{a:'muskox',season:'summer'},{a:'bat',season:'winter'}]},
  {id:'h3b',cards:[{a:'monarch',season:'winter'},{a:'pronghorn',season:'summer'},{a:'woodchuck',season:'winter'},{a:'hare',season:'winter'},{a:'lemming',season:'summer'},{a:'tern',season:'winter'}]}]},
{n:4,icon:'🧬',name:'How adaptations happen',sub:'Over many, many generations',skill:'bio.adapt',ages:'10–11',game:'beak',
 learn:['different','survive','generations'],
 practice:[
  {kind:'moths',a:{bark:'darkbark',start:0.1,gens:10},key:'dark',
   ask:'In a forest with dark tree bark, most moths are pale and only a few are dark. Birds hunt them every day. After 10 generations, what will most moths look like?',
   result:'After 10 generations, most of the moths were dark. No moth changed its colour: more dark moths survived to have young.',
   why:{q:'Why did the dark moths become more common?',opts:['Birds found dark moths less often on dark bark, so more survived and had young that looked like them','Each pale moth turned itself dark to hide','Birds only like the taste of pale moths, whatever the bark'],a:0}},
  {kind:'moths',a:{bark:'birch',start:0.5,gens:10},key:'pale',
   ask:'On pale birch bark, half the moths are pale and half are dark. After 10 generations, what will most moths look like?',
   result:'Most of the moths were pale after 10 generations.',
   why:{q:'Why did pale moths take over here?',opts:['Pale moths blended in with the birch bark, so more of them survived to have young','Pale moths have more babies than dark moths in every forest','The dark moths flew away to find dark bark'],a:0}},
  {kind:'moths',a:{bark:'mixed',start:0.5,gens:10},key:'same',
   ask:'In this forest, half the bark is pale and half is dark, and half the moths are each colour. After 10 generations, what will the moths look like?',
   result:'The mix stayed about the same: still about half and half.',
   why:{q:'Why didn’t either colour take over?',opts:['Neither colour hid better, so neither was more likely to survive','The moths decided to share','Birds stopped hunting'],a:0}},
  {kind:'moths',what:'change',a:{bark:'darkbark',start:0.1,gens:1},b:{bark:'darkbark',start:0.1,gens:10},key:'b',labels:['A changes more','B changes more','About the same'],
   ask:'Same dark-bark forest, starting with only a few dark moths. A: we look after 1 generation. B: we look after 10 generations. Which group of moths has changed more?',
   result:'After 1 generation the moths had hardly changed. After 10, most were dark.',
   why:{q:'What does this show about how adaptations happen?',opts:['Each generation the change is small, so it takes many generations to add up','A moth can change colour in one day if it tries hard','Adaptations only happen to one animal at a time'],a:0}},
  {type:'sort',sort:'idea',ask:'A white-winged crossbill’s beak tips cross over, which helps it pry seeds out of spruce cones. How did crossbills come to have beaks like this?',
   opts:['Over many generations, birds whose beaks were better at opening cones got more food and raised more young','Each crossbill bent its own beak because it wanted the seeds','A crossbill grows a new beak shape every winter'],key:'0',
   why:'Over many, many generations, birds with beaks that worked a little better got more food and raised more young, and their young had beaks like theirs. No bird chose its beak.'}],
 play:[
  {id:'b4a',bird:'birds on an island where most food is seeds, with a few insects',food:{seeds:0.7,insects:0.3},target:10},
  {id:'b4b',bird:'birds in a summer with lots of insects and only a few seeds',food:{seeds:0.2,insects:0.8},target:10},
  {id:'b4c',bird:'birds on a lake full of fish, with a few insects on the shore',food:{fish:0.8,insects:0.2},target:8},
  {id:'b4d',bird:'birds in a meadow full of flowers, with some insects in the bark nearby',food:{nectar:0.6,insects:0.4},target:9}]}];

/* ---------- Games ---------- */
const GAMES={hop:{name:'Habitat Hop',icon:'🐾'},beak:{name:'Beak Buffet',icon:'🍽️'}};
const gameOf=L=>L.game;
/* Habitat Hop: a summer card asks where the animal lives (5 habitats), a winter card how it gets through winter (3 ways). */
const cardChoices=c=>c.season==='winter'?WAY_IDS:HAB_IDS;
const cardRight=(c,id)=>c.season==='winter'?!!WINTER[c.a]&&WINTER[c.a].way===id:fits(c.a,id)===true;
const hopStars=slips=>slips===0?3:slips<=2?2:1;
/* Beak Buffet: pick one beak; win if it gathers at least the target. Stars: right first time 3, second 2, more 1. */
const BEAK_IDS=Object.keys(BEAKS);
const buffetWins=r=>BEAK_IDS.filter(b=>beakCatch(b,r.food).n>=r.target);
const buffetStars=tries=>tries<=1?3:tries===2?2:1;

const OPTIONS={beak:BEAK_IDS,food:Object.keys(FOODS),layer:Object.keys(LAYERS),plume:Object.keys(PLUMES),animal:Object.keys(SPOTTERS),bg:Object.keys(BACKS),
  strategy:Object.keys(STRATS),bark:['birch','darkbark','mixed'],start:[0.1,0.5,0.9]};

const Habitats={HABITATS,HAB_IDS,NEEDS,ANIMALS,KIND_ICON,icon,lname,fits,hopReady,WAYS,WAY_IDS,WINTER,FEATURES,
  BEAKS,FOODS,RATE,BEAK_SECS,LAYERS,WATER,START,DIP,PLUMES,NIGHT,SPOTTERS,BACKS,HIDE_MATCH,HIDE_MISS,STRATS,FAT,WINTER_DAYS,SURVIVE,
  beakCatch,warm,feathers,spot,fat,moths,mothResult,run,MEASURE,outcome,choices,sortChoices,sortKey,sortWhy,
  LEVELS,GAMES,gameOf,cardChoices,cardRight,hopStars,BEAK_IDS,buffetWins,buffetStars,OPTIONS};
if(typeof module!=='undefined'&&module.exports)module.exports=Habitats;else root.Habitats=Habitats;
})(typeof window!=='undefined'?window:globalThis);

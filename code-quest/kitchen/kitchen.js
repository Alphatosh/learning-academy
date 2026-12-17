/* Algorithm Kitchen content (data and pure helpers, no page code, so tests/kitchen.js can check it in Node).
   An algorithm is a list of steps, in order, that gets something done. Two kinds of level:
   - recipe: put the steps of a recipe in order. Each recipe has exactly one sensible order; every step after the
     first has a `why` that says why it must come after the step before it (shown when a child puts it in the wrong place).
   - sort: line up cards from smallest to biggest by swapping two at a time, in the fewest swaps.
     A puzzle is a list of sizes (1 = smallest); best = the fewest swaps (run node code-quest/tests/kitchen.js --write).
   Skill IDs: code.kitchen.<level>. Steps that need a knife, a stove or an oven say "A grown-up". */
(function(root){
const S=(e,t,why)=>({e,t,why});
const RECIPES={
 toast:{name:'Buttered toast',icon:'🍞',steps:[S('🍞','Put bread in the toaster with a grown-up.'),S('⏲️','Wait for the toast to pop up.','The bread has to be in the toaster before it can pop up as toast.'),S('🧈','Spread butter on the toast.','The toast has to pop up before you can spread butter on it.')]},
 cereal:{name:'A bowl of cereal',icon:'🥣',steps:[S('🥣','Get a bowl.'),S('🌾','Pour the cereal into the bowl.','You need a bowl first, or the cereal lands on the table!'),S('🥄','Eat it with a spoon.','You can only eat the cereal once it’s in the bowl.')]},
 juice:{name:'A cup of juice',icon:'🧃',steps:[S('🥤','Get a cup.'),S('🧃','Pour the juice into the cup.','You need a cup first, or the juice spills everywhere!'),S('😋','Drink the juice.','The juice has to be in the cup before you can drink it.')]},
 yogurt:{name:'Yogurt and berries',icon:'🫐',steps:[S('🥣','Get a bowl.'),S('🥛','Spoon yogurt into the bowl.','You need the bowl first, or the yogurt lands on the table!'),S('🫐','Put berries on top of the yogurt.','The yogurt goes in first, so the berries can sit on top.')]},
 crackers:{name:'Cheese and crackers',icon:'🧀',steps:[S('🍽️','Put some crackers on a plate.'),S('🧀','Put a slice of cheese on each cracker.','The crackers have to be on the plate before the cheese goes on them.'),S('😋','Eat the cheese and crackers.','Make them first, then eat them!')]},
 orange:{name:'An orange snack',icon:'🍊',steps:[S('🍊','Peel the orange.'),S('✋','Pull the orange apart into pieces.','Peel it first, then it pulls apart easily.'),S('😋','Eat the orange pieces.','Pull it into pieces first, so each bite is small.')]},
 banana:{name:'A banana snack',icon:'🍌',steps:[S('🍌','Pick a banana from the bunch.'),S('✋','Peel the banana.','You have to pick the banana before you can peel it.'),S('😋','Eat the banana.','Peel it first! Banana skins are not for eating.')]},
 hands:{name:'Clean hands for cooking',icon:'🧼',steps:[S('💧','Wet your hands.'),S('🧼','Rub your hands with soap.','Wet hands first, so the soap makes bubbles.'),S('🧻','Rinse and dry your hands.','Rinse after the soap, to wash the soap and dirt away.')]},
 icepop:{name:'Juice ice pops',icon:'🍭',steps:[S('🧃','Pour juice into the ice-pop mold.'),S('❄️','Put the mold in the freezer.','The juice has to be in the mold before it goes in the freezer.'),S('🍭','Take out the frozen ice pop.','The juice must freeze in the freezer before it’s an ice pop.')]},
 apple:{name:'Apple slices',icon:'🍎',steps:[S('🚿','Wash the apple.'),S('🔪','A grown-up cuts the apple into slices.','Wash the apple first, while it’s still whole.'),S('😋','Eat the apple slices.','The apple has to be cut before there are slices to eat.')]},
 jam:{name:'A jam sandwich',icon:'🥪',steps:[S('🍞','Put two slices of bread on a plate.'),S('🍓','Spread jam on one slice.','You need the bread before you can spread jam on it.'),S('🥪','Put the other slice on top.','The jam goes on first, then the top slice covers it.')]},

 fruit:{name:'Fruit salad',icon:'🍓',steps:[S('🚿','Wash the fruit.'),S('🔪','A grown-up cuts the fruit into pieces.','Wash the fruit first, while it’s whole.'),S('🥣','Put the pieces in a bowl.','The fruit has to be cut into pieces before the pieces go in the bowl.'),S('🥄','Stir the fruit salad and share it.','Everything has to be in the bowl before you stir it.')]},
 smoothie:{name:'Banana smoothie',icon:'🥤',steps:[S('🍌','Peel the banana.'),S('🫙','Put the banana and milk in the blender.','Peel the banana before it goes in the blender.'),S('🌀','A grown-up blends it until it’s smooth.','The banana and milk must be in the blender before it blends.'),S('🥤','Pour the smoothie into a cup.','Blend it first, then pour it out.')]},
 pancakes:{name:'Pancakes',icon:'🥞',steps:[S('🥚','Put flour, milk and an egg in a bowl.'),S('🥄','Whisk them into a smooth batter.','Everything has to be in the bowl before you whisk it.'),S('🍳','A grown-up pours batter into a hot pan.','The batter has to be mixed before it goes in the pan.'),S('🔄','A grown-up flips the pancake when it bubbles.','The pancake has to be in the pan before it can be flipped.'),S('🍽️','A grown-up lifts the pancake onto a plate.','Both sides cook first, then it comes out of the pan.')]},
 lemonade:{name:'Lemonade',icon:'🍋',steps:[S('🔪','A grown-up cuts the lemons in half.'),S('✊','Squeeze the lemon halves to get the juice.','The lemons have to be cut before you can squeeze them.'),S('🫗','Mix the juice with water and sugar in a jug.','You need the juice before you can mix it.'),S('🥤','Pour the lemonade into cups.','Mix it in the jug first, then pour it.')]},
 pizza:{name:'Pizza toast',icon:'🍕',steps:[S('🍞','Put a slice of bread on a baking tray.'),S('🍅','Spread tomato sauce on the bread.','The bread goes on the tray first, then the sauce goes on the bread.'),S('🧀','Sprinkle cheese on top.','Cheese goes on top of the sauce.'),S('🔥','A grown-up bakes it until the cheese melts.','Put everything on first, then bake it.')]},
 cookies:{name:'Cookies',icon:'🍪',steps:[S('🥣','Mix butter, sugar and flour into a dough.'),S('⚪','Roll the dough into little balls.','You have to make the dough before you can roll it.'),S('🍪','Put the balls on a baking tray.','Roll the balls first, then put them on the tray.'),S('🔥','A grown-up bakes them in the oven.','The cookies go on the tray before the tray goes in the oven.'),S('⏲️','Let the cookies cool, then eat them.','They have to bake before they can cool down.')]},
 potato:{name:'Baked potato',icon:'🥔',steps:[S('🚿','Wash the potato.'),S('🔥','A grown-up bakes it in the oven.','Wash it first, before it goes in the oven.'),S('🔪','A grown-up cuts the hot potato open.','It has to bake before it’s soft enough to cut open.'),S('🧈','Add butter and cheese, then eat.','Cut it open first, so the butter can go inside.')]},
 muffins:{name:'Muffins',icon:'🧁',steps:[S('🥣','Mix flour, eggs, milk and sugar into a batter.'),S('🥄','Spoon the batter into muffin cups.','You need the batter before you can spoon it.'),S('🔥','A grown-up bakes the muffins in the oven.','The batter goes in the cups before they bake.'),S('⏲️','Let the muffins cool, then eat them.','They have to bake before they can cool down.')]},
 eggs:{name:'Scrambled eggs',icon:'🍳',steps:[S('🥚','Crack two eggs into a bowl.'),S('🥄','Whisk the eggs with a fork.','The eggs have to be in the bowl before you whisk them.'),S('🍳','A grown-up cooks the eggs in a hot pan.','Whisk them first, then they go in the pan.'),S('🍽️','A grown-up spoons the eggs onto a plate.','The eggs cook in the pan before they go on the plate.')]},
 dishes:{name:'Washing up',icon:'🧽',steps:[S('🚰','Fill the sink with warm, soapy water.'),S('🧽','Scrub the dishes with a sponge.','You need the soapy water before you scrub.'),S('💧','Rinse the soap off the dishes.','Scrub first, then rinse the soap away.'),S('🧺','Put the dishes on the rack to dry.','Rinse them before they go on the rack.')]}};

const LEVELS=[
 {n:1,name:'Recipe steps',sub:'Put 3 recipe steps in order',kind:'recipe',skill:'code.kitchen.1',icon:'🍞',
  learn:[{id:'algo',title:'A recipe is an algorithm',recipe:'toast',
     text:'An algorithm is a list of steps, in order, that gets something done. A recipe is an algorithm for food! Press ▶ to watch the steps.',
     say:'An algorithm is a list of steps, in order, that gets something done. A recipe is an algorithm for food! Press play to watch the steps.'},
   {id:'order',title:'Order matters',recipe:'juice',wrong:[1,0,2],oops:'💦 The juice splashed on the table! There was no cup yet.',
     text:'Same steps, different order. Watch both. Which one gives you a cup of juice?',
     say:'Same steps, different order. Watch both. Which one gives you a cup of juice?'},
   {id:'try',title:'Your turn',recipe:'cereal',try:true,
     text:'Tap the cards in the order they happen. Tap a card again to take it back. Then press ✔ Check.',
     say:'Tap the cards in the order they happen. Tap a card again to take it back. Then press check.'}],
  practice:['banana','hands','apple','jam','icepop'],play:['yogurt','crackers','orange']},
 {n:2,name:'Bigger recipes',sub:'Put 4 or 5 steps in order',kind:'recipe',skill:'code.kitchen.2',icon:'🥞',
  learn:[{id:'clue',title:'Look for clues',recipe:'pancakes',
     text:'Some steps need another step first: you can’t flip a pancake before it’s in the pan. Find the step that starts it all, then ask: what has to happen next? Press ▶ to watch.',
     say:'Some steps need another step first. You can’t flip a pancake before it’s in the pan. Find the step that starts it all, then ask, what has to happen next? Press play to watch.'},
   {id:'try',title:'Your turn',recipe:'potato',try:true,
     text:'Four steps this time. Find the first one, then keep asking: what comes next?',
     say:'Four steps this time. Find the first one, then keep asking, what comes next?'}],
  practice:['fruit','smoothie','lemonade','pizza','dishes'],play:['cookies','muffins','eggs']},
 {n:3,name:'Pancake stack',sub:'Sort 4 pancakes by size with the fewest swaps',kind:'sort',thing:'pancake',skill:'code.kitchen.3',icon:'🥞',
  learn:[{id:'swap',title:'Swap two',items:[2,1,3],free:true,
     text:'Tap one pancake, then another, and they swap places. Put them in order: smallest on the left, biggest on the right.',
     say:'Tap one pancake, then another, and they swap places. Put them in order. Smallest on the left, biggest on the right.'},
   {id:'smallest',title:'Smallest first',items:[3,4,1,2],watch:true,
     text:'Here’s a trick: find the smallest one and swap it into the first spot. Then find the next smallest for the next spot, and so on. Press ▶ to watch.',
     say:'Here’s a trick. Find the smallest one and swap it into the first spot. Then find the next smallest for the next spot, and so on. Press play to watch.'},
   {id:'fewest',title:'Fewest swaps',items:[3,2,1],compare:true,
     text:'Both ways sort the pancakes. Way A swaps next-door pancakes and takes 3 swaps. Way B swaps the biggest and the smallest: just 1 swap! Programmers look for the way with the fewest steps.',
     say:'Both ways sort the pancakes. Way A swaps next-door pancakes and takes 3 swaps. Way B swaps the biggest and the smallest. Just 1 swap! Programmers look for the way with the fewest steps.'}],
  practice:[{id:'K3-1',items:[2,1,3,4],best:1},{id:'K3-2',items:[1,4,3,2],best:1},{id:'K3-3',items:[3,1,2,4],best:2},{id:'K3-4',items:[4,3,2,1],best:2},{id:'K3-5',items:[2,4,1,3],best:3}],
  play:[{id:'K3-p1',items:[4,1,3,2],best:2},{id:'K3-p2',items:[3,1,4,2],best:3},{id:'K3-p3',items:[2,3,4,1],best:3}]},
 {n:4,name:'Jar shelf',sub:'Sort 5 or 6 jars with the fewest swaps',kind:'sort',thing:'jar',skill:'code.kitchen.4',icon:'🫙',
  learn:[{id:'jars',title:'Same trick, more jars',items:[2,5,4,1,3],watch:true,
     text:'More jars, same trick: put the smallest in the first spot, then the next smallest in the next spot. If a jar is already in its spot, leave it! Press ▶ to watch.',
     say:'More jars, same trick. Put the smallest in the first spot, then the next smallest in the next spot. If a jar is already in its spot, leave it! Press play to watch.'},
   {id:'try',title:'Your turn',items:[5,2,3,4,1],
     text:'Look carefully before you swap. Can you sort these jars in just 1 swap?',
     say:'Look carefully before you swap. Can you sort these jars in just 1 swap?'}],
  practice:[{id:'K4-1',items:[1,2,5,4,3],best:1},{id:'K4-2',items:[2,1,4,3,5],best:2},{id:'K4-3',items:[3,1,2,5,4],best:3},{id:'K4-4',items:[5,4,3,2,1],best:2},{id:'K4-5',items:[2,3,1,5,6,4],best:4}],
  play:[{id:'K4-p1',items:[4,5,1,2,3],best:4},{id:'K4-p2',items:[6,1,2,3,4,5],best:5},{id:'K4-p3',items:[2,1,4,3,6,5],best:3}]}];

/* ---------- Sorting helpers ---------- */
const sorted=a=>a.every((v,i)=>i===0||a[i-1]<v);
/* The fewest swaps of any two cards: n minus the number of cycles. */
function minSwaps(a){const s=[...a].sort((x,y)=>x-y),pos=new Map(s.map((v,i)=>[v,i])),seen=new Array(a.length).fill(false);let swaps=0;
  for(let i=0;i<a.length;i++){if(seen[i])continue;let j=i,len=0;while(!seen[j]){seen[j]=true;j=pos.get(a[j]);len++}swaps+=len-1}return swaps}
/* The next swap of "smallest first": the first spot holding the wrong card, and where its card is. Always one of the fewest. */
function nextSwap(a){const s=[...a].sort((x,y)=>x-y);for(let i=0;i<a.length;i++)if(a[i]!==s[i])return[i,a.indexOf(s[i])];return null}
const swap=(a,i,j)=>{const b=a.slice();[b[i],b[j]]=[b[j],b[i]];return b};
/* All the swaps of "smallest first", in order (for Watch me). */
function plan(a){const out=[];let b=a.slice(),s;while((s=nextSwap(b))){out.push(s);b=swap(b,...s)}return out}
/* Next-door swaps only (bubble sort), for the "Fewest swaps" lesson. */
function bubble(a){const out=[];let b=a.slice(),again=true;while(again){again=false;for(let i=0;i+1<b.length;i++)if(b[i]>b[i+1]){out.push([i,i+1]);b=swap(b,i,i+1);again=true}}return out}

/* ---------- Recipe helpers ---------- */
/* A shuffled order of n cards that is never already right (and, from 3 cards up, has at most one card in its place). */
function shuffleOrder(n){if(n<2)return[...Array(n).keys()];let o;do{o=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[o[i],o[j]]=[o[j],o[i]]}}
  while(o.every((v,i)=>v===i)||(n>=3&&o.filter((v,i)=>v===i).length>1));return o}

const K={RECIPES,LEVELS,sorted,minSwaps,nextSwap,swap,plan,bubble,shuffleOrder};
root.Kitchen=K;if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);

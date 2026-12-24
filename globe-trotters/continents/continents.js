/* 🌍 Continents & Oceans: the 7 continents, the 5 oceans, the facts questions, the levels and the question maker.
   Plain data and plain functions with no page code, so the same file runs in the browser (window.Continents) and in Node
   (require('./continents.js')): globe-trotters/tests/continentkeys.js checks every place against the map and the facts
   against a table written out separately, and makes thousands of questions to check each has exactly one right answer.

   What we teach (ages 5 to 8, harder facts for Pros; see plans/geography-plan.md):
   - Seven continents: North America, South America, Europe, Africa, Asia, Australia and Oceania, Antarctica.
     Books in Canada call the seventh "Australia" or "Oceania"; we say "Australia and Oceania" and the Learn card says so.
   - Five oceans: Pacific (biggest and deepest), Atlantic, Indian, Southern (all the way around Antarctica), Arctic (smallest,
     at the North Pole). Some older maps show four; the Learn card says so.
   - Canada is in North America and touches three oceans: the Pacific in the west, the Arctic in the north, the Atlantic in the east.
   Only questions with one right answer are asked. A fact's `not` lists places that are never offered as wrong answers for it,
   because they could also be called right (the Arctic is also "between" North America and Europe, far in the north).
   Skill IDs: geo.cont.<id> (level 1), geo.ocean.<id> (level 2), geo.fact.<id> (level 3). Level 4 mixes them. */
(function(W){
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- The seven continents ---------- */
const CONTS=[
 {id:'na',w:'North America',e:'🍁',col:'#e9a23b',
  easy:'North America is our home. Canada, the United States and Mexico are in North America.',
  learn:'North America is our home. Canada, the United States, Mexico, and the countries of Central America and the Caribbean are all in North America. So is Greenland, the biggest island in the world.'},
 {id:'sa',w:'South America',e:'🦜',col:'#6cbf5a',
  easy:'South America has the Amazon, the biggest rainforest in the world.',
  learn:'South America has the Amazon, the biggest rainforest in the world, and the Andes, the longest line of mountains on land. Brazil is its biggest country.'},
 {id:'eu',w:'Europe',e:'🏰',col:'#8f7ae0',
  easy:'Europe is a small continent with lots of countries. It is joined to Asia.',
  learn:'Europe is a small continent with many countries, like France, Germany, Italy and Ukraine. Europe and Asia are joined together, with the Ural Mountains between them.'},
 {id:'af',w:'Africa',e:'🦁',col:'#e36a3e',
  easy:'Africa has the Sahara, the biggest hot desert in the world.',
  learn:'Africa has the Sahara, the biggest hot desert in the world, and the Nile, one of the two longest rivers in the world. Africa has 54 countries in the United Nations, more than any other continent.'},
 {id:'as',w:'Asia',e:'🐼',col:'#d9c33b',
  easy:'Asia is the biggest continent. More people live there than anywhere else.',
  learn:'Asia is the biggest continent, and more people live there than anywhere else. It has Mount Everest, the highest mountain in the world, and countries like China, India and Japan.'},
 {id:'oc',w:'Australia and Oceania',e:'🦘',col:'#3db3a0',
  easy:'This is the smallest continent. Kangaroos live in Australia, the biggest country here.',
  learn:'This is the smallest continent. It has Australia, New Zealand, Papua New Guinea and many islands in the Pacific Ocean. Some books call it Australia, and some call it Oceania.'},
 {id:'an',w:'Antarctica',e:'🐧',col:'#f4f7fb',
  easy:'Antarctica is the coldest place on Earth. It is covered in thick ice.',
  learn:'Antarctica is at the South Pole. It is the coldest place on Earth, and almost all of it is under thick ice. Penguins live on its coasts. No one lives there for good, but scientists take turns staying at research stations.'}];
const CONT=Object.fromEntries(CONTS.map(x=>[x.id,x]));

/* ---------- The five oceans ---------- */
const OCEANS=[
 {id:'pacific',w:'Pacific Ocean',short:'Pacific',e:'🐳',col:'#6fb0e3',
  easy:'The Pacific is the biggest ocean. You can see it on both sides of the map.',
  learn:'The Pacific is the biggest and deepest ocean. It lies between Asia and Australia on one side and North and South America on the other. On a flat map it is cut in two, so you see it on both edges. It touches British Columbia.'},
 {id:'atlantic',w:'Atlantic Ocean',short:'Atlantic',e:'🐬',col:'#8cc0ea',
  easy:"The Atlantic is between the Americas and Europe and Africa. It touches Canada's east coast.",
  learn:'The Atlantic is the second biggest ocean. It lies between North and South America on one side and Europe and Africa on the other. It touches Canada\'s east coast, like Nova Scotia and Newfoundland and Labrador.'},
 {id:'indian',w:'Indian Ocean',short:'Indian',e:'🐢',col:'#5e9fd8',
  easy:'The Indian Ocean is between Africa, Asia and Australia.',
  learn:'The Indian Ocean lies between Africa, Asia and Australia. It is the warmest of the five oceans.'},
 {id:'southern',w:'Southern Ocean',short:'Southern',e:'🌬️',col:'#a9cdee',
  easy:'The Southern Ocean goes all the way around Antarctica.',
  learn:'The Southern Ocean goes all the way around Antarctica. It is very cold and very windy. Some older maps leave it out and show only four oceans.'},
 {id:'arctic',w:'Arctic Ocean',short:'Arctic',e:'❄️',col:'#c6dff5',
  easy:"The Arctic is the smallest ocean, up at the North Pole. It touches Canada's north.",
  learn:'The Arctic is the smallest ocean, at the top of the world around the North Pole. Much of it is covered with sea ice, where polar bears hunt. It touches Canada\'s north.'}];
const OCEAN=Object.fromEntries(OCEANS.map(x=>[x.id,x]));
const PLACE={...CONT,...OCEAN};
const isCont=id=>!!CONT[id],isOcean=id=>!!OCEAN[id];

/* ---------- Facts (level 3). pool: what the choices are; not: never offered as a wrong answer; pro: Pros only. ----------
   card: the level 3 Learn card that teaches it; hl: what lights up on the map when it's explained. */
const N=['5','6','7','8'];
const FACTS=[
 {id:'biggest-cont',ask:'Which is the biggest continent?',ans:'as',pool:'cont',card:'size',
  why:'Asia is the biggest continent. It is bigger than North America and Europe put together.'},
 {id:'smallest-cont',ask:'Which is the smallest continent?',ans:'oc',pool:'cont',card:'size',
  why:'Australia and Oceania is the smallest continent.'},
 {id:'coldest',ask:'Which is the coldest continent?',ans:'an',pool:'cont',card:'cold',
  why:'Antarctica is the coldest place on Earth. Almost all of it is under thick ice.'},
 {id:'south-pole',ask:'Which continent is at the South Pole?',ans:'an',pool:'cont',card:'cold',pro:true,
  why:'Antarctica is at the South Pole, at the bottom of the world.'},
 {id:'canada-cont',ask:'Which continent is Canada in?',ans:'na',pool:'cont',card:'home',
  why:'Canada is in North America, with the United States and Mexico.'},
 {id:'most-countries',ask:'Which continent has the most countries?',ans:'af',pool:'cont',card:'most',pro:true,
  why:'Africa has 54 countries in the United Nations, more than any other continent.'},
 {id:'most-people',ask:'Which continent do the most people live in?',ans:'as',pool:'cont',card:'most',pro:true,
  why:'More than half of all the people in the world live in Asia.'},
 {id:'biggest-ocean',ask:'Which is the biggest ocean?',ans:'pacific',pool:'ocean',card:'size',
  why:'The Pacific is the biggest ocean. It is also the deepest.'},
 {id:'smallest-ocean',ask:'Which is the smallest ocean?',ans:'arctic',pool:'ocean',card:'size',pro:true,
  why:'The Arctic is the smallest ocean, around the North Pole.'},
 {id:'north-pole',ask:'Which ocean is at the North Pole?',ans:'arctic',pool:'ocean',card:'cold',
  why:'The Arctic Ocean is at the North Pole, at the top of the world.'},
 {id:'around-antarctica',ask:'Which ocean goes all the way around Antarctica?',ans:'southern',pool:'ocean',card:'cold',pro:true,
  why:'The Southern Ocean goes all the way around Antarctica.'},
 {id:'canada-west',ask:'Which ocean is on Canada\'s west coast, by British Columbia?',ans:'pacific',pool:'ocean',card:'coasts',
  why:'The Pacific Ocean is on Canada\'s west coast, by British Columbia.'},
 {id:'canada-east',ask:'Which ocean is on Canada\'s east coast, by Nova Scotia?',ans:'atlantic',pool:'ocean',card:'coasts',
  why:'The Atlantic Ocean is on Canada\'s east coast, by Nova Scotia and Newfoundland.'},
 {id:'canada-north',ask:'Which ocean is along Canada\'s north coast?',ans:'arctic',pool:'ocean',card:'coasts',
  why:'The Arctic Ocean is along Canada\'s north coast.'},
 {id:'na-eu',ask:'Which ocean is between North America and Europe?',ans:'atlantic',pool:'ocean',not:['arctic'],card:'coasts',pro:true,
  why:'The Atlantic Ocean is between North America and Europe.'},
 {id:'sa-af',ask:'Which ocean is between South America and Africa?',ans:'atlantic',pool:'ocean',not:['southern'],card:'coasts',pro:true,
  why:'The Atlantic Ocean is between South America and Africa.'},
 {id:'as-na',ask:'Which ocean is between Asia and North America?',ans:'pacific',pool:'ocean',not:['arctic'],card:'coasts',pro:true,
  why:'The Pacific Ocean is between Asia and North America.'},
 {id:'af-oc',ask:'Which ocean is between Africa and Australia?',ans:'indian',pool:'ocean',not:['southern'],card:'coasts',pro:true,
  why:'The Indian Ocean is between Africa and Australia.'},
 {id:'count-cont',ask:'How many continents are on our map?',ans:'7',pool:'num',card:'size',
  why:'There are 7 continents on our map.'},
 {id:'count-ocean',ask:'How many oceans are on our map?',ans:'5',pool:'num',card:'size',
  why:'There are 5 oceans on our map.'}];
const FACT=Object.fromEntries(FACTS.map(x=>[x.id,x]));
const FACT_HL={'count-cont':CONTS.map(c=>c.id),'count-ocean':OCEANS.map(o=>o.id)};
const factHl=f=>FACT_HL[f.id]||[f.ans];

/* ---------- Levels and their Learn cards ---------- */
const L3CARDS=[
 {id:'size',e:'📏',title:'Biggest and smallest',hl:['as','oc','pacific','arctic'],
  easy:'There are 7 continents and 5 oceans. Asia is the biggest continent, Australia and Oceania is the smallest, and the Pacific is the biggest ocean.',
  say:'There are 7 continents and 5 oceans on our map. Asia is the biggest continent, and Australia and Oceania is the smallest. The Pacific is the biggest ocean, and the Arctic is the smallest.'},
 {id:'cold',e:'❄️',title:'The poles',hl:['an','arctic','southern'],
  easy:'Antarctica is the coldest continent, at the South Pole. The Arctic Ocean is at the North Pole.',
  say:'At the bottom of the world, Antarctica sits on the South Pole. It is the coldest continent, and the Southern Ocean goes all the way around it. At the top of the world, the Arctic Ocean covers the North Pole.'},
 {id:'home',e:'🍁',title:'Canada\'s home',hl:['na'],
  easy:'Canada is in North America.',
  say:'Canada is in North America, with the United States, Mexico, Greenland, Central America and the Caribbean.'},
 {id:'coasts',e:'🌊',title:'Canada\'s three oceans',hl:['pacific','arctic','atlantic'],
  easy:'Canada touches three oceans: the Pacific in the west, the Arctic in the north and the Atlantic in the east.',
  say:'Canada touches three oceans: the Pacific in the west, the Arctic in the north and the Atlantic in the east. The Atlantic lies between North America and Europe, and the Pacific lies between Asia and North America.'},
 {id:'most',e:'👥',title:'Most countries, most people',hl:['af','as'],pro:true,
  say:'Africa has 54 countries in the United Nations, more than any other continent. More than half of all the people in the world live in Asia.'}];
const LEVELS=[
 {n:1,name:'The seven continents',blurb:'Find North America, Africa, Asia and the rest on the map.',types:['tapCont','nameCont'],
  learn:CONTS.map(c=>({id:c.id,e:c.e,title:c.w,say:c.learn,easy:c.easy,hl:[c.id]}))},
 {n:2,name:'The five oceans',blurb:'The Pacific, Atlantic, Indian, Southern and Arctic oceans.',types:['tapOcean','nameOcean'],
  learn:OCEANS.map(o=>({id:o.id,e:o.e,title:o.w,say:o.learn,easy:o.easy,hl:[o.id]}))},
 {n:3,name:'Biggest, coldest and home',blurb:'The biggest and smallest, the poles, and Canada\'s three oceans.',types:['fact'],learn:L3CARDS},
 {n:4,name:'Around the world',blurb:'A mix of everything, with a free globe to explore.',types:['tapCont','nameCont','tapOcean','nameOcean','fact'],learn:[]}];
const levelOf=n=>LEVELS.find(L=>L.n===n);
/* Coach's pick: each skill's level and Learn card. */
const SKILLS={};
CONTS.forEach(c=>SKILLS['geo.cont.'+c.id]={name:c.w,level:1,card:c.id});
OCEANS.forEach(o=>SKILLS['geo.ocean.'+o.id]={name:'the '+o.w,level:2,card:o.id});
FACTS.forEach(f=>SKILLS['geo.fact.'+f.id]={name:f.ask.replace(/\?$/,''),level:3,card:f.card,fact:true,pro:!!f.pro});
/* The coach's pick: the most-missed skill this player can be asked (Pros-only facts are skipped for Rookies). */
const coachPick=(miss,band)=>{const e=Object.entries(miss||{}).filter(([k,n])=>n>0&&SKILLS[k]&&(band==='pro'||!SKILLS[k].pro)).sort((a,b)=>b[1]-a[1])[0];return e?e[0]:null};
/* A Learn card's words for this band: Rookies get the short version where there is one. */
const cardSay=(c,band)=>band==='pro'||!c.easy?c.say:c.easy;

/* ---------- Questions ----------
   o: {type, n (number of choices), last (the previous question's key, never repeated), band ('rookie'|'pro')}
   A tap question has mode 'tap' and no choices: the answer is a place tapped on the map.
   Every question has: key, ask, say, ans, skill, explain, hl (lit up while asking), show (lit up when explained). */
function withAns(ans,pool,n){return shuffle([ans,...shuffle(pool.filter(x=>x!==ans)).slice(0,n-1)])}
const choice=id=>N.includes(id)?{id,w:id,say:id}:{id,w:PLACE[id].w,say:PLACE[id].w};
function question(o){const type=o.type,n=o.n||4,band=o.band==='pro'?'pro':'rookie';let q;
  const keys=(list,pre)=>list.map(x=>pre+x.id).filter(k=>k!==o.last);
  if(type==='tapCont'||type==='nameCont'){const id=pick(keys(CONTS,type+':')).split(':')[1],c=CONT[id];
    q=type==='tapCont'
      ?{mode:'tap',key:type+':'+id,ask:`Tap ${c.w}.`,ans:id,hl:[],explain:`This is ${c.w}.`}
      :{mode:'pick',key:type+':'+id,ask:'Which continent is lit up?',ans:id,hl:[id],choices:withAns(id,CONTS.map(x=>x.id),n).map(choice),explain:`That one is ${c.w}.`};
    q.skill='geo.cont.'+id;q.show=[id]}
  else if(type==='tapOcean'||type==='nameOcean'){const id=pick(keys(OCEANS,type+':')).split(':')[1],x=OCEAN[id];
    q=type==='tapOcean'
      ?{mode:'tap',key:type+':'+id,ask:`Tap the ${x.w}.`,ans:id,hl:[],explain:`This is the ${x.w}.`+(id==='pacific'?' You can see it on both edges of the map.':'')}
      :{mode:'pick',key:type+':'+id,ask:'Which ocean is lit up?',ans:id,hl:[id],choices:withAns(id,OCEANS.map(y=>y.id),n).map(choice),explain:`That one is the ${x.w}.`};
    q.skill='geo.ocean.'+id;q.show=[id]}
  else{/* fact */const fs=FACTS.filter(f=>(band==='pro'||!f.pro)&&'fact:'+f.id!==o.last),f=pick(fs);
    const pool=f.pool==='cont'?CONTS.map(x=>x.id):f.pool==='ocean'?OCEANS.map(x=>x.id):N;
    const ok=pool.filter(x=>!(f.not||[]).includes(x));
    q={mode:'pick',key:'fact:'+f.id,ask:f.ask,ans:f.ans,hl:[],choices:withAns(f.ans,ok,Math.min(n,ok.length)).map(choice),
      skill:'geo.fact.'+f.id,explain:f.why,show:factHl(f)}}
  q.type=type;q.say=q.ask+(q.mode==='tap'?' Tap it on the map.':'');q.explainSay=q.explain;return q}
/* What a tap on the map says, for a right or a wrong tap, and in the free globe. */
const tapName=id=>PLACE[id]?(isOcean(id)?'the '+PLACE[id].w:PLACE[id].w):'';

/* ---------- ✈️ Skye's Big Trip: 8 right answers stamp the passport ---------- */
const GOAL=8,HEAD=2;
/* the stamp for a right answer: the place's picture, or a globe for the number questions */
const stamp=q=>PLACE[q.ans]?{e:PLACE[q.ans].e,w:PLACE[q.ans].w,place:q.ans}:{e:'🌍',w:'the whole world',place:null};

Object.assign(W,{coachPick,cardSay,CONTS,CONT,OCEANS,OCEAN,PLACE,FACTS,FACT,N,LEVELS,SKILLS,GOAL,HEAD,isCont,isOcean,levelOf,question,factHl,tapName,stamp});
})(typeof window!=='undefined'?(window.Continents=window.Continents||{}):module.exports);

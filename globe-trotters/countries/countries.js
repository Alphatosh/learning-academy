/* 🗺️ Countries of the World: the countries each level teaches, the facts, the levels and the question maker.
   Plain data and plain functions with no page code, so the same file runs in the browser (window.Countries) and in Node
   (require('./countries.js')): globe-trotters/tests/countrykeys.js checks every country against the maps (each one's
   name spot must sit inside its own shape, Crimea inside Ukraine) and every fact against tables written out separately,
   and makes thousands of questions to check each has exactly one right answer.

   What we teach (ages 8 to 11, with a shorter list for Rookies; see plans/geography-plan.md, module 3):
   - One continent at a time: about ten countries a child is likely to hear of first, starting with the biggest and
     Canada's neighbours, and one or two plain things each is known for (the Nile, the Great Wall, fjords).
   - Which continent a country is in. Countries that cross from one continent into another (Russia, Egypt, Türkiye,
     Kazakhstan, Georgia, Azerbaijan) and Indonesia (part of it is on New Guinea, in Oceania) are never asked about.
   Only questions with one right answer are asked. A fact's `not` lists countries never offered as wrong answers, because
   they could also be called right (much of Peru is Amazon rainforest too, so Peru is never a wrong answer about the Amazon).
   Names are the short English names used in Canada. Skill IDs: geo.ctry.<ISO alpha-3> (where it is),
   geo.ctrycont.<ISO alpha-3> (which continent it's in) and geo.ctryfact.<id> (facts). */
(function(W){
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- The countries, by level (map). rk: on the Rookies' shorter list. cont: the continent it's in. ---------- */
const NA='North America',SA='South America',EU='Europe',AF='Africa',AS='Asia',OC='Australia and Oceania';
const LIST=[
 /* 1. The Americas */
 {id:'CAN',map:'am',w:'Canada',rk:1,cont:NA,col:'#d9524a',e:'🍁',easy:'Canada is the second biggest country in the world. It touches three oceans.'},
 {id:'USA',map:'am',w:'United States',off:'United States of America',rk:1,cont:NA,col:'#5a8fd6',e:'🗽',easy:'The United States is Canada\'s neighbour to the south. The two share the longest border in the world.'},
 {id:'MEX',map:'am',w:'Mexico',rk:1,cont:NA,col:'#e2a541',e:'🌮',easy:'Mexico is just south of the United States, between the Pacific Ocean and the Gulf of Mexico.'},
 {id:'CUB',map:'am',w:'Cuba',cont:NA,col:'#8f7ae0',e:'🏝️',easy:'Cuba, in North America, is the biggest island in the Caribbean Sea.'},
 {id:'COL',map:'am',w:'Colombia',cont:SA,col:'#d86a8a',e:'☕',easy:'Colombia is in the north of South America, with coasts on the Pacific Ocean and the Caribbean Sea.'},
 {id:'VEN',map:'am',w:'Venezuela',off:'Bolivarian Republic of Venezuela',cont:SA,col:'#6cbf5a',e:'💧',easy:'Venezuela has Angel Falls, the highest waterfall in the world.'},
 {id:'PER',map:'am',w:'Peru',cont:SA,col:'#5aa9a0',e:'🦙',easy:'Peru is on the Pacific coast of South America, with the Andes mountains and llamas.'},
 {id:'BRA',map:'am',w:'Brazil',rk:1,cont:SA,col:'#c9a04a',e:'⚽',easy:'Brazil is the biggest country in South America. The Amazon rainforest covers much of it.'},
 {id:'ARG',map:'am',w:'Argentina',rk:1,cont:SA,col:'#7fb3d9',e:'🐄',easy:'Argentina is in the south of South America, with wide grasslands called the pampas.'},
 {id:'CHL',map:'am',w:'Chile',rk:1,cont:SA,col:'#e36a3e',e:'🏔️',easy:'Chile is long and thin, along the Pacific coast of South America.'},
 /* 2. Europe */
 {id:'GBR',map:'eu',w:'United Kingdom',rk:1,cont:EU,col:'#d9524a',e:'💂',off:'United Kingdom of Great Britain and Northern Ireland',easy:'The United Kingdom is England, Scotland, Wales and Northern Ireland, on islands off the northwest coast of mainland Europe.'},
 {id:'IRL',map:'eu',w:'Ireland',cont:EU,col:'#6cbf5a',e:'☘️',easy:'Ireland covers most of the island of Ireland, west of Great Britain.'},
 {id:'FRA',map:'eu',w:'France',rk:1,cont:EU,col:'#5a8fd6',e:'🗼',easy:'France has the Eiffel Tower, in Paris. The French language comes from France.'},
 {id:'ESP',map:'eu',w:'Spain',rk:1,cont:EU,col:'#e2a541',e:'☀️',easy:'Spain covers most of the Iberian Peninsula, in the southwest of Europe.'},
 {id:'PRT',map:'eu',w:'Portugal',cont:EU,col:'#d86a8a',e:'⛵',easy:'Portugal is next to Spain, on the Atlantic coast. It is the farthest west country on the mainland of Europe.'},
 {id:'DEU',map:'eu',w:'Germany',rk:1,cont:EU,col:'#c9a04a',e:'🥨',easy:'Germany is in the middle of Europe, with nine neighbours on land.'},
 {id:'ITA',map:'eu',w:'Italy',rk:1,cont:EU,col:'#5aa9a0',e:'🍕',easy:'Italy is shaped like a boot, kicking into the Mediterranean Sea.'},
 {id:'POL',map:'eu',w:'Poland',cont:EU,col:'#e36a3e',e:'🏰',easy:'Poland is in central Europe, on the Baltic Sea.'},
 {id:'UKR',map:'eu',w:'Ukraine',rk:1,cont:EU,col:'#e9cf4a',e:'🌻',easy:'Ukraine is the biggest country that is all in Europe, with wide fields of wheat and sunflowers.'},
 {id:'NOR',map:'eu',w:'Norway',cont:EU,col:'#7fb3d9',e:'🐟',easy:'Norway has long, deep inlets of the sea called fjords.'},
 {id:'SWE',map:'eu',w:'Sweden',cont:EU,col:'#b7a3e6',e:'🌲',easy:'Sweden is next to Norway, with many forests and lakes.'},
 {id:'GRC',map:'eu',w:'Greece',cont:EU,col:'#8f7ae0',e:'🏛️',easy:'Greece is in the southeast of Europe, with thousands of islands.'},
 /* 3. Africa */
 {id:'EGY',map:'af',w:'Egypt',rk:1,col:'#e2a541',e:'🐪',easy:'Egypt has the River Nile and the pyramids.'},
 {id:'MAR',map:'af',w:'Morocco',cont:AF,col:'#5aa9a0',e:'🕌',easy:'Morocco is in the northwest of Africa, just across the sea from Spain.'},
 {id:'DZA',map:'af',w:'Algeria',rk:1,cont:AF,col:'#e9cf4a',e:'🏜️',easy:'Algeria is the biggest country in Africa. Most of it is the Sahara Desert.'},
 {id:'NGA',map:'af',w:'Nigeria',rk:1,cont:AF,col:'#6cbf5a',e:'🏙️',easy:'Nigeria has more people than any other country in Africa.'},
 {id:'ETH',map:'af',w:'Ethiopia',cont:AF,col:'#d86a8a',e:'☕',easy:'Ethiopia is in East Africa, with high mountains. Coffee plants first grew wild here.'},
 {id:'KEN',map:'af',w:'Kenya',rk:1,cont:AF,col:'#c9a04a',e:'🦁',easy:'Kenya is in East Africa, on the equator, with lions, zebras and giraffes.'},
 {id:'COD',map:'af',w:'Democratic Republic of the Congo',cont:AF,col:'#5a8fd6',e:'🌳',easy:'The Democratic Republic of the Congo has a huge rainforest and the Congo River.'},
 {id:'ZAF',map:'af',w:'South Africa',rk:1,cont:AF,col:'#e36a3e',e:'🐧',easy:'South Africa is at the southern tip of Africa.'},
 {id:'MDG',map:'af',w:'Madagascar',rk:1,cont:AF,col:'#8f7ae0',e:'🐒',easy:'Madagascar is a big island off the east coast of Africa, home of the lemurs.'},
 {id:'TZA',map:'af',w:'Tanzania',off:'United Republic of Tanzania',cont:AF,col:'#7fb3d9',e:'⛰️',easy:'Tanzania has Mount Kilimanjaro, the tallest mountain in Africa.'},
 /* 4. Asia and Oceania */
 {id:'RUS',map:'as',w:'Russia',off:'Russian Federation',rk:1,col:'#d9524a',e:'🐻',easy:'Russia is the biggest country in the world, in both Europe and Asia.'},
 {id:'CHN',map:'as',w:'China',rk:1,cont:AS,col:'#5aa9a0',e:'🐼',easy:'China has the Great Wall and giant pandas.'},
 {id:'IND',map:'as',w:'India',rk:1,cont:AS,col:'#e2a541',e:'🐘',easy:'India has more people than any other country in the world.'},
 {id:'JPN',map:'as',w:'Japan',rk:1,cont:AS,col:'#8f7ae0',e:'🗻',easy:'Japan is a country of islands in the Pacific Ocean, with Mount Fuji.'},
 {id:'KOR',map:'as',w:'South Korea',off:'Republic of Korea',cont:AS,col:'#d86a8a',e:'🥢',easy:'South Korea is on the Korean Peninsula, across the sea from Japan.'},
 {id:'SAU',map:'as',w:'Saudi Arabia',cont:AS,col:'#6cbf5a',e:'🌴',easy:'Saudi Arabia covers most of the Arabian Peninsula. Most of it is desert.'},
 {id:'IRN',map:'as',w:'Iran',off:'Islamic Republic of Iran',cont:AS,col:'#5a8fd6',e:'🧶',easy:'Iran is in western Asia, south of the Caspian Sea, and is famous for its carpets.'},
 {id:'IDN',map:'as',w:'Indonesia',col:'#c9a04a',e:'🌋',easy:'Indonesia is made of thousands of islands near the equator, with many volcanoes.'},
 {id:'AUS',map:'as',w:'Australia',rk:1,cont:OC,col:'#e36a3e',e:'🦘',easy:'Australia is a country that is also most of a continent, home of the kangaroos.'},
 {id:'NZL',map:'as',w:'New Zealand',rk:1,cont:OC,col:'#7fb3d9',e:'🥝',easy:'New Zealand is two big islands and many small ones, southeast of Australia.'},
 {id:'PNG',map:'as',w:'Papua New Guinea',cont:OC,col:'#b7a3e6',e:'🌺',easy:'Papua New Guinea, in Australia and Oceania, is on the eastern half of the island of New Guinea, north of Australia.'}];
const C=Object.fromEntries(LIST.map(x=>[x.id,x]));
const IDS=LIST.map(x=>x.id);
const CONTS=[NA,SA,EU,AF,AS,OC];
/* "the" in a sentence: the United States, the United Kingdom, the Democratic Republic of the Congo */
const THE=new Set(['USA','GBR','COD']);
const the=id=>(THE.has(id)?'the ':'')+C[id].w,The=id=>{const t=the(id);return t[0].toUpperCase()+t.slice(1)};
/* Which continent: only countries all in one continent (no cont: Russia, Egypt and Indonesia are never asked) */
const CONT_IDS=IDS.filter(id=>C[id].cont);

/* ---------- Facts. pool: the choices (the level's countries); not: never offered as a wrong answer; pro: Pros only ---------- */
const FACTS=[
 /* the Americas */
 {id:'canada-south',map:'am',ask:'Which country shares the long border along Canada\'s south?',ans:'USA',not:['CAN'],why:'The United States is south of Canada. The two share the longest border in the world.'},
 {id:'south-of-usa',map:'am',ask:'Which country is just south of the United States?',ans:'MEX',not:['CUB','USA'],why:'Mexico is just south of the United States.'},
 {id:'biggest-sa',map:'am',ask:'Which is the biggest country in South America?',ans:'BRA',why:'Brazil is the biggest country in South America.'},
 {id:'amazon',map:'am',ask:'The Amazon rainforest covers much of which country?',ans:'BRA',not:['PER','COL','VEN'],pro:true,why:'The Amazon rainforest covers much of Brazil. It reaches into Peru, Colombia and other countries too.'},
 {id:'long-thin',map:'am',ask:'Which country is long and thin, along the Pacific coast of South America?',ans:'CHL',why:'Chile is long and thin, along the Pacific coast.'},
 {id:'caribbean',map:'am',ask:'Which country is an island in the Caribbean Sea?',ans:'CUB',why:'Cuba is the biggest island in the Caribbean Sea.'},
 {id:'angel',map:'am',ask:'Which country has Angel Falls, the highest waterfall in the world?',ans:'VEN',pro:true,why:'Angel Falls is in Venezuela.'},
 /* Europe */
 {id:'boot',map:'eu',ask:'Which country is shaped like a boot?',ans:'ITA',why:'Italy is shaped like a boot.'},
 {id:'eiffel',map:'eu',ask:'Which country has the Eiffel Tower?',ans:'FRA',why:'The Eiffel Tower is in Paris, in France.'},
 {id:'biggest-eu',map:'eu',ask:'Which is the biggest country that is all in Europe?',ans:'UKR',pro:true,why:'Ukraine is the biggest country that is all in Europe. Russia is bigger, but most of Russia is in Asia.'},
 {id:'fjords',map:'eu',ask:'Which country is famous for fjords, long inlets of the sea?',ans:'NOR',not:['SWE','IRL','GBR'],why:'Norway is famous for its fjords.'},
 {id:'farthest-west',map:'eu',ask:'Which country is the farthest west on the mainland of Europe?',ans:'PRT',not:['IRL','GBR'],pro:true,why:'Portugal is the farthest west country on the mainland of Europe. Ireland is farther west, but it is on an island.'},
 {id:'greek-islands',map:'eu',ask:'Which country has thousands of islands in the Mediterranean Sea?',ans:'GRC',not:['ITA'],pro:true,why:'Greece has thousands of islands.'},
 {id:'island-ireland',map:'eu',ask:'Which country covers most of the island of Ireland?',ans:'IRL',not:['GBR'],why:'Ireland covers most of the island of Ireland. The rest, Northern Ireland, is part of the United Kingdom.'},
 /* Africa */
 {id:'nile',map:'af',ask:'Which country has the River Nile and the pyramids?',ans:'EGY',not:['ETH'],why:'Egypt has the River Nile and the pyramids.'},
 {id:'biggest-af',map:'af',ask:'Which is the biggest country in Africa?',ans:'DZA',not:['COD'],why:'Algeria is the biggest country in Africa. The Democratic Republic of the Congo comes next.'},
 {id:'people-af',map:'af',ask:'Which country has the most people in Africa?',ans:'NGA',not:['ETH','EGY'],why:'Nigeria has the most people in Africa.'},
 {id:'island-af',map:'af',ask:'Which country is a big island off the east coast of Africa?',ans:'MDG',why:'Madagascar is a big island off the east coast of Africa.'},
 {id:'kilimanjaro',map:'af',ask:'Which country has Mount Kilimanjaro, the tallest mountain in Africa?',ans:'TZA',not:['KEN'],pro:true,why:'Mount Kilimanjaro is in Tanzania, close to Kenya.'},
 {id:'southern-tip',map:'af',ask:'Which country is at the southern tip of Africa?',ans:'ZAF',why:'South Africa is at the southern tip of Africa.'},
 {id:'across-spain',map:'af',ask:'Which country is just across the sea from Spain?',ans:'MAR',not:['DZA'],pro:true,why:'Morocco is just across the sea from Spain, at the Strait of Gibraltar.'},
 /* Asia and Oceania */
 {id:'biggest',map:'as',ask:'Which is the biggest country in the world?',ans:'RUS',why:'Russia is the biggest country in the world. Canada comes second.'},
 {id:'most-people',map:'as',ask:'Which country has the most people in the world?',ans:'IND',not:['CHN'],why:'India has the most people in the world, a little more than China.'},
 {id:'great-wall',map:'as',ask:'Which country has the Great Wall?',ans:'CHN',why:'The Great Wall is in China.'},
 {id:'fuji',map:'as',ask:'Which country has Mount Fuji?',ans:'JPN',why:'Mount Fuji is in Japan.'},
 {id:'kangaroos',map:'as',ask:'Which country is home to kangaroos?',ans:'AUS',not:['PNG','IDN'],why:'Kangaroos live in Australia.'},
 {id:'kiwi',map:'as',ask:'Which country is two big islands southeast of Australia?',ans:'NZL',why:'New Zealand is two big islands southeast of Australia.'},
 {id:'arabia',map:'as',ask:'Which country covers most of the Arabian Peninsula?',ans:'SAU',pro:true,why:'Saudi Arabia covers most of the Arabian Peninsula.'},
 {id:'thousand-islands',map:'as',ask:'Which country is thousands of islands near the equator?',ans:'IDN',not:['PNG','JPN'],pro:true,why:'Indonesia is thousands of islands near the equator.'}];
const FACT=Object.fromEntries(FACTS.map(x=>[x.id,x]));

/* ---------- Levels and Learn cards ---------- */
const MAPNAME={am:'the Americas',eu:'Europe',af:'Africa',as:'Asia and Oceania'};
const card=(id,e,title,hl,more)=>({id,e,title,hl,say:hl.map(i=>C[i].easy).join(' ')+(more?' '+more:'')});
const LEVELS=[
 {n:1,map:'am',name:'The Americas',blurb:'Canada and its neighbours, from the Arctic to the tip of South America.',types:['tapC','nameC','fact'],
  learn:[card('north','🍁','North America',['CAN','USA','MEX']),card('cuba','🏝️','The Caribbean',['CUB']),
   card('northsa','☕','The north of South America',['COL','VEN','PER']),card('southsa','⚽','The south of South America',['BRA','ARG','CHL'])]},
 {n:2,map:'eu',name:'Europe',blurb:'From the islands in the west to Ukraine in the east.',types:['tapC','nameC','fact'],
  learn:[card('islands','💂','The islands in the west',['GBR','IRL']),card('west','🗼','Western Europe',['FRA','ESP','PRT']),
   card('middle','🥨','Central Europe',['DEU','POL','UKR']),card('north','🐟','Northern Europe',['NOR','SWE']),card('south','🍕','Southern Europe',['ITA','GRC'])]},
 {n:3,map:'af',name:'Africa',blurb:'The Nile, the Sahara, Kilimanjaro and the southern tip.',types:['tapC','nameC','fact'],
  learn:[card('north','🐪','North Africa',['EGY','MAR','DZA']),card('west','🏙️','West and Central Africa',['NGA','COD']),
   card('east','🦁','East Africa',['ETH','KEN','TZA']),card('south','🐧','Southern Africa',['ZAF','MDG'])]},
 {n:4,map:'as',name:'Asia and Oceania',blurb:'The biggest country, the most people, and Australia.',types:['tapC','nameC','fact'],
  learn:[card('big','🐻','The biggest',['RUS','CHN','IND']),card('east','🗻','East Asia',['JPN','KOR']),
   card('west','🌴','Western Asia',['SAU','IRN']),card('islands','🌋','Islands near the equator',['IDN','PNG']),card('oceania','🦘','Oceania',['AUS','NZL'])]},
 {n:5,map:'world',name:'Around the world',blurb:'Which continent each country is in, and a free map of the whole world.',types:['cont','nameW','fact'],learn:[]}];
const levelOf=n=>LEVELS.find(L=>L.n===n);
const cardSay=c=>c.say;
/* the countries a band plays with on a map: Rookies get the shorter list */
const idsOf=(map,band)=>IDS.filter(id=>(map==='world'||C[id].map===map)&&(band==='pro'||C[id].rk));
const cardOf=id=>{const L=LEVELS.find(L=>L.map===C[id].map);return L.learn.find(c=>c.hl.includes(id)).id};
const SKILLS={};
LIST.forEach(x=>{const L=LEVELS.find(L=>L.map===x.map);SKILLS['geo.ctry.'+x.id]={name:x.w,level:L.n,card:cardOf(x.id),pro:!x.rk};
  if(x.cont)SKILLS['geo.ctrycont.'+x.id]={name:'which continent '+the(x.id)+' is in',level:5,card:'',pro:!x.rk}});
FACTS.forEach(f=>SKILLS['geo.ctryfact.'+f.id]={name:f.ask.replace(/\?$/,''),level:LEVELS.find(L=>L.map===f.map).n,card:cardOf(f.ans),fact:true,pro:!!f.pro});
const PRO_TYPES=[];
const typesFor=(L,band)=>band==='pro'?L.types:L.types.filter(t=>!PRO_TYPES.includes(t));
const coachPick=(miss,band)=>{const e=Object.entries(miss||{}).filter(([k,n])=>n>0&&SKILLS[k]&&SKILLS[k].card&&(band==='pro'||!SKILLS[k].pro)).sort((a,b)=>b[1]-a[1])[0];return e?e[0]:null};

/* ---------- Questions ----------
   o: type, map (the level's map: am, eu, af, as or world), band, n (choices), last (the last question's key, never asked twice in a row) */
function withAns(ans,pool,n){return shuffle([ans,...shuffle(pool.filter(x=>x!==ans)).slice(0,n-1)])}
const nm=id=>C[id]?C[id].w:id;
const choice=id=>({id,w:nm(id),say:nm(id)});
const factsFor=(map,band)=>FACTS.filter(f=>(map==='world'||f.map===map)&&(band==='pro'||!f.pro&&C[f.ans].rk));
function question(o){const type=o.type,n=o.n||4,band=o.band==='pro'?'pro':'rookie',map=o.map,ids=idsOf(map,band);let q;
  const avoid=k=>k===o.last;
  if(type==='tapC'||type==='nameC'||type==='nameW'){let id;do id=pick(ids);while(avoid(type+':'+id));const x=C[id];
    q=type==='tapC'?{mode:'tap',key:type+':'+id,ask:`Tap ${the(id)}.`,ans:id,hl:[],explain:`This is ${the(id)}.`}
      :{mode:'pick',key:type+':'+id,ask:'Which country is lit up?',ans:id,hl:[id],choices:withAns(id,ids,n).map(choice),explain:`That one is ${the(id)}.`};
    q.skill='geo.ctry.'+id;q.show=[id]}
  else if(type==='cont'){const pool=CONT_IDS.filter(id=>band==='pro'||C[id].rk);let id;do id=pick(pool);while(avoid('cont:'+id));const x=C[id];
    q={mode:'pick',key:'cont:'+id,ask:`Which continent is ${the(id)} in?`,ans:x.cont,hl:[id],choices:withAns(x.cont,CONTS,n).map(c=>({id:c,w:c,say:c})),
      skill:'geo.ctrycont.'+id,explain:`${The(id)} is in ${x.cont}.`,show:[id]}}
  else{/* fact */const fs=factsFor(map,band).filter(f=>'fact:'+f.id!==o.last),f=pick(fs);
    const pool=(map==='world'?idsOf(f.map,band):ids).filter(x=>x===f.ans||!(f.not||[]).includes(x));
    q={mode:'pick',key:'fact:'+f.id,ask:f.ask,ans:f.ans,hl:[],choices:withAns(f.ans,pool,Math.min(n,pool.length)).map(choice),
      skill:'geo.ctryfact.'+f.id,explain:f.why,show:[f.ans]}}
  q.type=type;q.say=q.ask+(q.mode==='tap'?' Tap it on the map.':'');q.explainSay=q.explain;return q}

/* ---------- Level 5's free map: what Skye says about any place you tap on the world map ----------
   info: the world map's {name, cont, type} for the place (Natural Earth's continent). Countries this room teaches get
   their own sentence; countries in two continents say so; disputed places (dashed) get only their name. */
const CONT_NAME={'North America':NA,'South America':SA,Europe:EU,Africa:AF,Asia:AS,Oceania:OC};
const FREE={GUF:'It is part of France, in South America.',HAW:'It is a state of the United States, in the Pacific Ocean.',ATA:'It is a continent, not a country. No one lives there for good.',GRL:'It is part of the Kingdom of Denmark.',
 PRI:'It is a territory of the United States.',NCL:'It is part of France.',ATF:'They are part of France.',
 RUS:'It is in both Europe and Asia.',KAZ:'It is in both Europe and Asia.',TUR:'It is in both Europe and Asia.',GEO:'It is in both Europe and Asia.',AZE:'It is in both Europe and Asia.',
 EGY:'It is in Africa, with a small part in Asia.',IDN:'It is in Asia, with a part in Oceania.',ARM:'It is between Europe and Asia.',CYP:'It is between Europe and Asia.'};
const NAME_ONLY=new Set(['SAH','KOS','TWN','CYN','SOL','KAS','FLK','IOT','PSX']);
function freeLine(iso,info){
  if(C[iso])return `${C[iso].w}. ${C[iso].easy}`+(C[iso].cont&&!C[iso].easy.includes(C[iso].cont)?` It is in ${C[iso].cont}.`:'');
  if(NAME_ONLY.has(iso))return info.name+'.';
  if(FREE[iso])return `${info.name}. ${FREE[iso]}`;
  const c=CONT_NAME[info.cont];return c?`${info.name}. It is in ${c}.`:info.name+'.'}

/* ---------- ✈️ Skye's World Trip (level 5's game): 8 right answers fill 8 passport stamps ---------- */
const GOAL=8,HEAD=2;
const stamp=q=>C[q.show[0]]?{e:C[q.show[0]].e,w:C[q.show[0]].w}:{e:'🌍',w:'The world'};

Object.assign(W,{the,The,freeLine,NAME_ONLY,LIST,C,IDS,CONTS,CONT_IDS,FACTS,FACT,LEVELS,MAPNAME,SKILLS,GOAL,HEAD,PRO_TYPES,typesFor,levelOf,cardSay,idsOf,factsFor,question,coachPick,stamp,nm});
})(typeof window!=='undefined'?(window.Countries=window.Countries||{}):module.exports);

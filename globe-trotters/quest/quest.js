/* 🧳 Globe Quest: the capital cities of the countries from 🗺️ Countries of the World, then a mix of everything, and Skye's
   clue cards. Plain data and plain functions with no page code, so the same file runs in the browser (window.Quest, after
   countries.js, flags.js and canada.js) and in Node (require('./quest.js')): globe-trotters/tests/questkeys.js checks every
   capital against a table written out separately and against the map (each dot inside its own country), every clue
   against the country it's about, and makes thousands of questions to check each has exactly one right answer.

   What we teach (ages 8 to 11, with a shorter list for Rookies; see plans/geography-plan.md, module 5):
   - The capital city of each country, one continent at a time. A capital is often not the biggest city (Canberra, not
     Sydney; Ottawa, not Toronto), and the Learn cards say so where it matters.
   - South Africa has three capital cities (Pretoria, Cape Town and Bloemfontein), so it is never asked "What is the
     capital?"; Indonesia is moving its capital from Jakarta to a new city, so it is left out of capital questions.
   - Level 5 mixes capitals, flags, which continent, and Canada's provinces' and territories' capitals.
   Skill IDs: geo.capital.<ISO alpha-3> and geo.questmix.<kind>. */
(function(W){
const R=typeof window!=='undefined'?{Countries:window.Countries,Flags:window.Flags,Canada:window.Canada}
  :{Countries:require('../countries/countries.js'),Flags:require('../flags/flags.js'),Canada:require('../canada/canada.js')};
const K=R.Countries,FL=R.Flags,CA=R.Canada;
const end=t=>/[.!?]$/.test(t)?t:t+'.';   // "Washington, D.C." already ends with a full stop
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- Capital cities, and a clue for each country that doesn't say its name ---------- */
const CAP={CAN:'Ottawa',USA:'Washington, D.C.',MEX:'Mexico City',CUB:'Havana',COL:'Bogotá',VEN:'Caracas',PER:'Lima',BRA:'Brasília',ARG:'Buenos Aires',CHL:'Santiago',
 GBR:'London',IRL:'Dublin',FRA:'Paris',ESP:'Madrid',PRT:'Lisbon',DEU:'Berlin',ITA:'Rome',POL:'Warsaw',UKR:'Kyiv',NOR:'Oslo',SWE:'Stockholm',GRC:'Athens',
 EGY:'Cairo',MAR:'Rabat',DZA:'Algiers',NGA:'Abuja',ETH:'Addis Ababa',KEN:'Nairobi',COD:'Kinshasa',MDG:'Antananarivo',TZA:'Dodoma',
 RUS:'Moscow',CHN:'Beijing',IND:'New Delhi',JPN:'Tokyo',KOR:'Seoul',SAU:'Riyadh',IRN:'Tehran',AUS:'Canberra',NZL:'Wellington',PNG:'Port Moresby'};
/* a word on a capital that isn't the biggest city, said on its Learn card and when it's missed */
const NOTE={CAN:'Toronto is bigger, but Ottawa is the capital.',USA:'New York is bigger, but Washington, D.C. is the capital.',BRA:'São Paulo and Rio de Janeiro are bigger, but Brasília is the capital.',
 NGA:'Lagos is bigger, but Abuja is the capital.',MAR:'Casablanca is bigger, but Rabat is the capital.',TZA:'Dar es Salaam is bigger, but Dodoma is the capital.',
 AUS:'Sydney is bigger, but Canberra is the capital.',CHN:'Shanghai is bigger, but Beijing is the capital.',IND:'New Delhi is part of the big city of Delhi.',NZL:'Auckland is bigger, but Wellington is the capital.',
 TRI:'South Africa has three capital cities: Pretoria, Cape Town and Bloemfontein.'};
const CLUE={CAN:'This country is the second biggest in the world, and it touches three oceans.',
 USA:'This country has 50 states, and it shares the longest border in the world with Canada.',
 MEX:'This country is just south of the United States.',CUB:'This country is the biggest island in the Caribbean Sea.',
 COL:'This country is in the north of South America, with coasts on the Pacific Ocean and the Caribbean Sea.',
 VEN:'This country has Angel Falls, the highest waterfall in the world.',PER:'This country has Machu Picchu, an old city high in the Andes mountains.',
 BRA:'This country is the biggest in South America, and much of it is the Amazon rainforest.',
 ARG:'This country is the second biggest in South America, with wide grasslands called the pampas.',CHL:'This country is long and thin, along the Pacific coast of South America.',
 GBR:'This country is made up of England, Scotland, Wales and Northern Ireland.',IRL:'This country covers most of an island west of Great Britain.',
 FRA:'This country has the Eiffel Tower.',ESP:'This country covers most of the Iberian Peninsula, in the southwest of Europe.',
 PRT:'This country is the farthest west on the mainland of Europe.',DEU:'This country is in the middle of Europe, with nine neighbours on land.',
 ITA:'This country is shaped like a boot.',POL:'This country is in central Europe, on the Baltic Sea, between Germany and Ukraine.',
 UKR:'This country is the biggest that is all in Europe, with wide fields of wheat and sunflowers.',NOR:'This country has long, deep inlets of the sea called fjords.',
 SWE:'This country is east of Norway, on the same long peninsula, with many forests and lakes.',GRC:'This country has thousands of islands, and old temples on a hill called the Acropolis.',
 EGY:'This country has the Great Pyramid of Giza, on the River Nile.',MAR:'This country is in the northwest of Africa, just across the sea from Spain.',
 DZA:'This country is the biggest in Africa, and most of it is the Sahara Desert.',NGA:'This country has more people than any other in Africa.',
 ETH:'This country is in East Africa, with high mountains, and coffee plants first grew wild here.',KEN:'This country is in East Africa, on the equator and on the Indian Ocean, with lions, zebras and giraffes.',
 COD:'This country is the second biggest in Africa, with a huge rainforest and the Congo River.',ZAF:'This country is at the southern tip of Africa.',
 MDG:'This country is a big island off the east coast of Africa, home of the lemurs.',TZA:'This country has Mount Kilimanjaro, the tallest mountain in Africa.',
 RUS:'This country is the biggest in the world, in both Europe and Asia.',CHN:'This country has the Great Wall and giant pandas.',
 IND:'This country has more people than any other in the world, and the Taj Mahal.',JPN:'This country is made of islands in the Pacific Ocean, with Mount Fuji.',
 KOR:'This country is in the south of the Korean Peninsula, across the sea from Japan.',SAU:'This country covers most of the Arabian Peninsula, and most of it is desert.',
 IRN:'This country is south of the Caspian Sea, and famous for its carpets.',IDN:'This country is thousands of islands near the equator, with many volcanoes.',
 AUS:'This country is so big it is almost a whole continent, home of the kangaroos.',NZL:'This country is two big islands southeast of Australia, home of the kiwi bird.',
 PNG:'This country is on the eastern half of the island of New Guinea.'};
const CAP_IDS=K.IDS.filter(id=>CAP[id]);
const the=K.the,The=K.The;

/* ---------- Levels ---------- */
const MAPS=['am','eu','af','as'];
const LEVELS=[
 {n:1,map:'am',name:'Capitals of the Americas',blurb:'Ottawa, Washington, D.C., Mexico City and the capitals of South America.'},
 {n:2,map:'eu',name:'Capitals of Europe',blurb:'London, Paris, Kyiv and the rest.'},
 {n:3,map:'af',name:'Capitals of Africa',blurb:'Cairo, Nairobi, and a country with three capitals.'},
 {n:4,map:'as',name:'Capitals of Asia and Oceania',blurb:'Beijing, Tokyo, and why Canberra and not Sydney.'},
 {n:5,map:'world',name:'The big mix',blurb:'Capitals, flags, continents and Canada, with a free map of capital cities.'}];
LEVELS.forEach(L=>{L.types=L.n===5?['capOf','flagOf','tapW','cont','canCap']:['capOf','capWhere','tapCap'];
  if(L.n<5){const K0=K.LEVELS.find(x=>x.map===L.map);
    L.learn=K0.learn.map(c=>({id:c.id,e:c.e,title:c.title,hl:c.hl}))}else L.learn=[]});
const levelOf=n=>LEVELS.find(L=>L.n===n);
/* the countries a band plays with: Rookies get the six from Countries of the World */
const idsOf=(map,band)=>K.idsOf(map,band);
const capsOf=(map,band)=>idsOf(map,band).filter(id=>CAP[id]);
/* what a Learn card says: each country's capital, and a word where the capital isn't the biggest city */
const capLine=id=>CAP[id]?end(`The capital of ${the(id)} is ${CAP[id]}`)+(NOTE[id]?' '+NOTE[id]:''):id==='ZAF'?NOTE.TRI:'Jakarta is the capital of Indonesia for now, but Indonesia is building a new capital city called Nusantara.';
const cardSay=(c,band)=>c.hl.filter(id=>band==='pro'||K.C[id].rk).map(capLine).join(' ');
const SKILLS={};
CAP_IDS.forEach(id=>{const L=LEVELS.find(L=>L.map===K.C[id].map),c=L.learn.find(c=>c.hl.includes(id));SKILLS['geo.capital.'+id]={name:'the capital of '+the(id),level:L.n,card:c.id,pro:!K.C[id].rk}});
[['clue','Where am I? (clue cards)'],['tap','Find a country on the world map'],['flag','Whose flag is it?'],['cont','Which continent?'],['cancap','The capitals of Canada\'s provinces and territories']].forEach(([k,n])=>SKILLS['geo.questmix.'+k]={name:n,level:5,card:'',fact:true});
const coachPick=(miss,band)=>{const e=Object.entries(miss||{}).filter(([k,n])=>n>0&&SKILLS[k]&&SKILLS[k].card&&(band==='pro'||!SKILLS[k].pro)).sort((a,b)=>b[1]-a[1])[0];return e?e[0]:null};

/* ---------- Questions ----------
   o: type, map, band, n (choices), last. capOf: the capital of a country (city names); capWhere: which country a city is
   the capital of; tapCap: tap the country whose capital is a city (map); flagOf: whose flag (names); cont: which continent;
   canCap: the capital of a province or territory. */
function withAns(ans,pool,n){return shuffle([ans,...shuffle(pool.filter(x=>x!==ans)).slice(0,n-1)])}
const nameChoice=id=>({id,w:K.C[id].w,say:K.C[id].w});
function question(o){const type=o.type,n=o.n||4,band=o.band==='pro'?'pro':'rookie',map=o.map,world=map==='world';let q;
  const avoid=k=>k===o.last;
  const pool=world?K.IDS.filter(id=>CAP[id]&&(band==='pro'||K.C[id].rk)):capsOf(map,band);
  if(type==='capOf'||type==='capWhere'||type==='tapCap'){let id;do id=pick(pool);while(avoid(type+':'+id));
    /* wrong choices come from the same map, so a city is never offered far from home in the mix */
    const near=world?capsOf(K.C[id].map,band):pool,why=capLine(id);
    q=type==='capOf'?{mode:'pick',key:type+':'+id,ask:`What is the capital of ${the(id)}?`,ans:id,hl:[id],choices:withAns(id,near,n).map(x=>({id:x,w:CAP[x],say:CAP[x]})),explain:why}
      :type==='capWhere'?{mode:'pick',key:type+':'+id,ask:`${CAP[id]} is the capital of which country?`,ans:id,hl:[],choices:withAns(id,near,n).map(nameChoice),explain:why}
      :{mode:'tap',key:type+':'+id,ask:end(`Tap the country whose capital is ${CAP[id]}`),ans:id,hl:[],explain:why};
    q.skill='geo.capital.'+id;q.show=[id];q.cap=id}
  else if(type==='tapW'){/* tap a country on the world map: only the bigger ones, easy to tap */const tp=cardPool('world',band);let id;do id=pick(tp);while(avoid('tapw:'+id));
    q={mode:'tap',key:'tapw:'+id,ask:`Tap ${the(id)} on the map.`,ans:id,hl:[],explain:`This is ${the(id)}, in ${K.C[id].cont}.`,skill:'geo.questmix.tap',show:[id]}}
  else if(type==='flagOf'){const fp=K.IDS.filter(id=>FL.F[id]&&(band==='pro'||FL.F[id].rk));let id;do id=pick(fp);while(avoid('flag:'+id));
    const near=fp.filter(x=>FL.F[x].lv===FL.F[id].lv);
    q={mode:'pick',key:'flag:'+id,ask:'Whose flag is this?',flag:id,ans:id,hl:[],choices:withAns(id,near,n).map(nameChoice),explain:`This is ${FL.lpos(id)}.`,skill:'geo.questmix.flag',show:[id]}}
  else if(type==='cont'){const cp=K.CONT_IDS.filter(id=>band==='pro'||K.C[id].rk);let id;do id=pick(cp);while(avoid('cont:'+id));const c=K.C[id].cont;
    q={mode:'pick',key:'cont:'+id,ask:`Which continent is ${the(id)} in?`,ans:c,hl:[id],choices:withAns(c,K.CONTS,n).map(x=>({id:x,w:x,say:x})),explain:`${The(id)} is in ${c}.`,skill:'geo.questmix.cont',show:[id]}}
  else{/* canCap */const ps=CA.PROVS.filter(p=>band==='pro'||['BC','AB','SK','MB','ON','QC'].includes(p.id));let p;do p=pick(ps);while(avoid('cancap:'+p.id));
    q={mode:'pick',key:'cancap:'+p.id,ask:`What is the capital of ${p.id==='NT'?'the Northwest Territories':p.w}?`,ans:p.id,hl:[],choices:withAns(p.id,ps.map(x=>x.id),n).map(x=>({id:x,w:CA.PROV[x].cap,say:CA.PROV[x].cap})),
      explain:`The capital of ${p.id==='NT'?'the Northwest Territories':p.w} is ${p.cap}.`,skill:'geo.questmix.cancap',show:[]}}
  q.type=type;q.say=q.ask;q.explainSay=q.explain;return q}

/* ---------- 🧳 Globe Quest (each level's game): Skye's clue cards. A card starts with a clue; "Another clue" adds the
   capital city, then the flag. Tap the country on the map. 8 right taps fill the suitcase with stickers. Clues are free;
   only a wrong tap is a slip. In the mix, the countries are the bigger ones, easy to tap on the world map. ---------- */
const GOAL=8,HEAD=2;
const SMALL=['IRL','PRT','KOR','CUB','GRC'];
const cardPool=(map,band)=>map==='world'?K.IDS.filter(id=>!SMALL.includes(id)&&(band==='pro'||K.C[id].rk)):idsOf(map,band);
function clueCard(o){const ids=cardPool(o.map,o.band);let id;do id=pick(ids);while(id===o.last&&ids.length>1);
  const clues=[{t:CLUE[id]},CAP[id]?{t:end(`Its capital city is ${CAP[id]}`)}:id==='ZAF'?{t:'It has three capital cities: Pretoria, Cape Town and Bloemfontein.'}:null,{t:'Its flag looks like this.',flag:id}].filter(Boolean);
  return{key:id,ans:id,clues,ask:'Where am I? Tap the country on the map.',explain:`I was in ${the(id)}.`,skill:'geo.questmix.clue',capSkill:CAP[id]?'geo.capital.'+id:null}}

Object.assign(W,{CAP,NOTE,CLUE,CAP_IDS,LEVELS,MAPS,SKILLS,GOAL,HEAD,SMALL,levelOf,idsOf,capsOf,capLine,cardSay,question,clueCard,cardPool,coachPick,the,The});
})(typeof window!=='undefined'?(window.Quest=window.Quest||{}):module.exports);

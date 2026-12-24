/* 🍁 Canada: the 10 provinces and 3 territories, their capitals, neighbours and coasts, the levels and the question maker.
   Plain data and plain functions with no page code, so the same file runs in the browser (window.Canada) and in Node
   (require('./canada.js')): globe-trotters/tests/canadakeys.js checks every place against the map (each capital must sit
   inside its own province or territory) and every fact against tables written out separately, and makes thousands of
   questions to check each has exactly one right answer.

   What we teach (ages 6 to 11; see plans/geography-plan.md, module 2):
   - Canada has 10 provinces and 3 territories. Where each one is: the West Coast, the Prairies, Central Canada,
     Atlantic Canada and the North.
   - Their capitals, and Ottawa, Canada's capital, in Ontario.
   - Biggest (Nunavut), biggest province (Quebec), smallest (Prince Edward Island), most people (Ontario); which touch
     the Pacific (British Columbia only), Hudson Bay, or no sea at all (Alberta and Saskatchewan); and neighbours.
   Only questions with one right answer are asked. A fact's `not` lists places never offered as wrong answers, because
   they could also be called right (Yukon is farther west than British Columbia, but it isn't a province).
   Neighbours are places that share a border on land. Three pairs touch only at a corner or on a small island
   (Saskatchewan and Nunavut, Manitoba and the Northwest Territories, Newfoundland and Labrador and Nunavut on Killiniq
   Island), so neither is ever offered as a wrong answer about the other.
   Skill IDs: geo.can.<code> (where it is), geo.cap.<code> (its capital), geo.canfact.<id> (facts and neighbours). */
(function(W){
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- The 13 provinces and territories (west to east, then the North) ----------
   cap: capital, at [longitude, latitude]; region: where it is; terr: a territory. */
const PROVS=[
 {id:'BC',w:'British Columbia',cap:'Victoria',at:[-123.37,48.43],region:'west',col:'#5aa9a0',e:'🌲',
  easy:'British Columbia is on the Pacific coast, with mountains and big forests.'},
 {id:'AB',w:'Alberta',cap:'Edmonton',at:[-113.49,53.55],region:'prairies',col:'#e2a541',e:'🏔️',
  easy:'Alberta has the Rocky Mountains on one side and the prairies on the other.'},
 {id:'SK',w:'Saskatchewan',cap:'Regina',at:[-104.62,50.45],region:'prairies',col:'#e9cf4a',e:'🌾',
  easy:'Saskatchewan is a prairie province, with wide fields of wheat and many lakes in the north.'},
 {id:'MB',w:'Manitoba',cap:'Winnipeg',at:[-97.14,49.9],region:'prairies',col:'#d9824a',e:'🐻',
  easy:'Manitoba is a prairie province that reaches up to Hudson Bay, where polar bears live.'},
 {id:'ON',w:'Ontario',cap:'Toronto',at:[-79.38,43.65],region:'central',col:'#8f7ae0',e:'🏙️',
  easy:'Ontario has more people than any other province, and Canada\'s capital, Ottawa.'},
 {id:'QC',w:'Quebec',fr:'Québec',cap:'Québec City',at:[-71.21,46.81],region:'central',col:'#5a8fd6',e:'⚜️',
  easy:'Quebec, or Québec in French, is the biggest province. Most people there speak French.'},
 {id:'NB',w:'New Brunswick',fr:'Nouveau-Brunswick',cap:'Fredericton',at:[-66.64,45.96],region:'atlantic',col:'#d86a8a',e:'🦞',
  easy:'New Brunswick, or Nouveau-Brunswick, is on the Atlantic coast. It uses both English and French.'},
 {id:'NS',w:'Nova Scotia',cap:'Halifax',at:[-63.57,44.65],region:'atlantic',col:'#e36a3e',e:'⛵',
  easy:'Nova Scotia is almost all surrounded by the sea.'},
 {id:'PE',w:'Prince Edward Island',cap:'Charlottetown',at:[-63.13,46.24],region:'atlantic',col:'#6cbf5a',e:'🥔',
  easy:'Prince Edward Island is the smallest province, an island famous for its potatoes.'},
 {id:'NL',w:'Newfoundland and Labrador',cap:'St. John\'s',at:[-52.71,47.56],region:'atlantic',col:'#c9a04a',e:'🐋',
  easy:'Newfoundland and Labrador is the island of Newfoundland and the land of Labrador. It\'s the farthest east.'},
 {id:'YT',w:'Yukon',cap:'Whitehorse',at:[-135.06,60.72],region:'north',terr:true,col:'#9fc66a',e:'⛰️',
  easy:'Yukon is a territory in the northwest, next to Alaska. It has Canada\'s highest mountain.'},
 {id:'NT',w:'Northwest Territories',cap:'Yellowknife',at:[-114.37,62.45],region:'north',terr:true,col:'#7fb3d9',e:'🦌',
  easy:'The Northwest Territories is a territory with huge lakes and caribou.'},
 {id:'NU',w:'Nunavut',cap:'Iqaluit',at:[-68.52,63.75],region:'north',terr:true,col:'#b7a3e6',e:'❄️',
  easy:'Nunavut is the biggest of all. Its name means "our land" in Inuktitut.'}];
const PROV=Object.fromEntries(PROVS.map(x=>[x.id,x]));
const IDS=PROVS.map(x=>x.id);
const OTTAWA={w:'Ottawa',at:[-75.7,45.42],in:'ON'};
const REGIONS=[
 {id:'west',e:'🌊',title:'The West Coast',ids:['BC'],say:'British Columbia is on the Pacific Ocean, the only province on the west coast.'},
 {id:'prairies',e:'🌾',title:'The Prairies',ids:['AB','SK','MB'],say:'Alberta, Saskatchewan and Manitoba are the Prairie provinces, with wide, flat land and big skies.'},
 {id:'central',e:'🏙️',title:'Central Canada',ids:['ON','QC'],say:'Ontario and Quebec are in the middle. Most people in Canada live here.'},
 {id:'atlantic',e:'⛵',title:'Atlantic Canada',ids:['NB','NS','PE','NL'],say:'New Brunswick, Nova Scotia, Prince Edward Island, and Newfoundland and Labrador are on the Atlantic Ocean.'},
 {id:'north',e:'❄️',title:'The North',ids:['YT','NT','NU'],say:'Yukon, the Northwest Territories and Nunavut are the three territories, in the North.'}];

/* ---------- Neighbours: shared land borders (from the map, and checked by the test against a table) ---------- */
const NEXT={BC:['YT','NT','AB'],AB:['BC','NT','SK'],SK:['AB','NT','MB'],MB:['SK','NU','ON'],ON:['MB','QC'],QC:['ON','NB','NL'],
  NB:['QC','NS'],NS:['NB'],PE:[],NL:['QC'],YT:['BC','NT'],NT:['YT','BC','AB','SK','NU'],NU:['NT','MB']};
/* touch only at a corner or on a small island: never a wrong answer for each other */
const CORNER=[['SK','NU'],['MB','NT'],['NL','NU']];
const corner=(a,b)=>CORNER.some(([x,y])=>x===a&&y===b||x===b&&y===a);
/* "Which one is between A and B?": exactly one place touches both */
const BETWEEN=[['SK','ON','MB'],['AB','MB','SK'],['YT','NU','NT']];
/* close across the water (a bridge, a strait or a bay): never a wrong answer about each other in neighbour questions */
const WATER=[['PE','NB'],['PE','NS'],['NL','NS'],['PE','QC'],['NL','PE'],['NU','ON'],['NU','QC'],['NU','NL']];
const byWater=(a,b)=>WATER.some(([x,y])=>x===a&&y===b||x===b&&y===a);

/* ---------- Facts. pool: the choices; not: never offered as a wrong answer; pro: Pros only; card: its Learn card ---------- */
const ALL=IDS,PROVINCES=IDS.filter(id=>!PROV[id].terr);
const FACTS=[
 {id:'count-prov',ask:'How many provinces does Canada have?',ans:'10',pool:['3','10','12','13'],card:'count',why:'Canada has 10 provinces and 3 territories.'},
 {id:'count-terr',ask:'How many territories does Canada have?',ans:'3',pool:['2','3','5','10'],card:'count',why:'Canada has 3 territories: Yukon, the Northwest Territories and Nunavut.'},
 {id:'terr',ask:'Which one is a territory?',ans:'TERR',pool:ALL,card:'count',why:'Yukon, the Northwest Territories and Nunavut are the three territories.'},
 {id:'biggest',ask:'Which is the biggest province or territory?',ans:'NU',pool:ALL,card:'size',why:'Nunavut is the biggest. It covers about one fifth of Canada.'},
 {id:'biggest-prov',ask:'Which is the biggest province?',ans:'QC',pool:PROVINCES,not:['NU','NT'],card:'size',pro:true,why:'Quebec is the biggest province. Only Nunavut, a territory, is bigger.'},
 {id:'smallest',ask:'Which is the smallest province?',ans:'PE',pool:ALL,card:'size',why:'Prince Edward Island is the smallest province.'},
 {id:'most-people',ask:'Which province has the most people?',ans:'ON',pool:ALL,card:'size',why:'Ontario has the most people, about two in every five Canadians.'},
 {id:'farthest-west',ask:'Which province is farthest west?',ans:'BC',pool:PROVINCES,not:['YT'],card:'coasts',why:'British Columbia is the farthest west of the provinces.'},
 {id:'farthest-east',ask:'Which province is farthest east?',ans:'NL',pool:ALL,card:'coasts',why:'Newfoundland and Labrador is the farthest east.'},
 {id:'pacific',ask:'Which one touches the Pacific Ocean?',ans:'BC',pool:ALL,card:'coasts',why:'British Columbia is the only province or territory on the Pacific Ocean.'},
 {id:'island',ask:'Which province is an island?',ans:'PE',pool:ALL,not:['NL'],card:'coasts',why:'Prince Edward Island is an island in the Gulf of St. Lawrence.'},
 {id:'no-coast',ask:'Which province has no coast on any sea?',ans:'NOCOAST',pool:ALL,card:'coasts',pro:true,why:'Alberta and Saskatchewan are the only provinces with no sea coast.'},
 {id:'hudson',ask:'Which province touches Hudson Bay?',ans:'HUDSON',pool:ALL,not:['NU'],card:'coasts',pro:true,why:'Manitoba, Ontario and Quebec touch Hudson Bay, and so does Nunavut.'},
 {id:'prairie',ask:'Which one is a Prairie province?',ans:'PRAIRIE',pool:ALL,card:'regions',why:'Alberta, Saskatchewan and Manitoba are the Prairie provinces.'},
 {id:'maritime',ask:'Which one is in Atlantic Canada?',ans:'ATLANTIC',pool:ALL,card:'regions',why:'New Brunswick, Nova Scotia, Prince Edward Island, and Newfoundland and Labrador are in Atlantic Canada.'},
 {id:'ottawa',ask:'Which province is Ottawa, Canada\'s capital, in?',ans:'ON',pool:ALL,card:'ottawa',why:'Ottawa, Canada\'s capital, is in Ontario.'},
 {id:'french',ask:'In which province do most people speak French?',ans:'QC',pool:ALL,card:'regions',pro:true,why:'Most people in Quebec speak French.'}];
/* answers that are a group: one member is the answer, and the other members are never offered */
const GROUP={TERR:['YT','NT','NU'],NOCOAST:['AB','SK'],HUDSON:['MB','ON','QC'],PRAIRIE:['AB','SK','MB'],ATLANTIC:['NB','NS','PE','NL']};
const FACT=Object.fromEntries(FACTS.map(x=>[x.id,x]));

/* ---------- Levels and Learn cards ---------- */
const LEVELS=[
 {n:1,name:'Provinces and territories',blurb:'Find all 13 on the map, from the West Coast to the North.',types:['tapProv','nameProv'],
  learn:[...REGIONS.map(r=>({id:r.id,e:r.e,title:r.title,say:r.say,hl:r.ids})),
   {id:'neighbours',e:'🤝',title:'Neighbours',pro:true,hl:['SK','MB','ON'],say:'Neighbours share a border on land. Manitoba is between Saskatchewan and Ontario, and Saskatchewan is between Alberta and Manitoba. The Northwest Territories is between Yukon and Nunavut. Prince Edward Island has no land border at all.'}]},
 {n:2,name:'Biggest, smallest and coasts',blurb:'The territories, the biggest and smallest, and the coasts.',types:['fact'],
  learn:[{id:'count',e:'🍁',title:'10 provinces, 3 territories',hl:['YT','NT','NU'],say:'Canada has 10 provinces and 3 territories. The three territories are in the North: Yukon, the Northwest Territories and Nunavut.'},
   {id:'size',e:'📏',title:'Biggest and smallest',hl:['NU','QC','PE','ON'],say:'Nunavut is the biggest of all, and Quebec is the biggest province. Prince Edward Island is the smallest. Ontario has the most people.'},
   {id:'coasts',e:'🌊',title:'Coasts and islands',hl:['BC','NL','PE'],say:'British Columbia is the farthest west of the provinces, and the only one on the Pacific Ocean. Newfoundland and Labrador is the farthest east, and Prince Edward Island is an island. Alberta and Saskatchewan have no sea coast. Manitoba, Ontario, Quebec and Nunavut touch Hudson Bay.'},
   {id:'regions',e:'🧭',title:'The Prairies and Atlantic Canada',hl:['AB','SK','MB','NB','NS','PE','NL'],say:'Alberta, Saskatchewan and Manitoba are the Prairie provinces. New Brunswick, Nova Scotia, Prince Edward Island, and Newfoundland and Labrador are Atlantic Canada. Most people in Quebec speak French.'},
   {id:'ottawa',e:'🏛️',title:'Ottawa',hl:['ON'],say:'Ottawa is Canada\'s capital city. It is in Ontario, right next to Quebec.'}]},
 {n:3,name:'Capital cities',blurb:'Victoria to St. John\'s, and Ottawa, Canada\'s capital.',types:['capOf','capWhere','tapCap'],
  learn:REGIONS.map(r=>({id:'cap'+r.id,e:r.e,title:r.title,hl:r.ids,caps:true,say:r.ids.map(id=>`The capital of ${PROV[id].w} is ${PROV[id].cap}.`).join(' ')+(r.id==='central'?' Ottawa, Canada\'s capital, is in Ontario too.':'')}))},
 {n:4,name:'Neighbours and a mix',blurb:'Who is next to whom, and a free map to explore.',types:['tapProv','nameProv','fact','capOf','next','between'],learn:[]}];
const levelOf=n=>LEVELS.find(L=>L.n===n);
/* Rookies' Learn words for level 2 cards (the long ones for Pros) */
const EASY={count:'Canada has 10 provinces and 3 territories. The territories are Yukon, the Northwest Territories and Nunavut, in the North.',
 size:'Nunavut is the biggest, and Prince Edward Island is the smallest province. Ontario has the most people.',
 coasts:'British Columbia, on the Pacific Ocean, is the farthest west. Newfoundland and Labrador is the farthest east, and Prince Edward Island is an island.',
 regions:'The Prairie provinces are Alberta, Saskatchewan and Manitoba. Atlantic Canada is New Brunswick, Nova Scotia, Prince Edward Island, and Newfoundland and Labrador.',
 ottawa:'Ottawa is Canada\'s capital city. It is in Ontario.'};
LEVELS[1].learn.forEach(c=>c.easy=EASY[c.id]);
const cardSay=(c,band)=>band==='pro'||!c.easy?c.say:c.easy;
const regionCard=id=>PROV[id].region;
const SKILLS={};
PROVS.forEach(p=>{SKILLS['geo.can.'+p.id]={name:p.w,level:1,card:p.region};SKILLS['geo.cap.'+p.id]={name:'the capital of '+p.w,level:3,card:'cap'+p.region}});
FACTS.forEach(f=>SKILLS['geo.canfact.'+f.id]={name:f.ask.replace(/\?$/,''),level:2,card:f.card,fact:true,pro:!!f.pro});
SKILLS['geo.canfact.next']={name:'Which places are neighbours',level:1,card:'neighbours',fact:true,pro:true};
SKILLS['geo.canfact.between']={name:'Which place is between two others',level:1,card:'neighbours',fact:true,pro:true};
/* neighbour and between questions are for Pros */
const PRO_TYPES=['next','between'];
const typesFor=(L,band)=>band==='pro'?L.types:L.types.filter(t=>!PRO_TYPES.includes(t));
const coachPick=(miss,band)=>{const e=Object.entries(miss||{}).filter(([k,n])=>n>0&&SKILLS[k]&&(band==='pro'||!SKILLS[k].pro)).sort((a,b)=>b[1]-a[1])[0];return e?e[0]:null};

/* ---------- Questions ---------- */
function withAns(ans,pool,n){return shuffle([ans,...shuffle(pool.filter(x=>x!==ans)).slice(0,n-1)])}
const nm=id=>PROV[id]?PROV[id].w:id;
const choice=id=>({id,w:nm(id),say:nm(id)});
const capChoice=id=>({id,w:PROV[id].cap,say:PROV[id].cap});
function question(o){const type=o.type,n=o.n||4,band=o.band==='pro'?'pro':'rookie';let q;
  const avoid=k=>k===o.last;
  if(type==='tapProv'||type==='nameProv'){let id;do id=pick(IDS);while(avoid(type+':'+id));const p=PROV[id];
    q=type==='tapProv'?{mode:'tap',key:type+':'+id,ask:`Tap ${p.w}.`,ans:id,hl:[],explain:`This is ${p.w}.`}
      :{mode:'pick',key:type+':'+id,ask:'Which province or territory is lit up?',ans:id,hl:[id],choices:withAns(id,IDS,n).map(choice),explain:`That one is ${p.w}.`};
    q.skill='geo.can.'+id;q.show=[id]}
  else if(type==='capOf'||type==='capWhere'||type==='tapCap'){let id;do id=pick(IDS);while(avoid(type+':'+id));const p=PROV[id];
    q=type==='capOf'?{mode:'pick',key:type+':'+id,ask:`What is the capital of ${p.w}?`,ans:id,hl:[id],choices:withAns(id,IDS,n).map(capChoice),explain:`The capital of ${p.w} is ${p.cap}.`+(id==='ON'?' Ottawa, in Ontario too, is Canada\'s capital.':'')}
      :type==='capWhere'?{mode:'pick',key:type+':'+id,ask:`${p.cap} is the capital of which province or territory?`,ans:id,hl:[],choices:withAns(id,IDS,n).map(choice),explain:`${p.cap} is the capital of ${p.w}.`}
      :{mode:'tap',key:type+':'+id,ask:`Tap the one whose capital is ${p.cap}.`,ans:id,hl:[],explain:`${p.cap} is the capital of ${p.w}.`};
    q.skill='geo.cap.'+id;q.show=[id];q.cap=id}
  else if(type==='next'){let id,ans;do{id=pick(IDS.filter(x=>NEXT[x].length));ans=pick(NEXT[id])}while(avoid('next:'+id+':'+ans));
    const pool=IDS.filter(x=>x!==id&&(x===ans||!NEXT[id].includes(x)&&!corner(id,x)&&!byWater(id,x)));
    q={mode:'pick',key:'next:'+id+':'+ans,ask:`Which one shares a border on land with ${PROV[id].w}?`,ans,hl:[id],choices:withAns(ans,pool,n).map(choice),
      skill:'geo.canfact.next',explain:`${PROV[ans].w} shares a border with ${PROV[id].w}.`,show:[id,ans]}}
  else if(type==='between'){let b;do b=pick(BETWEEN);while(avoid('between:'+b.join('')));const [x,y,ans]=b;
    /* a place that also touches both (even at a corner) could be argued to be between them, so it's never offered */
    const touch=(a,b)=>NEXT[a].includes(b)||corner(a,b)||byWater(a,b);
    const pool=IDS.filter(z=>z!==x&&z!==y&&(z===ans||!(touch(z,x)&&touch(z,y))));
    q={mode:'pick',key:'between:'+b.join(''),ask:`Which one is between ${PROV[x].w} and ${PROV[y].w}?`,ans,hl:[x,y],choices:withAns(ans,pool,n).map(choice),
      skill:'geo.canfact.between',explain:`${PROV[ans].w} is between ${PROV[x].w} and ${PROV[y].w}.`,show:[x,ans,y]}}
  else{/* fact */const fs=FACTS.filter(f=>(band==='pro'||!f.pro)&&'fact:'+f.id!==o.last),f=pick(fs);
    const grp=GROUP[f.ans],ans=grp?pick(grp):f.ans;
    const ok=f.pool.filter(x=>x===ans||!(f.not||[]).includes(x)&&!(grp||[]).includes(x));
    q={mode:'pick',key:'fact:'+f.id,ask:f.ask,ans,hl:[],choices:withAns(ans,ok,Math.min(n,ok.length)).map(choice),
      skill:'geo.canfact.'+f.id,explain:f.why,show:PROV[ans]?(grp||[ans]):(f.id==='count-terr'?['YT','NT','NU']:[])}}
  q.type=type;q.say=q.ask+(q.mode==='tap'?' Tap it on the map.':'');q.explainSay=q.explain;return q}

/* ---------- 🚂 Cross-Canada Train: 8 right answers fill 8 wagons ---------- */
const GOAL=8,HEAD=2;
const wagon=q=>PROV[q.ans]?{e:PROV[q.ans].e,w:PROV[q.ans].w,code:q.ans}:{e:'🍁',w:'Canada',code:'🍁'};

Object.assign(W,{typesFor,PRO_TYPES,WATER,byWater,PROVS,PROV,IDS,OTTAWA,REGIONS,NEXT,CORNER,BETWEEN,FACTS,FACT,GROUP,LEVELS,SKILLS,GOAL,HEAD,levelOf,question,coachPick,cardSay,wagon,corner,regionCard});
})(typeof window!=='undefined'?(window.Canada=window.Canada||{}):module.exports);

/* 🚩 Flags: Canada's flag first, then flags by continent, then the flags of Canada's provinces and territories.
   Plain data and plain functions with no page code, so the same file runs in the browser (window.Flags) and in Node
   (require('./flags.js')): globe-trotters/tests/flagkeys.js checks every flag file is there and safe, every description
   against a table of colours written out separately, and makes thousands of questions to check each has one right answer.

   What we teach (ages 5 to 11; see plans/geography-plan.md, module 4):
   - What each flag looks like: its colours and the pictures on it, in one plain sentence (look, don't read meanings).
   - What a flag means only where the country itself says so: Canada (red and white are its official colours, the maple
     leaf has 11 points, first raised on February 15, 1965) and the United States (13 stripes for the 13 first colonies,
     50 stars for the 50 states).
   Rookies learn six flags on each level; Pros all of them. Flags drawn from google/region-flags (public domain, checked
   one by one; see the plan's sources table), each in its own file in flags/svg/.
   Skill IDs: geo.flag.<code> (a country's ISO alpha-3 code, or a province's or territory's postal code) and geo.flagfact.<id>. */
(function(W){
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- The flags, by level. pos: how its name is said with "flag" (Canada's flag, the United States' flag). ---------- */
const LIST=[
 /* 1. Canada and the Americas */
 {id:'CAN',lv:1,w:'Canada',rk:1,col:['red','white'],look:'Canada\'s flag is red and white, with a red maple leaf in the middle.'},
 {id:'USA',lv:1,w:'United States',pos:'The United States\' flag',rk:1,col:['red','white','blue'],look:'The United States\' flag has 13 red and white stripes and 50 white stars on blue.'},
 {id:'MEX',lv:1,w:'Mexico',rk:1,col:['green','white','red'],look:'Mexico\'s flag has green, white and red stripes going up and down, with an eagle in the middle.'},
 {id:'CUB',lv:1,w:'Cuba',col:['blue','white','red'],look:'Cuba\'s flag has blue and white stripes, and a red triangle with a white star.'},
 {id:'COL',lv:1,w:'Colombia',col:['yellow','blue','red'],look:'Colombia\'s flag has yellow, blue and red stripes, with the yellow stripe twice as wide.'},
 {id:'VEN',lv:1,w:'Venezuela',col:['yellow','blue','red','white'],look:'Venezuela\'s flag has yellow, blue and red stripes, with an arc of eight white stars.'},
 {id:'PER',lv:1,w:'Peru',col:['red','white'],look:'Peru\'s flag has red, white and red stripes going up and down.'},
 {id:'BRA',lv:1,w:'Brazil',rk:1,col:['green','yellow','blue','white'],look:'Brazil\'s flag is green, with a yellow diamond and a blue globe full of stars.'},
 {id:'ARG',lv:1,w:'Argentina',rk:1,col:['light blue','white','gold'],look:'Argentina\'s flag has light blue, white and light blue stripes, with a golden sun in the middle.'},
 {id:'CHL',lv:1,w:'Chile',rk:1,col:['white','red','blue'],look:'Chile\'s flag is white and red, with a white star on a blue square.'},
 /* 2. Europe */
 {id:'GBR',lv:2,w:'United Kingdom',pos:'The United Kingdom\'s flag',rk:1,col:['red','white','blue'],look:'The United Kingdom\'s flag, the Union Jack, has red and white crosses on blue.'},
 {id:'IRL',lv:2,w:'Ireland',col:['green','white','orange'],look:'Ireland\'s flag has green, white and orange stripes going up and down.'},
 {id:'FRA',lv:2,w:'France',rk:1,col:['blue','white','red'],look:'France\'s flag has blue, white and red stripes going up and down.'},
 {id:'ESP',lv:2,w:'Spain',rk:1,col:['red','yellow'],look:'Spain\'s flag has red, yellow and red stripes going across, with a wide yellow stripe and a coat of arms.'},
 {id:'PRT',lv:2,w:'Portugal',col:['green','red'],look:'Portugal\'s flag is green and red, with a coat of arms where the two colours meet.'},
 {id:'DEU',lv:2,w:'Germany',rk:1,col:['black','red','gold'],look:'Germany\'s flag has black, red and gold stripes going across.'},
 {id:'ITA',lv:2,w:'Italy',rk:1,col:['green','white','red'],look:'Italy\'s flag has green, white and red stripes going up and down.'},
 {id:'POL',lv:2,w:'Poland',col:['white','red'],look:'Poland\'s flag is white on top and red on the bottom.'},
 {id:'UKR',lv:2,w:'Ukraine',rk:1,col:['blue','yellow'],look:'Ukraine\'s flag is blue on top and yellow on the bottom.'},
 {id:'NOR',lv:2,w:'Norway',col:['red','white','blue'],look:'Norway\'s flag is red, with a blue cross edged in white.'},
 {id:'SWE',lv:2,w:'Sweden',col:['blue','yellow'],look:'Sweden\'s flag is blue, with a yellow cross.'},
 {id:'GRC',lv:2,w:'Greece',col:['blue','white'],look:'Greece\'s flag has nine blue and white stripes, and a white cross on blue.'},
 /* 3. Africa */
 {id:'EGY',lv:3,w:'Egypt',rk:1,col:['red','white','black','gold'],look:'Egypt\'s flag has red, white and black stripes going across, with a golden eagle in the middle.'},
 {id:'MAR',lv:3,w:'Morocco',col:['red','green'],look:'Morocco\'s flag is red, with a green star with five points.'},
 {id:'DZA',lv:3,w:'Algeria',rk:1,col:['green','white','red'],look:'Algeria\'s flag is green and white, with a red crescent and star.'},
 {id:'NGA',lv:3,w:'Nigeria',rk:1,col:['green','white'],look:'Nigeria\'s flag has green, white and green stripes going up and down.'},
 {id:'ETH',lv:3,w:'Ethiopia',col:['green','yellow','red','blue'],look:'Ethiopia\'s flag has green, yellow and red stripes, with a blue circle and a yellow star.'},
 {id:'KEN',lv:3,w:'Kenya',rk:1,col:['black','red','green','white'],look:'Kenya\'s flag has black, red and green stripes edged in white, with a shield and two spears.'},
 {id:'COD',lv:3,w:'Democratic Republic of the Congo',pos:'The Democratic Republic of the Congo\'s flag',col:['blue','red','yellow'],look:'The Democratic Republic of the Congo\'s flag is sky blue, with a red stripe edged in yellow and a yellow star.'},
 {id:'ZAF',lv:3,w:'South Africa',rk:1,col:['red','blue','green','black','yellow','white'],look:'South Africa\'s flag has six colours, with a green band shaped like a Y lying on its side.'},
 {id:'MDG',lv:3,w:'Madagascar',rk:1,col:['white','red','green'],look:'Madagascar\'s flag has a white stripe going up and down, beside red on top and green on the bottom.'},
 {id:'TZA',lv:3,w:'Tanzania',col:['green','blue','black','yellow'],look:'Tanzania\'s flag is green and blue, with a black stripe edged in yellow from corner to corner.'},
 /* 4. Asia and Oceania */
 {id:'RUS',lv:4,w:'Russia',rk:1,col:['white','blue','red'],look:'Russia\'s flag has white, blue and red stripes going across.'},
 {id:'CHN',lv:4,w:'China',rk:1,col:['red','yellow'],look:'China\'s flag is red, with five yellow stars.'},
 {id:'IND',lv:4,w:'India',rk:1,col:['saffron','white','green','blue'],look:'India\'s flag has saffron, white and green stripes, with a blue wheel in the middle.'},
 {id:'JPN',lv:4,w:'Japan',rk:1,col:['white','red'],look:'Japan\'s flag is white, with a red circle in the middle.'},
 {id:'KOR',lv:4,w:'South Korea',col:['white','red','blue','black'],look:'South Korea\'s flag is white, with a red and blue circle and four black patterns of lines.'},
 {id:'SAU',lv:4,w:'Saudi Arabia',col:['green','white'],look:'Saudi Arabia\'s flag is green, with white writing and a sword.'},
 {id:'IRN',lv:4,w:'Iran',col:['green','white','red'],look:'Iran\'s flag has green, white and red stripes going across, with a red emblem in the middle.'},
 {id:'IDN',lv:4,w:'Indonesia',rk:1,col:['red','white'],look:'Indonesia\'s flag is red on top and white on the bottom.'},
 {id:'AUS',lv:4,w:'Australia',rk:1,col:['blue','red','white'],look:'Australia\'s flag is blue, with the Union Jack, a big white star and the stars of the Southern Cross.'},
 {id:'NZL',lv:4,w:'New Zealand',col:['blue','red','white'],look:'New Zealand\'s flag is blue, with the Union Jack and four red stars edged in white.'},
 {id:'PNG',lv:4,w:'Papua New Guinea',col:['red','black','yellow','white'],look:'Papua New Guinea\'s flag is red and black, with a yellow bird of paradise and white stars.'},
 /* 5. Canada's provinces and territories */
 {id:'BC',lv:5,w:'British Columbia',rk:1,col:['red','white','blue','gold'],look:'British Columbia\'s flag has the Union Jack on top, a setting sun, and blue and white wavy lines.'},
 {id:'AB',lv:5,w:'Alberta',rk:1,col:['blue','gold'],look:'Alberta\'s flag is blue, with the province\'s shield in the middle.'},
 {id:'SK',lv:5,w:'Saskatchewan',rk:1,col:['green','gold','red'],look:'Saskatchewan\'s flag is green on top and gold on the bottom, with a shield and a red lily.'},
 {id:'MB',lv:5,w:'Manitoba',col:['red','white','blue'],look:'Manitoba\'s flag is red, with the Union Jack and the province\'s shield with a bison.'},
 {id:'ON',lv:5,w:'Ontario',rk:1,col:['red','white','blue','green'],look:'Ontario\'s flag is red, with the Union Jack and the province\'s shield.'},
 {id:'QC',lv:5,w:'Quebec',rk:1,col:['blue','white'],look:'Quebec\'s flag is blue, with a white cross and four white fleurs-de-lis.'},
 {id:'NB',lv:5,w:'New Brunswick',col:['gold','red','blue','white'],look:'New Brunswick\'s flag has a gold lion on red, and an old sailing ship on the waves.'},
 {id:'NS',lv:5,w:'Nova Scotia',col:['white','blue','gold','red'],look:'Nova Scotia\'s flag is white, with a big blue X from corner to corner and a shield in the middle.'},
 {id:'PE',lv:5,w:'Prince Edward Island',col:['red','white','gold','green'],look:'Prince Edward Island\'s flag has a gold lion, a big oak tree and three small ones, and a red and white border.'},
 {id:'NL',lv:5,w:'Newfoundland and Labrador',col:['white','blue','red','gold'],look:'Newfoundland and Labrador\'s flag is white, with blue, red and gold shapes like an arrow.'},
 {id:'YT',lv:5,w:'Yukon',col:['green','white','blue'],look:'Yukon\'s flag has green, white and blue stripes going up and down, with the territory\'s coat of arms.'},
 {id:'NT',lv:5,w:'Northwest Territories',pos:'The Northwest Territories\' flag',col:['blue','white'],look:'The Northwest Territories\' flag is blue and white, with the territory\'s shield in the middle.'},
 {id:'NU',lv:5,w:'Nunavut',rk:1,col:['gold','white','red','blue'],look:'Nunavut\'s flag is gold and white, with a red inuksuk and a blue star.'}];
const F=Object.fromEntries(LIST.map(x=>[x.id,x]));
const IDS=LIST.map(x=>x.id);
const pos=id=>F[id].pos||F[id].w+'\'s flag',
/* what a flag looks like without its name, for screen readers ("A flag that is white, with a red circle in the middle.") */
desc=id=>'A flag that'+F[id].look.slice(pos(id).length).replace(/^, the Union Jack,/,''),lpos=id=>{const p=pos(id);return p.startsWith('The ')?'the'+p.slice(3):p};
/* the name in a sentence: the United States, the United Kingdom, the Democratic Republic of the Congo, the Northwest Territories */
const THE=new Set(['USA','GBR','COD','NT']);
const the=id=>(THE.has(id)?'the ':'')+F[id].w;

/* ---------- Facts: a look question picks a flag from pictures; Canada's own facts pick a word ----------
   pool: the choices (the level's flags); not: never offered as a wrong answer, because it could also be called right */
const FACTS=[
 /* Canada's flag, in Canada's own words (Canadian Heritage) */
 {id:'maple',lv:1,ask:'Which flag has a red maple leaf?',ans:'CAN',why:'Canada\'s flag has a red maple leaf.'},
 {id:'points',lv:1,ask:'How many points does the maple leaf on Canada\'s flag have?',ans:'11',pool:['5','7','11','13'],pro:1,why:'The maple leaf on Canada\'s flag has 11 points.'},
 {id:'colours',lv:1,ask:'What are Canada\'s official colours?',ans:'red and white',pool:['red and white','blue and white','red and blue','green and gold'],why:'Red and white are Canada\'s official colours.'},
 {id:'birthday',lv:1,ask:'When was Canada\'s flag first raised?',ans:'February 15, 1965',pool:['July 1, 1867','February 15, 1965','July 1, 1982','January 1, 1900'],pro:1,why:'Canada\'s flag was first raised on February 15, 1965. That day is National Flag of Canada Day.'},
 {id:'stars-stripes',lv:1,ask:'Which flag has 50 stars and 13 stripes?',ans:'USA',why:'The United States\' flag has 50 stars, one for each state, and 13 stripes for the first 13 colonies.'},
 {id:'sun',lv:1,ask:'Which flag has a golden sun in the middle?',ans:'ARG',why:'Argentina\'s flag has a golden sun.'},
 {id:'eagle-mx',lv:1,ask:'Which flag has an eagle in the middle of green, white and red stripes?',ans:'MEX',not:['ITA','IRN'],pro:1,why:'Mexico\'s flag has an eagle in the middle.'},
 {id:'diamond',lv:1,ask:'Which flag has a yellow diamond on green?',ans:'BRA',why:'Brazil\'s flag has a yellow diamond on green.'},
 /* Europe */
 {id:'union-jack',lv:2,ask:'Which flag is the Union Jack?',ans:'GBR',why:'The United Kingdom\'s flag is called the Union Jack.'},
 {id:'yellow-cross',lv:2,ask:'Which flag has a yellow cross on blue?',ans:'SWE',why:'Sweden\'s flag has a yellow cross on blue.'},
 {id:'blue-yellow',lv:2,ask:'Which flag is blue on top and yellow on the bottom?',ans:'UKR',not:['SWE'],why:'Ukraine\'s flag is blue on top and yellow on the bottom.'},
 {id:'black-red-gold',lv:2,ask:'Which flag has black, red and gold stripes?',ans:'DEU',why:'Germany\'s flag has black, red and gold stripes.'},
 {id:'white-red',lv:2,ask:'Which flag is white on top and red on the bottom?',ans:'POL',why:'Poland\'s flag is white on top and red on the bottom.'},
 {id:'green-orange',lv:2,ask:'Which flag has green, white and orange stripes?',ans:'IRL',not:['ITA'],why:'Ireland\'s flag has green, white and orange stripes.'},
 {id:'blue-white-red',lv:2,ask:'Which flag has blue, white and red stripes going up and down?',ans:'FRA',not:['GBR','NOR'],why:'France\'s flag has blue, white and red stripes going up and down.'},
 /* Africa */
 {id:'green-star',lv:3,ask:'Which flag is red with a green star?',ans:'MAR',not:['ETH'],why:'Morocco\'s flag is red with a green star.'},
 {id:'crescent',lv:3,ask:'Which flag has a red crescent and star on green and white?',ans:'DZA',why:'Algeria\'s flag has a red crescent and star.'},
 {id:'spears',lv:3,ask:'Which flag has a shield and two spears?',ans:'KEN',why:'Kenya\'s flag has a shield and two spears.'},
 {id:'six-colours',lv:3,ask:'Which flag has six colours and a green band shaped like a Y?',ans:'ZAF',why:'South Africa\'s flag has six colours.'},
 {id:'green-white-green',lv:3,ask:'Which flag has green, white and green stripes going up and down?',ans:'NGA',not:['DZA'],why:'Nigeria\'s flag has green, white and green stripes.'},
 {id:'eagle-eg',lv:3,ask:'Which flag has red, white and black stripes and a golden eagle?',ans:'EGY',why:'Egypt\'s flag has a golden eagle.'},
 /* Asia and Oceania */
 {id:'red-circle',lv:4,ask:'Which flag is white with a red circle?',ans:'JPN',not:['KOR'],why:'Japan\'s flag is white with a red circle.'},
 {id:'five-stars',lv:4,ask:'Which flag is red with five yellow stars?',ans:'CHN',not:['PNG'],why:'China\'s flag is red with five yellow stars.'},
 {id:'wheel',lv:4,ask:'Which flag has a blue wheel in the middle?',ans:'IND',why:'India\'s flag has a blue wheel in the middle.'},
 {id:'red-white',lv:4,ask:'Which flag is red on top and white on the bottom?',ans:'IDN',why:'Indonesia\'s flag is red on top and white on the bottom.'},
 {id:'southern-cross',lv:4,ask:'Which flag has the Union Jack and a big white star with seven points?',ans:'AUS',not:['NZL'],pro:1,why:'Australia\'s flag has a big white star with seven points.'},
 {id:'red-stars',lv:4,ask:'Which flag has the Union Jack and four red stars?',ans:'NZL',not:['AUS'],why:'New Zealand\'s flag has four red stars.'},
 {id:'bird',lv:4,ask:'Which flag has a yellow bird of paradise?',ans:'PNG',why:'Papua New Guinea\'s flag has a yellow bird of paradise.'},
 /* provinces and territories */
 {id:'fleur',lv:5,ask:'Which flag has four white fleurs-de-lis on blue?',ans:'QC',why:'Quebec\'s flag has four white fleurs-de-lis.'},
 {id:'inuksuk',lv:5,ask:'Which flag has a red inuksuk?',ans:'NU',why:'Nunavut\'s flag has a red inuksuk.'},
 {id:'lily',lv:5,ask:'Which flag is green and gold, with a red lily?',ans:'SK',why:'Saskatchewan\'s flag has a western red lily.'},
 {id:'sunset',lv:5,ask:'Which flag has a setting sun over blue and white waves?',ans:'BC',why:'British Columbia\'s flag has a setting sun over the waves.'},
 {id:'bison',lv:5,ask:'Which flag has a shield with a bison?',ans:'MB',why:'Manitoba\'s flag has a shield with a bison.'},
 {id:'ship',lv:5,ask:'Which flag has an old sailing ship on the waves?',ans:'NB',why:'New Brunswick\'s flag has an old sailing ship.'},
 {id:'oak',lv:5,ask:'Which flag has a big oak tree and three small ones?',ans:'PE',pro:1,why:'Prince Edward Island\'s flag has a big oak tree and three small ones.'},
 {id:'x-cross',lv:5,ask:'Which flag is white with a big blue X from corner to corner?',ans:'NS',why:'Nova Scotia\'s flag has a big blue X from corner to corner.'}];
const FACT=Object.fromEntries(FACTS.map(x=>[x.id,x]));

/* ---------- Levels and Learn cards ---------- */
const card=(id,title,ids,more)=>({id,title,ids,more:more||''});
const LEVELS=[
 {n:1,name:'Canada and the Americas',blurb:'Canada\'s maple leaf first, then the flags of its neighbours.',types:['nameF','findF','fact'],
  learn:[card('canada','Canada\'s flag',['CAN'],'Red and white are Canada\'s official colours, and the maple leaf has 11 points. The flag was first raised on February 15, 1965, and that day is now National Flag of Canada Day.'),
   card('north','North America',['USA','MEX','CUB'],'The United States says its 13 stripes stand for the first 13 colonies, and its 50 stars for its 50 states.'),
   card('northsa','The north of South America',['COL','VEN','PER']),card('southsa','The south of South America',['BRA','ARG','CHL'])]},
 {n:2,name:'Europe',blurb:'Crosses, stripes and the Union Jack.',types:['nameF','findF','fact'],
  learn:[card('islands','The islands in the west',['GBR','IRL']),card('west','Western Europe',['FRA','ESP','PRT']),card('middle','Central Europe',['DEU','POL','UKR']),
   card('north','Northern Europe',['NOR','SWE']),card('south','Southern Europe',['ITA','GRC'])]},
 {n:3,name:'Africa',blurb:'Stars, a crescent, spears and six colours.',types:['nameF','findF','fact'],
  learn:[card('north','North Africa',['EGY','MAR','DZA']),card('west','West and Central Africa',['NGA','COD']),card('east','East Africa',['ETH','KEN','TZA']),card('south','Southern Africa',['ZAF','MDG'])]},
 {n:4,name:'Asia and Oceania',blurb:'A red circle, five stars, a wheel and the Southern Cross.',types:['nameF','findF','fact'],
  learn:[card('big','The biggest',['RUS','CHN','IND']),card('east','East Asia',['JPN','KOR']),card('west','Western Asia',['SAU','IRN']),
   card('islands','Islands near the equator',['IDN','PNG']),card('oceania','Oceania',['AUS','NZL'],'Australia\'s and New Zealand\'s flags both have stars of the Southern Cross, which you can see in the night sky in the south.')]},
 {n:5,name:'Provinces and territories',blurb:'Every province and territory of Canada has its own flag.',types:['nameF','findF','fact'],
  learn:[card('west','The West Coast and the Prairies',['BC','AB','SK','MB']),card('central','Central Canada',['ON','QC']),
   card('atlantic','Atlantic Canada',['NB','NS','PE','NL']),card('north','The North',['YT','NT','NU'])]}];
const levelOf=n=>LEVELS.find(L=>L.n===n);
/* the flags a band plays with on a level: Rookies get six */
const idsOf=(n,band)=>IDS.filter(id=>F[id].lv===n&&(band==='pro'||F[id].rk));
const cardOf=id=>levelOf(F[id].lv).learn.find(c=>c.ids.includes(id)).id;
/* what a Learn card says: each flag's look, then the card's own words (Rookies hear only the flags on their list) */
const cardSay=(c,band)=>{const ids=c.ids.filter(id=>band==='pro'||F[id].rk);return[...ids.map(id=>F[id].look),c.more].filter(Boolean).join(' ')};
const SKILLS={};
LIST.forEach(x=>SKILLS['geo.flag.'+x.id]={name:pos(x.id).replace(/^The /,'the '),level:x.lv,card:cardOf(x.id),pro:!x.rk});
FACTS.forEach(f=>SKILLS['geo.flagfact.'+f.id]={name:f.ask.replace(/\?$/,''),level:f.lv,card:F[f.ans]?cardOf(f.ans):'canada',fact:true,pro:!!f.pro});
const typesFor=L=>L.types;
const coachPick=(miss,band)=>{const e=Object.entries(miss||{}).filter(([k,n])=>n>0&&SKILLS[k]&&(band==='pro'||!SKILLS[k].pro)).sort((a,b)=>b[1]-a[1])[0];return e?e[0]:null};

/* ---------- Questions ----------
   nameF: a flag is shown, pick its name. findF: a name is said, pick its flag from pictures. fact: a look question (pick
   from pictures) or one of Canada's own facts (pick a word). o: type, lv (level), band, n (choices), last. */
function withAns(ans,pool,n){return shuffle([ans,...shuffle(pool.filter(x=>x!==ans)).slice(0,n-1)])}
const nameChoice=id=>({id,w:F[id].w,say:F[id].w});
const flagChoice=id=>({id,flag:id,w:F[id].w,say:''});
const factsFor=(lv,band)=>FACTS.filter(f=>f.lv===lv&&(band==='pro'||!f.pro&&(!F[f.ans]||F[f.ans].rk)));
function question(o){const type=o.type,n=o.n||4,band=o.band==='pro'?'pro':'rookie',ids=idsOf(o.lv,band);let q;
  const avoid=k=>k===o.last;
  if(type==='nameF'||type==='findF'){let id;do id=pick(ids);while(avoid(type+':'+id));
    q=type==='nameF'?{key:type+':'+id,ask:'Which flag is this?',flag:id,ans:id,choices:withAns(id,ids,n).map(nameChoice),explain:`This is ${lpos(id)}.`}
      :{key:type+':'+id,ask:`Find ${lpos(id)}.`,ans:id,choices:withAns(id,ids,n).map(flagChoice),explain:`This is ${lpos(id)}. ${F[id].look}`};
    q.skill='geo.flag.'+id}
  else{const fs=factsFor(o.lv,band).filter(f=>'fact:'+f.id!==o.last),f=pick(fs);
    if(F[f.ans]){const pool=ids.filter(x=>x===f.ans||!(f.not||[]).includes(x));
      q={key:'fact:'+f.id,ask:f.ask,ans:f.ans,choices:withAns(f.ans,pool,Math.min(n,pool.length)).map(flagChoice),explain:f.why}}
    else q={key:'fact:'+f.id,ask:f.ask,ans:f.ans,choices:withAns(f.ans,f.pool,n).map(w=>({id:w,w,say:w})),explain:f.why,flag:'CAN'};
    q.skill='geo.flagfact.'+f.id}
  q.type=type;q.say=q.ask;q.explainSay=q.explain;return q}

/* ---------- 🚩 Flag Parade (each level's game): 8 flags go by, one at a time. Pros name each one; Rookies hear a name and
   pick its flag from the parade. 8 right answers fill the parade. ---------- */
const GOAL=8,HEAD=2;
function parade(o){const band=o.band==='pro'?'pro':'rookie',ids=idsOf(o.lv,band);let id;do id=pick(ids);while(o.last===id);
  return band==='pro'?{key:id,ask:'Which flag is going by?',flag:id,ans:id,choices:withAns(id,ids,o.n||4).map(nameChoice),skill:'geo.flag.'+id,explain:`That was ${lpos(id)}.`}
    :{key:id,ask:`Which one is ${lpos(id)}?`,ans:id,choices:withAns(id,ids,o.n||3).map(flagChoice),skill:'geo.flag.'+id,explain:`This is ${lpos(id)}.`}}

Object.assign(W,{LIST,F,IDS,FACTS,FACT,LEVELS,SKILLS,GOAL,HEAD,pos,desc,lpos,the,levelOf,idsOf,cardSay,factsFor,typesFor,question,parade,coachPick});
})(typeof window!=='undefined'?(window.Flags=window.Flags||{}):module.exports);

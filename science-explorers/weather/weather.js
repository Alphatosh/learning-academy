/* ☀️ Weather & Seasons: the weathers, the pictures of each, what to wear, weather fun, the four seasons and the maple tree.
   Plain data and plain functions with no page code, so the same file runs in the browser (window.Weather) and in Node
   (require('./weather.js')): science-explorers/tests/weatherkeys.js checks every picture and line against tables written out
   separately, and generates thousands of questions to check each has exactly one right answer.

   What we teach (ages 4 to 8; NGSS K-ESS2-1 and K-ESS3-2 weather, Ontario Grade 1 "Daily and Seasonal Changes"):
   - Five kinds of weather: sunny, cloudy, rainy, snowy and windy. Rain and snow fall from clouds; snow is frozen water and
     falls when it's cold enough for water to freeze; wind is moving air, which you see by what it moves; sunshine warms things and makes shadows.
   - What to wear: things that keep you cool and safe in the sun, dry in the rain, and warm in the snow.
   - The four seasons always come in the same order: spring, summer, fall, winter, then spring again. A maple tree in each:
     buds, tiny flowers and new leaves in spring; full green leaves in summer; red, orange and yellow leaves that fall in fall;
     bare branches in winter. Evergreens keep their needles all year.
   Seasons differ from place to place. The game shows a place with four seasons, like most of Canada (a note for grown-ups says so).

   Pictures can show more than one weather: a rainy, snowy or windy sky is cloudy too. Each picture lists those in `maybe`, and
   a `maybe` weather is never a wrong choice for it. The same goes for clothes (an umbrella can shade you from the sun) and fun.
   Skill IDs: sci.weather.sunny|cloudy|rainy|snowy|windy (level 1), sci.weather.hot|wet|cold (what to wear) and sci.weather.fun (level 2),
   sci.weather.order and sci.weather.trees (level 3). Level 4 mixes them. */
(function(W){
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const cap=t=>t[0].toUpperCase()+t.slice(1);

/* ---------- The five weathers ---------- */
const WEATHERS=[
 {id:'sunny', e:'☀️',w:'sunny',
  tip:'Wear a sun hat, sunglasses and sunscreen, and find some shade to play in.',
  learn:'On a sunny day, the sun shines in a blue sky. Sunshine warms things up and makes dark shadows. Never look right at the sun. It can hurt your eyes.',
  sceneWhy:'The sky is clear and blue, and the sun is shining. It is a sunny day.'},
 {id:'cloudy',e:'☁️',w:'cloudy',
  tip:'Look up at the clouds. Can you see shapes in them?',
  learn:'On a cloudy day, grey clouds cover the sky and hide the sun. Clouds are made of tiny, tiny drops of water and bits of ice. Nothing falls from them on a cloudy day.',
  sceneWhy:'Clouds cover the whole sky and hide the sun, but nothing is falling. It is a cloudy day.'},
 {id:'rainy', e:'🌧️',w:'rainy',
  tip:'Put on a raincoat and rubber boots, and splash in the puddles!',
  learn:'On a rainy day, drops of water fall from the clouds. Rain makes puddles, and it gives plants a drink.',
  sceneWhy:'Drops of water are falling from the clouds. It is a rainy day.'},
 {id:'snowy', e:'🌨️',w:'snowy',
  tip:'Put on a winter coat, mittens, a toque and snow boots, then build a snowman!',
  learn:'When it is cold enough for water to freeze, snowflakes fall from the clouds instead of rain. Snow is frozen water. Many snowflakes have six points.',
  sceneWhy:'White snowflakes are falling from the clouds. It is a snowy day.'},
 {id:'windy', e:'🌬️',w:'windy',
  tip:'Hold on to your hat, and fly a kite!',
  learn:'Wind is moving air. You can\'t see the wind, but you can see what it moves: kites, leaves, flags and your hair!',
  sceneWhy:'Wind is moving air, and you can see it pushing things along. It is a windy day.'}];
const WEATHER=Object.fromEntries(WEATHERS.map(x=>[x.id,x]));

/* ---------- The weather pictures ----------
   Each is a little window onto one place (a tree, a house with a flag, or a garden) in one weather. The line says what the
   picture shows without naming the weather (no sun, rain, snow, wind or cloud words), so the picture is the clue.
   maybe: weathers that are also true of the picture (never wrong choices). */
const SC=(k,v,w,maybe=[])=>({id:k+'-'+v,k,v,w,say:w,maybe,pic:'svg:'+k+'-'+v});
const SCENES=[
 SC('sunny','tree','A clear blue sky, and the tree makes a dark shadow.'),
 SC('sunny','house','A clear blue sky over the house, with bright, warm light.'),
 SC('sunny','garden','The flowers open up in the bright, warm light.'),
 SC('cloudy','tree','The sky is grey all over. Nothing is falling, and the tree is still.'),
 SC('cloudy','house','The whole sky is grey, but the ground is dry and the flag hangs still.'),
 SC('cloudy','garden','A grey sky over the garden. Nothing falls, and nothing blows.'),
 SC('rainy','tree','Drops of water fall and make puddles by the tree.',['cloudy']),
 SC('rainy','house','Drops drip off the roof and splash in a puddle.',['cloudy']),
 SC('rainy','garden','Drops fall on the flowers and fill the puddles.',['cloudy']),
 SC('snowy','tree','White flakes fall and cover the tree.',['cloudy']),
 SC('snowy','house','White flakes fall and pile up on the roof.',['cloudy']),
 SC('snowy','garden','White flakes cover the garden like a soft, cold blanket.',['cloudy']),
 SC('windy','tree','The tree bends over, and leaves fly through the air.',['cloudy']),
 SC('windy','house','The flag flaps straight out, and leaves blow past.',['cloudy']),
 SC('windy','garden','A kite flies up high, and the flowers lean over.',['cloudy'])];
const SCENE=Object.fromEntries(SCENES.map(x=>[x.id,x]));
/* "Which picture shows a ___ day?" asks about these. Cloudy is left out: rainy, snowy and windy pictures are cloudy too,
   so only the sunny pictures could be wrong choices. */
const WHICH=['sunny','rainy','snowy','windy'];

/* ---------- What to wear ----------
   for: the weather it's for. maybe: weathers it can also be fine for (never wrong choices for them). */
const WR=(id,pic,w,f,why,maybe=[])=>({id,pic,w,for:f,why,maybe,short:w.replace(/^(a|an) /,'')});
const WEAR=[
 WR('sunhat','👒','a sun hat','sunny','A sun hat shades your face and keeps the sun off your head.',['rainy']),
 WR('sunglasses','🕶️','sunglasses','sunny','Sunglasses keep bright sunshine out of your eyes.',['snowy']),
 WR('sunscreen','🧴','sunscreen','sunny','Sunscreen protects your skin from a sunburn.',['snowy']),
 WR('tshirt','👕','a T-shirt','sunny','A T-shirt is light and cool on a hot day.'),
 WR('shorts','svg:shorts','shorts','sunny','Shorts keep your legs cool on a hot day.'),
 WR('sandals','svg:sandals','sandals','sunny','Sandals let your feet stay cool.'),
 WR('raincoat','svg:raincoat','a raincoat','rainy','A raincoat keeps the rain off you.',['snowy']),
 WR('rainboots','svg:rainboots','rubber boots','rainy','Rubber boots keep your feet dry, even in puddles.',['snowy']),
 WR('umbrella','☔','an umbrella','rainy','An umbrella keeps the rain off your head.',['sunny']),
 WR('coat','🧥','a winter coat','snowy','A winter coat keeps your body warm.',['rainy']),
 WR('mittens','svg:mittens','mittens','snowy','Mittens keep your hands warm.'),
 WR('scarf','🧣','a scarf','snowy','A scarf keeps your neck warm.'),
 WR('toque','svg:toque','a toque','snowy','A toque is a warm knitted hat. It keeps your head and ears warm.',['rainy']),
 WR('snowboots','svg:snowboots','snow boots','snowy','Snow boots keep your feet warm and dry in the snow.',['rainy'])];
const WEARS=Object.fromEntries(WEAR.map(x=>[x.id,x]));
const WEAR_SKILL={sunny:'sci.weather.hot',rainy:'sci.weather.wet',snowy:'sci.weather.cold'};
const WEAR_ASK={sunny:'It is hot and sunny. What helps you stay cool and safe in the sun?',
  rainy:'It is raining. What will keep you dry?',snowy:'It is cold and snowy. What will keep you warm outside?'};

/* ---------- Weather fun: which weather makes this happen? ---------- */
const FN=(id,pic,w,ask,ans,why,maybe=[])=>({id,pic,w,ask,ans,why,maybe});
const FUN=[
 FN('kite','svg:kite','a kite flying high','Which weather makes a kite fly up high?','windy','Wind pushes on the kite and lifts it up high.'),
 FN('chime','🎐','a wind chime ringing','Which weather makes a wind chime ring?','windy','Wind swings the wind chime, so it rings.'),
 FN('snowman','⛄','a snowman','Which weather gives you snow to build a snowman?','snowy','A snowman is made of snow, and snow falls on snowy days.'),
 FN('tongue','❄️','snowflakes on your tongue','Which weather lets you catch snowflakes on your tongue?','snowy','Snowflakes fall on snowy days. Catch one and it melts on your tongue!'),
 FN('puddles','💦','splashing in puddles','Which weather fills the puddles for splashing?','rainy','Rain falls and fills the puddles.'),
 FN('drops','☂️','drops tapping on an umbrella','Which weather makes drops tap on your umbrella?','rainy','Rain falls in drops. You hear them tap, tap, tap!'),
 FN('shadow','svg:shadow','a dark, sharp shadow','Which weather makes a dark, sharp shadow?','sunny','Bright sunshine makes dark, sharp shadows. Clouds hide the sun, so shadows fade.',['windy']),
];
const FUNS=Object.fromEntries(FUN.map(x=>[x.id,x]));

/* ---------- The four seasons and the maple tree ---------- */
const SEASONS=[
 {id:'spring',e:'🌱',w:'spring',
  learn:'In spring, the days get warmer. Buds open, tiny red flowers bloom, and small new leaves grow on the maple tree.',
  tree:'A tree with tiny red flowers and small new leaves.',treeWhy:'In spring, the maple tree has tiny red flowers and small new leaves.'},
 {id:'summer',e:'🌻',w:'summer',
  learn:'Summer is the hottest season. The maple tree is full of big green leaves that make lots of shade.',
  tree:'A tree full of big green leaves.',treeWhy:'In summer, the maple tree is full of big green leaves.'},
 {id:'fall',e:'🍂',w:'fall',
  learn:'In fall, the days get cooler. Some people call it autumn. The maple tree\'s leaves turn red, orange and yellow, and then they fall off.',
  tree:'A tree with red, orange and yellow leaves dropping to the ground.',treeWhy:'In fall, the maple tree\'s leaves turn red, orange and yellow, and fall to the ground.'},
 {id:'winter',e:'⛄',w:'winter',
  learn:'Winter is the coldest season. The maple tree has no leaves at all. Its bare branches rest until spring.',
  tree:'A bare tree with white on its branches.',treeWhy:'In winter, the maple tree has no leaves. Its branches are bare.'}];
const SEASON=Object.fromEntries(SEASONS.map(x=>[x.id,x]));
const ORDER=SEASONS.map(s=>s.id);
const after=id=>ORDER[(ORDER.indexOf(id)+1)%4],before=id=>ORDER[(ORDER.indexOf(id)+3)%4];
const ORDER_SAY='The seasons go round and round: spring, summer, fall, winter, and then spring again.';
/* Season clues besides the tree. Each is true of only one season in a place with four seasons. */
const CLUES=[
 {id:'tulips',pic:'🌷',w:'Tulips come up out of the ground and bloom.',s:'spring',why:'Tulips bloom in spring, when the days get warmer.'},
 {id:'hottest',pic:'🏖️',w:'It is the hottest time of the year.',s:'summer',why:'Summer is the hottest season.'},
 {id:'pumpkins',pic:'🎃',w:'Pumpkins are ready to pick.',s:'fall',why:'Pumpkins grow all summer and are ready to pick in fall.'},
 {id:'coldest',pic:'🥶',w:'It is the coldest time of the year.',s:'winter',why:'Winter is the coldest season.'}];
const CLUE=Object.fromEntries(CLUES.map(x=>[x.id,x]));

/* ---------- Skills, for the coach's pick: where to look again ---------- */
const SKILLS={
 'sci.weather.sunny':{name:'sunny days',be:'were',level:1,card:'sunny'},'sci.weather.cloudy':{name:'cloudy days',be:'were',level:1,card:'cloudy'},
 'sci.weather.rainy':{name:'rainy days',be:'were',level:1,card:'rainy'},'sci.weather.snowy':{name:'snowy days',be:'were',level:1,card:'snowy'},
 'sci.weather.windy':{name:'windy days',be:'were',level:1,card:'windy'},
 'sci.weather.hot':{name:'what to wear in the sun',be:'was',level:2,card:'hot'},'sci.weather.wet':{name:'what to wear in the rain',be:'was',level:2,card:'wet'},
 'sci.weather.cold':{name:'what to wear in the snow',be:'was',level:2,card:'cold'},'sci.weather.fun':{name:'weather fun',be:'was',level:2,card:'fun'},
 'sci.weather.order':{name:'the order of the seasons',be:'was',level:3,card:'circle'},'sci.weather.trees':{name:'the seasons',be:'were',level:3,card:'spring'}};

/* ---------- Levels and their Learn cards ----------
   A Learn card: {id, e, title, say, show:[{pic, w, say}]}. Tapping a picture says its line. */
const sceneCard=s=>({pic:s.pic,w:s.w,say:s.say});
const wearCard=x=>({pic:x.pic,w:x.short,say:x.why});
const LEVELS=[
 {n:1,name:'What\'s the weather?',types:['scene','which'],blurb:'Sunny, cloudy, rainy, snowy or windy? Look out the window.',
  learn:WEATHERS.map(x=>({id:x.id,e:x.e,title:cap(x.w),say:x.learn,show:SCENES.filter(s=>s.k===x.id).map(sceneCard)}))},
 {n:2,name:'Ready for the weather',types:['wear','do'],blurb:'What keeps you warm, dry or cool? What fun does each weather bring?',
  learn:[
   {id:'hot',e:'🌡️',title:'Hot and sunny',say:'On a hot, sunny day, wear things that keep you cool and keep the sun off you.',show:WEAR.filter(x=>x.for==='sunny').map(wearCard)},
   {id:'wet',e:'💧',title:'Rainy',say:'On a rainy day, wear things that keep the rain off you, so you stay dry.',show:WEAR.filter(x=>x.for==='rainy').map(wearCard)},
   {id:'cold',e:'🥶',title:'Cold and snowy',say:'On a cold, snowy day, wear warm things, and cover your hands, your head and your neck.',show:WEAR.filter(x=>x.for==='snowy').map(wearCard)},
   {id:'fun',e:'🎐',title:'Weather fun',say:'Every kind of weather brings something fun to do.',show:FUN.map(x=>({pic:x.pic,w:x.w,say:x.why}))}]},
 {n:3,name:'The four seasons',types:['order','tree','season'],blurb:'Spring, summer, fall and winter, and what the maple tree does in each.',
  learn:[
   {id:'circle',e:'🔄',title:'Four seasons',say:'A year has four seasons. '+ORDER_SAY,show:SEASONS.map(s=>({pic:s.e,w:s.w,say:s.w}))},
   ...SEASONS.map(s=>({id:s.id,e:s.e,title:cap(s.w),say:s.learn,show:[{pic:'svg:tree-'+s.id,w:s.tree,say:s.treeWhy},...CLUES.filter(c=>c.s===s.id).map(c=>({pic:c.pic,w:c.w,say:c.why}))]})),
   {id:'evergreen',e:'🌲',title:'Evergreens',say:'Some trees, like pines and spruces, keep their green needles all year, even in winter. They are called evergreens.',
    show:[{pic:'svg:spruce',w:'A spruce tree in winter, still green.',say:'A spruce tree stays green, even in winter.'}]}]},
 {n:4,name:'Weather mix',types:['scene','which','wear','do','order','tree','season'],blurb:'Everything mixed up, and a weather window to try.',learn:[]}];
const levelOf=n=>LEVELS.find(L=>L.n===n);

/* Pick the next thing to ask about. Never the last question's key (o.last); and, where it can, none of the topics already
   asked in this round (o.avoid), so a round doesn't keep landing on the same answer. Returns the item. */
const fresh=(list,key,topic,o)=>{const av=o.avoid||[],base=list.filter(x=>key(x)!==o.last),b=base.length?base:list;
  let p=b.filter(x=>!av.includes(topic(x)));if(!p.length)p=b.filter(x=>topic(x)!==av[av.length-1]);return pick(p.length?p:b)};
/* ---------- Questions ----------
   One question. o = {type, n: choices (3 for Sprouts, 4 for Rookies), last: the last question's key, to avoid a repeat}
   Returns {type, key, ask, say, T?:{pic,w,say}, choices:[{id,pic,w,say?}], ans, skill, explain, explainSay, show:[{pic,w}]}.
   A choice with no `say` is a picture: its line is its label for screen readers, and it isn't read aloud (that would tell). */
const wChoice=x=>({id:x.id,pic:x.e,w:x.w,say:x.w});
const sChoice=x=>({id:x.id,pic:x.e,w:x.w,say:x.w});
const withAns=(ans,pool,n)=>shuffle([ans,...shuffle(pool.filter(x=>x.id!==ans.id)).slice(0,n-1)]);
function question(o){const n=o.n||4,type=o.type||'scene';let q;
  if(type==='scene'){const s=fresh(SCENES,x=>x.id,x=>x.k,o),k=WEATHER[s.k];
    const pool=WEATHERS.filter(x=>x.id!==s.k&&!s.maybe.includes(x.id)).map(wChoice);
    q={type,key:s.id,ask:'What is the weather like?',T:{pic:s.pic,w:s.w,say:s.say},choices:withAns(wChoice(k),pool,n),ans:k.id,
      skill:'sci.weather.'+k.id,explain:k.sceneWhy,show:[{pic:s.pic,w:s.w},{pic:k.e,w:k.w}]}}
  else if(type==='which'){const k=fresh(WHICH,x=>x,x=>x,o),v=pick(['tree','house','garden']);
    /* one picture of each other weather, all of the same place, so only the weather differs; never one that is also k */
    const others=shuffle(WEATHERS.filter(x=>x.id!==k&&!SCENE[x.id+'-'+v].maybe.includes(k))).slice(0,n-1);
    const right=SCENE[k+'-'+v],ch=shuffle([right,...others.map(x=>SCENE[x.id+'-'+v])]);
    q={type,key:k,ask:`Which picture shows a ${WEATHER[k].w} day?`,choices:ch.map(s=>({id:s.id,pic:s.pic,w:s.w})),ans:right.id,
      skill:'sci.weather.'+k,explain:`This one: ${right.w.replace(/\.$/,'').replace(/^./,c=>c.toLowerCase())}. ${WEATHER[k].sceneWhy}`,show:[{pic:right.pic,w:right.w}]}}
  else if(type==='wear'){const k=fresh(Object.keys(WEAR_ASK),x=>x,x=>x,o),right=pick(WEAR.filter(x=>x.for===k));
    const wrong=WEAR.filter(x=>x.for!==k&&!x.maybe.includes(k));
    /* wrong choices from different weathers where possible, so the choices look different from each other */
    const picks=[],used=new Set();for(const x of shuffle(wrong.slice())){if(picks.length>=n-1)break;if(used.has(x.for))continue;used.add(x.for);picks.push(x)}
    for(const x of shuffle(wrong.slice())){if(picks.length>=n-1)break;if(!picks.includes(x))picks.push(x)}
    q={type,key:k,ask:WEAR_ASK[k],choices:shuffle([right,...picks]).map(x=>({id:x.id,pic:x.pic,w:x.short,say:x.short})),ans:right.id,
      skill:WEAR_SKILL[k],explain:right.why,show:[{pic:right.pic,w:right.short}]}}
  else if(type==='do'){const f=fresh(FUN,x=>x.id,x=>x.id,o),k=WEATHER[f.ans];
    const pool=WEATHERS.filter(x=>x.id!==f.ans&&!f.maybe.includes(x.id)).map(wChoice);
    q={type,key:f.id,ask:f.ask,T:{pic:f.pic,w:f.w,say:cap(f.w)+'.'},choices:withAns(wChoice(k),pool,n),ans:k.id,
      skill:'sci.weather.fun',explain:f.why,show:[{pic:f.pic,w:f.w},{pic:k.e,w:k.w}]}}
  else if(type==='order'){const s=fresh(ORDER,x=>x,x=>x,o),dir=pick(['after','before']),a=SEASON[dir==='after'?after(s):before(s)];
    q={type,key:s,ask:`Which season comes right ${dir} ${s}?`,choices:withAns(sChoice(a),SEASONS.map(sChoice),n),ans:a.id,
      skill:'sci.weather.order',explain:`${ORDER_SAY} ${cap(dir)} ${s} comes ${a.w}.`,show:[{pic:SEASON[s].e,w:s},{pic:a.e,w:a.w}]}}
  else if(type==='tree'){const s=fresh(SEASONS,x=>x.id,x=>x.id,o);
    const ch=withAns(s,SEASONS,n);
    q={type,key:s.id,ask:`What does the maple tree look like in ${s.w}?`,choices:ch.map(x=>({id:x.id,pic:'svg:tree-'+x.id,w:x.tree})),ans:s.id,
      skill:'sci.weather.trees',explain:s.treeWhy,show:[{pic:'svg:tree-'+s.id,w:s.tree}]}}
  else{/* season: a maple tree picture or a clue; which season is it? */
    const seasonOf=k=>{const[a,b]=k.split(':');return a==='tree'?b:CLUE[b].s};
    const key=fresh([...SEASONS.map(s=>'tree:'+s.id),...CLUES.map(c=>'clue:'+c.id)],x=>x,seasonOf,o),[kind,id]=key.split(':');
    const T=kind==='tree'?{pic:'svg:tree-'+id,w:SEASON[id].tree,say:'Look at the maple tree. '+SEASON[id].tree}:{pic:CLUE[id].pic,w:CLUE[id].w,say:CLUE[id].w};
    const s=SEASON[kind==='tree'?id:CLUE[id].s];
    q={type,key,ask:'Which season is it?',T,choices:withAns(sChoice(s),SEASONS.map(sChoice),n),ans:s.id,
      skill:'sci.weather.trees',explain:kind==='tree'?s.treeWhy:CLUE[id].why,show:[{pic:T.pic,w:T.w},{pic:s.e,w:s.w}]}}
  /* topic: what the round avoids repeating (the weather a picture shows, the season a clue points to; otherwise the key) */
  q.topic=type==='scene'?SCENE[q.key].k:type==='season'?q.ans:q.key;q.say=q.ask+(q.T?' '+q.T.say:'');q.explainSay=q.explain;return q}

/* ---------- 🌈 Bea's Rainbow: 8 right answers paint the 7 stripes, then the sun comes out ---------- */
const GOAL=8,STRIPES=['#e8412c','#f28c28','#ffcf3d','#55a447','#1f6fc0','#4b3fa8','#8a5ae0'];

/* ---------- Pictures: emoji (all Emoji 11 or older, so they show on older tablets) or small SVGs drawn here ---------- */
const S=(vb,b,label)=>`<svg viewBox="${vb}" role="img" aria-label="${label}">${b}</svg>`;
const SKY={sunny:'#8fd3ff',cloudy:'#c3ccd6',rainy:'#9aa6b3',snowy:'#a9b8c7',windy:'#b9c8d6'};
const GRASS='#7cc76a',GRASS2='#5fae4e',SNOWG='#f6f9fc',TRUNK='#8a5a2b',LEAF='#4f9e3f',LEAF2='#6dbb55';
const sun=`<g><circle cx="132" cy="24" r="14" fill="#ffcf3d"/>${[0,45,90,135,180,225,270,315].map(a=>{const r=a*Math.PI/180,c=Math.cos(r),s=Math.sin(r);return`<path d="M${(132+19*c).toFixed(1)} ${(24+19*s).toFixed(1)} L${(132+25*c).toFixed(1)} ${(24+25*s).toFixed(1)}" stroke="#ffb400" stroke-width="3" stroke-linecap="round"/>`}).join('')}</g>`;
const puff=(x,y,s,c)=>`<g fill="${c}"><circle cx="${x}" cy="${y}" r="${9*s}"/><circle cx="${x+11*s}" cy="${y-5*s}" r="${11*s}"/><circle cx="${x+24*s}" cy="${y}" r="${9*s}"/><rect x="${x}" y="${y}" width="${24*s}" height="${8*s}" rx="${4*s}"/></g>`;
const clouds=c=>puff(14,22,1.1,c)+puff(62,16,1.3,c)+puff(116,24,1.1,c);
const rain=[[20,40],[38,52],[56,38],[74,56],[92,42],[110,54],[128,40],[146,50],[30,66],[66,72],[102,68],[138,70]].map(([x,y])=>`<path d="M${x} ${y} v8" stroke="#2f78c4" stroke-width="2.6" stroke-linecap="round"/>`).join('');
const flake=(x,y)=>`<g stroke="#ffffff" stroke-width="2" stroke-linecap="round"><path d="M${x-4.5} ${y} h9 M${x-2.3} ${y-3.9} l4.6 7.8 M${x+2.3} ${y-3.9} l-4.6 7.8"/></g>`;
const snow=[[20,40],[40,54],[58,36],[76,58],[94,44],[112,56],[130,40],[148,52],[28,70],[64,74],[100,70],[138,72]].map(([x,y])=>flake(x,y)).join('');
const gusts=`<g fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".95"><path d="M8 46 q30 -8 52 0 q10 4 4 10"/><path d="M40 62 q34 -6 60 0"/><path d="M96 40 q26 -6 48 2 q8 4 2 9"/></g>`;
const flying=[[60,52,'#e07a1f',-30],[100,34,LEAF2,20],[124,60,'#e8412c',-50],[84,72,LEAF2,40]].map(([x,y,c,r])=>`<ellipse cx="${x}" cy="${y}" rx="5" ry="2.6" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('');
const ground=k=>k==='snowy'?`<path d="M0 86 Q40 80 80 85 T160 83 V110 H0Z" fill="${SNOWG}" stroke="#d3dde8" stroke-width="1.5"/>`:`<path d="M0 86 Q40 80 80 85 T160 83 V110 H0Z" fill="${GRASS}"/>`;
const puddles=`<ellipse cx="40" cy="98" rx="16" ry="4" fill="#5aa6d6"/><ellipse cx="118" cy="101" rx="12" ry="3.5" fill="#5aa6d6"/>`;
/* the place in each weather */
function tree(k){if(k==='snowy')return`<rect x="74" y="78" width="10" height="14" fill="${TRUNK}"/><path d="M79 26 L104 80 H54Z" fill="#2f7a3a"/><path d="M79 26 L90 50 Q79 46 68 50Z M62 64 Q79 58 96 64 L100 72 Q79 66 58 72Z" fill="#ffffff"/>`;
  const bend=k==='windy',crown=bend?`<ellipse cx="96" cy="50" rx="30" ry="24" fill="${LEAF}"/><ellipse cx="108" cy="46" rx="16" ry="14" fill="${LEAF2}"/>`:`<ellipse cx="80" cy="46" rx="28" ry="26" fill="${LEAF}"/><ellipse cx="72" cy="38" rx="13" ry="11" fill="${LEAF2}"/>`;
  const trunk=bend?`<path d="M74 92 Q76 70 92 56 L100 60 Q86 72 86 92Z" fill="${TRUNK}"/>`:`<rect x="74" y="60" width="12" height="32" fill="${TRUNK}"/>`;
  const shade=k==='sunny'?`<ellipse cx="62" cy="94" rx="26" ry="5" fill="#2e6b25" opacity=".55"/>`:'';
  return shade+trunk+crown}
function house(k){const roofSnow=k==='snowy'?`<path d="M58 46 L84 26 L110 46 L104 46 L84 31 L64 46Z" fill="#ffffff"/>`:'';
  const flag=k==='windy'?`<path d="M30 36 q8 -4 16 0 q8 4 16 0 v12 q-8 4 -16 0 q-8 -4 -16 0Z" fill="#e8412c"/>`:`<path d="M30 36 h7 v20 h-7Z" fill="#e8412c"/>`;
  const drip=k==='rainy'?`<path d="M62 54 v6 M106 54 v6" stroke="#2f78c4" stroke-width="2.4" stroke-linecap="round"/>`:'';
  return`<rect x="28" y="34" width="2.6" height="58" fill="#6f6f6f"/>${flag}<rect x="62" y="46" width="44" height="44" fill="#f3d9a4" stroke="#b88b4a" stroke-width="2"/><path d="M56 48 L84 24 L112 48Z" fill="#c4553a"/>${roofSnow}<rect x="78" y="66" width="12" height="24" fill="#8a5a2b"/><rect x="66" y="56" width="10" height="10" fill="#bfe6ff" stroke="#b88b4a" stroke-width="1.5"/><rect x="94" y="56" width="10" height="10" fill="#bfe6ff" stroke="#b88b4a" stroke-width="1.5"/>${drip}`}
function garden(k){const lean=k==='windy'?18:0,fl=(x,c)=>`<g transform="rotate(${lean} ${x} 96)"><path d="M${x} 96 V76" stroke="#3f8a30" stroke-width="3"/><g fill="${c}"><circle cx="${x}" cy="70" r="5"/><circle cx="${x+5}" cy="75" r="5"/><circle cx="${x-5}" cy="75" r="5"/><circle cx="${x}" cy="80" r="5"/></g><circle cx="${x}" cy="75" r="3.4" fill="#ffcf3d"/></g>`;
  const fence=`<g fill="${k==='snowy'?'#c9a06a':'#ffffff'}" stroke="${k==='snowy'?'#8c6a3c':'#c9b48a'}" stroke-width="1.5">${[18,40,62,84,106,128].map(x=>`<path d="M${x} 94 V70 l5 -5 l5 5 V94Z"/>`).join('')}<rect x="14" y="76" width="124" height="5"/></g>`;
  if(k==='snowy')return fence+`<path d="M10 72 h130" stroke="#ffffff" stroke-width="4"/>${[18,40,62,84,106,128].map(x=>`<path d="M${x-1} 67 l6 -4 l6 4" stroke="#ffffff" stroke-width="3" fill="none"/>`).join('')}<path d="M0 92 Q60 86 160 90 V110 H0Z" fill="${SNOWG}"/>`;
  const kite=k==='windy'?`<path d="M118 10 L130 22 L118 38 L106 22Z" fill="#e8412c" stroke="#a32a1a" stroke-width="1.5"/><path d="M118 38 q-6 10 4 18 q8 8 -2 20 Q110 90 100 96" fill="none" stroke="#6f6f6f" stroke-width="1.2"/>`:'';
  return fence+fl(30,'#f28ab2')+fl(70,'#e8412c')+fl(112,'#8a5ae0')+kite}
const PLACE={tree,house,garden};
function scene(k,v){const sky=`<rect width="160" height="110" fill="${SKY[k]}"/>`;
  const top=k==='sunny'?sun:clouds(k==='rainy'?'#7f8b98':k==='snowy'?'#dfe6ee':k==='windy'?'#eef2f5':'#e2e7ec');
  const fall=k==='rainy'?rain:k==='snowy'?snow:'';
  const air=k==='windy'?gusts+flying:'';
  const wet=k==='rainy'?puddles:'';
  return S('0 0 160 110',sky+top+ground(k)+wet+PLACE[v](k)+fall+air,SCENE[k+'-'+v].w)}
/* the maple tree in each season (and an evergreen) */
const branches=`<path d="M48 100 L50 62 M50 76 L26 50 M50 72 L74 44 M50 62 L42 24 M50 62 L60 18 M36 62 L18 46 M64 56 L84 40 M46 42 L32 30 M55 40 L70 28" stroke="${TRUNK}" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M44 100 L47 62 L53 62 L56 100Z" fill="${TRUNK}"/>`;
const dots=(cols,pts,r)=>pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${cols[i%cols.length]}"/>`).join('');
const CROWN=[[28,50],[38,42],[50,34],[62,36],[72,44],[78,54],[66,54],[56,46],[44,50],[34,58],[50,56],[60,24],[42,26],[24,40],[76,34],[50,16],[34,32],[66,28],[20,52],[82,46],[56,58],[42,62],[30,22],[70,18]];
const TREES={
 spring:branches+dots(['#b5302a','#9bd67c','#c7e9a8'],CROWN,4.6),
 summer:branches+`<g fill="${LEAF}"><circle cx="50" cy="38" r="30"/><circle cx="26" cy="50" r="18"/><circle cx="74" cy="48" r="19"/><circle cx="50" cy="18" r="17"/></g><g fill="${LEAF2}"><circle cx="40" cy="30" r="9"/><circle cx="64" cy="38" r="8"/></g><path d="M44 100 L47 64 L53 64 L56 100Z" fill="${TRUNK}"/>`,
 fall:branches+dots(['#e8412c','#f28c28','#ffcf3d','#c4301d'],CROWN,6)+[[20,80,'#f28c28',30],[76,86,'#e8412c',-20],[64,70,'#ffcf3d',50]].map(([x,y,c,r])=>`<ellipse cx="${x}" cy="${y}" rx="4.5" ry="2.4" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('')+`<g fill="#e07a1f"><ellipse cx="30" cy="102" rx="8" ry="2"/><ellipse cx="70" cy="103" rx="9" ry="2"/></g>`,
 winter:branches+`<path d="M26 50 l-3 -3 M74 44 l3 -3 M42 24 l-2 -4 M60 18 l2 -4 M18 46 l-3 -2 M84 40 l3 -2 M32 30 l-3 -2 M70 28 l3 -2" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/><path d="M0 102 Q50 96 100 102 V110 H0Z" fill="${SNOWG}" stroke="#d3dde8"/>`};
const SVGS={
 shorts:S('0 0 100 100','<path d="M22 22 H78 L84 80 H58 L50 46 L42 80 H16Z" fill="#1f6fc0" stroke="#174f8a" stroke-width="3" stroke-linejoin="round"/><path d="M22 30 H78" stroke="#174f8a" stroke-width="3"/>','shorts'),
 sandals:S('0 0 100 100','<g fill="#e07a1f" stroke="#a85512" stroke-width="3"><ellipse cx="32" cy="58" rx="14" ry="30"/><ellipse cx="68" cy="58" rx="14" ry="30"/></g><g fill="none" stroke="#7a3b0c" stroke-width="5" stroke-linecap="round"><path d="M22 44 Q32 52 42 44 M58 44 Q68 52 78 44 M24 66 H40 M60 66 H76"/></g>','sandals'),
 raincoat:S('0 0 100 100','<path d="M36 18 Q50 6 64 18 L80 30 L88 72 L74 76 L72 50 L72 92 H28 L28 50 L26 76 L12 72 L20 30Z" fill="#ffd23f" stroke="#c99a00" stroke-width="3" stroke-linejoin="round"/><path d="M50 26 V92" stroke="#c99a00" stroke-width="2.5"/><circle cx="56" cy="44" r="2.6" fill="#c99a00"/><circle cx="56" cy="60" r="2.6" fill="#c99a00"/><circle cx="56" cy="76" r="2.6" fill="#c99a00"/>','a raincoat'),
 rainboots:S('0 0 100 100','<g fill="#ffd23f" stroke="#c99a00" stroke-width="3" stroke-linejoin="round"><path d="M14 14 H38 V70 H48 Q52 70 52 78 V86 H14Z"/><path d="M52 14 H76 V70 H86 Q90 70 90 78 V86 H52Z" transform="translate(0 0)"/></g><path d="M14 80 H52 M52 80 H90" stroke="#8a6a00" stroke-width="4"/>','rubber boots'),
 mittens:S('0 0 100 100','<g fill="#e8412c" stroke="#a32a1a" stroke-width="3" stroke-linejoin="round"><path d="M14 78 V40 Q14 20 30 20 Q44 20 44 40 V78Z"/><path d="M14 52 Q4 48 6 38 Q10 30 16 38Z"/><path d="M56 78 V40 Q56 20 72 20 Q86 20 86 40 V78Z"/><path d="M86 52 Q96 48 94 38 Q90 30 84 38Z"/></g><g fill="#ffffff" stroke="#a32a1a" stroke-width="2.5"><rect x="12" y="74" width="34" height="12" rx="3"/><rect x="54" y="74" width="34" height="12" rx="3"/></g>','mittens'),
 toque:S('0 0 100 100','<path d="M18 70 Q18 26 50 26 Q82 26 82 70Z" fill="#1f6fc0" stroke="#174f8a" stroke-width="3"/><path d="M30 40 L38 52 L46 40 L54 52 L62 40 L70 52" stroke="#ffffff" stroke-width="3" fill="none"/><rect x="14" y="66" width="72" height="18" rx="6" fill="#174f8a"/><circle cx="50" cy="22" r="10" fill="#ffffff" stroke="#9aa6b3" stroke-width="2"/>','a toque'),
 snowboots:S('0 0 100 100','<g fill="#8a5a2b" stroke="#5e3a17" stroke-width="3" stroke-linejoin="round"><path d="M12 24 H38 V66 H48 Q54 66 54 76 V86 H12Z"/><path d="M52 24 H78 V66 H88 Q94 66 94 76 V86 H52Z"/></g><g fill="#f4efe6" stroke="#cfc4b0" stroke-width="2"><rect x="8" y="16" width="34" height="14" rx="7"/><rect x="48" y="16" width="34" height="14" rx="7"/></g><path d="M12 80 H54 M52 80 H94" stroke="#3d2610" stroke-width="5"/>','snow boots'),
 shadow:S('0 0 100 100','<path d="M38 82 L92 94 L98 86 L46 76Z" fill="#3a3f45" opacity=".8"/><circle cx="40" cy="22" r="9" fill="#f2c79b" stroke="#a8794a" stroke-width="2"/><path d="M40 31 V58 M40 40 L28 50 M40 40 L52 50 M40 58 L32 80 M40 58 L48 80" stroke="#1f6fc0" stroke-width="6" stroke-linecap="round"/><path d="M10 80 H96" stroke="#5fae4e" stroke-width="4"/>','a child and a dark shadow'),
 kite:S('0 0 100 100','<path d="M50 6 L74 36 L50 70 L26 36Z" fill="#e8412c" stroke="#a32a1a" stroke-width="3" stroke-linejoin="round"/><path d="M50 6 V70 M26 36 H74" stroke="#a32a1a" stroke-width="2"/><path d="M50 70 q-10 8 0 14 q10 6 -2 12" fill="none" stroke="#6f6f6f" stroke-width="2"/><g fill="#ffcf3d"><path d="M44 78 l6 -3 l0 6Z"/><path d="M56 88 l-6 -3 l0 6Z"/></g>','a kite'),
 spruce:S('0 0 100 110','<rect x="45" y="88" width="10" height="14" fill="'+TRUNK+'"/><path d="M50 8 L80 50 H64 L86 88 H14 L36 50 H20Z" fill="#2f7a3a"/><path d="M50 8 L60 22 Q50 18 40 22Z M30 48 Q50 42 70 48 L72 52 Q50 46 28 52Z M22 84 Q50 76 78 84 L82 88 H18Z" fill="#ffffff"/><path d="M0 102 Q50 96 100 102 V110 H0Z" fill="'+SNOWG+'" stroke="#d3dde8"/>','a spruce tree')};
for(const s of SEASONS)SVGS['tree-'+s.id]=S('0 0 100 110',`<rect width="100" height="110" rx="10" fill="${s.id==='winter'?'#dfe7ef':'#e6f4ff'}"/>`+TREES[s.id],s.tree);
/* The picture for a thing. label: '' hides it from screen readers (inside a button that is already named). */
function svg(key){if(SVGS[key])return SVGS[key];const s=SCENE[key];return s?scene(s.k,s.v):''}
function pic(p,label){if(String(p).startsWith('svg:')){const s=svg(p.slice(4));
    return label?s.replace(/aria-label="[^"]*"/,`aria-label="${String(label).replace(/"/g,'&quot;')}"`):s.replace(/role="img" aria-label="[^"]*"/,'aria-hidden="true"')}
  return label?`<span class="emo" role="img" aria-label="${String(label).replace(/"/g,'&quot;')}">${p}</span>`:`<span class="emo" aria-hidden="true">${p}</span>`}

Object.assign(W,{WEATHERS,WEATHER,SCENES,SCENE,WHICH,WEAR,WEARS,WEAR_ASK,WEAR_SKILL,FUN,FUNS,SEASONS,SEASON,ORDER,CLUES,CLUE,SKILLS,LEVELS,GOAL,STRIPES,
  after,before,levelOf,question,svg,pic,scene,SVGS});
})(typeof window!=='undefined'?(window.Weather=window.Weather||{}):module.exports);

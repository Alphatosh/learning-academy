/* 📏 Ruler Room: how long things are, from paper clips in a row to millimetres. Plain data and functions with no page code,
   so the same file runs in the browser (window.Ruler) and in Node (require('./ruler.js')): measure-lab/tests/rulerkeys.js
   makes thousands of questions and checks that each has exactly one right answer that matches its picture.

   What we teach, by grade (common ground; see plans/measure-lab-plan.md):
   - Grade 1: measure with paper clips and cubes in a row, end to end, with no gaps or overlaps (Saskatchewan SS1.1; Common Core 1.MD.2).
   - Grade 2: a small unit needs a bigger count than a big unit (SS2.1, SS2.2; 2.MD.2).
   - Grade 2: centimetres on a ruler; start at 0, or count the spaces; how much longer (SS3.3; 2.MD.1, 2.MD.4).
   - Grade 3: metres, choosing the unit, sensible lengths, 100 cm in 1 m (SS3.3; 2.MD.1, 2.MD.3, 4.MD.1).
   - Grade 3: perimeter, all the way round (SS3.3; 3.MD.8).
   - Grade 5: millimetres, and how mm, cm and m relate (SS5.2; 4.MD.1, 5.MD.1).
   Everything about this room is in measure-lab/ruler/ and skill IDs start meas.len., so it could move with its folder. */
(function(W){
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const sum=a=>a.reduce((x,y)=>x+y,0);

/* ---------- Units without numbers on them: how many cubes long each one is ---------- */
const UNITS={cube:{id:'cube',len:1,w:'cube',ws:'cubes'},clip:{id:'clip',len:2,w:'paper clip',ws:'paper clips'},stick:{id:'stick',len:4,w:'craft stick',ws:'craft sticks'}};
const count=(n,u)=>`${n} ${n===1?UNITS[u].w:UNITS[u].ws}`;
/* Things to measure: every one is drawn exactly as long as the question says, with flat ends or a clear tip */
const OBJ=['pencil','crayon','ribbon','caterpillar','carrot'];
const COLS=[['red','#e8412c'],['blue','#1f6fc0'],['green','#3d9a3a'],['purple','#8a5ae0'],['pink','#e2627a']];

/* ---------- Writing and saying a length: "7 cm" on the page, "7 centimetres" aloud ---------- */
const NAME={mm:'millimetre',cm:'centimetre',m:'metre'};
const len=(n,u)=>`${n} ${u}`;
const spoken=s=>s.replace(/(\d+)(?:\.(\d+))? (mm|cm|m)\b/g,(x,a,b,u)=>`${b?a+' point '+b:a} ${NAME[u]}${a==='1'&&!b?'':'s'}`).replace(/ \+ /g,' plus ').replace(/ = /g,' is ');

/* ---------- Real things and about how long they are ----------
   u: the unit that fits best; v: about how many; d: long, tall or thick. mm things are used only in level 6.
   about: the size is well known enough to ask "about how long?". unit: false when more than one unit would do. */
const THINGS=[
 {id:'bus',e:'🚌',w:'a school bus',d:'long',v:12,u:'m',about:1},{id:'door',e:'🚪',w:'a door',d:'tall',v:2,u:'m',about:1,unit:false},
 {id:'bed',e:'🛏️',w:'a bed',d:'long',v:2,u:'m',about:1,unit:false},{id:'giraffe',e:'🦒',w:'a giraffe',d:'tall',v:5,u:'m',about:1},
 {id:'pool',e:'🏊',w:'a swimming pool',d:'long',v:25,u:'m',about:1},{id:'rink',e:'🏒',w:'a hockey rink',d:'long',v:60,u:'m',about:1},
 {id:'field',e:'⚽',w:'a soccer field',d:'long',v:100,u:'m',about:1},{id:'tree',e:'🌳',w:'a big tree',d:'tall',v:10,u:'m'},
 {id:'guitar',e:'🎸',w:'a guitar',d:'long',v:1,u:'m',about:1,unit:false},
 {id:'crayon',e:'🖍️',w:'a crayon',d:'long',v:9,u:'cm',about:1},{id:'pencil',e:'✏️',w:'a new pencil',d:'long',v:19,u:'cm',about:1},
 {id:'spoon',e:'🥄',w:'a spoon',d:'long',v:17,u:'cm',about:1},{id:'banana',e:'🍌',w:'a banana',d:'long',v:18,u:'cm',about:1},
 {id:'book',e:'📘',w:'a picture book',d:'tall',v:25,u:'cm',about:1},{id:'shoe',e:'👟',w:'a child\'s shoe',d:'long',v:20,u:'cm',about:1},
 {id:'ant',e:'🐜',w:'an ant',d:'long',v:5,u:'mm'},{id:'rice',e:'🍚',w:'a grain of rice',d:'long',v:7,u:'mm'},
 {id:'loonie',e:'loonie',w:'a loonie',d:'thick',v:2,u:'mm'},{id:'ladybug',e:'🐞',w:'a ladybug',d:'long',v:7,u:'mm'},
 {id:'mosquito',e:'🦟',w:'a mosquito',d:'long',v:6,u:'mm'}];
const THING=Object.fromEntries(THINGS.map(x=>[x.id,x]));

/* ---------- Levels ---------- */
const LEVELS=[
 {n:1,id:'clips',name:'Clips and cubes',blurb:'Lay them end to end, with no gaps, and count.',stage:1,types:['count','lay','gaps'],sk:'SS1.1',cc:'1.MD.2',
  learn:[{id:'row',e:'📎',title:'Paper clips in a row',say:'To find out how long something is, lay paper clips along it, end to end. Then count them. This pencil is 4 paper clips long.',show:{row:{kind:'pencil',L:8,unit:'clip'}}},
   {id:'gaps',e:'🚫',title:'No gaps, no overlaps',say:'The clips have to touch. If there are gaps, you count too few. If they overlap, you count too many. The top one is measured the right way.',show:{ways:{kind:'crayon',L:8,unit:'clip'}}},
   {id:'ends',e:'🧊',title:'From end to end',say:'Start right at one end and keep going until you reach the other end. Try it. Add cubes until they are as long as the ribbon.',show:{lay:{kind:'ribbon',L:6,unit:'cube'}}}]},
 {n:2,id:'units',name:'Big units, small units',blurb:'The same ribbon can be 4 clips or 8 cubes long.',stage:2,types:['more','which','lay2'],sk:'SS2.1, SS2.2',cc:'2.MD.2',
  learn:[{id:'smaller',e:'🔍',title:'Small units, big number',say:'This ribbon is 4 paper clips long. It is also 8 cubes long. A cube is shorter than a paper clip, so you need more cubes.',show:{rows:{kind:'ribbon',L:8,units:['clip','cube']}}},
   {id:'bigger',e:'🪵',title:'Big units, small number',say:'A craft stick is longer than a paper clip, so you need fewer craft sticks. This caterpillar is 4 paper clips long, but only 2 craft sticks long.',show:{rows:{kind:'caterpillar',L:8,units:['clip','stick']}}},
   {id:'sameunit',e:'🤝',title:'Say which unit',say:'This ribbon is 4 paper clips long. Measure it again, with cubes this time. The ribbon stays the same length, but the number changes. So always say the unit, like 8 cubes, and not just 8.',show:{lay:{kind:'ribbon',L:8,unit:'cube',also:'clip'}}}]},
 {n:3,id:'cm',name:'Centimetres',blurb:'Use a ruler. Start at 0!',stage:2,types:['read','slide','cut','diff'],sk:'SS3.3',cc:'2.MD.1, 2.MD.4',
  learn:[{id:'cm',e:'📏',title:'What is a centimetre?',say:'Everyone needs the same size of unit, so we use centimetres. One centimetre is about as wide as your little finger. On this screen it is drawn bigger, so you can see it well.',show:{ruler:{kind:'crayon',L:6}}},
   {id:'zero',e:'0️⃣',title:'Start at 0',say:'Slide the ruler until the 0 is right at the end of the pencil. Then look at the number at the other end. That is how long it is.',show:{ruler:{kind:'pencil',L:7,s:3,slide:true}}},
   {id:'spaces',e:'🔢',title:'Count the spaces',say:'If something does not start at 0, count the spaces, not the marks. This carrot goes from the 2 to the 7. That is 5 spaces, so it is 5 centimetres long.',show:{ruler:{kind:'carrot',L:5,s:2,spaces:true}}},
   {id:'longer',e:'↔️',title:'How much longer?',say:'Line them both up at 0. Then count on from the end of the shorter one to the end of the longer one. The pencil is 4 centimetres longer.',show:{two:[{kind:'pencil',L:9},{kind:'crayon',L:5}]}}]},
 {n:4,id:'metres',name:'Metres',blurb:'Big things, and which unit to pick.',stage:3,types:['unit','about','conv','longer'],sk:'SS3.3',cc:'2.MD.1, 2.MD.3, 4.MD.1',
  learn:[{id:'metre',e:'🚪',title:'One metre',say:'A metre is 100 centimetres. A doorknob is about 1 metre above the floor. A door is about 2 metres tall.',show:{door:true}},
   {id:'choose',e:'🤔',title:'Centimetres or metres?',say:'Use centimetres for small things, like a crayon or your shoe. Use metres for big things, like a bus or a swimming pool.',show:{things:['crayon','shoe','bus','pool']}},
   {id:'hundreds',try:'Try it. Tap the buttons to add a metre or take one away.',e:'💯',title:'Metres to centimetres',say:'Every metre is 100 centimetres. So 3 metres is 300 centimetres. To change metres to centimetres, count by hundreds.',show:{sticks:3,max:5}}]},
 {n:5,id:'round',name:'All the way round',blurb:'Walk round a shape and add up every side.',stage:3,types:['round','two','shape','side'],sk:'SS3.3',cc:'3.MD.8',
  learn:[{id:'walk',e:'🐭',title:'Walk all the way round',say:'The distance all the way round a shape is called its perimeter. Milli walks along every side and adds them up. Tap Walk round to go with her.',show:{shape:{kind:'rect',w:6,h:4,all:true}}},
   {id:'match',try:'Try it. Tap Show the other sides.',e:'🟰',title:'Sides across are the same',say:'In a rectangle, the sides across from each other are the same length. So even if only two sides have numbers, you know all four.',show:{shape:{kind:'rect',w:7,h:3}}},
   {id:'missing',try:'Try it. Tap Show the missing side.',e:'❓',title:'Find the missing side',say:'If you know how far it is all the way round, add up the sides you know and take that away. What is left is the missing side. Here, 12 take away 7 is 5.',show:{shape:{kind:'tri',t:[3,4,5],hide:1,P:12}}}]},
 {n:6,id:'mm',name:'Millimetres',blurb:'The tiny marks, and mm, cm and m together.',stage:5,types:['readmm','convmm','unitmm','cutmm'],sk:'SS5.2',cc:'4.MD.1, 5.MD.1',
  learn:[{id:'tiny',e:'🐜',title:'Ten little spaces',say:'Each centimetre is split into 10 little spaces. Each little space is 1 millimetre. A loonie is about 2 millimetres thick, and an ant is about 5 millimetres long.',show:{mm:{kind:'pencil',L:30}}},
   {id:'read',e:'🔎',title:'Read the little marks',say:'Count the centimetres by tens, then add the little marks. This ribbon goes past the 4, which is 40 millimetres, and 7 more marks. It is 47 millimetres long.',show:{mm:{kind:'ribbon',L:47}}},
   {id:'change',e:'🔁',title:'Millimetres, centimetres, metres',say:'10 millimetres make 1 centimetre. 100 centimetres make 1 metre. So 1 metre is 1000 millimetres.',show:{ladder:true}}]}];
const levelOf=n=>LEVELS.find(L=>L.n===n);
const SKILLS={
 'meas.len.clips':{name:'Measuring with paper clips and cubes',level:1,card:'row'},
 'meas.len.gaps':{name:'Measuring with no gaps or overlaps',level:1,card:'gaps'},
 'meas.len.units':{name:'Why a small unit needs a bigger number',level:2,card:'smaller'},
 'meas.len.cm':{name:'Measuring in centimetres with a ruler',level:3,card:'cm'},
 'meas.len.zero':{name:'Starting at 0 on a ruler',level:3,card:'zero'},
 'meas.len.diff':{name:'Finding how much longer one thing is',level:3,card:'longer'},
 'meas.len.metre':{name:'Choosing centimetres or metres',level:4,card:'choose'},
 'meas.len.mcm':{name:'Changing metres to centimetres',level:4,card:'hundreds'},
 'meas.len.round':{name:'Adding up every side of a shape',level:5,card:'walk'},
 'meas.len.match':{name:'Using matching sides to find the perimeter',level:5,card:'match'},
 'meas.len.side':{name:'Finding a missing side',level:5,card:'missing'},
 'meas.len.mm':{name:'Reading millimetres on a ruler',level:6,card:'read'},
 'meas.len.mmunit':{name:'Choosing millimetres, centimetres or metres',level:6,card:'tiny'},
 'meas.len.mmcm':{name:'Changing between millimetres, centimetres and metres',level:6,card:'change'}};
const coachPick=miss=>{const e=Object.entries(miss||{}).filter(([k,n])=>n>0&&SKILLS[k]).sort((a,b)=>b[1]-a[1])[0];return e?e[0]:null};

/* ---------- Shapes to walk round: corners in centimetres, clockwise, and each side's length ---------- */
const TRI=[[3,4,5],[5,5,6],[6,6,6],[4,6,7],[5,6,7],[7,7,4],[4,5,6],[6,7,8],[8,8,5],[5,5,5]];
function shape(o){let pts,sides;
  if(o.kind==='tri'){const [a,b,c]=o.t,x=(a*a+c*c-b*b)/(2*c),y=Math.sqrt(a*a-x*x);   // a: left side, b: right side, c: the bottom
    pts=[[x,0],[c,y],[0,y]];sides=[b,c,a]}
  else if(o.kind==='ell'){const {w,h,a,b}=o;pts=[[0,0],[w-a,0],[w-a,b],[w,b],[w,h],[0,h]];sides=[w-a,b,a,h-b,w,h]}
  else{const {w,h}=o;pts=[[0,0],[w,0],[w,h],[0,h]];sides=[w,h,w,h]}
  /* labels: every side, or for a rectangle only the top and the right; hide: the side marked with a question mark */
  const labels=sides.map((s,i)=>o.hide===i?'?':o.kind==='rect'&&!o.all&&i>1?'':len(s,'cm'));
  return{kind:o.kind,pts,sides,labels,per:sum(sides),w:Math.max(...pts.map(p=>p[0])),h:Math.max(...pts.map(p=>p[1])),hide:o.hide}}

/* ---------- Questions ----------
   mode 'pick': tap one of the choices. mode 'lay': add units until they reach the end. mode 'cut': drag the plank to a length.
   Wrong choices are the slips children make: one too many or few, the number at the end when it didn't start at 0,
   10 times too big, only two sides added, the digits swapped. */
function opts(ans,cands,n,fmt){const out=[ans];
  for(const c of cands)if(out.length<n&&c>0&&!out.includes(c))out.push(c);
  for(let d=1;out.length<n&&d<40;d++)for(const c of [ans+d,ans-d])if(out.length<n&&c>0&&!out.includes(c))out.push(c);
  return shuffle(out).map(v=>({id:v,w:fmt(v),say:spoken(fmt(v))}))}
const obj=()=>{const c=pick(COLS);return{kind:pick(OBJ),cn:c[0],col:c[1]}};
const pickOne=(ws)=>ws.map(([id,w])=>({id,w,say:cap(spoken(w))}));

const MAKE={
 /* ---- Level 1 ---- */
 count(){const unit=pick(['cube','cube','clip']),u=UNITS[unit],n=unit==='cube'?rnd(3,10):rnd(2,6),o=obj();
   return{mode:'pick',skill:'meas.len.clips',pic:{row:{...o,L:n*u.len,unit}},unit,ans:n,key:unit+n+o.kind,
     choices:opts(n,shuffle([n+1,n-1,n+2]),4,v=>String(v)),ask:`How many ${u.ws} long is the ${o.kind}?`}},
 lay(){const unit=pick(['cube','clip']),u=UNITS[unit],n=unit==='cube'?rnd(3,10):rnd(2,6),o=obj();
   return{mode:'lay',skill:'meas.len.clips',pic:{lay:{...o,L:n*u.len,unit}},unit,ans:n,key:unit+n+o.kind,
     ask:`Measure the ${o.kind} with ${u.ws}.`,tail:' Add them until they reach the other end. Then tap Check.'}},
 gaps(){const unit=pick(['cube','clip']),u=UNITS[unit],n=rnd(4,6),o=obj();
   return{mode:'pick',skill:'meas.len.gaps',pic:{ways:{...o,L:n*u.len,unit,order:shuffle(['right','gap','over'])}},unit,n,ans:'right',key:unit+n+o.kind,
     choices:null,ask:'Which one is measured the right way? Tap it.'}},
 /* ---- Level 2 ---- */
 more(){const L=pick([4,8,12]),to=pick(['cube','stick']),o=obj(),small=to==='cube',n=L/2;
   return{mode:'pick',skill:'meas.len.units',pic:{rows:{...o,L,units:['clip'],show:to}},from:'clip',to,L,ans:small?'more':'fewer',key:to+L+o.kind,
     choices:pickOne([['more',`More ${UNITS[to].ws}`],['same','The same number'],['fewer',`Fewer ${UNITS[to].ws}`]]),
     ask:`The ${o.kind} is ${count(n,'clip')} long. Will you need more ${UNITS[to].ws}, or fewer?`}},
 which(){const to=pick(['cube','stick']),L=to==='stick'?pick([8,12]):pick([4,6,8,10,12]),o=obj(),a=L/2,b=L/UNITS[to].len;
   return{mode:'pick',skill:'meas.len.units',pic:{rows:{...o,L,units:['clip'],guess:b}},from:'clip',to,L,a,b,ans:to,key:to+L+o.kind,
     choices:pickOne(shuffle([['cube','Cubes'],['stick','Craft sticks']])),pics:true,
     ask:`Milli measured with paper clips and got ${a}. Tock measured the same thing and got ${b}. What did Tock use?`}},
 lay2(){const unit=pick(['cube','cube','stick']),u=UNITS[unit],L=unit==='stick'?pick([4,8,12]):pick([4,6,8,10]),o=obj(),n=L/u.len;
   return{mode:'lay',skill:'meas.len.units',pic:{lay:{...o,L,unit,also:'clip'}},unit,ans:n,key:unit+n+o.kind,
     ask:`The ${o.kind} is ${count(L/2,'clip')} long. Now measure it with ${u.ws}.`,tail:' Add them until they reach the other end. Then tap Check.'}},
 /* ---- Level 3 ---- */
 read(){const n=rnd(2,12),o=obj();
   return{mode:'pick',skill:'meas.len.cm',pic:{ruler:{...o,L:n,s:0}},ans:n,key:n+o.kind,choices:opts(n,shuffle([n+1,n-1,n+2]),4,v=>len(v,'cm')),ask:`How long is the ${o.kind}?`}},
 slide(){const s=rnd(1,4),n=rnd(3,12-s),o=obj(),e=s+n;
   return{mode:'pick',skill:'meas.len.zero',pic:{ruler:{...o,L:n,s,slide:true}},s,ans:n,key:s+'+'+n+o.kind,choices:opts(n,[e,n+1,n-1],4,v=>len(v,'cm')),
     ask:`How long is the ${o.kind}? Look where it starts. You can slide the ruler to help.`}},
 cut(){const n=rnd(2,12);let t;do t=rnd(1,12);while(Math.abs(t-n)<2);
   return{mode:'cut',unit:'cm',skill:'meas.len.cm',pic:{cut:{mm:false,start:t}},ans:n,key:'c'+n,ask:`Make Milli's plank ${len(n,'cm')} long.`,tail:' Drag the end of the plank. Then tap Check.'}},
 diff(){const b=rnd(2,8),d=rnd(2,12-b),a=b+d,ks=shuffle(OBJ.slice()).slice(0,2),cs=shuffle(COLS.slice()).slice(0,2);
   return{mode:'pick',skill:'meas.len.diff',pic:{two:shuffle([{kind:ks[0],cn:cs[0][0],col:cs[0][1],L:a},{kind:ks[1],cn:cs[1][0],col:cs[1][1],L:b}])},a,b,ka:ks[0],kb:ks[1],ans:d,key:a+'-'+b,
     choices:opts(d,[a,b,d+1,d-1].slice(0,4),4,v=>len(v,'cm')),ask:`How much longer is the ${ks[0]} than the ${ks[1]}?`}},
 /* ---- Level 4 ---- */
 unit(){const t=pick(THINGS.filter(x=>x.u!=='mm'&&x.unit!==false));
   return{mode:'pick',skill:'meas.len.metre',pic:{thing:t.id},thing:t.id,ans:t.u,key:t.id,choices:pickOne([['cm','Centimetres'],['m','Metres']]),ask:`Which unit is best to measure how ${t.d} ${t.w} is?`}},
 about(){const t=pick(THINGS.filter(x=>x.about)),other=t.u==='m'?'cm':'m',ans=len(t.v,t.u);
   return{mode:'pick',skill:'meas.len.metre',pic:{thing:t.id},thing:t.id,ans,key:t.id,
     choices:shuffle([ans,len(t.v,other),len(t.v*10,t.u)]).map(w=>({id:w,w,say:spoken(w)})),ask:`About how ${t.d} is ${t.w}?`}},
 conv(){const k=pick(['m','m','cm','mix']);
   if(k==='m'){const n=rnd(2,9);return{mode:'pick',skill:'meas.len.mcm',form:k,n,pic:{sticks:n},ans:n*100,key:k+n,choices:opts(n*100,[n*10,n*1000,(n+1)*100],4,v=>len(v,'cm')),ask:`How many centimetres are in ${len(n,'m')}?`}}
   if(k==='cm'){const n=rnd(2,9);return{mode:'pick',skill:'meas.len.mcm',form:k,n,pic:{sticks:n},ans:n,key:k+n,choices:opts(n,[n*10,n*100,n+1],4,v=>len(v,'m')),ask:`How many metres are the same as ${len(n*100,'cm')}?`}}
   const n=rnd(1,3),c=pick([5,10,20,25,30,40,50,75]);
   return{mode:'pick',skill:'meas.len.mcm',form:k,n,c,pic:{sticks:n,extra:c},ans:n*100+c,key:k+n+c,choices:opts(n*100+c,[n+c,n*1000+c,n*10+c],4,v=>len(v,'cm')),ask:`How many centimetres are in ${len(n,'m')} and ${len(c,'cm')}?`}},
 longer(){const n=rnd(1,4),r=pick(['m','cm','same','m','cm']),c=r==='same'?n*100:r==='m'?n*100-pick([10,20,50]):n*100+pick([10,20,50]),m=len(n,'m'),k=len(c,'cm');
   return{mode:'pick',skill:'meas.len.mcm',form:r,n,c,pic:null,ans:r,key:n+':'+c,choices:pickOne([...shuffle([['m',m],['cm',k]]),['same','They are the same']]),ask:`Which is longer, ${m} or ${k}?`}},
 /* ---- Level 5 ---- */
 round(){const sq=Math.random()<.2,h=sq?rnd(3,6):rnd(2,6);let w;if(sq)w=h;else do w=rnd(3,9);while(w===h);
   const sh=shape({kind:'rect',w,h,all:true}),p=sh.per;
   return{mode:'pick',skill:'meas.len.round',pic:{shape:sh,grid:true},ans:p,key:w+'x'+h,choices:opts(p,[p/2,p-h,w*h,p+2],4,v=>len(v,'cm')),ask:'How far is it all the way round?'}},
 two(){const h=rnd(2,6);let w;do w=rnd(3,9);while(w===h);const sh=shape({kind:'rect',w,h}),p=sh.per;
   return{mode:'pick',skill:'meas.len.match',pic:{shape:sh},ans:p,key:w+'x'+h,choices:opts(p,[p/2,p-h,p-w,p+2],4,v=>len(v,'cm')),ask:'This is a rectangle. How far is it all the way round?'}},
 shape(){let sh;if(Math.random()<.5)sh=shape({kind:'tri',t:pick(TRI)});else{const w=rnd(6,9),h=rnd(4,6),a=rnd(3,w-2),b=rnd(2,h-2);sh=shape({kind:'ell',w,h,a,b})}
   const p=sh.per;return{mode:'pick',skill:'meas.len.round',pic:{shape:sh,grid:sh.kind==='ell'},ans:p,key:sh.kind+sh.sides.join(),choices:opts(p,[p-sh.sides[0],p-sh.sides[sh.sides.length-1],p+2,p-2],4,v=>len(v,'cm')),ask:'How far is it all the way round?'}},
 side(){if(Math.random()<.4){const s=rnd(2,9),sh=shape({kind:'rect',w:s,h:s,all:true}),p=4*s;sh.labels=['?','?','?','?'];
     return{mode:'pick',skill:'meas.len.side',form:'square',pic:{shape:sh,inside:len(p,'cm')},per:p,ans:s,key:'sq'+s,choices:opts(s,[2*s,p-4,s+1],4,v=>len(v,'cm')),ask:`This square is ${len(p,'cm')} all the way round. How long is each side?`}}
   const t=pick(TRI),hide=rnd(0,2),sh=shape({kind:'tri',t,hide}),p=sh.per,s=sh.sides[hide];
   return{mode:'pick',skill:'meas.len.side',form:'tri',pic:{shape:sh,inside:len(p,'cm')},per:p,ans:s,key:t.join()+hide,choices:opts(s,[p-s,s+1,s-1,s+2],4,v=>len(v,'cm')),
     ask:`It's ${len(p,'cm')} all the way round. How long is the side with the question mark?`}},
 /* ---- Level 6: lengths in millimetres, never right on a centimetre, so the little marks have to be read ---- */
 readmm(){const n=mmLen(),o=obj(),t=Math.floor(n/10),u=n%10;
   return{mode:'pick',skill:'meas.len.mm',pic:{mm:{...o,L:n}},ans:n,key:n,choices:opts(n,far(n,[u*10+t,n+10,n-10,t+u]),4,v=>len(v,'mm')),ask:`How long is the ${o.kind}, in millimetres?`}},
 cutmm(){const n=mmLen();let t;do t=rnd(12,94);while(Math.abs(t-n)<15);
   return{mode:'cut',unit:'mm',skill:'meas.len.mm',pic:{cut:{mm:true,start:t}},ans:n,key:'c'+n,ask:`Make Milli's plank ${len(n,'mm')} long.`,tail:' Drag the end of the plank, or tap the buttons. Then tap Check.'}},
 unitmm(){const t=pick(THINGS.filter(x=>x.unit!==false&&(x.u==='mm'||Math.random()<.4)));
   return{mode:'pick',skill:'meas.len.mmunit',pic:{thing:t.id},thing:t.id,ans:t.u,key:t.id,choices:pickOne([['mm','Millimetres'],['cm','Centimetres'],['m','Metres']]),ask:`Which unit is best to measure how ${t.d} ${t.w} is?`}},
 convmm(){const k=pick(['cm','mm','m','mix','dec']),Q=(ans,w,u,ask,x)=>({mode:'pick',skill:'meas.len.mmcm',form:k,pic:null,ans,key:k+ask,choices:opts2(ans,w,u),ask,...x});
   if(k==='cm'){const n=rnd(2,30);return Q(n*10,[n,n*100,n*1000],'mm',`How many millimetres are in ${len(n,'cm')}?`,{n})}
   if(k==='mm'){const n=rnd(2,30);return Q(n,[n*10,n*100,n+10],'cm',`How many centimetres are the same as ${len(n*10,'mm')}?`,{n})}
   if(k==='m'){const n=rnd(1,9);return Q(n*1000,[n*100,n*10,n*10000],'mm',`How many millimetres are in ${len(n,'m')}?`,{n})}
   const n=rnd(2,9);let c;do c=rnd(1,9);while(c===n);
   if(k==='mix')return Q(n*10+c,[n*100+c,n+c,c*10+n],'mm',`How many millimetres are in ${len(n,'cm')} and ${len(c,'mm')}?`,{n,c});
   return Q(dec(n,c),[n*10+c,dec(c,n),n*100+c*10],'cm',`How many centimetres are the same as ${len(n*10+c,'mm')}?`,{n,c})}};
const dec=(n,c)=>(n*10+c)/10;
const opts2=(ans,w,u)=>shuffle([ans,...w]).map(v=>({id:v,w:len(v,u),say:spoken(len(v,u))}));
const mmLen=()=>{let n;do n=rnd(12,94);while(n%10===0);return n};
/* choices on the mm ruler sit at least 3 mm from the right one and from each other, so they can be told apart by eye */
const far=(n,c)=>{const out=[];for(const x of [...c,n+20,n-20,n+5,n-5,n+15])if(x>4&&x<=100&&Math.abs(x-n)>=3&&out.every(y=>Math.abs(x-y)>=3))out.push(x);return out};

function question(o){const L=levelOf(o.level)||LEVELS[0],type=MAKE[o.type]?o.type:L.types[0];let q,g=0;
  do{q=MAKE[type]();q.key=type+':'+q.key}while(q.key===o.last&&g++<20);
  q.type=type;q.level=L.n;q.say=spoken(q.ask)+(q.tail||'');
  if(!q.choices)q.choices=q.mode==='pick'?q.pic.ways.order.map((id,i)=>({id,w:'',say:''})):[];
  return q}
const check=(q,v)=>String(v)===String(q.ans);
const missOf=(q,v)=>q.skill;

/* ---------- Why: what the page shows after a slip. explainSay is the same idea in fewer, shorter lines for the voice. ---------- */
function parts(q,v){const u=q.unit&&UNITS[q.unit],n=Number(v);
  switch(q.type){
    case'count':return[`Count the ${u.ws} from one end to the other.`,`It's ${count(q.ans,q.unit)} long.`];
    case'lay':case'lay2':return[n<q.ans?`The ${u.ws} have to reach the other end.`:`The ${u.ws} go past the end.`,`It's ${count(q.ans,q.unit)} long.`];
    case'gaps':return[v==='gap'?'That one has gaps, so you would count too few.':'Those overlap, so you would count too many.','The right way is end to end, with no gaps and no overlaps.'];
    case'more':return[q.to==='cube'?'A cube is shorter than a paper clip, so you need more cubes.':'A craft stick is longer than a paper clip, so you need fewer craft sticks.',`It's ${count(q.L/UNITS[q.to].len,q.to)} long.`];
    case'which':return[q.to==='cube'?'Tock got a bigger number, so Tock used a smaller unit. That is cubes.':'Tock got a smaller number, so Tock used a bigger unit. That is craft sticks.'];
    case'read':return['One end is at 0, so look at the number at the other end.',`It's ${len(q.ans,'cm')} long.`];
    case'slide':return[`It starts at the ${q.s}, not at 0.`,`From the ${q.s} to the ${q.s+q.ans} is ${q.ans} spaces.`,`It's ${len(q.ans,'cm')} long.`];
    case'cut':return[`You made it ${len(n,'cm')} long.`,`One end is at 0, so the other end goes at the ${q.ans}.`];
    case'diff':return[{t:`The ${q.ka} is ${len(q.a,'cm')} long and the ${q.kb} is ${len(q.b,'cm')} long. ${q.a} take away ${q.b} is ${q.ans}.`,s:'Count on from the end of the shorter one to the end of the longer one.'},`It's ${len(q.ans,'cm')} longer.`];
    case'unit':case'unitmm':{const t=THING[q.thing];return[`${cap(t.w)} is about ${len(t.v,t.u)} ${t.d}, so ${NAME[t.u]}s fit best.`]}
    case'about':{const t=THING[q.thing];return[`${cap(t.w)} is about ${len(t.v,t.u)} ${t.d}.`,String(v).endsWith(' '+t.u)?'That number was 10 times too big.':'Look at the unit: 1 m is 100 cm.']}
    case'conv':if(q.form==='m')return['1 m is 100 cm, so count by hundreds.',`${len(q.n,'m')} is ${len(q.n*100,'cm')}.`];
      if(q.form==='cm')return['100 cm make 1 m, so count the hundreds.',`${len(q.n*100,'cm')} is ${len(q.n,'m')}.`];
      return[`${len(q.n,'m')} is ${len(q.n*100,'cm')}.`,`${q.n*100} and ${q.c} more is ${len(q.ans,'cm')}.`];
    case'longer':return[`${len(q.n,'m')} is ${len(q.n*100,'cm')}.`,q.form==='same'?'So they are the same length.':q.form==='m'?`That's longer than ${len(q.c,'cm')}.`:`${len(q.c,'cm')} is longer than that.`];
    case'round':case'shape':return[{t:`Add every side: ${q.pic.shape.sides.join(' + ')} = ${q.ans}.`,s:'Add every side.'},`It's ${len(q.ans,'cm')} all the way round.`];
    case'two':return['The sides across from each other are the same, so add all four.',{t:`${q.pic.shape.sides.join(' + ')} = ${q.ans}.`,s:''},`It's ${len(q.ans,'cm')} all the way round.`];
    case'side':if(q.form==='square')return['A square has 4 sides, all the same.',`4 sides of ${len(q.ans,'cm')} make ${len(q.per,'cm')}.`];
      return[{t:`The sides we know add up to ${len(q.per-q.ans,'cm')}. ${q.per} take away ${q.per-q.ans} is ${q.ans}.`,s:'Add the sides we know, then take that away from the whole way round.'},`The missing side is ${len(q.ans,'cm')}.`];
    case'readmm':return[marks(q.ans),`It's ${len(q.ans,'mm')} long.`];
    case'cutmm':return[`You made it ${len(n,'mm')} long.`,`${len(q.ans,'mm')} is ${q.ans%10} little mark${q.ans%10>1?'s':''} past the ${Math.floor(q.ans/10)}.`];
    case'convmm':if(q.form==='cm')return['1 cm is 10 mm, so make it 10 times bigger.',`${len(q.n,'cm')} is ${len(q.n*10,'mm')}.`];
      if(q.form==='mm')return['10 mm make 1 cm, so count the tens.',`${len(q.n*10,'mm')} is ${len(q.n,'cm')}.`];
      if(q.form==='m')return['1 m is 1000 mm, so count by thousands.',`${len(q.n,'m')} is ${len(q.n*1000,'mm')}.`];
      if(q.form==='mix')return[`${len(q.n,'cm')} is ${len(q.n*10,'mm')}.`,`${q.n*10} and ${q.c} more is ${len(q.ans,'mm')}.`];
      return[`${len(q.n*10,'mm')} is ${len(q.n,'cm')}.`,`${len(q.c,'mm')} more makes ${len(q.ans,'cm')}.`]}
  return[]}
const marks=n=>`It ends ${n%10} little mark${n%10>1?'s':''} past the ${Math.floor(n/10)}.`;
const explain=(q,v)=>parts(q,v).map(p=>p.t||p).join(' ');
const explainSay=(q,v)=>spoken(parts(q,v).map(p=>typeof p==='string'?p:p.s).filter(Boolean).join(' '));

/* ---------- 🌉 Milli's Bridge: the river is 8 metres wide, and every right answer lays a plank 1 metre long ---------- */
const GOAL=8,HEAD=2;

Object.assign(W,{UNITS,OBJ,COLS,THINGS,THING,TRI,NAME,LEVELS,SKILLS,GOAL,HEAD,levelOf,coachPick,count,len,spoken,shape,question,check,missOf,explain,explainSay,far});
})(typeof window!=='undefined'?(window.Ruler=window.Ruler||{}):module.exports);

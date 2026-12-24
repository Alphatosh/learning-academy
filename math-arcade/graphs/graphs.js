/* 📊 Graph Lab content: levels, skills, data sets, the question maker and the pictures (graphs drawn as SVG).
   Plain functions with no page in them, so the same file runs in Node for the answer-key check (math-arcade/tests/graphkeys.js)
   and for the skill names (tests/skillnames.js).

   Eight levels, in grade order, with common ground across Canadian curricula (Saskatchewan first; see
   docs plans/graph-lab-plan.md for the outcome each level covers):
     1 Sort it out (K–1)          sort by one rule, spot the one in the wrong group, count each group
     2 Tallies and picture graphs (1–2)  read and write tally marks, most and fewest, how many more, make a picture graph
     3 Likely or not? (1–2)       impossible, unlikely, likely, certain; which bag makes red more likely
     4 Bar graphs (3)             read, compare and total; make a bar graph from a tally chart
     5 Counting by 2s, 5s, 10s (4)  a picture stands for more than one; bar graphs that count by 2s, 5s or 10s
     6 Double bar graphs (5)      two groups side by side; first-hand or second-hand data
     7 Chance experiments (5–6)   everything that can happen; chance as "3 out of 8"; experiment results; how many to expect
     8 Line graphs (6)            a plant's height over two weeks: read it, read between the dots, the fastest growth, what comes next
   Data comes from the Academy's science rooms: Weather & Seasons, How Plants Grow, Sink or Float, Bea's flowers, the pond.

   Every spoken line (q.say, explainSay, Learn lines) is built from a small fixed set of words, with no counts in it, so the
   room's recorded voice can cover all of it (voice/lines.js lists them by asking this file). Numbers are on screen. */
(function(root){
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const gcd=(a,b)=>b?gcd(b,a%b):a;

/* ---------- Data sets: four kinds in each, a picture each (emoji from Emoji 11 or older) ---------- */
const SETS={
 weather:{id:'weather',title:'Weather this month',from:'Weather & Seasons',unit:'days',kinds:[
   {id:'sunny',e:'☀️',one:'sunny day',many:'sunny days',w:'Sunny'},{id:'cloudy',e:'☁️',one:'cloudy day',many:'cloudy days',w:'Cloudy'},
   {id:'rainy',e:'🌧️',one:'rainy day',many:'rainy days',w:'Rainy'},{id:'snowy',e:'❄️',one:'snowy day',many:'snowy days',w:'Snowy'}],
   most:'Which weather came the most?',fewest:'Which weather came the fewest times?',groups:['November','December']},
 pond:{id:'pond',title:'Animals at the pond',from:'the pond',unit:'animals',kinds:[
   {id:'frogs',e:'🐸',one:'frog',many:'frogs',w:'Frogs'},{id:'ducks',e:'🦆',one:'duck',many:'ducks',w:'Ducks'},
   {id:'turtles',e:'🐢',one:'turtle',many:'turtles',w:'Turtles'},{id:'fish',e:'🐟',one:'fish',many:'fish',w:'Fish'}],
   most:'Which animal did we see the most?',fewest:'Which animal did we see the fewest times?',groups:['Monday','Saturday']},
 flowers:{id:'flowers',title:'Flowers Bea visited',from:'How Plants Grow',unit:'flowers',kinds:[
   {id:'sunflowers',e:'🌻',one:'sunflower',many:'sunflowers',w:'Sunflowers'},{id:'tulips',e:'🌷',one:'tulip',many:'tulips',w:'Tulips'},
   {id:'daisies',e:'🌼',one:'daisy',many:'daisies',w:'Daisies'},{id:'roses',e:'🌹',one:'rose',many:'roses',w:'Roses'}],
   most:'Which flower did Bea visit the most?',fewest:'Which flower did Bea visit the fewest times?',groups:['Morning','Afternoon']},
 fruit:{id:'fruit',title:'Our favourite fruit',from:'a class vote',unit:'votes',kinds:[
   {id:'apples',e:'🍎',one:'apple',many:'apples',w:'Apples'},{id:'bananas',e:'🍌',one:'banana',many:'bananas',w:'Bananas'},
   {id:'grapes',e:'🍇',one:'bunch of grapes',many:'grapes',w:'Grapes'},{id:'berries',e:'🍓',one:'strawberry',many:'strawberries',w:'Strawberries'}],
   most:'Which fruit got the most votes?',fewest:'Which fruit got the fewest votes?',groups:['Grade 4','Grade 5']}};
const SETLIST=Object.values(SETS);
/* big counts (tens of them) for levels 5: a month has at most 31 days, so no weather there */
const BIGSETS=SETLIST.filter(S=>S.id!=='weather');
/* "How many …" for one kind, and "how many more" for two, in words with no numbers */
const howMany=(S,k)=>({weather:`How many days were ${k.w.toLowerCase()}?`,pond:`How many ${k.many} did we see?`,flowers:`How many ${k.many} did Bea visit?`,fruit:`How many votes did ${k.many} get?`})[S.id];
const howMore=(S,a,b)=>({weather:`How many more ${a.many} than ${b.many}?`,pond:`How many more ${a.many} than ${b.many}?`,flowers:`How many more ${a.many} than ${b.many}?`,fruit:`How many more votes did ${a.many} get than ${b.many}?`})[S.id];
const howAll=S=>({weather:'How many days is that in all?',pond:'How many animals did we see in all?',flowers:'How many flowers did Bea visit in all?',fruit:'How many votes are there in all?'})[S.id];
const howDiff=(S,k,a,b)=>({weather:`How many more ${k.many} were there in ${a} than in ${b}?`,pond:`How many more ${k.many} did we see on ${a} than on ${b}?`,flowers:`How many more ${k.many} did Bea visit in the ${a.toLowerCase()} than in the ${b.toLowerCase()}?`,fruit:`How many more votes did ${k.many} get in ${a} than in ${b}?`})[S.id];
const howGroup=(S,g,k)=>({weather:`How many ${k.many} were in ${g}?`,pond:`How many ${k.many} did we see on ${g}?`,flowers:`How many ${k.many} did Bea visit in the ${g.toLowerCase()}?`,fruit:`How many votes did ${k.many} get in ${g}?`})[S.id];

/* n different values from lo..hi (so "the most" has one answer), in a random order */
function distinct(n,lo,hi,step=1){const all=[];for(let v=lo;v<=hi;v+=step)all.push(v);return shuffle(all).slice(0,n)}
/* a data set: kinds (3 or 4), values */
/* a month has at most 31 days: weather counts stay at 7 or under, so four kinds add up to 22 at most */
const hiFor=(S,hi)=>S.id==='weather'?Math.min(hi,7):hi;
function dataset(o={}){const S=o.set||pick(SETLIST),n=o.n||4,kinds=S.kinds.slice(0,n);o={...o,hi:hiFor(S,o.hi||8)};
  const vals=o.vals||(o.distinct===false?kinds.map(()=>rnd(o.lo||1,o.hi||8)):distinct(n,o.lo||1,o.hi||8,o.step||1));
  return{S,kinds,vals}}

/* ---------- Numbers as answer choices: the right one and near misses, all different and in range ---------- */
function nums(ans,near,o={}){const lo=o.lo==null?0:o.lo,out=new Set([ans]);
  for(const v of shuffle(near))if(out.size<(o.n||4)&&v>=lo&&v!==ans&&Number.isInteger(v))out.add(v);
  let d=1;while(out.size<(o.n||4)){for(const v of[ans+d*(o.step||1),ans-d*(o.step||1)])if(out.size<(o.n||4)&&v>=lo)out.add(v);d++}
  return[...out].sort((a,b)=>a-b).map(v=>({id:String(v),w:String(v)}))}
const wordCh=list=>list.map(w=>({id:w,w,say:w}));

/* ---------- Pictures ---------- */
const EMO="font-family:'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";
const svg=(vb,body,label)=>`<svg viewBox="${vb}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const T=(x,y,t,cls='gt',a='middle',extra='')=>`<text x="${x}" y="${y}" class="${cls}" text-anchor="${a}"${extra}>${esc(t)}</text>`;
const E=(x,y,e,size=22,op=1)=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" dominant-baseline="central" style="${EMO}"${op<1?` opacity="${op}"`:''}>${e}</text>`;

/* Tally marks: bundles of five (four strokes and one across) */
function tallySvg(n,o={}){const h=o.h||34,gap=8,bw=34;let x=4,body='';const full=Math.floor(n/5),rest=n%5;
  for(let b=0;b<full;b++){for(let i=0;i<4;i++)body+=`<path d="M${x+i*8} 4 V${h}" class="tl"/>`;body+=`<path d="M${x-4} ${h-6} L${x+28} 8" class="tl"/>`;x+=bw+gap}
  for(let i=0;i<rest;i++)body+=`<path d="M${x+i*8} 4 V${h}" class="tl"/>`;
  const w=Math.max(40,x+rest*8+4);return svg(`0 0 ${w} ${h+4}`,body,`${n} tally mark${n===1?'':'s'}`)}

/* A picture graph, in columns: each picture is one (or `key` of them; a half picture is half of that). */
function pictoSvg(D,o={}){const key=o.key||1,cols=D.kinds.length,cw=78,ph=26,top=34,maxP=Math.max(...D.vals.map(v=>Math.ceil(v/key)),o.rows||0,5);
  const H=top+maxP*ph+46,W=cols*cw+10;let b=`<rect x="0" y="0" width="${W}" height="${H}" rx="14" class="gbg"/>`+T(W/2,22,D.S.title,'gtt');
  D.kinds.forEach((k,i)=>{const cx=8+i*cw+cw/2,v=o.build?o.build[i]:D.vals[i],whole=Math.floor(v/key),half=v%key?1:0;
    b+=`<path d="M${8+i*cw+4} ${top+maxP*ph+4} H${8+(i+1)*cw-4}" class="gax"/>`;
    for(let j=0;j<whole;j++)b+=E(cx,top+maxP*ph-j*ph-ph/2+2,k.e,22);
    if(half){const y=top+maxP*ph-whole*ph-ph/2+2;b+=`<clipPath id="hc${i}${o.id||''}"><rect x="${cx-14}" y="${y-14}" width="14" height="28"/></clipPath><g clip-path="url(#hc${i}${o.id||''})">${E(cx,y,k.e,22)}</g>`}
    if(o.build)b+=Array.from({length:maxP},(_,j)=>`<rect x="${8+i*cw+14}" y="${top+maxP*ph-(j+1)*ph+2}" width="${cw-28}" height="${ph-4}" rx="6" class="slot"/>`).join('')+Array.from({length:maxP},(_,j)=>`<rect x="${8+i*cw+2}" y="${top+maxP*ph-(j+1)*ph}" width="${cw-4}" height="${ph}" class="hit" data-c="${i}" data-v="${(j+1)*key}"/>`).join('');
    b+=T(cx,top+maxP*ph+24,k.w,'gl');});
  if(key>1)b+=T(W/2,H-6,`Key: each picture means ${key}`,'gk');
  const label=`Picture graph: ${D.S.title}. `+D.kinds.map((k,i)=>`${k.w}: ${o.build?o.build[i]:D.vals[i]}`).join(', ')+(key>1?`. Each picture means ${key}.`:'');
  return svg(`0 0 ${W} ${H}`,b,label)}

/* A bar graph. step: what each grid line counts by. vals2: a second group (a double bar graph). build: current bar heights. */
function barSvg(D,o={}){const step=o.step||1,max=o.max||Math.max(step*5,Math.ceil(Math.max(...D.vals,...(o.vals2||[]))/step)*step),
  n=D.kinds.length,left=40,top=34,ch=o.h||190,cw=o.vals2?96:78,W=left+n*cw+10,H=top+ch+(o.vals2?68:48);
  const y=v=>top+ch-v/max*ch;let b=`<rect x="0" y="0" width="${W}" height="${H}" rx="14" class="gbg"/>`+T(W/2,22,D.S.title,'gtt');
  for(let v=0;v<=max;v+=step){b+=`<path d="M${left} ${y(v)} H${W-6}" class="${v?'ggr':'gax'}"/>`+T(left-6,y(v)+5,String(v),'gn','end')}
  D.kinds.forEach((k,i)=>{const x0=left+i*cw+10,bw=o.vals2?(cw-24)/2:cw-20,cx=left+i*cw+cw/2;
    const v1=o.build?o.build[i]:D.vals[i];
    if(v1>0)b+=`<rect x="${x0}" y="${y(v1)}" width="${bw}" height="${y(0)-y(v1)}" class="gbar b${i}${o.vals2?' ga':''}" rx="3"/>`;
    if(o.vals2&&o.vals2[i]>0)b+=`<rect x="${x0+bw+4}" y="${y(o.vals2[i])}" width="${bw}" height="${y(0)-y(o.vals2[i])}" class="gbar gb" rx="3"/>`;
    if(o.build)for(let v=step;v<=max;v+=step)b+=`<rect x="${left+i*cw+2}" y="${y(v)-ch/max*step/2}" width="${cw-4}" height="${ch/max*step}" class="hit" data-c="${i}" data-v="${v}"/>`;
    b+=E(cx,top+ch+16,k.e,18)+T(cx,top+ch+40,k.w,'gl')});
  if(o.vals2){const g=D.S.groups;b+=`<rect x="${left}" y="${H-18}" width="14" height="12" class="gbar ga"/>`+T(left+18,H-8,g[0],'gk','start')+
    `<rect x="${left+120}" y="${H-18}" width="14" height="12" class="gbar gb"/>`+T(left+138,H-8,g[1],'gk','start')}
  const label=`Bar graph: ${D.S.title}, counting by ${step}s. `+D.kinds.map((k,i)=>o.vals2?`${k.w}: ${D.S.groups[0]} = ${D.vals[i]}, ${D.S.groups[1]} = ${o.vals2[i]}`:`${k.w}: ${o.build?o.build[i]:D.vals[i]}`).join('; ');
  return svg(`0 0 ${W} ${H}`,b,label)}

/* A tally chart (a table): kind, tally marks */
function tallyTable(D){return`<table class="tchart"><caption>${esc(D.S.title)}</caption><tr><th scope="col">Kind</th><th scope="col">Tally</th></tr>${D.kinds.map((k,i)=>
  `<tr><th scope="row"><span class="emo" aria-hidden="true">${k.e}</span> ${esc(k.w)}</th><td>${tallySvg(D.vals[i],{h:26})}</td></tr>`).join('')}</table>`}

/* A bag of marbles: counts per colour */
const MCOL={red:'#e8412c',blue:'#1f6fc0',yellow:'#ffcf3d',green:'#2f8a3d'};
function bagSvg(c,label){const all=[];for(const[k,n]of Object.entries(c))for(let i=0;i<n;i++)all.push(k);
  const pos=[[34,64],[54,60],[74,64],[44,80],[64,80],[84,78],[30,94],[50,96],[70,96],[90,92],[40,108],[60,110],[80,108]];
  const order=all.slice().sort((a,b)=>a<b?-1:1);
  const body=`<path d="M26 40 Q10 70 18 104 Q26 126 60 126 Q94 126 102 104 Q110 70 94 40Z" class="bag"/><path d="M26 40 Q60 28 94 40" class="bagtop"/><path d="M40 36 Q60 18 80 36" class="bagtie"/>`+
    order.map((k,i)=>`<circle cx="${pos[i][0]}" cy="${pos[i][1]}" r="9" fill="${MCOL[k]}" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/><circle cx="${pos[i][0]-3}" cy="${pos[i][1]-3}" r="2.4" fill="#fff" opacity=".6"/>`).join('');
  return svg('0 0 120 134',body,label||('A bag with '+Object.entries(c).filter(([,n])=>n).map(([k,n])=>`${n} ${k}`).join(' and ')+' marble'+(all.length===1?'':'s')))}

/* A spinner with equal parts, coloured in order */
function spinSvg(parts,label,turn){const n=parts.length,R=56,c=64;let b='';
  parts.forEach((k,i)=>{const a0=-Math.PI/2+i*2*Math.PI/n,a1=a0+2*Math.PI/n;
    b+=n===1?`<circle cx="${c}" cy="${c}" r="${R}" fill="${MCOL[k]}"/>`:`<path d="M${c} ${c} L${c+R*Math.cos(a0)} ${c+R*Math.sin(a0)} A${R} ${R} 0 0 1 ${c+R*Math.cos(a1)} ${c+R*Math.sin(a1)}Z" fill="${MCOL[k]}" stroke="#fff" stroke-width="2"/>`});
  b+=`<circle cx="${c}" cy="${c}" r="${R}" fill="none" class="spedge"/>`;
  const a=turn==null?-60:turn;b+=`<g class="needle" style="transform-origin:${c}px ${c}px;transform:rotate(${a}deg)"><path d="M${c} ${c-44} L${c+6} ${c} L${c-6} ${c}Z" fill="#1d1f24"/></g><circle cx="${c}" cy="${c}" r="7" fill="#1d1f24"/>`;
  const cnt={};parts.forEach(k=>cnt[k]=(cnt[k]||0)+1);
  return svg('0 0 128 128',b,label||(`A spinner with ${n} equal parts: `+Object.entries(cnt).map(([k,v])=>`${v} ${k}`).join(', ')))}

/* A line graph: a plant's height on days 0, 2, 4 … 14. pts: heights (cm). hide: the index left out (to plot). */
function lineSvg(pts,o={}){const ext=o.ext?1:0,days=Array.from({length:pts.length+ext},(_,i)=>i*2),max=o.max||Math.ceil((Math.max(...pts)+2)/10)*10,
  left=44,top=34,ch=260,cw=Math.max(300,days.length*42),W=left+cw+16,H=top+ch+52,dl=days[days.length-1];
  const x=d=>left+d/dl*cw,y=v=>top+ch-v/max*ch;
  let b=`<rect x="0" y="0" width="${W}" height="${H}" rx="14" class="gbg"/>`+T(W/2,22,o.title||'How tall the sunflower grew','gtt');
  for(let v=0;v<=max;v+=2)b+=`<path d="M${left} ${y(v)} H${left+cw}" class="${v?v%10?'ggr gfine':'ggr':'gax'}"/>`+(v%10?'':T(left-6,y(v)+5,String(v),'gn','end'));
  days.forEach(d=>{b+=`<path d="M${x(d)} ${top} V${top+ch}" class="ggr gv"/>`+T(x(d),top+ch+20,String(d),'gn')});
  b+=T(left+cw/2,H-8,'Day','gk')+`<text class="gk" text-anchor="middle" transform="translate(12 ${top+ch/2}) rotate(-90)">Height (cm)</text>`;
  const shown=pts.map((v,i)=>[i,v]).filter(([i])=>i!==o.hide);
  b+=`<path d="${shown.map(([i,v],j)=>`${j?'L':'M'}${x(days[i])} ${y(v)}`).join(' ')}" class="gline${o.hide!=null?' gdash':''}"/>`;
  if(o.ext&&o.extTo!=null){const n=pts.length-1;b+=`<path d="M${x(days[n])} ${y(pts[n])} L${x(days[n+1])} ${y(o.extTo)}" class="gext"/><circle cx="${x(days[n+1])}" cy="${y(o.extTo)}" r="6" class="gdot gnew"/>`}
  b+=shown.map(([i,v])=>`<circle cx="${x(days[i])}" cy="${y(v)}" r="6" class="gdot"/>`).join('');
  if(o.mark!=null)b+=`<path d="M${x(o.mark)} ${top} V${top+ch}" class="gmark" id="${o.markId||''}"/>`;
  if(o.build){const i=o.hide,d=days[i];for(let v=2;v<=max;v+=2)b+=`<rect x="${x(d)-18}" y="${y(v)-ch/max}" width="36" height="${2*ch/max}" class="hit" data-c="0" data-v="${v}"/>`;
    if(o.build[0])b+=`<circle cx="${x(d)}" cy="${y(o.build[0])}" r="7" class="gdot gnew"/>`}
  const label=`Line graph: ${o.title||'How tall the sunflower grew'}. `+shown.map(([i,v])=>`day ${days[i]}: ${v} cm`).join(', ');
  return svg(`0 0 ${W} ${H}`,b,label)}

/* Shapes for sorting (level 1): colour, shape and size */
const SH={circle:(c,s)=>`<circle cx="30" cy="30" r="${s}" fill="${c}"/>`,square:(c,s)=>`<rect x="${30-s*.9}" y="${30-s*.9}" width="${s*1.8}" height="${s*1.8}" rx="3" fill="${c}"/>`,
  triangle:(c,s)=>`<path d="M30 ${30-s} L${30+s*1.05} ${30+s*.8} L${30-s*1.05} ${30+s*.8}Z" fill="${c}"/>`};
const SCOL={red:'#e8412c',blue:'#1f6fc0',yellow:'#f2b705'};
const shapeSvg=t=>svg('0 0 60 60',SH[t.shape](SCOL[t.col],t.size==='big'?24:13),`a ${t.size} ${t.col} ${t.shape}`);

/* ---------- Things to sort (level 1) ---------- */
/* Floats or sinks: the same answers as the Sink or Float room */
const FLOATS=[{e:'🍎',w:'apple'},{e:'🦆',w:'rubber duck'},{e:'🍃',w:'leaf'},{e:'⚽',w:'ball'},{e:'🍋',w:'lemon'},{e:'🧽',w:'sponge'}];
const SINKS=[{e:'🔑',w:'key'},{e:'🔩',w:'bolt'},{e:'🥄',w:'metal spoon'},{e:'⚓',w:'anchor'},{e:'🔔',w:'bell'},{e:'💍',w:'ring'}];
const LIVING=[{e:'🐶',w:'dog'},{e:'🌳',w:'tree'},{e:'🐟',w:'fish'},{e:'🐝',w:'bee'},{e:'🌻',w:'sunflower'},{e:'🐸',w:'frog'}];
const NONLIVING=[{e:'🚗',w:'car'},{e:'✏️',w:'pencil'},{e:'🧸',w:'teddy bear'},{e:'⏰',w:'clock'},{e:'👟',w:'shoe'},{e:'🎈',w:'balloon'}];
/* A sorting rule: name, the groups' names, and a maker of things for each group */
const RULES={
 colour:{name:'By colour',say:'By colour',groups:()=>{const[a,b]=shuffle(Object.keys(SCOL)).slice(0,2);return[{w:cap(a),f:t=>t.col===a},{w:cap(b),f:t=>t.col===b}]},shapes:true},
 shape:{name:'By shape',say:'By shape',groups:()=>{const[a,b]=shuffle(Object.keys(SH)).slice(0,2);return[{w:cap(a)+'s',f:t=>t.shape===a},{w:cap(b)+'s',f:t=>t.shape===b}]},shapes:true},
 size:{name:'Big or small',say:'Big or small',groups:()=>[{w:'Big',f:t=>t.size==='big'},{w:'Small',f:t=>t.size==='small'}],shapes:true},
 float:{name:'Floats or sinks',say:'Floats or sinks',groups:()=>[{w:'Floats',list:FLOATS},{w:'Sinks',list:SINKS}]},
 living:{name:'Living or not living',say:'Living or not living',groups:()=>[{w:'Living',list:LIVING},{w:'Not living',list:NONLIVING}]}};
/* n things for a group, as {e or shape, w} */
function things(g,n,fixed){if(g.list)return shuffle(g.list).slice(0,n).map(x=>({...x,key:x.w}));
  /* shapes: everything matches the group's rule, and the other two features vary (except `fixed`, kept the same so only one rule fits) */
  const all=[];for(const col of Object.keys(SCOL))for(const shape of Object.keys(SH))for(const size of['big','small']){const t={col,shape,size};if(g.f(t)&&(!fixed||fixed(t)))all.push(t)}
  return shuffle(all).slice(0,n).map(t=>({...t,svg:shapeSvg(t),w:`${t.size} ${t.col} ${t.shape}`,key:`${t.size}-${t.col}-${t.shape}`}))}
const thingPic=t=>t.svg||`<span class="emo">${t.e}</span>`;

/* ---------- Levels and skills ---------- */
const LEVELS=[
 {n:1,name:'Sort it out',grade:'Kindergarten to Grade 1',blurb:'Sort things into groups, find the rule, and count each group.',
  types:['sortrule','sortodd','sortcount'],learn:[
   {id:'sort',e:'🧺',title:'Sort',say:'Sorting means putting things that are the same in some way together. Tap a thing, then tap the group it goes in.',w:'sort'},
   {id:'rule',e:'🔍',title:'The rule',say:'The sorting rule says how things were sorted. These were sorted by colour. They could also be sorted by shape, or by size.',w:'rule'},
   {id:'count',e:'🔢',title:'Count',say:'After sorting, count each group. Now you can see which group has more.',w:'count'}]},
 {n:2,name:'Tallies and picture graphs',grade:'Grade 1 to Grade 2',blurb:'Count with tally marks, then show it with pictures.',
  types:['tallyread','tallymake','pictomost','pictomore','pictobuild'],learn:[
   {id:'tally',e:'✋',title:'Tally marks',say:'A tally mark is a quick line for each thing you count. The fifth line goes across the other four, so you can count by fives. Tap the animals as they come to the pond.',w:'tally'},
   {id:'picto',e:'🖼️',title:'Picture graph',say:'A picture graph shows each thing with a picture. The tallest column has the most. Tap a column to make it match the tally.',w:'picto'},
   {id:'more',e:'⚖️',title:'How many more?',say:'To find how many more, line the columns up and count the extra pictures on the taller one.',w:'more'}]},
 {n:3,name:'Likely or not?',grade:'Grade 1 to Grade 2',blurb:'Impossible, unlikely, likely or certain? Peek in the marble bag.',
  types:['chanceword','chancebag'],learn:[
   {id:'words',e:'💬',title:'Four words',say:'Think about picking a red marble without looking. If there are no red marbles, it is impossible. If there are only a few, it is unlikely. If most are red, it is likely. If they are all red, it is certain. Change the marbles and watch the word change.',w:'bag'},
   {id:'compare',e:'⚖️',title:'Which bag?',say:'Two bags, the same number of marbles. The bag with more red marbles makes red more likely.',w:'bags'}]},
 {n:4,name:'Bar graphs',grade:'Grade 3',blurb:'Read bar graphs, compare the bars, and build one from a tally chart.',
  types:['barread','barmore','bartotal','barbuild'],learn:[
   {id:'read',e:'📊',title:'Read a bar',say:'A bar graph shows each count as a bar. Look across from the top of a bar to the numbers on the side.',w:'barread'},
   {id:'build',e:'🛠️',title:'Build one',say:'Start with a tally chart. Make each bar as tall as its count. Tap the graph to set each bar, or use the arrows.',w:'barbuild'},
   {id:'tell',e:'💬',title:'What it tells you',say:'A graph helps you answer questions. Which is most? How many more? How many in all?',w:'barread'}]},
 {n:5,name:'Counting by 2s, 5s and 10s',grade:'Grade 4',blurb:'When one picture means more than one, and bar graphs that count by 5s.',
  types:['keyread','keyhalf','scaleread','scalebuild'],learn:[
   {id:'key',e:'🔑',title:'The key',say:'When there are lots of things, one picture can stand for more than one. The key tells you how many each picture means. Change the key and watch the graph.',w:'key'},
   {id:'half',e:'🌗',title:'Half a picture',say:'If each picture means two, half a picture means one.',w:'key'},
   {id:'scale',e:'📏',title:'Count by 5s',say:'A bar graph can count by twos, fives or tens up the side. A bar that stops halfway between two lines is halfway between their numbers.',w:'scale'}]},
 {n:6,name:'Double bar graphs',grade:'Grade 5',blurb:'Two groups side by side, and where data comes from.',
  types:['dblread','dblmore','dblwhich','source'],learn:[
   {id:'two',e:'👥',title:'Two groups',say:'A double bar graph puts two groups side by side, so you can compare them. The key tells you which colour is which group.',w:'double'},
   {id:'source',e:'📋',title:'First-hand or second-hand?',say:'First-hand data is data you collect yourself, by counting, measuring or asking. Second-hand data is collected by someone else, like a chart in a book or on a website.',w:'source'}]},
 {n:7,name:'Chance experiments',grade:'Grade 5 to Grade 6',blurb:'What can happen, how likely it is, and what really happens when you spin.',
  types:['space','chancefrac','expfrac','expect'],learn:[
   {id:'space',e:'🗂️',title:'What can happen',say:'List every result that can happen. That list is called the sample space. A coin can land on heads or tails. A number cube can land on 1, 2, 3, 4, 5 or 6. Roll and see if you can find them all.',w:'space'},
   {id:'theory',e:'🧮',title:'Chance as a fraction',say:'If a spinner has eight equal parts and three are blue, the chance of blue is three out of eight. That is the theoretical probability.',w:'spin'},
   {id:'test',e:'🧪',title:'Test it',say:'Spin it lots of times and keep a tally. The results are the experimental probability. With more spins, it usually gets closer to the theoretical probability. Spin and see.',w:'spin'}]},
 {n:8,name:'Line graphs',grade:'Grade 6',blurb:'A sunflower’s height over two weeks: read it, read between the dots, and predict.',
  types:['lineread','linebetween','linefast','linenext','lineplot','linewhich'],learn:[
   {id:'line',e:'📈',title:'A line graph',say:'A line graph shows how something changes over time. Each dot is a measurement. The line joins the dots in order.',w:'line'},
   {id:'between',e:'↔️',title:'In between',say:'The line lets you estimate between measurements. Halfway between two days, the plant was about halfway between the two heights. That is called interpolating.',w:'line'},
   {id:'next',e:'🔮',title:'What comes next?',say:'If the plant keeps growing the same amount, extend the line to predict. That is called extrapolating.',w:'line'},
   {id:'which',e:'🤔',title:'Bar or line?',say:'Use a line graph for something that changes over time, like height or temperature. Use a bar graph to compare separate groups, like favourite fruit.',w:'line'}]}];
const levelOf=n=>LEVELS.find(L=>L.n===n);
/* Skills (what the grown-ups' page names): id → name, level, the Learn card that teaches it, and "is"/"was" for the coach line */
const SKILLS={
 'data.sort.rule':{name:'finding the sorting rule',level:1,card:'rule'},'data.sort.odd':{name:'spotting a thing in the wrong group',level:1,card:'sort'},
 'data.sort.count':{name:'counting each group',level:1,card:'count'},
 'data.tally.read':{name:'reading tally marks',level:2,card:'tally'},'data.tally.make':{name:'writing tally marks',level:2,card:'tally'},
 'data.picto.most':{name:'most and fewest on a picture graph',level:2,card:'picto'},'data.picto.more':{name:'how many more, on a picture graph',level:2,card:'more'},
 'data.picto.build':{name:'making a picture graph',level:2,card:'picto'},
 'data.chance.words':{name:'impossible, unlikely, likely or certain',level:3,card:'words'},'data.chance.bag':{name:'which bag makes it more likely',level:3,card:'compare'},
 'data.bar.read':{name:'reading a bar graph',level:4,card:'read'},'data.bar.more':{name:'how many more, on a bar graph',level:4,card:'tell'},
 'data.bar.total':{name:'how many in all, from a bar graph',level:4,card:'tell'},'data.bar.build':{name:'making a bar graph from a tally chart',level:4,card:'build'},
 'data.key.read':{name:'picture graphs where a picture means more than one',level:5,card:'key'},'data.key.half':{name:'half pictures on a picture graph',level:5,card:'half'},
 'data.scale.read':{name:'bar graphs that count by 2s, 5s or 10s',level:5,card:'scale'},'data.scale.build':{name:'making a bar graph that counts by 2s, 5s or 10s',level:5,card:'scale'},
 'data.double.read':{name:'reading a double bar graph',level:6,card:'two'},'data.double.more':{name:'comparing two groups on a double bar graph',level:6,card:'two'},
 'data.double.which':{name:'finding where two groups differ most',level:6,card:'two'},'data.source':{name:'first-hand and second-hand data',level:6,card:'source'},
 'data.prob.space':{name:'listing everything that can happen',level:7,card:'space'},'data.prob.frac':{name:'chance as a fraction',level:7,card:'theory'},
 'data.prob.exp':{name:'experimental probability',level:7,card:'test'},'data.prob.expect':{name:'how many times to expect a result',level:7,card:'theory'},
 'data.line.read':{name:'reading a line graph',level:8,card:'line'},'data.line.between':{name:'reading between points on a line graph',level:8,card:'between'},
 'data.line.fast':{name:'finding the fastest change on a line graph',level:8,card:'line'},'data.line.next':{name:'predicting from a line graph',level:8,card:'next'},
 'data.line.plot':{name:'plotting a point on a line graph',level:8,card:'line'},'data.line.which':{name:'choosing a bar graph or a line graph',level:8,card:'which'}};
for(const k of Object.values(SKILLS))k.be='was';

/* ---------- Questions ----------
   question({type, avoid}) → {type, skill, topic, key, ask, say, show (html), choices [{id,w,say?,pic?}], ans,
     explain (on screen), explainSay (spoken), build?: {kind:'bar'|'picto'|'point', want:[…], step, …}} */
const LIKE=['Impossible','Unlikely','Likely','Certain'];
/* a third or fewer is unlikely, two thirds or more is likely; in between has no word here (it's just possible) */
const likeWord=(r,t)=>r===0?'Impossible':r===t?'Certain':3*r<=t?'Unlikely':3*r>=2*t?'Likely':null;
/* heights in whole 2 cm steps, read on a grid with a line every 2 cm: grows a little, then fast, then slows */
const PLANTS={start:[2,4],grow:[[1,2,3,4,3,2,1],[1,1,2,4,3,2,1],[1,2,2,3,4,2,1],[1,2,4,3,2,2,1]]};

function question(o={}){const t=o.type;const avoid=o.avoid||[];
 for(let tries=0;tries<20;tries++){const q=make(t);if(!q.choices)q.choices=[];if(!avoid.includes(q.topic)||tries===19){q.type=t;return q}}}
function make(t){
 switch(t){
 /* ----- level 1 ----- */
 case'sortrule':{const rk=pick(Object.keys(RULES)),R=RULES[rk],g=R.groups(),n=rnd(3,4);
   /* shapes: keep one other feature the same in both groups would make two rules fit, so it varies freely, and a check below keeps the rule unique */
   let A,B;for(;;){A=things(g[0],n);B=things(g[1],n);if(!R.shapes||only(rk,A,B))break}
   /* floats-or-sinks things could also look like living-or-not, so those two rules are never offered together */
   const others=shuffle(Object.keys(RULES).filter(k=>k!==rk&&!(!R.shapes&&!RULES[k].shapes))).slice(0,2);
   const choices=shuffle([rk,...others]).map(k=>({id:k,w:RULES[k].name,say:RULES[k].say}));
   return{skill:'data.sort.rule',topic:rk,key:rk+A.map(x=>x.key).join(),ask:'How were these sorted?',say:'How were these sorted?',
     show:groupsHtml([{w:'Group A',items:A},{w:'Group B',items:B}]),choices,ans:rk,
     explain:`The rule is “${RULES[rk].name.toLowerCase()}”: group A is ${g[0].w.toLowerCase()}, and group B is ${g[1].w.toLowerCase()}.`,explainSay:'Look at what is the same in each group.'}}
 case'sortodd':{const rk=pick(Object.keys(RULES)),R=RULES[rk],g=R.groups(),n=rnd(3,4);
   const A=things(g[0],n),B=things(g[1],n),wrong=things(g[1],1).find(x=>!B.some(y=>y.key===x.key))||B.pop();
   const items=shuffle([...A,wrong]);const show=groupsHtml([{w:g[0].w,items,pickable:true},{w:g[1].w,items:B}]);
   return{skill:'data.sort.odd',topic:rk,key:rk+wrong.key,ask:`Which one is in the wrong group?`,say:'Which one is in the wrong group?',show,
     choices:items.map(x=>({id:x.key,w:x.w,pic:thingPic(x)})),ans:wrong.key,pickInShow:true,
     explain:`The ${wrong.w} belongs in ${g[1].w}.`,explainSay:'Look at the names of the groups. That one belongs in the other group.'}}
 case'sortcount':{const rk=pick(Object.keys(RULES)),R=RULES[rk],g=R.groups();const na=rnd(2,6);let nb;do nb=rnd(2,6);while(nb===na);
   const A=things(g[0],na),B=things(g[1],nb),gi=rnd(0,1),ans=[na,nb][gi];
   return{skill:'data.sort.count',topic:rk,key:rk+na+nb+gi,ask:`How many are in the ${g[gi].w} group?`,say:`How many are in this group?`,show:groupsHtml([{w:g[0].w,items:A,lit:gi===0},{w:g[1].w,items:B,lit:gi===1}]),
     choices:nums(ans,[na,nb,ans+1,ans-1],{lo:1}),ans:String(ans),explain:`Touch and count each one in ${g[gi].w}: ${ans}.`,explainSay:'Touch each one as you count.'}}
 /* ----- level 2 ----- */
 case'tallyread':{const n=rnd(3,18);return{skill:'data.tally.read',topic:'t'+Math.floor(n/5),key:'tr'+n,ask:'How many tally marks?',say:'How many do these tally marks show?',
   show:`<div class="tally">${tallySvg(n,{h:46})}</div>`,choices:nums(n,[n+1,n-1,n+5,n-5,n+2],{lo:1}),ans:String(n),
   explain:n<5?`Count each line: ${n}.`:`Count each bundle as 5: ${Array.from({length:Math.floor(n/5)},(_,i)=>(i+1)*5).join(', ')}${n%5?`, then ${n%5} more`:''}. That makes ${n}.`,explainSay:n<5?'Count each line.':'Count each bundle as five, then count on the single lines.'}}
 case'tallymake':{const n=rnd(3,13),opts=[...new Set([n,n+1,n-1,n+5,n-5].filter(v=>v>0))].slice(0,4);
   while(opts.length<3)opts.push(opts[opts.length-1]+2);
   return{skill:'data.tally.make',topic:'m'+Math.floor(n/5),key:'tm'+n,ask:`Which tally marks show ${n}?`,say:'Which tally marks show this number?',show:`<p class="bignum">${n}</p>`,
     choices:shuffle(opts).map(v=>({id:String(v),w:`${v} tally marks`,pic:tallySvg(v,{h:30})})),ans:String(n),
     explain:`${n} is ${Math.floor(n/5)?`${Math.floor(n/5)} bundle${n>=10?'s':''} of five${n%5?` and ${n%5} more`:''}`:`${n} single lines`}.`,explainSay:'Make a bundle for every five, then add single lines.'}}
 case'pictomost':{const D=dataset({hi:8}),most=Math.random()<.6,v=most?Math.max(...D.vals):Math.min(...D.vals),i=D.vals.indexOf(v);
   return{skill:'data.picto.most',topic:D.S.id,key:'pm'+D.S.id+D.vals,ask:most?D.S.most:D.S.fewest,say:most?D.S.most:D.S.fewest,show:pictoSvg(D),
     choices:D.kinds.map(k=>({id:k.id,w:k.w,say:k.w,pic:`<span class="emo">${k.e}</span>`})),ans:D.kinds[i].id,
     explain:`${D.kinds[i].w} has the ${most?'tallest':'shortest'} column: ${v}.`,explainSay:most?'Look for the tallest column.':'Look for the shortest column.'}}
 case'pictomore':{const D=dataset({hi:9}),[i,j]=shuffle([0,1,2,3]).slice(0,2),[a,b]=D.vals[i]>D.vals[j]?[i,j]:[j,i],d=D.vals[a]-D.vals[b];
   return{skill:'data.picto.more',topic:D.S.id,key:'pmo'+D.S.id+a+b+D.vals,ask:howMore(D.S,D.kinds[a],D.kinds[b]),say:howMore(D.S,D.kinds[a],D.kinds[b]),show:pictoSvg(D),
     choices:nums(d,[d+1,d-1,D.vals[a],D.vals[b]],{lo:1}),ans:String(d),explain:`${D.kinds[a].w}: ${D.vals[a]}. ${D.kinds[b].w}: ${D.vals[b]}. ${D.vals[a]} − ${D.vals[b]} = ${d} more.`,
     explainSay:'Line the two columns up, and count the extra pictures on the taller one.'}}
 case'pictobuild':{const D=dataset({hi:6,n:3,distinct:false,lo:1});
   return{skill:'data.picto.build',topic:D.S.id,key:'pb'+D.S.id+D.vals,ask:'Make the picture graph match the tally chart.',say:'Make the picture graph match the tally chart. Tap each column to add pictures.',
     show:tallyTable(D),build:{kind:'picto',D,want:D.vals.slice(),step:1,max:8},ans:'ok',
     explain:'Each column needs one picture for each tally mark: '+D.kinds.map((k,i)=>`${k.w} ${D.vals[i]}`).join(', ')+'.',explainSay:'Count the tally marks for each kind, and give it that many pictures.'}}
 /* ----- level 3 ----- */
 case'chanceword':{const t=rnd(4,10),kind=pick(['Impossible','Unlikely','Likely','Certain']);let r;
   if(kind==='Impossible')r=0;else if(kind==='Certain')r=t;else if(kind==='Unlikely')r=rnd(1,Math.floor(t/3));else r=rnd(Math.ceil(2*t/3),t-1);
   return{skill:'data.chance.words',topic:kind,key:'cw'+r+'/'+t,ask:'Without looking, you pick one marble. Picking a red marble is…',say:'Without looking, you pick one marble. Picking a red marble is impossible, unlikely, likely, or certain?',
     show:`<div class="bagbox">${bagSvg({red:r,blue:t-r})}</div>`,choices:wordCh(LIKE),ans:kind,
     explain:`There ${r===1?'is':'are'} ${r} red out of ${t}. `+({Impossible:'No red at all, so it can’t happen.',Unlikely:'Only a few are red.',Likely:'Nearly all of them are red.',Certain:'They are all red, so it will happen.'})[kind],
     explainSay:({Impossible:'There are no red marbles, so it cannot happen.',Unlikely:'Only a few of the marbles are red.',Likely:'Nearly all of the marbles are red.',Certain:'All of the marbles are red, so it will happen.'})[kind]}}
 case'chancebag':{const t=rnd(5,10);let a=rnd(1,t-1),b;do b=rnd(1,t-1);while(Math.abs(a-b)<2);const col=pick(['red','blue']);
   const c1={red:col==='red'?a:t-a,blue:col==='red'?t-a:a},c2={red:col==='red'?b:t-b,blue:col==='red'?t-b:b},ans=a>b?'A':'B';
   return{skill:'data.chance.bag',topic:'bag'+col,key:'cb'+a+b+t,ask:`Which bag makes picking ${col} more likely?`,say:`Which bag makes picking ${col} more likely?`,
     show:`<div class="bags"><figure>${bagSvg(c1)}<figcaption>Bag A</figcaption></figure><figure>${bagSvg(c2)}<figcaption>Bag B</figcaption></figure></div>`,
     choices:[{id:'A',w:'Bag A',say:'Bag A'},{id:'B',w:'Bag B',say:'Bag B'}],ans,
     explain:`Both bags have ${t} marbles. Bag ${ans} has more ${col}: ${Math.max(a,b)} instead of ${Math.min(a,b)}.`,explainSay:`Both bags have the same number of marbles. Pick the one with more ${col} marbles.`}}
 /* ----- level 4 ----- */
 case'barread':{const D=dataset({hi:10}),i=rnd(0,3),v=D.vals[i];
   return{skill:'data.bar.read',topic:D.S.id,key:'br'+D.S.id+i+D.vals,ask:howMany(D.S,D.kinds[i]),say:howMany(D.S,D.kinds[i]),show:barSvg(D,{max:10}),
     choices:nums(v,[v+1,v-1,...D.vals],{lo:0}),ans:String(v),explain:`The ${D.kinds[i].w} bar stops at ${v}.`,explainSay:'Look across from the top of the bar to the numbers on the side.'}}
 case'barmore':{const D=dataset({hi:10}),[i,j]=shuffle([0,1,2,3]).slice(0,2),[a,b]=D.vals[i]>D.vals[j]?[i,j]:[j,i],d=D.vals[a]-D.vals[b];
   return{skill:'data.bar.more',topic:D.S.id,key:'bm'+D.S.id+a+b+D.vals,ask:howMore(D.S,D.kinds[a],D.kinds[b]),say:howMore(D.S,D.kinds[a],D.kinds[b]),show:barSvg(D,{max:10}),
     choices:nums(d,[d+1,d-1,D.vals[a],D.vals[a]+D.vals[b]],{lo:1}),ans:String(d),explain:`${D.vals[a]} − ${D.vals[b]} = ${d}.`,explainSay:'Find both bars, then take the shorter one away from the taller one.'}}
 case'bartotal':{const D=dataset({hi:9,n:3});const s=D.vals.reduce((x,y)=>x+y,0);
   return{skill:'data.bar.total',topic:D.S.id,key:'bt'+D.S.id+D.vals,ask:howAll(D.S),say:howAll(D.S),show:barSvg(D,{max:10}),
     choices:nums(s,[s+1,s-1,s+2,s-2,s+10],{lo:1}),ans:String(s),explain:`${D.vals.join(' + ')} = ${s}.`,explainSay:'Read every bar, then add them all up.'}}
 case'barbuild':{const D=dataset({hi:8,n:3,distinct:false,lo:1});
   return{skill:'data.bar.build',topic:D.S.id,key:'bb'+D.S.id+D.vals,ask:'Make the bar graph match the tally chart.',say:'Make the bar graph match the tally chart. Tap the graph to set each bar.',
     show:tallyTable(D),build:{kind:'bar',D,want:D.vals.slice(),step:1,max:10},ans:'ok',
     explain:'Each bar stops at its count: '+D.kinds.map((k,i)=>`${k.w} ${D.vals[i]}`).join(', ')+'.',explainSay:'Count the tally marks for each kind, and make its bar stop at that number.'}}
 /* ----- level 5 ----- */
 case'keyread':{const key=pick([2,5,10]),D=dataset({set:pick(BIGSETS),hi:7,n:4});D.vals=D.vals.map(v=>v*key);const i=rnd(0,3),v=D.vals[i];
   return{skill:'data.key.read',topic:'k'+key,key:'kr'+key+D.vals+i,ask:howMany(D.S,D.kinds[i]),say:`Each picture means ${key}. ${howMany(D.S,D.kinds[i])}`,show:pictoSvg(D,{key}),
     choices:nums(v,[v/key,v+key,v-key,v+2*key],{lo:1,step:key}),ans:String(v),explain:`There are ${v/key} pictures, and each one means ${key}. Count by ${key}s: ${v}.`,explainSay:`Count the pictures by ${key}s.`}}
 case'keyhalf':{const key=pick([2,2,10]),D=dataset({set:pick(BIGSETS),hi:6,n:4});const i=rnd(0,3);D.vals=D.vals.map((v,j)=>v*key+(j===i?key/2:0));const v=D.vals[i];
   return{skill:'data.key.half',topic:'h'+key,key:'kh'+key+D.vals+i,ask:howMany(D.S,D.kinds[i]),say:`Each picture means ${key}. ${howMany(D.S,D.kinds[i])}`,show:pictoSvg(D,{key}),
     choices:nums(v,[v-key/2,v+key/2,(v-key/2)/key+1,v+key],{lo:1}),ans:String(v),
     explain:`${(v-key/2)/key} whole pictures make ${v-key/2}, and the half picture means ${key/2} more: ${v}.`,explainSay:`Count the whole pictures by ${key}s. The half picture means half of ${key}.`}}
 case'scaleread':{const step=pick([2,5,10]),D=dataset({set:pick(BIGSETS),lo:1,hi:8});const half=step!==5&&Math.random()<.5;
   D.vals=D.vals.map(v=>v*step);const i=rnd(0,3);if(half)D.vals[i]-=step/2;const v=D.vals[i];
   return{skill:'data.scale.read',topic:'s'+step+(half?'h':''),key:'sr'+step+D.vals+i,ask:howMany(D.S,D.kinds[i]),say:`This graph counts by ${step}s. ${howMany(D.S,D.kinds[i])}`,show:barSvg(D,{step,max:step*8}),
     choices:nums(v,[v+step,v-step,Math.round(v/step),half?v+step/2:v+2*step],{lo:1,step:half?step/2:step}),ans:String(v),
     explain:half?`The bar stops halfway between ${v-step/2} and ${v+step/2}, so it is ${v}.`:`The bar stops on the ${v} line.`,explainSay:half?'The bar stops halfway between two lines, so it is halfway between their numbers.':'Look across from the top of the bar.'}}
 case'scalebuild':{const step=pick([2,5,10]),D=dataset({set:pick(BIGSETS),n:3,distinct:false,lo:1,hi:8});D.vals=D.vals.map(v=>v*step);
   return{skill:'data.scale.build',topic:'b'+step,key:'sb'+step+D.vals,ask:`Make the bar graph match the table. It counts by ${step}s.`,say:`Make the bar graph match the table. It counts by ${step}s.`,
     show:`<table class="tchart"><caption>${esc(D.S.title)}</caption><tr><th scope="col">Kind</th><th scope="col">How many</th></tr>${D.kinds.map((k,i)=>`<tr><th scope="row"><span class="emo" aria-hidden="true">${k.e}</span> ${esc(k.w)}</th><td class="num">${D.vals[i]}</td></tr>`).join('')}</table>`,
     build:{kind:'bar',D,want:D.vals.slice(),step,max:step*8},ans:'ok',
     explain:`Count up the side by ${step}s to each number: `+D.kinds.map((k,i)=>`${k.w} ${D.vals[i]}`).join(', ')+'.',explainSay:`Count up the side by ${step}s, and stop each bar at its number.`}}
 /* ----- level 6 ----- */
 case'dblread':{const D=dataset({hi:10}),v2=distinct(4,1,hiFor(D.S,10)),i=rnd(0,3),g=rnd(0,1),v=[D.vals,v2][g][i],gn=D.S.groups[g];
   return{skill:'data.double.read',topic:D.S.id,key:'dr'+D.vals+v2+i+g,ask:howGroup(D.S,gn,D.kinds[i]),say:howGroup(D.S,gn,D.kinds[i]),show:barSvg(D,{vals2:v2,max:10}),
     choices:nums(v,[D.vals[i],v2[i],v+1,v-1],{lo:0}),ans:String(v),explain:`Use the key: ${gn} is the ${g?'second':'first'} bar in each pair. For ${D.kinds[i].w} it stops at ${v}.`,
     explainSay:'Use the key to find the right colour, then read the top of that bar.'}}
 case'dblmore':{let D,v2,cand;for(;;){D=dataset({hi:10});v2=distinct(4,1,hiFor(D.S,10));cand=D.kinds.map((k,i)=>i).filter(i=>D.vals[i]!==v2[i]);if(cand.length)break}
   const i=pick(cand),d=Math.abs(D.vals[i]-v2[i]),more=D.vals[i]>v2[i]?0:1,g=D.S.groups;
   return{skill:'data.double.more',topic:D.S.id,key:'dm'+D.vals+v2+i,ask:howDiff(D.S,D.kinds[i],g[more],g[1-more]),say:howDiff(D.S,D.kinds[i],g[more],g[1-more]),
     show:barSvg(D,{vals2:v2,max:10}),choices:nums(d,[d+1,d-1,D.vals[i],v2[i]],{lo:1}),ans:String(d),
     explain:`${D.kinds[i].w}: ${g[0]} ${D.vals[i]}, ${g[1]} ${v2[i]}. The difference is ${d}.`,explainSay:'Read both bars in the pair, then find the difference.'}}
 case'dblwhich':{let D,v2,diff;for(;;){D=dataset({hi:10});v2=distinct(4,1,hiFor(D.S,10));diff=D.vals.map((v,i)=>Math.abs(v-v2[i]));const m=Math.max(...diff);if(diff.filter(x=>x===m).length===1)break}
   const i=diff.indexOf(Math.max(...diff)),g=D.S.groups;
   return{skill:'data.double.which',topic:D.S.id,key:'dw'+D.vals+v2,ask:`Where are ${g[0]} and ${g[1]} the most different?`,say:`Where are ${g[0]} and ${g[1]} the most different?`,
     show:barSvg(D,{vals2:v2,max:10}),choices:D.kinds.map(k=>({id:k.id,w:k.w,say:k.w,pic:`<span class="emo">${k.e}</span>`})),ans:D.kinds[i].id,
     explain:`${D.kinds[i].w} has the biggest gap between its two bars: ${D.vals[i]} and ${v2[i]}.`,explainSay:'Look for the pair of bars with the biggest gap between them.'}}
 case'source':{const S=pick(SOURCES);
   return{skill:'data.source',topic:S.first?'first':'second',key:'so'+S.t,ask:S.t,say:S.t+' First-hand data, or second-hand data?',show:`<p class="scene"><span class="emo" aria-hidden="true">${S.e}</span></p>`,
     choices:wordCh(['First-hand data','Second-hand data']),ans:S.first?'First-hand data':'Second-hand data',explain:S.why,explainSay:S.why}}
 /* ----- level 7 ----- */
 case'space':{const S=pick(SPACES);
   return{skill:'data.prob.space',topic:S.id,key:'sp'+S.id,ask:S.ask,say:S.ask,show:`<p class="scene"><span class="emo" aria-hidden="true">${S.e}</span></p>`,
     choices:nums(S.ans,S.near,{lo:1}),ans:String(S.ans),explain:S.why,explainSay:S.whySay||S.why}}
 case'chancefrac':{const n=pick([4,5,6,8,10]),col=pick(['blue','red','yellow']);let k=rnd(1,n-1);
   const others=['red','blue','yellow','green'].filter(c=>c!==col);const parts=shuffle([...Array(k).fill(col),...Array.from({length:n-k},(_,i)=>others[i%2])]);
   const opt=new Set([`${k} out of ${n}`]),same=x=>{const[a,b]=x.split(' out of ').map(Number);return a*n===k*b};
   for(const s of shuffle([`${n-k} out of ${n}`,`1 out of ${n}`,`${k} out of ${n-k}`,`${k} out of ${n+1}`,`1 out of ${k}`,`${k+1} out of ${n}`]))if(opt.size<4&&!same(s))opt.add(s);
   return{skill:'data.prob.frac',topic:'n'+n,key:'cf'+parts.join(),ask:`What is the chance of landing on ${col}?`,say:`What is the chance of landing on ${col}?`,show:`<div class="spinbox">${spinSvg(parts)}</div>`,
     choices:shuffle([...opt]).map(s=>({id:s,w:s})),ans:`${k} out of ${n}`,explain:`${k} of the ${n} equal parts are ${col}, so the chance is ${k} out of ${n}.`,explainSay:`Count the ${col} parts, and count all the equal parts.`}}
 case'expfrac':{const trials=pick([10,20,25,50]),col=pick(['red','blue']),hits=rnd(Math.round(trials*.2),Math.round(trials*.7));
   const opt=new Set([`${hits} out of ${trials}`]),same=x=>{const[a,b]=x.split(' out of ').map(Number);return a*trials===hits*b};
   for(const s of shuffle([`${trials-hits} out of ${trials}`,`${hits} out of ${trials-hits}`,`1 out of ${trials}`,`${hits} out of 100`,`${hits+1} out of ${trials}`]))if(opt.size<4&&!same(s))opt.add(s);
   return{skill:'data.prob.exp',topic:'t'+trials,key:'ef'+trials+hits+col,ask:`Maya spun a spinner ${trials} times. It landed on ${col} ${hits} times. What is the experimental probability of ${col}?`,
     say:`Maya spun a spinner and kept a tally. What is the experimental probability of ${col}?`,show:`<table class="tchart"><caption>Maya's spins</caption><tr><th scope="col">Colour</th><th scope="col">Times</th></tr><tr><th scope="row">${cap(col)}</th><td class="num">${hits}</td></tr><tr><th scope="row">Other colours</th><td class="num">${trials-hits}</td></tr><tr><th scope="row">All spins</th><td class="num">${trials}</td></tr></table>`,
     choices:shuffle([...opt]).map(s=>({id:s,w:s})),ans:`${hits} out of ${trials}`,explain:`Experimental probability is what really happened: ${hits} ${col} out of ${trials} spins.`,explainSay:'Experimental probability is what really happened: the times it landed on the colour, out of all the spins.'}}
 case'expect':{const n=pick([2,4,5,10]),k=rnd(1,n-1),trials=pick([20,40,60,100].filter(x=>x%n===0)),ans=trials/n*k,col=pick(['blue','red']);
   const others=['yellow','green'];const parts=shuffle([...Array(k).fill(col),...Array.from({length:n-k},(_,i)=>others[i%2])]);
   return{skill:'data.prob.expect',topic:'e'+n,key:'ex'+parts.join()+trials,ask:`You spin this spinner ${trials} times. About how many times should you expect ${col}?`,say:`You spin this spinner lots of times. About how many times should you expect ${col}?`,
     show:`<div class="spinbox">${spinSvg(parts)}</div><p class="bignum small">${trials} spins</p>`,choices:nums(ans,[ans+trials/n,ans-trials/n,k,trials-ans,trials/2],{lo:1}),ans:String(ans),
     explain:`The chance of ${col} is ${k} out of ${n}. ${trials} ÷ ${n} = ${trials/n}, and ${trials/n} × ${k} = ${ans}.`,explainSay:`Find the chance of ${col}, then take that part of all the spins.`}}
 /* ----- level 8 ----- */
 case'lineread':{const P=plant(),i=rnd(1,P.length-1);
   return{skill:'data.line.read',topic:'r',key:'lr'+P+i,ask:`How tall was the sunflower on day ${i*2}?`,say:'How tall was the sunflower on this day?',show:lineSvg(P,{mark:i*2}),
     choices:nums(P[i],[P[i]+2,P[i]-2,P[i-1],P[i]+4],{lo:1,step:2}),ans:String(P[i]),explain:`On day ${i*2} the dot is at ${P[i]} cm. Each line on the side is 2 cm.`,explainSay:'Find the day along the bottom, go up to the dot, then across to the side.'}}
 case'linebetween':{let P,i;for(;;){P=plant();i=rnd(0,P.length-2);const g=P[i+1]-P[i];if(g>=4&&g%4===0)break}const v=(P[i]+P[i+1])/2,d=i*2+1;
   return{skill:'data.line.between',topic:'b',key:'lb'+P+i,ask:`About how tall was it on day ${d}, between the measurements?`,say:'About how tall was it on this day, between two measurements?',show:lineSvg(P,{mark:d}),
     choices:nums(v,[P[i],P[i+1],v+4,v-4],{lo:1,step:2}),ans:String(v),explain:`Day ${d} is halfway between day ${d-1} (${P[i]} cm) and day ${d+1} (${P[i+1]} cm), so about ${v} cm.`,explainSay:'Halfway between two days, it was about halfway between the two heights.'}}
 case'linefast':{let P,g;for(;;){P=plant();g=P.slice(1).map((v,i)=>v-P[i]);const m=Math.max(...g);if(g.filter(x=>x===m).length===1)break}const i=g.indexOf(Math.max(...g));
   const opts=shuffle([...new Set([i,...shuffle(g.map((_,j)=>j).filter(j=>j!==i)).slice(0,3)])]);
   return{skill:'data.line.fast',topic:'f',key:'lf'+P,ask:'When did the sunflower grow the fastest?',say:'When did the sunflower grow the fastest?',show:lineSvg(P),
     choices:opts.map(j=>({id:String(j),w:`Day ${j*2} to day ${j*2+2}`})),ans:String(i),explain:`From day ${i*2} to day ${i*2+2} it grew ${g[i]} cm, more than any other two days. That part of the line is the steepest.`,explainSay:'Look for the steepest part of the line.'}}
 case'linenext':{const st=pick([2,4]),gr=pick([2,4,6]),P=Array.from({length:6},(_,i)=>st+i*gr),ans=P[5]+gr;
   return{skill:'data.line.next',topic:'n'+gr,key:'ln'+st+gr,ask:'It keeps growing the same amount. About how tall will it be on day 12?',say:'It keeps growing the same amount. About how tall will it be at the next measurement?',
     show:lineSvg(P,{ext:1,max:Math.ceil((ans+2)/10)*10}),choices:nums(ans,[ans+gr,ans-gr,P[5]+2,ans+2*gr],{lo:1,step:2}),ans:String(ans),explain:`It grows ${gr} cm every 2 days. ${P[5]} + ${gr} = ${ans} cm.`,explainSay:'Find how much it grows each time, and add that on.'}}
 case'lineplot':{const P=plant(),i=rnd(1,P.length-1);
   return{skill:'data.line.plot',topic:'p',key:'lp'+P+i,ask:`On day ${i*2} the sunflower was ${P[i]} cm tall. Put the dot there.`,say:'Put the dot at the right height for this day.',show:'',
     build:{kind:'point',P,i,want:[P[i]],start:[P[i-1]],step:2,max:Math.ceil((Math.max(...P)+2)/10)*10},ans:'ok',explain:`Go up from day ${i*2} to ${P[i]} on the side. Each line is 2 cm.`,explainSay:'Go up from the day to the height on the side.'}}
 case'linewhich':{const S=pick(WHICH);
   return{skill:'data.line.which',topic:S.line?'line':'bar',key:'lw'+S.t,ask:S.t,say:S.t+' A bar graph, or a line graph?',show:`<p class="scene"><span class="emo" aria-hidden="true">${S.e}</span></p>`,
     choices:wordCh(['A bar graph','A line graph']),ans:S.line?'A line graph':'A bar graph',explain:S.line?'It changes over time, so a line graph shows it best.':'These are separate groups to compare, so a bar graph shows it best.',
     explainSay:S.line?'It changes over time, so a line graph shows it best.':'These are separate groups to compare, so a bar graph shows it best.'}}
 }
 throw new Error('Graph Lab: no question type '+t)}

/* shapes sorted by rk: the other features must not also split the two groups (or the rule wouldn't be the only one) */
function only(rk,A,B){const own=({colour:'col',shape:'shape',size:'size'})[rk];for(const f of['col','shape','size']){if(f===own)continue;
  const a=new Set(A.map(x=>x[f])),b=new Set(B.map(x=>x[f]));if(a.size===1&&b.size===1&&[...a][0]!==[...b][0])return false}return true}
function groupsHtml(gs){return`<div class="groups2">${gs.map(g=>`<div class="sgroup${g.lit?' lit':''}"><b>${esc(g.w)}</b><div class="sitems">${g.items.map(x=>
  g.pickable?`<button class="sthing" data-v="${esc(x.key)}" aria-label="${esc(x.w)}">${thingPic(x)}</button>`:`<span class="sthing" role="img" aria-label="${esc(x.w)}">${thingPic(x)}</span>`).join('')}</div></div>`).join('')}</div>`}
/* a sunflower's height (cm) on days 0, 2, … 14: grows a little, then fast, then slows */
function plant(){const g=pick(PLANTS.grow);let h=pick(PLANTS.start);const P=[h];for(const x of g.slice(0,7)){h+=2*Math.max(1,x+rnd(-1,1));P.push(h)}return P}

const SOURCES=[
 {t:'You count the birds at your feeder for a week.',e:'🐦',first:true,why:'You collected it yourself, so it is first-hand data.'},
 {t:'You measure your sunflower every two days.',e:'🌻',first:true,why:'You collected it yourself, so it is first-hand data.'},
 {t:'You ask your class to vote for their favourite fruit.',e:'🗳️',first:true,why:'You collected it yourself, so it is first-hand data.'},
 {t:'You test which things float in a tub of water.',e:'🛁',first:true,why:'You collected it yourself, so it is first-hand data.'},
 {t:'You read a chart of last year’s snowfall on a weather website.',e:'🌨️',first:false,why:'Someone else collected it, so it is second-hand data.'},
 {t:'You find a table of animal speeds in a library book.',e:'📚',first:false,why:'Someone else collected it, so it is second-hand data.'},
 {t:'Your teacher shows a graph of how many people live in each province.',e:'🍁',first:false,why:'Someone else collected it, so it is second-hand data.'},
 {t:'You look up the hockey scores in the newspaper.',e:'🏒',first:false,why:'Someone else collected it, so it is second-hand data.'}];
/* one event at a time: Saskatchewan's Grade 6 (SP6.2) lists the sample space of one event; two events at once come in Grade 7 */
const SPACES=[
 {id:'die',e:'🎲',ask:'You roll one number cube with 1 to 6. How many different results can happen?',ans:6,near:[5,12,1],why:'It can land on 1, 2, 3, 4, 5 or 6: 6 results.'},
 {id:'coin',e:'🙂',ask:'You flip one coin. How many different results can happen?',ans:2,near:[1,3,4],why:'Heads or tails: 2 results.'},
 {id:'spin4',e:'🎡',ask:'A spinner has four equal parts: red, blue, yellow and green. How many different results can happen?',ans:4,near:[1,3,8],why:'Red, blue, yellow or green: 4 results.'},
 {id:'spin3',e:'🎡',ask:'A spinner has six equal parts: three red, two blue and one yellow. How many different colours can it land on?',ans:3,near:[6,2,1],why:'Six parts, but only three colours: red, blue or yellow.'},
 {id:'letters',e:'🔤',ask:'You pick one letter tile without looking from a bag with the letters of the word MATH. How many different results can happen?',ans:4,near:[1,3,26],why:'M, A, T or H: 4 results.'},
 {id:'cards',e:'🃏',ask:'You pick one card without looking from cards numbered 1 to 10. How many different results can happen?',ans:10,near:[9,1,5],why:'Any number from 1 to 10: 10 results.'},
 {id:'days',e:'📅',ask:'You pick a day of the week without looking. How many different results can happen?',ans:7,near:[5,1,30],why:'Monday to Sunday: 7 results.'},
 {id:'die8',e:'🎲',ask:'You roll one number cube with 1 to 6. How many of the results are even numbers?',ans:3,near:[2,6,4],why:'2, 4 and 6: 3 even results.'}];
/* 🪙 (coin) is Emoji 13: a fallback picture is fine here, the words say it all */
SPACES.forEach(s=>{if(s.e==='🪙')s.e='🤔'});
const WHICH=[
 {t:'You want to show how tall a sunflower grows over a month.',e:'🌻',line:true},{t:'You want to show the temperature every hour of a day.',e:'🌡️',line:true},
 {t:'You want to show how much a puppy weighs each week.',e:'🐶',line:true},{t:'You want to show how many hours of daylight there are each month.',e:'🌅',line:true},
 {t:'You want to compare how many students picked each favourite fruit.',e:'🍎',line:false},{t:'You want to compare how many animals of each kind you saw at the pond.',e:'🐸',line:false},
 {t:'You want to compare how many books each class read.',e:'📚',line:false},{t:'You want to compare how many medals each country won.',e:'🏅',line:false}];

/* Every line the room can say for a question (for voice/lines.js): run each type many times */
function allLines(runs=400){const out=new Set();for(const L of LEVELS)for(const t of L.types)for(let i=0;i<runs;i++){const q=question({type:t});
  out.add(q.say);out.add('Not quite. '+q.explainSay+' Tap Next.');for(const c of q.choices||[])if(c.say)out.add(c.say)}
  for(const L of LEVELS)for(const c of L.learn)out.add(`${c.title}. ${c.say}`);return[...out]}

const API={LEVELS,SKILLS,SETS,levelOf,question,LIKE,likeWord,dataset,distinct,allLines,svg:{tallySvg,pictoSvg,barSvg,bagSvg,spinSvg,lineSvg,shapeSvg,tallyTable},
  plant,RULES,things,groupsHtml,MCOL,esc,cap,rnd,pick,shuffle};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.Graphs=API;
})(typeof window!=='undefined'?window:this);

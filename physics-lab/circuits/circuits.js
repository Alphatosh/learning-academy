/* 💡 Circuits: the models, the levels, the experiments and the Light the Town boards.
   Plain data and plain functions, with no page code, so the same file runs in the browser (window.Circuits) and in Node
   (require('./circuits.js')): physics-lab/tests/circuitkeys.js checks every answer key against these models and every board's wire.

   The model (simple, but true to the physics we teach):
   - solve(plus, minus, parts): one battery, any number of the same kind of bulb, and joins (wires, closed switches, conductors) that
     carry electricity perfectly. It gives each bulb's share of the battery's push, from 0 (off) to 1 (as bright as one bulb alone).
     A gap, an open switch, a missing bulb or an insulator is just not a join. If a join runs from one end of the battery to the
     other with no bulb on the way, that's a short circuit.
   - circuit(s) turns an experiment's picture into parts for solve(); power(bd, wires) does the same for a Light the Town board.
   We only ever show a child bright, dim, very dim and off: no current or voltage numbers.
   Skill IDs: phys.loop (level 1), phys.switch (2), phys.conductors (3), phys.series-parallel (4). */
(function(root){

/* ---------- The solver ----------
   parts: [{a, b, bulb: true}] or [{a, b}] for a join; a and b name the two places it touches.
   → {short, share(part) → 0–1, same(x, y) → are these two places joined?} */
function solve(plus,minus,parts){const up={},find=x=>{if(up[x]===undefined)up[x]=x;while(up[x]!==x)x=up[x]=up[up[x]];return x};
  parts.forEach(p=>{find(p.a);find(p.b);if(!p.bulb)up[find(p.a)]=find(p.b)});
  const P=find(plus),N=find(minus),same=(x,y)=>find(x)===find(y);if(P===N)return{short:true,share:()=>0,same};
  const bulbs=parts.filter(p=>p.bulb).map(p=>[find(p.a),find(p.b)]).filter(([a,b])=>a!==b),ids=[...new Set(bulbs.flat())].filter(x=>x!==P&&x!==N),n=ids.length;
  /* Every join point between bulbs settles where as much electricity flows in as out (all the bulbs are alike). */
  const M=ids.map(()=>Array(n+1).fill(0)),at=x=>ids.indexOf(x);
  bulbs.forEach(([a,b])=>[[a,b],[b,a]].forEach(([x,y])=>{const i=at(x);if(i<0)return;M[i][i]++;if(y===P)M[i][n]++;else if(y!==N)M[i][at(y)]--}));
  const v={[P]:1,[N]:0};
  for(let c=0;c<n;c++){let r=c;for(let i=c;i<n;i++)if(Math.abs(M[i][c])>Math.abs(M[r][c]))r=i;[M[c],M[r]]=[M[r],M[c]];if(Math.abs(M[c][c])<1e-9){M[c].fill(0);M[c][c]=1}
    for(let i=0;i<n;i++)if(i!==c&&M[i][c]){const k=M[i][c]/M[c][c];for(let j=c;j<=n;j++)M[i][j]-=k*M[c][j]}}
  ids.forEach((x,i)=>v[x]=M[i][n]/M[i][i]);
  return{short:false,same,share:p=>{const d=Math.abs((v[find(p.a)]||0)-(v[find(p.b)]||0));return d<1e-6?0:d}}}
/* What a bulb looks like with this share of the push. */
const look=b=>b>.9?'bright':b>.4?'dim':b>0?'very dim':'off';

/* ---------- Conductors and insulators ---------- */
const MATS={copper:{name:'Copper pipe',of:'copper',ok:true,metal:true},clip:{name:'Steel paper clip',of:'steel',ok:true,metal:true},foil:{name:'Kitchen foil',of:'aluminium',ok:true,metal:true},key:{name:'Brass key',of:'brass',ok:true,metal:true},
  ruler:{name:'Plastic ruler',of:'plastic',ok:false},stick:{name:'Wooden stick',of:'wood',ok:false},band:{name:'Rubber band',of:'rubber',ok:false},glass:{name:'Glass rod',of:'glass',ok:false},string:{name:'Cotton string',of:'cotton',ok:false},
  bare:{name:'Bare copper ends',of:'copper',ok:true,metal:true},coated:{name:'Plastic coat left on',of:'plastic',ok:false},
  rail:{name:'Steel rail',of:'steel',ok:true,metal:true},pipe:{name:'Copper pipe',of:'copper',ok:true,metal:true},plank:{name:'Wooden plank',of:'wood',ok:false},tube:{name:'Plastic tube',of:'plastic',ok:false}};
const conducts=id=>MATS[id].ok;

/* ---------- The circuits in the experiments ----------
   s: {rows: [[part…], …], main: [part…], cut, same, nobatt, wiggle}
     The battery is at the bottom. Its left end (+) goes up the left side; each row is one way across to the right side; main is what
     sits between the right side and the battery's other end, so everything goes through it.
     part: 'bulb' | 'out' (the bulb is taken out of its holder) | 'open' | 'closed' (a switch) | 'm:copper' (something from MATS)
     cut: 'left' | 'right' | 'top' (a gap in that wire) | 'missing' (no second wire at all). same: both wires touch the battery's + end.
   → rows[k]: {flow, on (part by part: a bulb's share, or null)}, main: the same, flow: through the battery, bulbs: every bulb's share. */
const joins=p=>p==='closed'||(p.startsWith('m:')&&conducts(p.slice(2)));
function circuit(s){const parts=[],bulbs=[];let n=0;const add=(a,b,bulb)=>{const p={a,b,bulb};parts.push(p);return p};
  const chain=(from,to,list)=>{let x=from;const out=list.map(p=>{const y='n'+(++n);let q=null;if(p==='bulb'){q=add(x,y,true);bulbs.push(q)}else if(joins(p))add(x,y);x=y;return q});add(x,to);return out};
  const cut=s.cut||'',end=s.nobatt?'gone':'-';
  if(cut!=='left')add(s.nobatt?'gone':'+','L');
  const rows=s.rows.map((r,k)=>chain('L',k===0&&cut==='top'?'cutTop':'R',r)),main=chain(cut==='right'||cut==='missing'?'cutR':'R',s.same?'+':end,s.main||[]);
  const m=solve('+','-',parts),val=l=>l.map(q=>q&&m.share(q)),closed=r=>r.every(p=>p==='bulb'||joins(p));
  const R=rows.map((q,k)=>({on:val(q),flow:Math.max(0,...val(q).filter(x=>x!=null))})),Mn={on:val(main)},mainFlow=Math.max(0,...Mn.on.filter(x=>x!=null));
  /* a row with no bulb of its own (just switches) shares what the main part carries */
  const plain=s.rows.map((r,k)=>!r.includes('bulb')&&closed(r));plain.forEach((p,k)=>{if(p)R[k].flow=mainFlow/plain.filter(Boolean).length});
  const flow=R.reduce((a,r)=>a+r.flow,0);Mn.flow=flow;
  return{kind:'circuit',rows:R,main:Mn,flow,bulbs:bulbs.map(q=>m.share(q)),short:m.short,end:2.2,at:t=>({u:Math.min(1,t/2.2)})}}
const change=s=>({kind:'change',a:circuit(s.from),b:circuit(s.to),end:3.2,at:t=>({u:Math.min(1,t/3.2)})});
const testers=s=>({kind:'mats',on:s.mats.map(id=>circuit({rows:[['bulb','m:'+id]]}).bulbs[0]),end:2.2,at:t=>({u:Math.min(1,t/2.2)})});

/* The setups the lessons and the Free lab can make. */
const SET={
  wires:s=>s.wires==='one'?{rows:[['bulb']],cut:'missing'}:s.wires==='same'?{rows:[['bulb']],same:true}:{rows:[['bulb']]},
  gap:s=>({rows:[['bulb']],cut:s.gap==='none'?'':s.gap}),
  sw:s=>({rows:[s.place==='before'?[s.sw,'bulb']:['bulb',s.sw]]}),
  two:s=>s.join==='row'?{rows:[[s.a,s.b]],main:['bulb']}:{rows:[[s.a],[s.b]],main:['bulb']},
  mat:s=>({rows:[['bulb','m:'+(s.mat||s.metal)]]}),
  bulbs:s=>{const l=Array.from({length:s.n},(_,i)=>s.out==='out'&&i===s.n-1?'out':'bulb');return s.way==='series'?{rows:[l]}:{rows:l.map(b=>[b])}}};

/* ---------- Light the Town: the boards ----------
   A board is a grid of dots, drawn as text with the things between the dots:
     even rows and columns: '.' a dot, '#' a tree (no wire can go there);
     between two dots: ' ' free for a wire, 'B' the battery (+ is its left or top end), '1'–'4' a house, 'a' 'b' a switch,
     'S' steel rail, 'C' copper pipe, 'W' wooden plank, 'P' plastic tube (all four are already there, and stay).
   A place is named by its column and row in the text, like '3,0'. One wire piece joins two neighbouring dots; wires that meet at a dot are joined.
   wire: how many pieces the child has. sw: {a: ['1']}: opening switch a must turn off exactly these houses. bright: every house must be bright. tip: a hint in words.
   sol: one right way (Newt's Spark Token help uses it). */
const MATCH={S:'rail',C:'pipe',W:'plank',P:'tube'};
const K=(x,y)=>x+','+y,XY=k=>k.split(',').map(Number);
const ends=k=>{const [x,y]=XY(k);return x%2?[K(x-1,y),K(x+1,y)]:[K(x,y-1),K(x,y+1)]};
const seen=new WeakMap();
function read(bd){if(seen.has(bd))return seen.get(bd);const w=bd.rows[0].length,h=bd.rows.length,o={w,h,dots:[],trees:[],free:new Set(),houses:[],switches:[],mats:[],batt:null},at=(x,y)=>(bd.rows[y]||'')[x]||'';
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=at(x,y),k=K(x,y);
    if(x%2===0&&y%2===0){(c==='#'?o.trees:o.dots).push(k);continue}if(x%2&&y%2)continue;
    const [a,b]=ends(k),flat=x%2===1,p={k,a,b,x,y,flat};
    if(c==='B')o.batt=p;else if(/[1-9]/.test(c))o.houses.push({...p,id:c});else if(/[a-d]/.test(c))o.switches.push({...p,id:c});else if(MATCH[c])o.mats.push({...p,id:MATCH[c]});
    else if([a,b].every(d=>{const [i,j]=XY(d);return at(i,j)==='.'}))o.free.add(k)}
  o.houses.sort((a,b)=>a.id<b.id?-1:1);o.switches.sort((a,b)=>a.id<b.id?-1:1);seen.set(bd,o);return o}
/* The board as parts. open: the switches that are open. as: insulators to pretend are conductors, by place (to see if one is what's in the way). */
function partsOf(bd,wires,open=[],as=[]){const o=read(bd);return[...[...wires].map(k=>{const [a,b]=ends(k);return{a,b,k}}),
  ...o.switches.filter(s=>!open.includes(s.id)).map(s=>({a:s.a,b:s.b,k:s.k})),...o.mats.filter(m=>as.includes(m.k)||conducts(m.id)).map(m=>({a:m.a,b:m.b,k:m.k})),...o.houses.map(h=>({a:h.a,b:h.b,k:h.k,bulb:true,id:h.id}))]}
/* Switch the power on. on: each house's share of the push. short: the places on the bare path between the battery's ends. */
function power(bd,wires,open=[],as=[]){const o=read(bd),parts=partsOf(bd,wires,open,as),m=solve(o.batt.a,o.batt.b,parts),on={};parts.forEach(p=>{if(p.bulb)on[p.id]=m.share(p)});
  return{on,same:m.same,short:m.short?wayRound(o.batt.a,o.batt.b,parts):null,joined:(x,y)=>wayRound(x,y,parts)}}
/* The places along a way from x to y that has no house on it. */
function wayRound(start,goal,parts){const from={[start]:null},q=[start];while(q.length){const x=q.shift();for(const p of parts)if(!p.bulb)for(const [a,b] of [[p.a,p.b],[p.b,p.a]])if(a===x&&from[b]===undefined){from[b]=[x,p.k];q.push(b)}}
  const out=[];let x=goal;while(from[x]){out.push(from[x][1]);x=from[x][0]}return out.reverse()}
/* Which way, and how much, electricity goes along every wire and part (only for the moving dots in the picture). Each join gets a tiny bit of
   resistance here, so that two wires side by side share. → {place: flow from its first end to its second, + or −} */
function flows(bd,wires,open=[]){const o=read(bd),parts=partsOf(bd,wires,open),ids=[...new Set(parts.flatMap(p=>[p.a,p.b]))].filter(x=>x!==o.batt.a&&x!==o.batt.b),n=ids.length,at=Object.fromEntries(ids.map((x,i)=>[x,i])),v={[o.batt.a]:1,[o.batt.b]:0};
  const g=p=>p.bulb?1:1e5,M=ids.map(()=>Array(n+1).fill(0));
  parts.forEach(p=>[[p.a,p.b],[p.b,p.a]].forEach(([x,y])=>{const i=at[x];if(i===undefined)return;M[i][i]+=g(p);if(at[y]===undefined)M[i][n]+=g(p)*v[y];else M[i][at[y]]-=g(p)}));
  for(let c=0;c<n;c++){let r=c;for(let i=c;i<n;i++)if(Math.abs(M[i][c])>Math.abs(M[r][c]))r=i;[M[c],M[r]]=[M[r],M[c]];if(Math.abs(M[c][c])<1e-7){M[c].fill(0);M[c][c]=1}
    for(let i=0;i<n;i++)if(i!==c&&M[i][c]){const k=M[i][c]/M[c][c];for(let j=c;j<=n;j++)M[i][j]-=k*M[c][j]}}
  ids.forEach((x,i)=>v[x]=M[i][n]/M[i][i]);const out={};parts.forEach(p=>{const f=(v[p.a]-v[p.b])*g(p);out[p.k]=Math.abs(f)<1e-3?0:f});return out}

/* ---------- Light the Town: judging ----------
   The power goes on with every switch closed, then Newt opens each switch in turn. It stops at the first thing that's wrong.
   → {win, steps: [{open: [ids], r}], why: '' or the reason, text: what Newt says, bad: places to show in red} */
const list=(l,and='and')=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+` ${and} `+l[l.length-1];
const houses=l=>`${l.length>1?'houses':'house'} ${list(l)}`,cap=s=>s[0].toUpperCase()+s.slice(1),is=l=>l.length>1?'are':'is';
function judge(bd,wires){const o=read(bd),ids=o.houses.map(h=>h.id),on=b=>bd.bright?b>.99:b>0,steps=[];
  const r=power(bd,wires);steps.push({open:[],r});const no=(why,text,bad)=>({win:false,steps,why,text,bad:bad||[]});
  if(r.short)return no('short','Short circuit! There’s a way from one end of the battery to the other with no house on it. A real wire would get hot, so I switched it off. Every way round needs a house on it.',r.short);
  const dark=ids.filter(i=>!r.on[i]);
  if(dark.length){const h=o.houses.find(x=>x.id===dark[0]),n=houses(dark);
    if(!wires.size)return no('empty','There’s no wire yet. Draw a way from one end of the battery, through the house, and back to the other end.');
    if(r.same(h.a,h.b))return no('skip',`House ${h.id} is dark. There’s a way around it (in red), so the electricity misses the house. Make a gap in the red way.`,r.joined(h.a,h.b));
    const helps=as=>{const q=power(bd,wires,[],as);return dark.some(i=>q.on[i])},ins=o.mats.filter(m=>!conducts(m.id)),one=ins.filter(m=>helps([m.k])),bad=one.length?one:ins.length>1&&helps(ins.map(m=>m.k))?ins:[];
    if(bad.length)return no('insulator',`${cap(n)} ${is(dark)} dark. ${cap(list(bad.map(m=>'the '+MATS[m.id].name.toLowerCase())))} ${bad.length>1?'are insulators, so they leave gaps':'is an insulator, so it leaves a gap'}. Find a way that goes through metal.`);
    return no('gap',`${cap(n)} ${is(dark)} dark. ${dark.length>1?'They aren’t':'It isn’t'} in a closed loop yet. Follow the wire from one end of the battery to the other and look for a gap.`)}
  const dim=ids.filter(i=>!on(r.on[i]));
  if(dim.length)return no('dim',`${cap(houses(dim))} ${is(dim)} lit, but dim: ${dim.length>1?'they share the battery’s push':'it shares the battery’s push with another house'}. Give every house its own way to both ends of the battery.`);
  for(const s of o.switches){const want=(bd.sw||{})[s.id]||[],q=power(bd,wires,[s.id]),S='switch '+s.id.toUpperCase();steps.push({open:[s.id],r:q});
    const still=want.filter(i=>q.on[i]),lost=ids.filter(i=>!want.includes(i)&&!on(q.on[i]));
    if(still.length)return no('around',`I opened ${S}, but ${houses(still)} stayed on. The electricity has a way that misses the switch. Make it go through ${S}.`);
    if(lost.length)return no('toomuch',`I opened ${S}, and ${houses(lost)} went out too. ${lost.length>1?'They need':'It needs'} a way round that doesn’t use that switch.`)}
  if(o.switches.length)steps.push({open:[],r});return{win:true,steps,why:'',text:''}}
/* The goals of a board, in words. */
function goals(bd){const o=read(bd),ids=o.houses.map(h=>h.id),out=[ids.length>1?(bd.bright?'Make every house bright, not dim.':'Light every house.'):'Light the house.'];
  o.switches.forEach(s=>{const off=(bd.sw||{})[s.id]||[],stay=ids.filter(i=>!off.includes(i));out.push(`Switch ${s.id.toUpperCase()} must turn off ${off.length===ids.length&&ids.length>1?'every house':ids.length===1?'the house':houses(off)}${stay.length?` and leave ${houses(stay)} on`:''}.`)});return out}
/* A Spark Token: up to three more pieces of Newt's way. {add, drop (pieces to take up so there's enough wire), done (it already works)} */
function help(bd,wires){if(judge(bd,wires).win)return{done:true,add:[],drop:[]};const sol=bd.sol.split(' '),add=sol.filter(k=>!wires.has(k)).slice(0,3),extra=[...wires].filter(k=>!sol.includes(k)),over=add.length?Math.max(0,wires.size+add.length-bd.wire):extra.length;
  let drop=extra.slice(extra.length-over);const now=new Set([...wires,...add].filter(k=>!drop.includes(k))),r=power(bd,now);
  if(r.short||read(bd).houses.some(h=>r.same(h.a,h.b)))drop=extra; /* never leave a short circuit, or a way around a house */
  return{done:false,add,drop}}
/* Stars for a game: how many tries it took. */
const tryStars=n=>n<=2?3:n<=4?2:1;

/* ---------- Experiments: what they show, and the choices ---------- */
const MODEL={light:circuit,which:circuit,bright:circuit,change,parted:change,mats:testers};
const run=(kind,s)=>MODEL[kind](s);
function outcome(it){const r=run(it.kind,it.a),one=x=>Math.max(...x.bulbs);
  if(it.kind==='light'){const l=look(r.bulbs[0]);return l==='bright'?'on':l==='off'?'off':'dim'}
  if(it.kind==='which'){const a=one(r)>0,b=one(run('which',it.b))>0;return a&&b?'both':a?'a':b?'b':'none'}
  if(it.kind==='bright'){const a=r.bulbs[0],b=run('bright',it.b).bulbs[0];return Math.abs(a-b)<.01?'same':a>b?'a':'b'}
  if(it.kind==='mats'){const hit=it.a.mats.filter((_,i)=>(r.on[i]>0)===(it.what==='conductor'));return hit.length===1?hit[0]:'unclear'}
  const last=x=>x.bulbs[0];
  if(it.kind==='change')return !last(r.b)?'off':Math.abs(last(r.a)-last(r.b))<.01?'same':last(r.b)<last(r.a)?'dimmer':'brighter';
  const [p,q]=r.b.bulbs;return !p&&!q?'both':!p?'one':!q?'two':'none'}
function choices(it){const many=it.others;
  if(it.kind==='light')return[{id:'on',label:'It lights up brightly'},{id:'dim',label:'It lights up, but dimly'},{id:'off',label:'It stays off'}];
  if(it.kind==='which')return[{id:'a',label:'Only bulb A'},{id:'b',label:'Only bulb B'},{id:'both',label:'Both of them'},{id:'none',label:'Neither of them'}];
  if(it.kind==='bright')return[{id:'a',label:'Brighter in circuit A'},{id:'b',label:'Brighter in circuit B'},{id:'same',label:'Just as bright in both'}];
  if(it.kind==='mats')return it.a.mats.map(id=>({id,label:MATS[id].name}));
  if(it.kind==='change')return many?[{id:'off',label:'They go out too'},{id:'dimmer',label:'They get dimmer'},{id:'same',label:'They stay just as bright'}]:[{id:'off',label:'It goes out'},{id:'dimmer',label:'It gets dimmer'},{id:'same',label:'It stays just as bright'}];
  return[{id:'one',label:'Only bulb 1 goes out'},{id:'two',label:'Only bulb 2 goes out'},{id:'both',label:'Both bulbs go out'}]}

/* ---------- Levels ----------
   practice: 5 experiments. Each: kind, a (and b for two lanes), what (mats: conductor | insulator), others (change: ask about the bulbs left),
   ask, key (checked by the test), result: what Professor Newt says after the test, why: {q, opts, a (index of the right one)}.
   play: the Light the Town boards. */
const LEVELS=[
{n:1,icon:'🔋',name:'A closed loop',sub:'Electricity needs a way out and a way back',skill:'phys.loop',ages:'8–9',game:'town',
 learn:['parts','gap','loops'],
 practice:[
  {kind:'light',a:{rows:[['bulb']],cut:'missing'},key:'off',ask:'Newt joins a bulb to a battery with just one wire. What will the bulb do?',
   result:'The bulb stayed off. One wire isn’t enough.',why:{q:'Why didn’t the bulb light?',opts:['There was no way back to the battery, so the loop wasn’t closed','The battery was too small','The electricity leaked out of the end of the wire'],a:0}},
  {kind:'which',a:{rows:[['bulb']]},b:{rows:[['bulb']],same:true},key:'a',ask:'Circuit A has a wire to each end of the battery. In circuit B, both wires go to the same end. Which bulb will light?',
   result:'Only bulb A lit up. Its loop goes through the battery, from one end to the other.',why:{q:'Bulb B has two wires as well. Why did it stay off?',opts:['The loop has to go in one end of the battery and out of the other','Its wires were too long','Two wires are never enough for one bulb'],a:0}},
  {kind:'change',a:{from:{rows:[['bulb']]},to:{rows:[['bulb']],cut:'left'}},key:'off',ask:'This bulb is shining. Newt makes one small gap in the wire, a long way from the bulb. What will the bulb do?',
   result:'The bulb went out straight away.',why:{q:'The gap was small and far from the bulb. Why did it matter?',opts:['A gap anywhere breaks the whole loop','The gap let the electricity spill out','The bulb had run out of light'],a:0}},
  {kind:'light',a:{rows:[['bulb']],nobatt:true},key:'off',ask:'The wires and the bulb make a closed loop, but Newt takes the battery out and joins the wires together. What will the bulb do?',
   result:'The bulb stayed off, even though the loop was closed.',why:{q:'What was missing?',opts:['Something to push the electricity around the loop','A second bulb','A longer wire'],a:0}},
  {kind:'which',a:{rows:[['bulb']]},b:{rows:[['bulb']],wiggle:true},key:'both',ask:'Circuit A is a neat square. In circuit B, one wire is long and curly. Nothing is broken. Which bulb will light?',
   result:'Both bulbs lit up. A loop can be any shape.',why:{q:'Why did the curly one work too?',opts:['It’s still one closed loop, with no gaps','Curly wires make extra electricity','Electricity only likes square corners'],a:0}}],
 play:[]},
{n:2,icon:'🎚️',name:'Switches',sub:'A gap you can open and close',skill:'phys.switch',ages:'8–9',game:'town',
 learn:['switch','two','swfacts'],
 practice:[
  {kind:'light',a:{rows:[['open','bulb']]},key:'off',ask:'The switch in this circuit is open: its metal arm is lifted up. What will the bulb do?',
   result:'The bulb stayed off. An open switch means off.',why:{q:'What does an open switch do?',opts:['It leaves a gap, so the loop isn’t closed','It lets extra electricity in','It turns the battery around'],a:0}},
  {kind:'change',a:{from:{rows:[['bulb','closed']]},to:{rows:[['bulb','open']]}},key:'off',ask:'This time the switch is on the other side of the bulb. The bulb is shining. Newt opens the switch. What will the bulb do?',
   result:'The bulb went out, just the same.',why:{q:'Why doesn’t it matter which side of the bulb the switch is on?',opts:['The bulb and the switch are in one loop, and a gap anywhere breaks it','Switches work like magnets','The bulb can see the switch'],a:0}},
  {kind:'light',a:{rows:[['closed','open']],main:['bulb']},key:'off',ask:'There are two switches in the same loop. One is closed and one is open. What will the bulb do?',
   result:'The bulb stayed off. One open switch was enough to stop it.',why:{q:'When would this bulb light?',opts:['Only when both switches are closed','When at least one switch is closed','Only when both switches are open'],a:0}},
  {kind:'light',a:{rows:[['open'],['closed']],main:['bulb']},key:'on',ask:'Now the two switches are side by side, so there are two ways across. The top one is open and the bottom one is closed. What will the bulb do?',
   result:'The bulb lit up brightly, by going through the closed switch.',why:{q:'One switch was open. Why did the bulb still light?',opts:['The other switch still made a closed loop','The electricity jumped over the gap','The open switch was broken'],a:0}},
  {kind:'parted',a:{from:{rows:[['bulb','closed'],['bulb']]},to:{rows:[['bulb','open'],['bulb']]}},key:'one',ask:'Each bulb has its own way across. Bulb 1 is at the top, next to a switch. Bulb 2 is below it. Newt opens the switch. What will happen?',
   result:'Only bulb 1 went out. Bulb 2 kept shining.',why:{q:'Why did bulb 2 stay on?',opts:['Its own loop doesn’t go through the switch','It was closer to the battery','It’s a stronger bulb'],a:0}}],
 play:[]},
{n:3,icon:'🔑',name:'Conductors and insulators',sub:'What lets electricity through, and what doesn’t',skill:'phys.conductors',ages:'9–10',game:'town',
 learn:['test','metals','coat'],
 practice:[
  {kind:'mats',what:'conductor',a:{mats:['stick','clip','ruler']},key:'clip',ask:'Newt closes the gap with a wooden stick, a steel paper clip and a plastic ruler. Which one will light its bulb?',
   result:'The steel paper clip lit its bulb. Steel is a conductor: it lets electricity through.',why:{q:'Why did the paper clip work?',opts:['It’s made of steel, and metals are conductors','It’s the smallest one','It’s shiny, and shiny things make light'],a:0}},
  {kind:'mats',what:'insulator',a:{mats:['copper','foil','band']},key:'band',ask:'Now try a copper pipe, some kitchen foil and a rubber band. Which one will leave its bulb off?',
   result:'The rubber band left its bulb off. Rubber is an insulator: it doesn’t let electricity through.',why:{q:'What does an insulator do in a circuit?',opts:['It acts like a gap, so the loop isn’t closed','It uses up the battery','It makes the electricity go faster'],a:0}},
  {kind:'light',a:{rows:[['bulb','m:copper']]},key:'on',ask:'A magnet won’t pick up a copper pipe. Newt puts the copper pipe in the gap. What will the bulb do?',
   result:'The bulb lit up brightly. Copper isn’t magnetic, but it’s a very good conductor.',why:{q:'What does this tell us about metals?',opts:['All metals let electricity through, even ones a magnet can’t pick up','Only magnetic things let electricity through','Copper is a hidden magnet'],a:0}},
  {kind:'which',a:{rows:[['bulb','m:bare']]},b:{rows:[['bulb','m:coated']]},key:'a',ask:'Newt joins two wires. In circuit A he takes the plastic coat off the ends first. In circuit B he leaves the plastic on. Which bulb will light?',
   result:'Only bulb A lit up. Its bare copper ends were touching.',why:{q:'Why didn’t the join in circuit B work?',opts:['The plastic coat is an insulator, and it kept the metal apart','The plastic made the wire too heavy','The wires in B had no copper inside'],a:0}},
  {kind:'light',a:{rows:[['m:foil','m:ruler']],main:['bulb']},key:'off',ask:'Newt puts kitchen foil and a plastic ruler in the same loop, one after the other. What will the bulb do?',
   result:'The bulb stayed off. The foil was fine, but the ruler stopped the electricity.',why:{q:'Foil is a good conductor. Why wasn’t that enough?',opts:['One insulator anywhere in the loop is enough to break it','Foil only works by itself','The foil turned into plastic'],a:0}}],
 play:[]},
{n:4,icon:'💡',name:'Series and parallel',sub:'One loop to share, or a loop each',skill:'phys.series-parallel',ages:'10–11',game:'town',
 learn:['series','parallel','oneout','homes'],
 practice:[
  {kind:'bright',a:{rows:[['bulb']]},b:{rows:[['bulb','bulb']]},key:'a',ask:'The batteries and bulbs are all the same kind. Circuit A has one bulb. Circuit B has two bulbs in one loop: that’s called series. Where will a bulb be brighter?',
   result:'The bulb by itself was brighter. Both bulbs in circuit B were dim.',why:{q:'Why were the bulbs in series dimmer?',opts:['They’re in one loop, so they share the battery’s push','The first bulb used up all the electricity','Two bulbs get in each other’s light'],a:0}},
  {kind:'bright',a:{rows:[['bulb']]},b:{rows:[['bulb'],['bulb']]},key:'same',ask:'Now circuit B has two bulbs that each have their own loop: that’s called parallel. Where will a bulb be brighter?',
   result:'They were just as bright. Neither bulb in circuit B got dimmer.',why:{q:'Why did both parallel bulbs stay bright?',opts:['Each one has its own loop to the battery, so it gets the full push','Circuit B has a stronger battery','They take turns using the battery'],a:0}},
  {kind:'change',others:true,a:{from:{rows:[['bulb','bulb','bulb']]},to:{rows:[['bulb','bulb','out']]}},key:'off',ask:'Three bulbs are shining in series, in one loop. Newt takes the last bulb out of its holder. What will the other two do?',
   result:'They all went out. In series, one bulb out means all out.',why:{q:'Why did the other bulbs go out?',opts:['The empty holder left a gap in the only loop','The last bulb was the strongest','The battery ran out at that moment'],a:0}},
  {kind:'change',others:true,a:{from:{rows:[['bulb'],['bulb'],['bulb']]},to:{rows:[['bulb'],['bulb'],['out']]}},key:'same',ask:'Now three bulbs are shining in parallel, each with its own loop. Newt takes the bottom one out. What will the other two do?',
   result:'The other two stayed just as bright.',why:{q:'Why didn’t the others go out?',opts:['Each of them still has its own closed loop','The empty holder isn’t a gap','They saved some light from before'],a:0}},
  {kind:'bright',a:{rows:[['bulb','bulb','bulb']]},b:{rows:[['bulb'],['bulb'],['bulb']]},key:'b',ask:'Same battery, same three bulbs. Circuit A joins them in series, and circuit B joins them in parallel. Where will a bulb be brighter?',
   result:'The parallel bulbs were bright. The series bulbs were very dim, because three of them shared the push.',why:{q:'Parallel looks better! But what’s the catch?',opts:['Three bright bulbs run the battery down faster','Parallel bulbs only work at night','One bulb out makes them all go out'],a:0}}],
 play:[]}];

const GAMES={town:{name:'Light the Town',icon:'🏘️'}};
const OPTIONS={wires:['one','same','two'],gap:['none','left','top','right'],sw:['open','closed'],place:['before','after'],a:['open','closed'],b:['open','closed'],join:['row','side'],
  mat:['copper','clip','foil','key','ruler','stick','band','glass','string'],metal:['copper','clip','foil','key'],n:[1,2,3],way:['series','parallel'],out:['in','out']};

const Circuits={LEVELS,GAMES,OPTIONS,MATS,MATCH,SET,solve,look,conducts,circuit,change,testers,run,outcome,choices,K,XY,ends,read,partsOf,power,flows,judge,goals,help,tryStars,list,houses};
/* ---------- The boards ---------- */
LEVELS[0].play=[
 {id:'c1a',wire:8,rows:['. .1. .','       ','. . . .','       ','. . . .','       ','. .B. .'],
  sol:'2,1 4,1 2,3 4,3 2,5 4,5'},
 {id:'c1b',wire:11,rows:['.1. . .','       ','. # # .','       ','. . # .','       ','. . .B.'],
  sol:'3,0 5,0 0,1 6,1 0,3 6,3 0,5 6,5 1,6 3,6'},
 {id:'c1c',wire:12,rows:['. .1. . .','         ','. # . # .','        2','. . . . .','         ','. .B. # .'],
  sol:'1,0 5,0 7,0 0,1 8,1 0,3 5,4 7,4 0,5 4,5 1,6'},
 {id:'c1d',wire:13,rows:['.1. . .2.','         ','. . # . .','         ','. # . . .','3        ','. . # . .','         ','. . .B. .'],
  sol:'3,0 5,0 0,1 8,1 0,3 8,3 8,5 0,7 8,7 1,8 3,8 7,8'}];
LEVELS[1].play=[
 {id:'c2a',wire:10,sw:{a:['1']},rows:['. . .1. .','         ','. . . . .','a        ','. . # . .','         ','. .B. . .'],
  sol:'4,1 6,1 1,2 3,2 6,3 0,5 6,5 1,6 5,6'},
 {id:'c2b',wire:11,sw:{a:['1','2']},rows:['.1. . . .','         ','. . . . .','        2','. . # . .','         ','. .B. .a.'],
  sol:'0,1 2,1 3,2 5,2 7,2 0,3 0,5 8,5 1,6 5,6'},
 {id:'c2c',wire:10,tip:'Give house 2 a way that misses the switch.',sw:{a:['1']},rows:['. .1. .a.','         ','. . . . .','         ','. .2. . .','         ','. .B. . .'],
  sol:'5,0 2,1 8,1 2,3 8,3 5,4 7,4 2,5 4,5'},
 {id:'c2d',wire:14,tip:'Give each house a loop of its own.',sw:{a:['1'],b:['2']},rows:['.a. .1. .','         ','. . . . .','         ','. .B. . .','         ','. . . . .','         ','. .2. .b.'],
  sol:'3,0 0,1 6,1 0,3 6,3 1,4 5,4 2,5 6,5 7,6 2,7 8,7 5,8'}];
LEVELS[2].play=[
 {id:'c3a',wire:10,rows:['. .1. . .','  P W C  ','. . . . #','         ','. . . . .','         ','. .B. . .'],
  sol:'1,0 5,0 0,1 0,3 6,3 0,5 6,5 1,6 5,6'},
 {id:'c3b',wire:12,rows:['. .1. . .','         ','. . . # .','  P W   S','. . . . .','         ','. .B. . .'],
  sol:'5,0 7,0 2,1 8,1 1,2 0,3 0,5 8,5 1,6 5,6 7,6'},
 {id:'c3c',wire:12,rows:['. .1.2. .','         ','. . . . .','C S P W  ','. . . . #','         ','. . .B. .'],
  sol:'1,0 0,1 6,1 3,2 5,2 3,4 5,4 0,5 6,5 1,6 3,6'},
 {id:'c3d',wire:12,rows:['. .2. . .','1        ','. . . # .','W P C    ','. . . . .','         ','. .B. . .'],
  sol:'1,0 5,0 7,0 8,1 1,2 3,2 8,3 3,4 2,5 8,5 5,6 7,6'}];
LEVELS[3].play=[
 {id:'c4a',wire:12,bright:true,rows:['# . . . .','         ','. . . # .','         ','. . . .2.','         ','. .1. .B.'],
  sol:'5,0 7,0 4,1 8,1 4,3 8,3 3,4 2,5 6,5 8,5 5,6'},
 {id:'c4b',wire:15,bright:true,rows:['. .1. # .','         ','. . . . .','      3  ','. . . . .','         ','. . . . .','      2 B','. . . . .'],
  sol:'2,1 4,1 5,2 7,2 2,3 8,3 3,4 5,4 4,5 8,5 7,6 4,7 5,8 7,8'},
 {id:'c4c',wire:13,bright:true,sw:{a:['1','2']},rows:['. . . . .','      1  ','. # . . .','a   B    ','. . . . .','        2','. . . . .'],
  sol:'1,0 3,0 5,0 7,0 0,1 8,1 5,2 6,3 8,3 1,4 3,4 6,5 7,6'},
 {id:'c4d',wire:14,bright:true,sw:{a:['1']},rows:['# .3. . .','         ','. .2. .B.','         ','. . . . .','    a    ','. . . . .','         ','. . .1. .'],
  sol:'5,0 7,0 2,1 4,1 8,1 2,3 6,3 8,3 3,4 5,4 8,5 4,7 8,7 7,8'}];
if(typeof module!=='undefined'&&module.exports)module.exports=Circuits;else root.Circuits=Circuits;
})(typeof window!=='undefined'?window:globalThis);

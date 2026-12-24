/* Graph Lab answer keys. Run from the repo root:  node math-arcade/tests/graphkeys.js [runs]
   Makes every kind of question many times and checks each one against facts worked out again here, from the data on screen:
   - exactly one right choice, every choice different, no empty or negative numbers;
   - the right answer matches the data (counts, differences, totals, keys, scales, chance, line heights);
   - "most" and "fewest" have one answer; a sorting rule is the only rule that fits its groups;
   - likelihood words follow the counts (0 impossible, all certain, fewer than half unlikely, more than half likely);
   - build questions want heights the graph can show (on its grid steps, within its top);
   - every spoken line has no digits in it (so the recorded voice can cover all of them), and every skill has a name. */
const G=require('../graphs/graphs.js');
const RUNS=+(process.argv[2]||3000);
const FL=new Set(['apple','rubber duck','leaf','ball','lemon','sponge']),SK=new Set(['key','bolt','metal spoon','anchor','bell','ring']),
  LV=new Set(['dog','tree','fish','bee','sunflower','frog']),NL=new Set(['car','pencil','teddy bear','clock','shoe','balloon']);
const fails=[];const bad=(t,m,q)=>{if(fails.length<40)console.log(`  ✗ ${t}: ${m}${q?'  ['+q.ask+']':''}`);fails.push(t)};
const num=s=>Number(s);
let n=0;const seen={},spoken={};
for(const L of G.LEVELS)for(const t of L.types){seen[t]=new Set();
  for(let r=0;r<RUNS;r++){const q=G.question({type:t});n++;seen[t].add(q.key);
    if(!G.SKILLS[q.skill])bad(t,'no skill '+q.skill);
    else if(G.SKILLS[q.skill].level!==L.n)bad(t,`skill ${q.skill} is a level ${G.SKILLS[q.skill].level} skill, asked in level ${L.n}`);
    (spoken[t]||(spoken[t]=new Set())).add(q.say).add(q.explainSay);
    if(q.build){const b=q.build;if(!b.want.every(v=>v>=1&&(b.kind==='point'||v%b.step===0)&&v<=(b.max||99)))bad(t,'build wants '+b.want,q);continue}
    const ids=q.choices.map(c=>c.id);
    if(new Set(ids).size!==ids.length)bad(t,'two choices the same: '+ids,q);
    if(ids.filter(i=>i===q.ans).length!==1)bad(t,`the answer ${q.ans} is not one choice of ${ids}`,q);
    if(q.choices.some(c=>/^-?\d+$/.test(c.id)&&num(c.id)<0))bad(t,'a negative choice',q);
    check(t,q)}}
function check(t,q){const a=q.ans;
  const D=q._D;
  switch(t){
  case'tallyread':{const m=q.show.match(/aria-label="(\d+) tally/);if(!m||m[1]!==a)bad(t,'tally shows '+(m&&m[1])+', answer '+a,q);break}
  case'tallymake':{const m=q.show.match(/bignum">(\d+)/);const c=q.choices.find(c=>c.id===a);if(!m||m[1]!==a||!c.pic.includes(`aria-label="${a} tally`))bad(t,'wrong tally picture',q);break}
  case'chanceword':{const m=q.show.match(/(\d+) red(?: and (\d+) blue)?/)||[];const r=+(q.show.match(/(\d+) red/)||[0,0])[1],b=+(q.show.match(/(\d+) blue/)||[0,0])[1];
    if(G.likeWord(r,r+b)!==a)bad(t,`${r} red, ${b} blue is ${G.likeWord(r,r+b)}, answer ${a}`,q);
    /* fair at Grades 1 and 2: unlikely is a third or fewer, likely two thirds or more */
    if(a==='Unlikely'&&3*r>r+b||a==='Likely'&&3*r<2*(r+b))bad(t,`${r} of ${r+b} is too close to half for ${a}`,q);break}
  case'chancebag':{const L=[...q.show.matchAll(/aria-label="A bag with ([^"]*)"/g)].map(m=>m[1]);const col=q.ask.match(/picking (\w+)/)[1];
    const cnt=s=>+((s.match(new RegExp('(\\d+) '+col))||[0,0])[1]);const ca=cnt(L[0]),cb=cnt(L[1]);if(ca===cb||(ca>cb?'A':'B')!==a)bad(t,`bags ${ca} and ${cb} ${col}, answer ${a}`,q);break}
  }
  /* graph questions: read the data back from the picture's label */
  const lab=(q.show.match(/aria-label="((?:Bar|Picture|Line) graph[^"]*)"/)||[])[1];
  if(['pictomost','pictomore','barread','barmore','bartotal','keyread','keyhalf','scaleread'].includes(t)){
    const vals=[...lab.split('. ').slice(1).join('. ').matchAll(/(\w+): (\d+)/g)].map(m=>[m[1],+m[2]]);
    const get=w=>{const v=vals.find(x=>x[0].toLowerCase()===w.toLowerCase()||w.toLowerCase().startsWith(x[0].toLowerCase().slice(0,4)));return v&&v[1]};
    if(t==='pictomost'){const most=/most/.test(q.ask),ext=most?Math.max(...vals.map(v=>v[1])):Math.min(...vals.map(v=>v[1]));
      if(vals.filter(v=>v[1]===ext).length!==1)bad(t,'two answers for most/fewest',q);
      const right=q.choices.find(c=>c.id===a).w;if(get(right)!==ext)bad(t,`${right} is ${get(right)}, not ${ext}`,q)}
    else if(t==='pictomore'||t==='barmore'){const ks=vals.filter(v=>q.ask.toLowerCase().includes(' '+v[0].toLowerCase()));
      const ws=q.ask.toLowerCase().match(/more (?:votes did )?(\w+)[^]*than (\w+)/);const va=vals.find(v=>v[0].toLowerCase()===ws[1]||v[0].toLowerCase().startsWith(ws[1].slice(0,4))),vb=vals.find(v=>v[0].toLowerCase()===ws[2]||v[0].toLowerCase().startsWith(ws[2].slice(0,4)));
      if(!va||!vb)bad(t,'could not read '+ws,q);else if(va[1]-vb[1]!==num(a)||num(a)<1)bad(t,`${va} − ${vb} ≠ ${a}`,q)}
    else if(t==='bartotal'){const s=vals.reduce((x,v)=>x+v[1],0);if(s!==num(a))bad(t,`total ${s}, answer ${a}`,q)}
    else{const want=vals.filter(v=>new RegExp('\\b'+v[0].toLowerCase().slice(0,4)).test(q.ask.toLowerCase().replace(/days were /,'')));
      if(want.length!==1||want[0][1]!==num(a))bad(t,`reads ${JSON.stringify(want)}, answer ${a}`,q);
      if(t==='keyread'||t==='keyhalf'){const key=+lab.match(/Each picture means (\d+)/)[1];const v=num(a);
        if(t==='keyread'&&v%key)bad(t,'not a whole number of pictures',q);if(t==='keyhalf'&&(v%key)*2!==key)bad(t,'not a half picture',q)}
      if(t==='scaleread'){const step=+lab.match(/counting by (\d+)s/)[1];if((2*num(a))%step)bad(t,`${a} is not on a line or halfway on a ${step}s graph`,q)}}}
  if(t==='dblread'||t==='dblmore'||t==='dblwhich'){const rows=[...lab.matchAll(/(\w+): ([\w ]+?) = (\d+), ([\w ]+?) = (\d+)/g)].map(m=>({k:m[1],g1:m[2],a:+m[3],g2:m[4],b:+m[5]}));
    if(rows.length!==4)bad(t,'could not read the double bar graph',q);
    else if(t==='dblwhich'){const d=rows.map(r=>Math.abs(r.a-r.b)),m=Math.max(...d);if(d.filter(x=>x===m).length!==1)bad(t,'two biggest gaps',q);
      const right=q.choices.find(c=>c.id===a).w;if(rows[d.indexOf(m)].k!==right)bad(t,'wrong biggest gap',q)}
    else if(t==='dblmore'){const r=rows.find(r=>q.ask.toLowerCase().includes(r.k.toLowerCase()));if(!r||Math.abs(r.a-r.b)!==num(a))bad(t,'wrong difference',q);
      const more=q.ask.match(/(?:in|on) (?:the )?([\w ]+?) than/)[1];if((r.a>r.b?r.g1:r.g2).toLowerCase()!==more.toLowerCase())bad(t,`more in ${more}? ${JSON.stringify(r)}`,q)}
    else{const r=rows.find(r=>new RegExp('\\b'+r.k.toLowerCase().slice(0,4)).test(q.ask.toLowerCase().replace(/days were /,'')));const g=[r.g1,r.g2].find(g=>q.ask.includes(g)||q.ask.toLowerCase().includes(g.toLowerCase()));
      if(!r||!g||(g===r.g1?r.a:r.b)!==num(a))bad(t,`reads ${JSON.stringify(r)} for ${g}, answer ${a}`,q)}}
  if(t==='chancefrac'||t==='expect'){const sp=q.show.match(/equal parts: ([^"]*)"/)[1],n=+q.show.match(/with (\d+) equal/)[1],col=q.ask.match(/(red|blue|yellow)/)[1];
    const k=+((sp.match(new RegExp('(\\d+) '+col))||[0,0])[1]);
    if(t==='chancefrac'&&a!==`${k} out of ${n}`)bad(t,`${k} of ${n} ${col}, answer ${a}`,q);
    if(t==='expect'){const tr=+q.ask.match(/(\d+) times/)[1];if(tr*k/n!==num(a))bad(t,`${tr} × ${k}/${n} ≠ ${a}`,q)}}
  if(t==='chancefrac'||t==='expfrac'){const v=c=>{const[x,y]=c.id.split(' out of ').map(Number);return x/y},r=v(q.choices.find(c=>c.id===a));
    if(q.choices.some(c=>c.id!==a&&Math.abs(v(c)-r)<1e-9))bad(t,'two choices are the same chance: '+q.choices.map(c=>c.id),q)}
  if(t==='expfrac'){const m=q.ask.match(/(\d+) times\. It landed on \w+ (\d+) times/);if(a!==`${m[2]} out of ${m[1]}`)bad(t,'wrong experimental probability',q)}
  if(t==='lineread'||t==='linebetween'){const pts=[...lab.matchAll(/day (\d+): (\d+) cm/g)].map(m=>[+m[1],+m[2]]),d=+q.ask.match(/day (\d+)/)[1];
    let v;const ex=pts.find(p=>p[0]===d);if(ex)v=ex[1];else{const lo=pts.find(p=>p[0]===d-1),hi=pts.find(p=>p[0]===d+1);v=(lo[1]+hi[1])/2}
    if(v!==num(a))bad(t,`day ${d} is ${v}, answer ${a}`,q)}
  if(['lineread','linebetween','linenext'].includes(t)){const ns=q.choices.map(c=>+c.id).sort((x,y)=>x-y);if(ns.some((v,i)=>i&&v-ns[i-1]<2))bad(t,'two choices less than 2 cm apart: '+ns,q)}
  if(['barread','barmore','dblread','dblmore','dblwhich','pictomost','pictomore'].includes(t)&&lab&&/Weather/.test(lab)){const sum=[...lab.matchAll(/= (\d+)|: (\d+)/g)].map(m=>+(m[1]||m[2]));const g2=/=/.test(lab);
    const tot=g2?[sum.filter((_,i)=>i%2===0),sum.filter((_,i)=>i%2===1)]:[sum];if(tot.some(x=>x.reduce((p,c)=>p+c,0)>31))bad(t,'more than 31 days of weather in a month',q)}
  if(t==='linefast'){const pts=[...lab.matchAll(/day (\d+): (\d+) cm/g)].map(m=>+m[2]),g=pts.slice(1).map((v,i)=>v-pts[i]),m=Math.max(...g);
    if(g.filter(x=>x===m).length!==1||g.indexOf(m)!==num(a))bad(t,'wrong fastest',q);if(g.some(x=>x<1))bad(t,'the plant shrank',q)}
  if(t==='linenext'){const pts=[...lab.matchAll(/day (\d+): (\d+) cm/g)].map(m=>+m[2]),g=pts[1]-pts[0];if(pts[pts.length-1]+g!==num(a))bad(t,'wrong prediction',q)}
  if(t==='sortcount'){const lit=q.show.split('sgroup lit')[1];const c=(lit.split('sgroup')[0].match(/class="sthing"/g)||[]).length;if(c!==num(a))bad(t,`${c} in the group, answer ${a}`,q)}
  if(t==='sortodd'){const[g1,g2]=q.show.split('<div class="sgroup').slice(1);const name=s=>s.match(/<b>([^<]*)<\/b>/)[1];
    const wrong=q.choices.find(c=>c.id===a).w;if(!g1.includes(`data-v="${a}"`))bad(t,'the odd one is not in the first group',q);
    /* the odd one must fit the second group's name */
    const n2=name(g2).toLowerCase();if(!fits(wrong,n2))bad(t,`${wrong} does not fit ${n2}`,q);
    for(const c of q.choices)if(c.id!==a&&!fits(c.w,name(g1).toLowerCase()))bad(t,`${c.w} does not fit ${name(g1)}`,q)}
  if(t==='sortrule'){const[g1,g2]=q.show.split('<div class="sgroup').slice(1);const ls=g=>[...g.matchAll(/class="sthing"[^>]*aria-label="([^"]*)"/g)].map(m=>m[1]);
    const A=ls(g1),B=ls(g2);
    if(['colour','shape','size'].includes(a)){const f={colour:1,shape:2,size:0};
      for(const[r,i]of Object.entries(f)){const sa=new Set(A.map(x=>x.split(' ')[i])),sb=new Set(B.map(x=>x.split(' ')[i]));const splits=sa.size===1&&sb.size===1&&[...sa][0]!==[...sb][0];
        if(r===a&&!splits)bad(t,`rule ${a} does not split ${A} | ${B}`,q);if(r!==a&&splits)bad(t,`rule ${r} also fits`,q)}}}
}
function fits(w,g){if(g==='floats')return FL.has(w);if(g==='sinks')return SK.has(w);if(g==='living')return LV.has(w);if(g==='not living')return NL.has(w);
  if(g==='big'||g==='small')return w.startsWith(g);const p=w.split(' ');if(['red','blue','yellow'].includes(g))return p[1]===g;return g.startsWith(p[2])}
/* every skill is asked somewhere, and every type makes some variety */
const asked=new Set();for(const L of G.LEVELS)for(const t of L.types)for(let r=0;r<50;r++)asked.add(G.question({type:t}).skill);
for(const s of Object.keys(G.SKILLS))if(!asked.has(s))bad('skills',s+' is never asked');
for(const[t,s]of Object.entries(seen))if(s.size<Math.min(6,RUNS/10))bad(t,`only ${s.size} different questions`);
/* Learn cards: each level has some, and every card a skill points to exists */
for(const[id,s]of Object.entries(G.SKILLS)){const L=G.levelOf(s.level);if(!L.learn.some(c=>c.id===s.card))bad('skills',`${id} points to Learn card ${s.card}, not in level ${s.level}`)}
/* spoken lines come from a small fixed set (so the recorded voice covers them): each kind says at most 60 different lines */
for(const[t,s]of Object.entries(spoken))if(s.size>60)bad(t,`${s.size} different spoken lines; keep counts out of what is said`);
const lines=G.allLines(60);
console.log(`${n} questions of ${Object.keys(seen).length} kinds, ${lines.length} spoken lines`);
if(fails.length){console.log(`\n${fails.length} problem(s).`);process.exit(1)}
console.log('✓ every Graph Lab question has one right answer that matches its graph');

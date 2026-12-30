/* Hands-on Lab mini-games (Phase 6): one short game for each Lab, played with the same tools as the lessons.
   A game is 8 rounds. Each round is a lesson step (see ../shared/lab.js): build something on a tool, or tap an answer.
   - Right the first time: the round's prize (a fish, a lily pad …) goes in the basket.
   - Wrong: a gentle shake and a hint, then one more try. Wrong again: on a question Pip shows the right answer and says
     why; on a build Pip helps with "watch me" until it's right. Then the next round. Nothing is timed.
   - Stars at the end: 3 for 7 or 8 prizes, 2 for 5 or 6, and 1 for finishing. The best result is saved for the grown-ups' page.
   Each game's rounds() gives 8 fresh rounds, with new numbers, that get a little harder. tests/keys.js checks them.
   To add a game: add Lab.GAMES.<lab id> = {id, title, icon, item, intro, rounds} below, and set `game` on the Lab in labs.js. */
(()=>{
const A=Arcade,{near,count,skip}=Lab,{rnd,pick,shuffle}=A,$=(s,r=document)=>r.querySelector(s);
const F=(n,d)=>LabTools.frac(n,d);
const YES='Yes, it’s true',NO='No, it’s not true',SAME='They’re the same';
const sum=a=>a.reduce((x,y)=>x+y,0);
/* number answer choices: the answer, likely mistakes, and near numbers */
function opts(ans,mistakes=[],lo=0,hi=999){const s=new Set([ans]);for(const m of mistakes)if(m!==ans&&m>=lo&&m<=hi&&s.size<4)s.add(m);
  for(const v of near(ans,lo,6,hi))if(s.size<4)s.add(v);return shuffle([...s])}
/* n different values from mk() */
function many(n,mk){const out=[],seen=new Set();let g=0;while(out.length<n&&g++<300){const v=mk(),k=String(v);if(!seen.has(k)){seen.add(k);out.push(v)}}while(out.length<n)out.push(mk());return out}
const rowsW=n=>n===1?'1 row':n+' rows';

const GAMES={};
/* ---------- Grouping Lab: the Fish Parade ---------- */
GAMES.groups={id:'groups',title:'Fish Parade',icon:'🐟',item:'🐟',intro:'Help the fish get into their parade floats! Every round you get right first time puts a fish in the parade.',
  rounds(){
    const equal=(R,S)=>({say:`Put <b>${S} fish</b> in each of the ${R} rings.`,tool:'rings',setup:{fish:R*S,size:S,rings:R},goal:'equal',
      hints:[`Every ring needs ${S} fish. Count as you go: ${count(S)}.`],done:`${R} groups of ${S}: ${R} × ${S} = ${R*S}.`});
    const total=(R,S)=>({say:`Here are <b>${R} rings</b> with <b>${S} fish</b> in each. How many fish in all?`,tool:'rings',setup:{fish:R*S,size:S,rings:R,filled:true},
      ask:{ans:R*S,choices:opts(R*S,[R+S,R*S+S,R*S-S],1)},hints:[`Count by ${S}s, one ring at a time.`],
      why:`Count by ${S}s: ${skip(S,R)}. ${R} × ${S} = ${R*S}.`});
    const share=(R,q)=>({say:`Share <b>${R*q} fish</b> fairly into <b>${R} rings</b>.`,tool:'rings',setup:{fish:R*q,rings:R},goal:'share',
      hints:[`Give one fish to each ring, then go round again until the pond is empty.`],done:`Each ring has ${q}: ${R*q} ÷ ${R} = ${q}.`});
    const groups=(S,g,r)=>({say:`Make groups of <b>${S}</b>. Tap <b>＋ New ring</b>, then fill it. Stop when there aren’t ${S} fish left.`,
      tool:'rings',setup:{fish:g*S+r,size:S,rings:0,add:true,maxRings:6},goal:'groups',
      hints:[`Make rings of ${S} until there aren’t ${S} fish left in the pond.`],
      done:r?`${g} groups of ${S}, and ${r} left over: ${g*S+r} ÷ ${S} = ${g} r ${r}.`:`${g} groups of ${S}: ${g*S} ÷ ${S} = ${g}.`});
    const [e1,e2]=many(2,()=>[rnd(2,4),rnd(2,5)]),[t1,t2]=many(2,()=>[rnd(2,5),rnd(2,5)]),[s1,s2]=many(2,()=>[rnd(2,4),rnd(2,4)]);
    const gp=()=>{const S=rnd(2,5),g=rnd(2,Math.min(4,Math.floor(19/S)));return[S,g,rnd(0,S-1)]},[g1,g2]=many(2,gp);
    return[equal(...e1),total(...t1),share(...s1),groups(...g1),total(...t2),equal(...e2),groups(...g2),share(...s2)]}};

/* ---------- Number Line Lab: Lily Pad Hop ---------- */
GAMES.line={id:'line',title:'Lily Pad Hop',icon:'🪷',item:'🪷',intro:'Train with Hoppy for the big race! Every round you get right first time wins Hoppy a lily pad.',
  rounds(){const LINE={from:0,to:20};
    const place=n=>({say:`Put Hoppy on <b>${n}</b>.`,tool:'line',setup:{...LINE,start:0,place:true},goal:{kind:'at',n},
      hints:[`Tap <b>Hop +1</b> or drag Hoppy, and watch the yellow bubble. Stop at ${n}.`],done:`Hoppy is on ${n}.`});
    const on=(a,b)=>({say:`Hoppy is on <b>${a}</b>. Hop to add <b>${b}</b>.`,tool:'line',setup:{...LINE,start:a,steps:[1],dir:'fwd'},goal:{kind:'move',by:b},
      hints:[`Make ${b} hops forward. Don’t count the ${a} you start on.`],done:`${a} + ${b} = ${a+b}.`});
    const back=(a,b)=>({say:`Hoppy is on <b>${a}</b>. Hop back to take away <b>${b}</b>.`,tool:'line',setup:{...LINE,start:a,steps:[1],dir:'back'},goal:{kind:'move',by:-b},
      hints:[`Make ${b} hops back. Don’t count the ${a} you start on.`],done:`${a} − ${b} = ${a-b}.`});
    const read=(a,b,op)=>{const r=op==='+'?a+b:a-b,d=op==='+'?1:-1;
      return{say:`Hoppy started on <b>${a}</b> and made these hops. What is <b>${a} ${op} ${b}</b>?`,tool:'line',setup:{...LINE,start:a,jumps:Array(b).fill(d),hideCounts:true},
        ask:{ans:r,choices:opts(r,[r-d,r+d,a],0,20)},hints:[`Count the hops, then look where Hoppy landed.`],why:`${a} ${op} ${b} = ${r}.`}};
    const next=(s,g)=>({say:`Count by ${s}s: <b>${skip(s,g)}, …</b> What comes next?`,ask:{ans:s*(g+1),choices:opts(s*(g+1),[s*g+1,s*(g+2),s*(g+1)-1],1)},
      hints:[`One more jump of ${s}. What is ${s*g} + ${s}?`],why:`${s*g} + ${s} = ${s*(g+1)}.`});
    const jumps=(s,g)=>({say:`Start on 0 and make <b>jumps of ${s}</b> to <b>${s*g}</b>.`,tool:'line',setup:{from:0,to:s*(g+1),start:0,steps:[s],dir:'fwd',snap:s,every:s},
      goal:{kind:'skip',size:s,n:s*g},hints:[`Count by ${s}s as you jump: ${skip(s,g)}.`],done:`${skip(s,g)}. ${g} jumps of ${s}: ${g} × ${s} = ${s*g}.`});
    const add=()=>{const b=rnd(2,6);return[rnd(2,18-b),b]},take=()=>{const b=rnd(2,6);return[rnd(b+2,18),b]};
    return[place(rnd(5,15)),on(...add()),back(...take()),read(...add(),'+'),next(pick([2,5,10]),rnd(3,5)),read(...take(),'−'),jumps(pick([2,5]),rnd(3,4)),
      rnd(0,1)?on(...add()):back(...take())]}};

/* ---------- Tens and Ones Lab: Block Shop ---------- */
GAMES.tens={id:'tens',title:'Block Shop',icon:'🧱',item:'🧱',intro:'Help Bea the beaver fill wood orders for the stage! Every round you get right first time earns a plank.',
  rounds(){const T=n=>Math.floor(n/10),O=n=>n%10,tW=n=>n===1?'1 ten':n+' tens',oW=n=>n===1?'1 one':n+' ones';
    const build=n=>({say:`Bea’s order: <b>${n}</b>. Build it with <b>＋ Ten</b> and <b>＋ One</b>.`,tool:'blocks',setup:{mode:'build'},goal:{kind:'build',n},
      hints:[`${n} is ${tW(T(n))} and ${oW(O(n))}.`],done:`${tW(T(n))} and ${oW(O(n))} make ${n}.`});
    const what=n=>({say:`What number do these blocks make?`,tool:'blocks',setup:{mode:'build',tens:T(n),ones:O(n),hideCounts:true},
      ask:{ans:n,choices:opts(n,[O(n)*10+T(n),T(n)+O(n),n+10,n-10],1,99)},hints:[`Count the ten rods by 10s, then count on the ones.`],
      why:`${tW(T(n))} and ${oW(O(n))} make ${n}.`});
    const add=(a,b)=>({say:`The mat has <b>${a}</b>. Move the <b>${b}</b> from the tray onto the mat, then trade 10 ones for a ten.`,
      tool:'blocks',setup:{mode:'add',tens:T(a),ones:O(a),tray:[T(b),O(b)]},goal:{kind:'add'},
      hints:[`Tap each block in the tray. Then trade 10 ones for a ten.`],done:`${a} + ${b} = ${a+b}.`});
    const take=(a,b)=>({say:`The mat has <b>${a}</b>. Take away <b>${b}</b>. Break a ten if you need more ones.`,tool:'blocks',setup:{mode:'take',tens:T(a),ones:O(a)},
      goal:{kind:'take',t:T(b),o:O(b)},hints:[`Not enough ones? Tap <b>Break 1 ten → 10 ones</b>. Then take away ${oW(O(b))} and ${tW(T(b))}.`],done:`${a} − ${b} = ${a-b}.`});
    const carry=()=>{const a1=rnd(3,9),b1=rnd(10-a1,9),a10=rnd(1,4),b10=rnd(1,Math.min(4,8-a10));return[a10*10+a1,b10*10+b1]};
    const borrow=()=>{const a10=rnd(3,8),a1=rnd(0,7),b1=rnd(a1+1,9),b10=rnd(1,a10-1);return[a10*10+a1,b10*10+b1]};
    const [n1,n2,n3,n4]=many(4,()=>rnd(2,9)*10+rnd(1,9));
    return[build(n1),what(n2),build(n3),add(...carry()),what(n4),take(...borrow()),add(...carry()),take(...borrow())]}};

/* ---------- Fraction Bars Lab: Cake Cutters ---------- */
const EQ=[[1,2,4],[1,2,6],[1,2,8],[1,3,6],[2,3,6],[1,4,8],[3,4,8]];
GAMES.bars={id:'bars',title:'Cake Cutters',icon:'🍰',item:'🍰',intro:'Help Bix the badger share the long cake! Every round you get right first time serves a slice.',
  rounds(){
    function fopts(an,ad,mistakes){const out=[F(an,ad)],seen=new Set([an+'/'+ad]);
      for(const [n,d] of mistakes){if(out.length>=4)break;if(!(n>=1&&d>=2&&n<d&&d<=12)||seen.has(n+'/'+d)||n*ad===an*d)continue;seen.add(n+'/'+d);out.push(F(n,d))}
      return shuffle(out)}
    const make=(n,d)=>({say:`Cut the cake into <b>${d} equal parts</b> and colour <b>${n}</b>. That’s ${F(n,d)}.`,tool:'bars',setup:{bars:[{d:1,split:true,shade:true}]},
      goal:{kind:'shade',bar:0,n,d},hints:[`Tap <b>${d}</b> next to Parts, then colour ${n}.`],done:`${n} of ${d} equal parts: ${F(n,d)}.`});
    const what=(n,d)=>({say:`What fraction of the cake is coloured?`,tool:'bars',setup:{bars:[{d,n}],hideCounts:true},
      ask:{ans:F(n,d),choices:fopts(n,d,[[d-n,d],[n,d-n],[n+1,d],[n,d+1],[n-1,d]])},
      hints:[`Count all the equal parts for the bottom number, then the coloured parts for the top.`],why:`${n} coloured out of ${d} equal parts is ${F(n,d)}.`});
    const bigger=(a,b,c,d)=>{const eq=a*d===c*b,big=a*d>c*b?[a,b]:[c,d];
      return{say:`Which is bigger, <b>${F(a,b)}</b> or <b>${F(c,d)}</b>?`,tool:'bars',setup:{bars:[{d:b,n:a},{d,n:c}]},
        ask:{ans:eq?SAME:F(...big),choices:[...shuffle([F(a,b),F(c,d)]),SAME]},hints:[`The colour that reaches further is bigger. Same place? Then they’re the same.`],
        why:eq?`${F(a,b)} = ${F(c,d)}: the colour ends in the same place.`:`The colour for ${F(...big)} reaches further, so it’s bigger.`}};
    const same=e=>({say:`The bottom bar has ${e[2]} parts. Colour the <b>same amount</b> as ${F(e[0],e[1])}.`,tool:'bars',setup:{bars:[{d:e[1],n:e[0]},{d:e[2],shade:true}],guide:true},
      goal:{kind:'same',bar:1,as:0},hints:[`Each top part is the same as ${e[2]/e[1]} bottom parts.`],done:`${F(e[0],e[1])} = ${F(e[0]*e[2]/e[1],e[2])}.`});
    const frac=()=>{const d=rnd(2,8);return[rnd(1,d-1),d]};
    const pair=()=>{for(;;){const b=rnd(2,8),d=rnd(2,8),a=rnd(1,b-1),c=rnd(1,d-1);if(a*d===c*b?b!==d:Math.abs(a/b-c/d)>=1/12)return[a,b,c,d]}};
    const [m1,m2]=many(2,frac),[w1,w2]=many(2,()=>{const d=rnd(3,8);return[rnd(1,d-1),d]}),[q1,q2]=shuffle(EQ.slice()).slice(0,2);
    return[make(...m1),what(...w1),bigger(...pair()),same(q1),make(...m2),bigger(...pair()),what(...w2),same(q2)]}};

/* ---------- Array Lab: Garden Rows ---------- */
GAMES.array={id:'array',title:'Garden Rows',icon:'🌻',item:'🌻',intro:'Help Pip plant the flower garden! Every round you get right first time plants a sunflower.',
  rounds(){const ns=(lo,hi)=>()=>{for(;;){const r=rnd(lo,hi),c=rnd(lo,hi);if(r!==c)return[r,c]}};
    const build=(r,c)=>({say:`Plant <b>${rowsW(r)} of ${c}</b>. Use ＋ next to Rows and Columns, or tap a dot to make it the corner.`,tool:'array',setup:{rows:1,cols:1,build:true},
      goal:{kind:'size',r,c},hints:[`Rows go across: you need ${rowsW(r)}. Each row needs ${c} dots.`],done:`${rowsW(r)} of ${c}: ${r} × ${c} = ${r*c}.`});
    const total=(r,c)=>({say:`How many flowers are there in all?`,tool:'array',setup:{rows:r,cols:c,hideCounts:true},
      ask:{ans:r*c,choices:opts(r*c,[r+c,r*c+c,r*c-c],1)},hints:[`Count by ${c}s, one row at a time.`],why:`Count by ${c}s: ${skip(c,r)}. ${r} × ${c} = ${r*c}.`});
    const fact=(r,c)=>{const ans=`${r} × ${c}`,o=[ans];for(const m of shuffle([`${r} + ${c}`,`${r+1} × ${c}`,`${r} × ${c+1}`,`${r} × ${r}`]))if(o.length<4&&!o.includes(m)&&m!==`${c} × ${r}`)o.push(m);
      return{say:`Which times fact does this garden show?`,tool:'array',setup:{rows:r,cols:c,hideCounts:true},ask:{ans,choices:shuffle(o)},
        hints:[`Count the rows first, then the flowers in one row.`],why:`${rowsW(r)} of ${c}: ${r} × ${c} = ${r*c}.`}};
    const turn=(r,c)=>({say:`You know <b>${r} × ${c} = ${r*c}</b>. So what is <b>${c} × ${r}</b>?`,tool:'array',setup:{rows:r,cols:c,total:true},
      ask:{ans:r*c,choices:opts(r*c,[r*c+r,r*c-c,r+c],1)},hints:[`${c} × ${r} is the same garden, turned on its side.`],why:`${c} × ${r} = ${r} × ${c} = ${r*c}.`});
    const [b1,b2]=many(2,ns(2,5)),[t1,t2]=many(2,ns(2,6)),f1=ns(2,6)(),u1=ns(3,9)();
    return[build(...b1),total(...t1),fact(...f1),turn(...u1),build(...b2),total(...t2),fact(...ns(3,7)()),turn(...ns(4,9)())]}};

/* ---------- Balance Lab: Pumpkin Weigh-In ---------- */
GAMES.scale={id:'scale',title:'Pumpkin Weigh-In',icon:'🎃',item:'🎃',intro:'Help Farmer Moss weigh the pumpkins! Every round you get right first time wins a pumpkin ribbon.',
  rounds(){
    const fill=(l,r)=>({say:`Make the scale balance. Put weights on the <b>right side</b>.`,tool:'scale',setup:{left:l,right:r,edit:'right',supply:[1,2,5]},goal:{kind:'balance'},
      hints:[`The left side is ${sum(l)}. Make the right side ${sum(l)} too.`],done:`Both sides are ${sum(l)}.`});
    const isTrue=(l,r)=>{const L=sum(l),R=sum(r),ok=L===R;
      return{say:`Is it true that <b>${l.join(' + ')} = ${r.join(' + ')}</b>?`,tool:'scale',setup:{left:l,right:r,hideCounts:true},ask:{ans:ok?YES:NO,choices:[YES,NO]},
        hints:[`Look at the scale. Is it level?`],why:ok?`Both sides are ${L}.`:`One side is ${L} and the other is ${R}, so the scale tips.`}};
    const box=(a,x,first)=>({say:`What’s in the box? <b>${first?`? + ${a}`:`${a} + ?`} = ${a+x}</b>`,tool:'scale',setup:{left:first?['?',a]:[a,'?'],right:[a+x],box:x},
      ask:{ans:x,choices:opts(x,[a+x,x+1,x-1,a],0)},hints:[`Count on from ${a} to ${a+x}, or take ${a} away from ${a+x}.`],why:`${a} + ${x} = ${a+x}. The box has ${x}.`});
    const tf=()=>{const a=rnd(2,7),b=rnd(2,7),t=rnd(0,1)===1,c=rnd(1,a+b-1);return[[a,b],[c,t?a+b-c:a+b-c+pick([1,-1].filter(k=>a+b-c+k>=1))]]};
    const pk=()=>{for(;;){const p=rnd(2,8),q=rnd(2,8),r=rnd(2,p+q-1);if(p+q<=14)return[[p,q],[r]]}};
    return[fill([rnd(2,6),rnd(2,6)],[]),isTrue(...tf()),box(rnd(4,9),rnd(2,8),false),fill(...pk()),isTrue(...tf()),box(rnd(5,10),rnd(3,9),true),
      fill([rnd(5,9),rnd(5,9)],[rnd(3,6)]),box(rnd(6,12),rnd(4,9),rnd(0,1)===1)]}};

/* ---------- Coin Shop Lab: Pay Exactly (the rounds use the lessons' step makers in lessons-coins.js) ---------- */
GAMES.coins={id:'coins',title:'Pay Exactly',icon:'🪙',item:'🪙',intro:'Help Remy the raccoon run the toy stall! Every round you get right first time puts a shiny coin in the money box.',
  rounds(){const K=Lab.coinSteps,CM=LabTools.coinMath,M=CM.money,toys=shuffle(K.TOYS.slice()),SMALL=[5,10,25],ALL=[5,10,25,100,200];
    const pay=(n,purse,toy)=>K.buildAmt(n,purse,null,`A customer wants the <b>${toy}</b>. It costs <b>${M(n)}</b>. Pay exactly: put ${M(n)} on the tray.`,{price:n});
    const [d1,d2]=many(2,K.deal),[h1,h2]=[K.handful(false),K.handful(true)];
    return[pay(rnd(5,19)*5,SMALL,toys[0]),K.countQ(h1,null,`Remy found these coins. How much money is it?`),pay(rnd(21,59)*5,ALL,toys[1]),
      K.buildFew(rnd(6,19)*5,SMALL),K.countQ(h2,null,`How much is in Remy’s money box?`),K.buildChange(...d1,toys[2]),K.waysQ(rnd(6,19)*5),
      K.askChange(...d2,null,`The <b>${toys[3]}</b> costs <b>${M(d2[0])}</b>. You pay with <b>${CM.payName(d2[1])}</b>. How much change does Remy give you?`,toys[3])]}};
Lab.GAMES=GAMES;

/* ---------- the game player ---------- */
const ROUNDS=8;
const starsFor=got=>got>=7?3:got>=5?2:1;
function games(){return A.get('lab',{}).games||{}}
function saveGame(id,got,stars){const s=A.get('lab',{});s.games=s.games||{};const g=s.games[id]||{plays:0,best:0,bestGot:0};
  g.plays++;g.last=Lab.today();g.lastGot=got;if(stars>g.best)g.best=stars;if(got>g.bestGot)g.bestGot=got;s.games[id]=g;A.set('lab',s)}

function playGame(G,mount,opts={}){
  let rounds=Lab.nextSet('game-'+G.id,()=>G.rounds()),i=0,tool=null,tries=0,busy=false,stopped=false,got=0;const marks=[];
  mount.innerHTML=`<div class="lp lg">
    <div class="lp-top"><button class="btn alt lp-exit">&larr; Lessons</button><h1 class="lp-title">${G.icon} ${G.title}</h1><div class="lp-voice"></div></div>
    <div class="lg-track" role="img"></div>
    <div class="lp-tutor"><div class="lp-owl">${Lab.OWL}</div><div class="lp-msgs" aria-live="polite"></div></div>
    <div class="lp-stage" hidden><div class="lp-pic"></div><div class="lp-tool"></div></div>
    <div class="lp-ctl"></div></div>`;
  const msgs=$('.lp-msgs',mount),stage=$('.lp-stage',mount),toolEl=$('.lp-tool',mount),pic=$('.lp-pic',mount),ctl=$('.lp-ctl',mount),track=$('.lg-track',mount);
  $('.lp-exit',mount).onclick=()=>{Lab.hush();opts.onExit&&opts.onExit()};
  let last='';
  Lab.voiceBar($('.lp-voice',mount),()=>last);
  function post(texts,kind=''){texts=[].concat(texts).filter(Boolean);if(stopped||!texts.length)return;
    const tip=$('.lp-tip',ctl);if(tip)tip.innerHTML=kind==='nudge'?texts.join(' '):'';if(kind==='nudge')msgs.querySelectorAll('.lp-b.nudge').forEach(b=>b.remove());
    for(const t of texts){const b=document.createElement('div');b.className='lp-b '+kind;b.innerHTML=`<p>${t}</p>${Lab.canSpeak()?'<button class="lp-hear" aria-label="Hear it again">🔊</button>':''}`;
      const h=$('.lp-hear',b);if(h)h.onclick=()=>Lab.say(t,true);msgs.appendChild(b)}
    last=texts.join(' ');Lab.say(last)}
  function paintTrack(){track.innerHTML=Array.from({length:ROUNDS},(_,k)=>`<span class="lg-slot${k===i&&i<ROUNDS?' now':''}${marks[k]==='got'?' got':marks[k]?' help':''}">${marks[k]==='got'?G.item:marks[k]?'✓':k+1}</span>`).join('');
    track.setAttribute('aria-label',`Round ${Math.min(i+1,ROUNDS)} of ${ROUNDS}. ${got} ${got===1?'prize':'prizes'} so far.`)}
  const focusFirst=()=>{const t=ctl.querySelector('button:not(:disabled)');if(t)t.focus({preventScroll:true})};
  function nextBtn(){const n=document.createElement('div');n.className='row';n.style.marginTop='14px';
    n.innerHTML=`<button class="btn lp-next">${i+1<ROUNDS?'Next round ▶':'See my prizes ▶'}</button>`;ctl.appendChild(n);
    $('.lp-next',n).onclick=()=>{i++;i<ROUNDS?show():finish()};$('.lp-next',n).focus({preventScroll:true});n.scrollIntoView({block:'nearest',behavior:A.reduce?'auto':'smooth'})}
  function win(why){marks[i]=tries?'help':'got';Lab.pipMood(mount,'happy');Lab.fx('right',i);if(!tries){got++;post(`<b>${pick(['Yes!','Great job!','You got it!','Super!','Brilliant!'])}</b> ${G.item} ${why||''}`,'good')}
    else post(`<b>That’s it!</b> ${why||''}`,'good');paintTrack();nextBtn()}
  function show(){const st=rounds[i];tries=0;busy=false;msgs.innerHTML='';pic.innerHTML='';ctl.innerHTML='';paintTrack();
    if(tool){tool.destroy();tool=null}toolEl.innerHTML='';
    if(st.tool)tool=LabTools[st.tool](toolEl,st.setup,{nudge:t=>post(t,'nudge'),goal:()=>rounds[i]&&rounds[i].goal});
    stage.hidden=!tool&&!st.pic;if(st.pic)pic.innerHTML=st.pic;if(tool)tool.lock(st.goal==null);
    msgs.insertAdjacentHTML('beforeend',`<span class="lp-tag">Round ${i+1} of ${ROUNDS}</span>`);
    /* round 1 starts with Pip saying what the game is about */
    post(i===0?[G.intro,...[].concat(st.say)]:st.say);st.ask?ask(st):build(st);$('.lp-tutor',mount).scrollIntoView({block:'nearest',behavior:A.reduce?'auto':'smooth'})}
  function build(st){ctl.innerHTML=`<p class="lp-tip" aria-hidden="true"></p><button class="btn lp-done">I’m done ✔</button>`;
    $('.lp-done',ctl).onclick=async()=>{if(busy)return;const r=tool.check(st.goal);
      if(r.ok){tool.lock(true);ctl.innerHTML='';win(st.done);return}
      tries++;A.shake($('.lp-done',ctl));Lab.pipMood(mount,'think');Lab.fx('wrong');
      if(tries===1){post(`${r.msg?r.msg+' ':''}${st.hints[0]}`,'nudge');return}
      /* from the second miss: "watch me" does a step on the tool; if that finishes it, the round is won with help */
      busy=true;post(`${r.msg?r.msg+' ':''}Watch me help.`,'nudge');await tool.auto(st.goal);if(window.Voice&&Voice.after)await new Promise(r=>Voice.after(r,0,{skip:false}));busy=false;if(stopped)return;
      if(tool.check(st.goal).ok){tool.lock(true);ctl.innerHTML='';win(st.done);return}
      tool.lock(false);post('Your turn! Press “I’m done” when it looks right.','nudge');tool.focus()};
    tool.focus()}
  function ask(st){const q=st.ask;ctl.innerHTML=`<p class="lp-tip" aria-hidden="true"></p><div class="choices">${q.choices.map(v=>`<button class="choice" data-v="${v}">${v}</button>`).join('')}</div>`;
    ctl.querySelectorAll('.choice').forEach(b=>b.onclick=()=>{if(busy)return;
      if(b.dataset.v===String(q.ans)){ctl.querySelectorAll('.choice').forEach(x=>x.disabled=true);b.classList.add('good');win(st.why);return}
      tries++;A.shake(b);b.disabled=true;Lab.pipMood(mount,'think');Lab.fx('wrong');
      if(tries===1){post(st.hints[0],'nudge');focusFirst();return}
      /* second miss: show the right answer and why, then move on */
      ctl.querySelectorAll('.choice').forEach(x=>{x.disabled=true;if(x.dataset.v===String(q.ans))x.classList.add('good')});
      post(`The answer is <b>${q.ans}</b>. ${st.why}`,'nudge');marks[i]='help';paintTrack();nextBtn()});
    focusFirst()}
  function finish(){Lab.hush();if(tool){tool.destroy();tool=null}toolEl.innerHTML='';stage.hidden=true;paintTrack();
    const stars=starsFor(got),before=(games()[G.id]||{}).best||0;A.addStars(stars);saveGame(G.id,got,stars);A.confetti();Lab.pipMood(mount,'dance');Lab.fx('done');
    /* 3 stars (7 or 8 right first time) is mastered: the first time, Pip gives this Lab's sticker for My Burrow */
    const sid='lab-'+G.id,stk=stars===3&&window.Burrow&&Burrow.STICKERS[sid]&&Burrow.give(sid);if(stk)setTimeout(()=>Lab.fx('sticker'),900);
    msgs.innerHTML=`<div class="lg-end" role="img" aria-label="${stars} ${stars===1?'star':'stars'}">${'⭐'.repeat(stars)}<span class="lg-off">${'☆'.repeat(3-stars)}</span></div>`;
    post([got>=4?`<b>${G.title} done!</b> You got ${got} of ${ROUNDS} right first time ${G.item} and earned ${stars} ${stars===1?'star':'stars'}.`
        :`<b>${G.title} done!</b> You finished all ${ROUNDS} rounds and earned ${stars} ${stars===1?'star':'stars'}${got?`, with ${got} ${G.item} right first time`:''}.`,
      stars>before&&before?`That’s a new best!`:stars<3?`Get 7 or 8 right first time for 3 stars.`:`Top marks!`,
      stk?`Pip gives you a sticker for your burrow: the ${Burrow.STICKERS[sid].name}!`:''],'good');
    if(stk)msgs.insertAdjacentHTML('beforeend',`<div class="newstk" role="img" aria-label="A new sticker: ${Burrow.STICKERS[sid].name}">${Burrow.svg(sid)}</div>`);
    ctl.innerHTML=`<div class="row">${stk?'<a class="btn" href="../../burrow/index.html"><span aria-hidden="true">🏡</span> Put it in my burrow</a>':''}<button class="btn${stk?' alt':''} lg-again">Play again</button><button class="btn alt lp-all">All lessons</button></div>`;
    $('.lg-again',ctl).onclick=()=>{rounds=Lab.nextSet('game-'+G.id,()=>G.rounds());i=0;got=0;marks.length=0;show()};$('.lp-all',ctl).onclick=()=>opts.onExit&&opts.onExit();
    focusFirst();opts.onDone&&opts.onDone(G,got,stars)}
  show();
  return{stop(){stopped=true;Lab.hush();tool&&tool.destroy()}}}
Lab.playGame=playGame;Lab.gameResults=games;
})();

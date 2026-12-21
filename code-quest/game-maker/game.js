/* Game Maker engine: sprites on a 9 × 7 stage, event scripts, a score, and the challenge checker.
   Pure (works in the browser and in Node) except Game.stage(), which draws the stage in a page.

   A game = {sprites:[{id, kind, x, y, dir, hidden}], score} plus progs: {spriteId: [script, …]}.
     x 0–8 goes right, y 0–6 goes down. dir is 'up' | 'right' | 'down' | 'left'.
   A script = {when, do:[…], id?}:
     when 'start' (when ▶ is pressed), 'key' (+ key: 'left'|'right'|'up'|'down'|'space'),
     'click' (when this sprite is clicked), 'tick' (+ every: 0.5 | 1 | 2 seconds).
   Commands (each is one block; an if is one block plus the blocks inside it):
     {c:'move',n}  walk n steps the way the sprite faces; it stops at the edge of the stage
     {c:'turn',d:'right'|'left'|'around'}   {c:'point',d:'up'|…}
     {c:'jump'}  jump to a random empty square   {c:'hide'} {c:'show'}   {c:'say',t}
     {c:'set',n} {c:'change',n}  the score
     {c:'if',test:'touch',who, do:[…]}  {c:'if',test:'edge', do}  {c:'if',test:'score',n, do}  (score is at least n)
     {c:'win'}  {c:'lose'}  (game over)
   Scripts run straight through (no waiting inside a script), so a run never hangs. Time moves in half-second ticks.
   Blockly: fromState(json) and toState(progs) turn Blockly's saved JSON into scripts and back, so the page, the
   "No dragging?" buttons and the check script all share one program format. */
(function(root){
const W=9,H=7,MAXB=40;
const DIRS={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]},ORDER=['up','right','down','left'];
const KEYS=['right','left','up','down','space'];
const KEYNAME={right:'→ right arrow',left:'← left arrow',up:'↑ up arrow',down:'↓ down arrow',space:'space'};
const KEYSHORT={right:'→',left:'←',up:'↑',down:'↓',space:'space'};
const SAYS=['Hi!','Yay!','Got it!','Ouch!','Boo!','I win!'];
const MOVES=[1,2,3],EVERY=[0.5,1,2],SETS=[0,1,5,10],CHANGES=[1,2,5,10,-1],SCORES=[1,2,3,4,5,6,8,10,15,20];
/* Costumes. Bolt is drawn by shared/bolt.js; the rest are emoji. */
const KINDS={bolt:{icon:'',name:'Bolt'},star:{icon:'⭐',name:'Star'},gem:{icon:'💎',name:'Gem'},coin:{icon:'🪙',name:'Coin'},apple:{icon:'🍎',name:'Apple'},
  ghost:{icon:'👻',name:'Ghost'},bat:{icon:'🦇',name:'Bat'},cat:{icon:'🐱',name:'Cat'},frog:{icon:'🐸',name:'Frog'},rocket:{icon:'🚀',name:'Rocket'},
  flag:{icon:'🚩',name:'Flag'},ball:{icon:'⚽',name:'Ball'},fish:{icon:'🐟',name:'Fish'},cake:{icon:'🍰',name:'Cake'}};
const kindOf=s=>s.kind||s.id.replace(/\d+$/,'');
const nameOf=s=>{const k=KINDS[kindOf(s)]||{name:s.id},m=/(\d+)$/.exec(s.id);return k.name+(m?' '+m[1]:'')};
const iconOf=s=>(KINDS[kindOf(s)]||{icon:'❓'}).icon;

/* ---------- Counting and walking programs ---------- */
const size=list=>list.reduce((s,c)=>s+1+(c.do?size(c.do):0),0);           /* a script's hat counts too */
const sizeAll=progs=>Object.values(progs||{}).reduce((s,p)=>s+size(p),0);
function each(list,fn,path=[]){list.forEach((c,i)=>{fn(c,path.concat(i));if(c.do)each(c.do,fn,path.concat(i))})}
function some(progs,fn){let hit=false;for(const p of Object.values(progs||{}))each(p,c=>{if(fn(c))hit=true});return hit}
const clean=progs=>JSON.parse(JSON.stringify(progs||{},(k,v)=>k==='id'?undefined:v));
/* The block kinds a program uses (names as in a level's `blocks` list). */
function kindsUsed(progs){const k=new Set();for(const p of Object.values(progs||{}))each(p,c=>k.add(c.when?c.when:c.c==='if'?c.test:c.c));return k}

/* ---------- Random numbers you can repeat (tests use a seed) ---------- */
function rng(seed){let a=(seed>>>0)||Math.floor(Math.random()*2**31);return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------- The world ---------- */
function world(game,progs,o={}){
  return{sprites:game.sprites.map(s=>({id:s.id,kind:kindOf(s),x:s.x,y:s.y,dir:s.dir||'right',hidden:!!s.hidden,said:''})),
    progs:progs||{},score:game.score||0,t:0,ticks:0,state:'ready',rnd:rng(o.seed),ran:[],fx:[],budget:0}}
const sprite=(w,id)=>w.sprites.find(s=>s.id===id);
const out=(x,y)=>x<0||y<0||x>=W||y>=H;
const touching=(w,a,id)=>{const b=sprite(w,id);return!!b&&b!==a&&!a.hidden&&!b.hidden&&a.x===b.x&&a.y===b.y};
const atEdge=s=>{const [dx,dy]=DIRS[s.dir];return out(s.x+dx,s.y+dy)};
function test(w,s,c){if(c.test==='touch')return touching(w,s,c.who);if(c.test==='edge')return atEdge(s);if(c.test==='score')return w.score>=c.n;return false}
function exec(w,s,list){for(const c of list){if(w.state!=='running')return;if(++w.budget>2000)return;
  if(c.c==='move'){for(let i=0;i<c.n;i++){const [dx,dy]=DIRS[s.dir];if(out(s.x+dx,s.y+dy)){w.fx.push({k:'edge',id:s.id});break}s.x+=dx;s.y+=dy;w.fx.push({k:'move',id:s.id})}}
  else if(c.c==='turn'){const i=ORDER.indexOf(s.dir);s.dir=ORDER[(i+(c.d==='right'?1:c.d==='left'?3:2))%4];w.fx.push({k:'turn',id:s.id})}
  else if(c.c==='point'){s.dir=c.d;w.fx.push({k:'turn',id:s.id})}
  else if(c.c==='jump'){const free=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!(x===s.x&&y===s.y)&&!w.sprites.some(o=>o!==s&&!o.hidden&&o.x===x&&o.y===y))free.push([x,y]);
    if(free.length){const [x,y]=free[Math.floor(w.rnd()*free.length)];s.x=x;s.y=y;w.fx.push({k:'jump',id:s.id})}}
  else if(c.c==='hide'){s.hidden=true;w.fx.push({k:'hide',id:s.id})}
  else if(c.c==='show'){s.hidden=false;w.fx.push({k:'show',id:s.id})}
  else if(c.c==='say'){s.said=c.t;w.fx.push({k:'say',id:s.id,t:c.t})}
  else if(c.c==='set'){w.score=c.n;w.fx.push({k:'score'})}
  else if(c.c==='change'){w.score+=c.n;w.fx.push({k:'score',up:c.n>0})}
  else if(c.c==='if'){if(test(w,s,c))exec(w,s,c.do||[])}
  else if(c.c==='win'){w.state='won';w.fx.push({k:'win'})}
  else if(c.c==='lose'){w.state='lost';w.fx.push({k:'lose'})}}}
/* Run every script that matches an event, sprite by sprite, top to bottom. */
function fire(w,ev,arg){if(w.state!=='running')return;w.budget=0;
  for(const s of w.sprites.slice()){const list=w.progs[s.id]||[];
    for(let k=0;k<list.length;k++){const sc=list[k];
      const hit=sc.when===ev&&(ev==='start'||(ev==='key'&&sc.key===arg)||(ev==='click'&&arg===s.id)||(ev==='tick'&&w.ticks%Math.round((sc.every||1)*2)===0));
      if(!hit)continue;w.ran.push({sprite:s.id,k,id:sc.id});exec(w,s,sc.do||[]);if(w.state!=='running')return}}}
function start(w){w.state='running';fire(w,'start')}
function key(w,k){fire(w,'key',k)}
function click(w,id){const s=sprite(w,id);if(s&&!s.hidden)fire(w,'click',id)}
function tick(w){if(w.state!=='running')return;w.ticks++;w.t+=.5;fire(w,'tick')}

/* ---------- Checking a challenge ----------
   A test = {name, run:[action…], expect:{…}, fail:'what went wrong, in kid words'}. The game starts (▶) first.
   Actions: {key:'right',times}  {click:'star',times}  {wait:seconds}  {put:'bolt',at:[x,y]} (a tester moves a sprite)
            {seek:'star',by:'bolt',until:{score:n}|{won:true},max:seconds,avoid:'ghost'}: a tester presses the arrow
            keys to walk `by` towards `seek`, one key each half second, keeping off the `avoid` sprite's square and the
            square it faces.
   Expect: at:{id:[x,y]}, facing:{id:dir}, hidden:{id:bool}, said:{id:text}, moved:[id] (not where it started),
           apart:[a,b] (not on the same square), score:n, won:bool, lost:bool. */
/* One test, a step at a time: yields after every key, click and tick, so the page can replay it slowly. */
function* steps(w,t){start(w);yield{k:'start'};
  for(const a of t.run||[]){if(w.state!=='running')return;
    if(a.key){for(let i=0;i<(a.times||1)&&w.state==='running';i++){key(w,a.key);yield{k:'key',key:a.key}}}
    else if(a.click){for(let i=0;i<(a.times||1)&&w.state==='running';i++){click(w,a.click);yield{k:'click',id:a.click}}}
    else if(a.wait){for(let i=0;i<a.wait*2&&w.state==='running';i++){tick(w);yield{k:'tick'}}}
    else if(a.put){const s=sprite(w,a.put);s.x=a.at[0];s.y=a.at[1];yield{k:'put',id:a.put}}
    else if(a.seek){const by=sprite(w,a.by||'bolt'),goal=a.until||{};
      const done=()=>w.state!=='running'||(goal.score!=null&&w.score>=goal.score)||(goal.won&&w.state==='won');
      for(let i=0;i<(a.max||60)*2&&!done();i++){const k=seekKey(w,by,sprite(w,a.seek),a.avoid&&sprite(w,a.avoid));
        if(k){key(w,k);yield{k:'key',key:k}}if(w.state!=='running')return;tick(w);yield{k:'tick'}}}}}
/* The tester's next arrow key: closer to the target, never onto the danger's square or the square it will step to. */
function seekKey(w,by,t,bad){if(!t||t.hidden)return null;
  const ahead=s=>{const [dx,dy]=DIRS[s.dir];return out(s.x+dx,s.y+dy)?[s.x-dx,s.y-dy]:[s.x+dx,s.y+dy]};
  const danger=(x,y)=>{if(!bad||bad.hidden)return false;const [ax,ay]=ahead(bad);return(x===bad.x&&y===bad.y)||(x===ax&&y===ay)};
  const now=Math.abs(t.x-by.x)+Math.abs(t.y-by.y);if(!now)return null;
  const opts=['left','right','up','down'].map(d=>{const x=by.x+DIRS[d][0],y=by.y+DIRS[d][1];return{d,x,y,dist:Math.abs(t.x-x)+Math.abs(t.y-y)}})
    .filter(o=>!out(o.x,o.y)&&!danger(o.x,o.y)).sort((p,q)=>p.dist-q.dist);
  if(!opts.length)return null;if(opts[0].dist<now||danger(by.x,by.y))return opts[0].d;return null}
function expectOk(w,e,start0){const bad=[];
  for(const [id,[x,y]] of Object.entries(e.at||{})){const s=sprite(w,id);if(s.x!==x||s.y!==y)bad.push('at')}
  for(const [id,d] of Object.entries(e.facing||{}))if(sprite(w,id).dir!==d)bad.push('facing');
  for(const [id,h] of Object.entries(e.hidden||{}))if(sprite(w,id).hidden!==h)bad.push('hidden');
  for(const [id,t] of Object.entries(e.said||{}))if(sprite(w,id).said!==t)bad.push('said');
  for(const id of e.moved||[]){const s=sprite(w,id),o=start0.find(z=>z.id===id);if(s.x===o.x&&s.y===o.y)bad.push('moved')}
  if(e.apart){const [a,b]=e.apart.map(id=>sprite(w,id));if(a.x===b.x&&a.y===b.y&&!a.hidden&&!b.hidden)bad.push('apart')}
  if(e.score!=null&&w.score!==e.score)bad.push('score');
  if(e.won!=null&&(w.state==='won')!==e.won)bad.push('won');
  if(e.lost!=null&&(w.state==='lost')!==e.lost)bad.push('lost');
  return bad}
/* Run one test. Tests that seek or click run with three seeds (random jumps differ), and all must pass. */
function runTest(game,progs,t,seed=1){const seeds=(t.run||[]).some(a=>a.seek||a.click)?[seed,seed+101,seed+202]:[seed];
  for(const sd of seeds){const w=world(game,progs,{seed:sd}),s0=JSON.parse(JSON.stringify(w.sprites));for(const _ of steps(w,t));
    const bad=expectOk(w,t.expect||{},s0);if(bad.length)return{ok:false,bad,w,seed:sd}}
  return{ok:true}}
function check(ch,progs){return ch.tests.map(t=>({name:t.name,fail:t.fail,...runTest(ch,progs,t)}))}
const passes=(ch,progs)=>check(ch,progs).every(r=>r.ok);

/* Problems that stop a program before it runs (an empty if, too many blocks). */
function problems(progs,sprites){const prob=[];
  for(const [sid,list] of Object.entries(progs||{})){const s=sprites.find(z=>z.id===sid),nm=s?nameOf(s):sid;
    if(size(list)>MAXB)prob.push({sprite:sid,msg:`${nm} has more than ${MAXB} blocks. Take some away.`});
    each(list,c=>{if(c.c==='if'&&!(c.do||[]).length)prob.push({sprite:sid,id:c.id,msg:`An “if” block of ${nm}’s is empty. Put a block inside it, or take it away.`});
      if(c.c==='if'&&c.test==='touch'&&!sprites.some(z=>z.id===c.who))prob.push({sprite:sid,id:c.id,msg:`${nm} checks if it’s touching a sprite that isn’t in the game any more. Choose another one.`})})}
  return prob}

/* ---------- Your own game: the recipe checklist ---------- */
function recipe(game,progs){const player=game.sprites.find(s=>(progs[s.id]||[]).some(sc=>sc.when==='key'&&(sc.do||[]).some(c=>c.c==='move'||c.c==='turn'||c.c==='point'||c.c==='jump')));
  return[
    {id:'keys',text:'A key moves a sprite (when a key is pressed → move)',ok:!!player},
    {id:'score',text:'Something changes the score',ok:some(progs,c=>c.c==='change')},
    {id:'touch',text:'An “if touching” checks when two sprites meet',ok:some(progs,c=>c.c==='if'&&c.test==='touch')},
    {id:'win',text:'There’s a way to win: 🏆 win inside an “if”, or after a key or a click',ok:winnable(progs)}]}
/* A win that happens straight away at ▶ isn't a game: the win must sit inside an if, or under a key, click or clock hat. */
function winnable(progs){const inIf=l=>l.some(c=>c.c==='if'&&((c.do||[]).some(d=>d.c==='win')||inIf(c.do||[])));
  return Object.values(progs||{}).some(p=>p.some(sc=>inIf(sc.do||[])||(sc.when!=='start'&&(sc.do||[]).some(c=>c.c==='win'))))}

/* ---------- Blockly's saved JSON ⇄ scripts ---------- */
const HAT={gm_start:'start',gm_key:'key',gm_click:'click',gm_tick:'tick'};
const TYPE={start:'gm_start',key:'gm_key',click:'gm_click',tick:'gm_tick'};
function fromState(state){const top=(state&&state.blocks&&state.blocks.blocks)||[],prog=[];let loose=0;
  const list=b=>{const o=[];for(;b;b=b.next&&b.next.block){const f=b.fields||{},t=b.type,inner=()=>list(b.inputs&&b.inputs.DO&&b.inputs.DO.block);let c=null;
    if(t==='gm_move')c={c:'move',n:+f.N||1};else if(t==='gm_turn')c={c:'turn',d:f.D||'right'};else if(t==='gm_point')c={c:'point',d:f.D||'right'};
    else if(t==='gm_jump')c={c:'jump'};else if(t==='gm_hide')c={c:'hide'};else if(t==='gm_show')c={c:'show'};else if(t==='gm_say')c={c:'say',t:f.T||'Hi!'};
    else if(t==='gm_set')c={c:'set',n:+f.N||0};else if(t==='gm_change')c={c:'change',n:+f.N||1};
    else if(t==='gm_if_touch')c={c:'if',test:'touch',who:f.WHO,do:inner()};else if(t==='gm_if_edge')c={c:'if',test:'edge',do:inner()};
    else if(t==='gm_if_score')c={c:'if',test:'score',n:+f.N||1,do:inner()};else if(t==='gm_win')c={c:'win'};else if(t==='gm_lose')c={c:'lose'};
    if(c){if(b.id)c.id=b.id;o.push(c)}}return o};
  for(const b of top){const w=HAT[b.type];if(!w){loose++;continue}const f=b.fields||{},sc={when:w};if(w==='key')sc.key=f.KEY||'right';if(w==='tick')sc.every=+f.EVERY||1;
    if(b.id)sc.id=b.id;sc.do=list(b.next&&b.next.block);prog.push(sc)}
  return{prog,loose}}
function toState(prog){let y=20;const blocks=prog.map(sc=>{const b={type:TYPE[sc.when],x:20,y,fields:{}};if(sc.id)b.id=sc.id;if(sc.when==='key')b.fields.KEY=sc.key;if(sc.when==='tick')b.fields.EVERY=String(sc.every);
    const nx=chain(sc.do||[]);if(nx)b.next={block:nx};y+=60+size(sc.do||[])*44;return b});
  return{blocks:{languageVersion:0,blocks}}}
function chain(list){let first=null,prev=null;for(const c of list){const b=one(c);if(prev)prev.next={block:b};else first=b;prev=b}return first}
function one(c){const b={type:'',fields:{}};if(c.id)b.id=c.id;
  if(c.c==='if'){b.type=c.test==='touch'?'gm_if_touch':c.test==='edge'?'gm_if_edge':'gm_if_score';if(c.test==='touch')b.fields.WHO=c.who;if(c.test==='score')b.fields.N=String(c.n);const inner=chain(c.do||[]);if(inner)b.inputs={DO:{block:inner}}}
  else{b.type='gm_'+c.c;if(c.n!=null)b.fields.N=String(c.n);if(c.d)b.fields.D=c.d;if(c.t)b.fields.T=c.t}
  if(!Object.keys(b.fields).length)delete b.fields;return b}

/* ---------- Words for programs (screen readers, messages) ---------- */
function hatWords(sc){return sc.when==='start'?'when ▶ is pressed':sc.when==='key'?`when the ${KEYNAME[sc.key]} key is pressed`:sc.when==='click'?'when this sprite is clicked':`every ${sc.every===0.5?'half a second':sc.every===1?'1 second':sc.every+' seconds'}`}
function words(c,sprites){if(c.when)return hatWords(c);
  if(c.c==='move')return`move ${c.n} step${c.n>1?'s':''}`;if(c.c==='turn')return c.d==='around'?'turn around':`turn ${c.d}`;if(c.c==='point')return`point ${c.d}`;
  if(c.c==='jump')return'jump to a random spot';if(c.c==='say')return`say ${c.t}`;if(c.c==='set')return`set score to ${c.n}`;if(c.c==='change')return`change score by ${c.n}`;
  if(c.c==='if')return c.test==='touch'?`if touching ${nameOf({id:c.who})}`:c.test==='edge'?'if at the edge':`if score is at least ${c.n}`;
  if(c.c==='win')return'win the game';if(c.c==='lose')return'game over';return c.c}
const progWords=list=>list.map(c=>(c.when||c.c==='if')?`${words(c)}: ${(c.do||[]).length?progWords(c.do):'nothing'} (end)`:words(c)).join('; ');

/* ---------- The stage (browser only) ----------
   Game.stage(el, {onClick(id), onCell(x,y)}) → {draw(w, {fx, ghosts, sel, movers})}. movers: the sprites that show
   which way they face (the ones whose scripts move or turn them); leave it out to show it on every sprite.
   Sprites are buttons laid on a grid; moves slide (off with reduced motion). */
function stage(el,o={}){
  el.classList.add('gstage');el.innerHTML=`<div class="gfield" role="group" aria-label="The stage, ${W} squares across and ${H} down"></div><div class="gscore" aria-live="polite"></div><div class="gover" hidden></div>`;
  const field=el.querySelector('.gfield'),scoreEl=el.querySelector('.gscore'),over=el.querySelector('.gover');let cells=null;
  field.addEventListener('click',e=>{const b=e.target.closest('[data-sid]');if(b){o.onClick&&o.onClick(b.dataset.sid);return}
    if(o.onCell){const r=field.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*W),y=Math.floor((e.clientY-r.top)/r.height*H);if(!out(x,y))o.onCell(x,y)}});
  const face={up:-90,right:0,down:90,left:180};
  function draw(w,opt={}){
    const have=new Set();
    for(const s of w.sprites){have.add(s.id);let b=field.querySelector(`[data-sid="${s.id}"]`);
      if(!b){b=document.createElement('button');b.type='button';b.className='gspr';b.dataset.sid=s.id;
        b.innerHTML=`<span class="gpic">${s.kind==='bolt'&&window.Bolt?Bolt.svg({label:''}):`<span class="gemo">${iconOf(s)}</span>`}</span><span class="gdir" aria-hidden="true">➤</span><span class="gsay" aria-hidden="true"></span>`;field.appendChild(b)}
      b.style.left=(s.x/W*100)+'%';b.style.top=(s.y/H*100)+'%';b.hidden=s.hidden&&!opt.ghosts;b.classList.toggle('ghosted',!!(s.hidden&&opt.ghosts));
      const gd=b.querySelector('.gdir');gd.style.transform=`rotate(${face[s.dir]}deg)`;gd.hidden=!!opt.movers&&!opt.movers.has(s.id);b.classList.toggle('sel',opt.sel===s.id);
      b.setAttribute('aria-label',`${nameOf(s)}, column ${s.x+1}, row ${s.y+1}, facing ${s.dir}${s.hidden?', hidden':''}${opt.sel===s.id?', chosen':''}`);
      const say=b.querySelector('.gsay');if(s.said&&opt.fx&&opt.fx.some(f=>f.k==='say'&&f.id===s.id)){say.textContent=s.said;say.classList.add('on');clearTimeout(say._t);say._t=setTimeout(()=>say.classList.remove('on'),1600)}
      if(!s.said){say.classList.remove('on')}
      if(opt.fx&&opt.fx.some(f=>f.k==='edge'&&f.id===s.id)){b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')}}
    field.querySelectorAll('[data-sid]').forEach(b=>{if(!have.has(b.dataset.sid))b.remove()});
    scoreEl.textContent=`Score: ${w.score}`;
    over.hidden=w.state!=='won'&&w.state!=='lost';over.className='gover '+w.state;over.textContent=w.state==='won'?'🏆 You win!':w.state==='lost'?'💥 Game over':''}
  return{draw,el,field}}

const api={W,H,MAXB,DIRS,ORDER,KEYS,KEYNAME,KEYSHORT,SAYS,MOVES,EVERY,SETS,CHANGES,SCORES,KINDS,kindOf,nameOf,iconOf,
  size,sizeAll,each,some,clean,kindsUsed,rng,world,sprite,touching,atEdge,start,key,click,tick,fire,
  steps,seekKey,runTest,check,passes,problems,recipe,fromState,toState,words,hatWords,progWords,stage};
if(typeof module!=='undefined')module.exports=api;else root.Game=api;
})(typeof window!=='undefined'?window:globalThis);

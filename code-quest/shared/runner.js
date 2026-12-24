/* Code Quest command runner: one engine for every stage.
   Arrow tiles (Robot Path), repeat tiles (Loop Land), Blockly blocks and typed code all turn into the same command
   list, and this file runs that list on a grid, one step at a time.

   A puzzle is data:
     {id, map:['B..', '.#*', '..G'], best, tiles?, start?, dir?}
       map letters: B = Bolt's start, G = the charger (goal), # = rock, * = gem, . = floor. Rows must be the same length.
       best:  the fewest steps that solve it (written by tests/puzzles.js, which also checks it).
       tiles: the tiles the child may use (default: the 4 arrows).
       start: a program already on the board (Bug hunt: one step is wrong).
   A program is a list of commands: 'up' 'down' 'left' 'right' (arrows: move one square that way),
     'fwd' 'turnL' 'turnR' (move the way Bolt faces, or turn on the spot), {repeat:n, body:[...]},
     and {if:'rock', then:[...], else:[...]} (Block Builder): Bolt looks at the square in front of it (the way it faces);
     if it is a rock, the 'then' list runs, otherwise the 'else' list. Only a rock counts: the edge of the board is not a rock.
     A look is a step of its own in the run (cmd 'check', yes: true/false), so the if block lights up as Bolt looks.

   Rules: Bolt does the steps in order. A step into a rock or off the board is a bump: Bolt stays put and the run stops.
   Stepping on a gem collects it. The run is solved as soon as Bolt is on the charger with every gem collected.

   Pure parts (work in Node too, used by tests/puzzles.js):
     Runner.grid(p)       the parsed puzzle {w,h,walls,gems,start,goal}
     Runner.flatten(prog) the steps in the order they run, each with src (where it is in the program: [i] or [i,j]).
                            Only for programs without ifs (an if depends on where Bolt is, so only run() can follow it).
     Runner.run(p,prog)   {ok, reason, steps, stopAt, firstOff, extra, len, end, gemsLeft}
                            reason: 'bump' | 'short' (needs more steps) | 'lost' (went the wrong way) | 'gems' (missed a gem) | 'empty'
                            firstOff: the first step that didn't bring Bolt closer (the step to look at), or null
     Runner.solve(p)      {len, prog}: a shortest solution (breadth-first search), or null if there is none
     Runner.tiles(prog)   how many tiles a program has (a repeat is 1 tile plus the tiles inside it)
     Runner.solveTiles(p,{counts,maxBody,early})  {tiles, steps, prog}: a solution with the fewest tiles, using repeats (Loop Land)
     Runner.blocks(prog)  the same count for Block Builder: an if is 1 block plus the blocks in both its lists
     Runner.solveBlocks(p,{moves,counts,ifs,maxBody,maxBranch})  {blocks, prog}: the fewest blocks, with repeats and ifs
                            (Block Builder; see solveBlocks below for exactly which programs it searches)
     Runner.fit(p)        how wide the board is drawn, as a share of its box (1 = full width; a tall board is narrower,
                            so the whole board fits in a square and its squares are no bigger than on other boards)
   Browser part:
     Runner.board(el,p)   draws the grid with Bolt and plays a run step by step (see board() below). */
(function(root){
const MOVES={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const TURN=['up','right','down','left'];
const ARROWS=['up','down','left','right'];
const CAP=200; /* the most steps one run can take (a repeat inside a repeat can't run forever) */

function grid(p){if(p._g)return p._g;const rows=p.map,h=rows.length,w=rows[0].length,walls=new Set(),gems=[];let start=null,goal=null;
  rows.forEach((r,y)=>{if(r.length!==w)throw new Error(`${p.id}: row ${y+1} has a different length`);
    [...r].forEach((c,x)=>{if(c==='#')walls.add(x+','+y);else if(c==='*')gems.push({x,y});else if(c==='B'){if(start)throw new Error(p.id+': two B');start={x,y}}
      else if(c==='G'){if(goal)throw new Error(p.id+': two G');goal={x,y}}else if(c!=='.')throw new Error(`${p.id}: unknown map letter "${c}"`)})});
  if(!start||!goal)throw new Error(p.id+': the map needs a B and a G');
  const g={w,h,walls,gems,start,goal,dir:p.dir||'right',tiles:p.tiles||ARROWS,turtle:(p.tiles||[]).some(t=>!MOVES[t])};
  Object.defineProperty(p,'_g',{value:g,enumerable:false});return g}

function flatten(prog){const out=[];
  (function walk(list,path){for(let i=0;i<list.length;i++){if(out.length>=CAP)return;const c=list[i],src=path.concat(i);
    if(c&&typeof c==='object'&&c.repeat>0){for(let r=0;r<c.repeat&&out.length<CAP;r++)walk(c.body||[],src)}
    else if(typeof c==='string')out.push({cmd:c,src})}})(prog||[],[]);
  return out}

/* One step from state s = {x,y,dir}. Returns the new state, with bump:'rock'|'edge' if Bolt couldn't move. */
function stepOf(g,s,cmd){let dir=s.dir,d;
  if(MOVES[cmd]){dir=cmd;d=MOVES[cmd]}
  else if(cmd==='fwd')d=MOVES[dir];
  else if(cmd==='turnL'||cmd==='turnR')return{x:s.x,y:s.y,dir:TURN[(TURN.indexOf(dir)+(cmd==='turnL'?3:1))%4]};
  else return{x:s.x,y:s.y,dir};
  const x=s.x+d[0],y=s.y+d[1];
  if(x<0||y<0||x>=g.w||y>=g.h)return{x:s.x,y:s.y,dir,bump:'edge',tx:x,ty:y};
  if(g.walls.has(x+','+y))return{x:s.x,y:s.y,dir,bump:'rock',tx:x,ty:y};
  return{x,y,dir}}
/* Is there a rock in the square Bolt faces? (The edge of the board is not a rock.) */
function ahead(g,s){const d=MOVES[s.dir];return{x:s.x+d[0],y:s.y+d[1]}}
const rockAhead=(g,s)=>{const a=ahead(g,s);return g.walls.has(a.x+','+a.y)};
const gemAt=(g,x,y)=>g.gems.findIndex(q=>q.x===x&&q.y===y);
const full=g=>(1<<g.gems.length)-1;
const done=(g,s,m)=>s.x===g.goal.x&&s.y===g.goal.y&&m===full(g);
const keyOf=(g,s,m)=>g.turtle?`${s.x},${s.y},${s.dir},${m}`:`${s.x},${s.y},${m}`;

/* Breadth-first search from a state to "on the charger with every gem". Returns the shortest program, or null. */
function search(g,s0,m0){if(done(g,s0,m0))return[];
  const seen=new Map([[keyOf(g,s0,m0),null]]);let frontier=[[s0,m0]];
  while(frontier.length){const next=[];
    for(const [s,m] of frontier)for(const t of g.tiles){const n=stepOf(g,s,t);if(n.bump)continue;
      const gi=gemAt(g,n.x,n.y),nm=gi>=0?m|(1<<gi):m,k=keyOf(g,n,nm);if(seen.has(k))continue;
      seen.set(k,{from:keyOf(g,s,m),t});
      if(done(g,n,nm)){const prog=[];let c=k;while(seen.get(c)){prog.unshift(seen.get(c).t);c=seen.get(c).from}return prog}
      next.push([{x:n.x,y:n.y,dir:n.dir},nm])}
    frontier=next}
  return null}
function dist(g,s,m){const r=search(g,s,m);return r?r.length:Infinity}
function solve(p){const g=grid(p),prog=search(g,{x:g.start.x,y:g.start.y,dir:g.dir},0);return prog?{len:prog.length,prog}:null}

/* ---------- Loop Land: counting tiles, not steps ----------
   A program's tiles are what the child placed: each arrow is 1 tile, and a repeat is 1 tile plus the tiles inside it.
   [{repeat:3, body:['right']}] is 2 tiles but runs 3 steps. */
function tiles(prog){return(prog||[]).reduce((n,c)=>n+(c&&typeof c==='object'?1+tiles(c.body)+tiles(c.then)+tiles(c.else):1),0)}
const hasLoop=prog=>(prog||[]).some(c=>c&&typeof c==='object'&&c.repeat!=null);
const hasIf=prog=>(prog||[]).some(c=>c&&typeof c==='object'&&(c.if!=null||hasIf(c.body)));
/* The fewest tiles that solve a puzzle, with the tiles Loop Land offers: arrows, and repeat tiles (not inside each other)
   holding 1 to o.maxBody arrows, repeated any of o.counts times. Uniform-cost search over Bolt's squares and gems.
   o.early: also count programs that reach the charger before their last step (the run stops there and the rest is
   never used). Returns {tiles, steps, prog} or null. */
function solveTiles(p,o={}){const g=grid(p),counts=o.counts||[3],maxBody=o.maxBody||4,early=!!o.early,arrows=g.tiles.filter(t=>MOVES[t]);
  const macros=arrows.map(a=>({item:a,cost:1,seq:[a]}));
  let bodies=[[]];for(let L=1;L<=maxBody;L++){bodies=bodies.flatMap(b=>arrows.map(a=>b.concat(a)));
    for(const b of bodies)for(const n of counts){const seq=[];for(let r=0;r<n;r++)seq.push(...b);macros.push({item:{repeat:n,body:b},cost:1+b.length,seq})}}
  const key=(x,y,m)=>x+','+y+','+m,s0={x:g.start.x,y:g.start.y,m:0},k0=key(s0.x,s0.y,0);
  const best=new Map([[k0,0]]),from=new Map(),buckets=[[s0]];
  /* Walk one macro from a state: the new state, 'done' (on the charger with every gem), or null (a bump, or done too soon). */
  function walk(s,mc){let x=s.x,y=s.y,m=s.m;
    for(let i=0;i<mc.seq.length;i++){const d=MOVES[mc.seq[i]],nx=x+d[0],ny=y+d[1];
      if(nx<0||ny<0||nx>=g.w||ny>=g.h||g.walls.has(nx+','+ny))return null;x=nx;y=ny;const gi=gemAt(g,x,y);if(gi>=0)m|=1<<gi;
      if(x===g.goal.x&&y===g.goal.y&&m===full(g))return early||i===mc.seq.length-1?{x,y,m,done:true,steps:i+1}:null}
    return{x,y,m,steps:mc.seq.length}}
  for(let c=0;c<buckets.length;c++){for(const s of buckets[c]||[]){const k=key(s.x,s.y,s.m);if(best.get(k)!==c||s.done)continue;
      for(const mc of macros){const n=walk(s,mc);if(!n)continue;const nc=c+mc.cost,nk=n.done?'done':key(n.x,n.y,n.m);
        if(best.has(nk)&&best.get(nk)<=nc)continue;best.set(nk,nc);from.set(nk,{k,item:mc.item,steps:n.steps});(buckets[nc]=buckets[nc]||[]).push(n)}}
    if(best.has('done')&&best.get('done')<=c+1){const prog=[];let k='done',steps=0;while(from.has(k)){const f=from.get(k);prog.unshift(f.item);steps+=f.steps;k=f.k}
      return{tiles:best.get('done'),steps,prog:JSON.parse(JSON.stringify(prog))}}
    if(c>40)break}
  return null}

/* Run a program. Bolt follows it step by step; an if looks at the square ahead when the run gets there, so the same if
   can turn on one lap and walk on the next. The run stops at a bump, or as soon as Bolt is on the charger with every gem.
   After that the rest of the program is only counted (extra), never shown. */
function run(p,prog){const g=grid(p),steps=[];
  let s={x:g.start.x,y:g.start.y,dir:g.dir},m=0,ok=false,reason='',stopAt=null,total=0;
  /* After the run stops (solved or bumped), the rest of the program is still walked, only to count it (len, extra). */
  function one(cmd,src){if(total>=CAP)return false;total++;if(reason)return true;const n=stepOf(g,s,cmd);
    if(ok){if(!n.bump)s={x:n.x,y:n.y,dir:n.dir};return true}
    const st={k:steps.length,cmd,src,from:{x:s.x,y:s.y},to:{x:n.x,y:n.y},dir:n.dir,bump:n.bump||null,gem:null,mask:m};
    if(n.bump){st.tx=n.tx;st.ty=n.ty;steps.push(st);reason='bump';stopAt=st.k;return true}
    s={x:n.x,y:n.y,dir:n.dir};const gi=gemAt(g,s.x,s.y);if(gi>=0&&!(m&(1<<gi))){m|=1<<gi;st.gem=gi}
    st.mask=m;steps.push(st);if(done(g,s,m)){ok=true;stopAt=st.k}return true}
  function look(c,src){if(total>=CAP)return null;total++;const yes=c.if==='rock'?rockAhead(g,s):false;
    if(!ok&&!reason){const a=ahead(g,s);steps.push({k:steps.length,cmd:'check',cond:c.if,yes,src,from:{x:s.x,y:s.y},to:{x:s.x,y:s.y},dir:s.dir,ax:a.x,ay:a.y,bump:null,gem:null,mask:m})}
    return yes}
  (function walk(list,path){for(let i=0;i<list.length;i++){const c=list[i],src=path.concat(i);
      if(typeof c==='string'){if(!one(c,src))return false}
      else if(c&&typeof c==='object'&&c.repeat>0){for(let r=0;r<c.repeat;r++)if(!walk(c.body||[],src))return false}
      else if(c&&typeof c==='object'&&c.if!=null){const yes=look(c,src);if(yes==null)return false;if(!walk((yes?c.then:c.else)||[],src.concat(yes?'then':'else')))return false}}
    return true})(prog||[],[]);
  /* The step to look at: the first move or turn that didn't bring Bolt any closer to finishing (looks are skipped). */
  let firstOff=null;
  if(!ok){let d0=dist(g,{x:g.start.x,y:g.start.y,dir:g.dir},0);
    for(const st of steps){if(st.cmd==='check')continue;const d1=st.bump?Infinity:dist(g,{x:st.to.x,y:st.to.y,dir:st.dir},st.mask);if(d1>=d0){firstOff=st.k;break}d0=d1}}
  const end=steps.length?steps[steps.length-1]:null,at=end?(end.bump?end.from:end.to):g.start;
  const atGoal=at.x===g.goal.x&&at.y===g.goal.y,gemsLeft=g.gems.length-steps.reduce((n,st)=>n+(st.gem!=null),0);
  if(!ok&&!reason)reason=!total?'empty':atGoal&&gemsLeft?'gems':firstOff==null?'short':'lost';
  return{ok,reason,steps,stopAt,firstOff,extra:ok?total-1-stopAt:0,len:total,end:{x:at.x,y:at.y,dir:end?end.dir:g.dir},gemsLeft}}

/* ---------- Block Builder: the fewest blocks ----------
   The programs the blocks can build: moves (o.moves, e.g. fwd turnL turnR); a repeat (counts o.counts) holding 1 to
   o.maxBody blocks of moves and ifs (no repeat inside a repeat); an if holding 1 to o.maxBranch moves, and, when o.ifs
   includes 'else', an otherwise list of 1 to o.maxBranch moves. o.ifs: [] (no ifs), ['if'] or ['if','else'].
   Each block is 1, so a repeat is 1 plus what's inside it and an if is 1 plus both lists.
   Every top-level piece moves Bolt from one place (and facing, and gems) to another, so a uniform-cost search over
   those places finds the fewest blocks exactly. The run stops on the charger, so finishing partway through a repeat counts.
   Returns {blocks, prog} or null. */
function solveBlocks(p,o={}){const g=grid(p),moves=o.moves||['fwd','turnL','turnR'],counts=o.counts||[],ifs=o.ifs||[],maxBody=o.maxBody||4,maxBranch=o.maxBranch||2,cap=o.cap||16;
  const seqs=L=>{let out=[[]],all=[];for(let n=1;n<=L;n++){out=out.flatMap(b=>moves.map(a=>b.concat(a)));all=all.concat(out)}return all};
  const branch=seqs(maxBranch),ifItems=[];
  if(ifs.includes('if'))for(const t of branch){ifItems.push({if:'rock',then:t,else:[]});if(ifs.includes('else'))for(const e of branch)ifItems.push({if:'rock',then:t,else:e})}
  const cost=it=>tiles([it]),parts=moves.map(a=>({it:a,c:1})).concat(ifItems.map(it=>({it,c:cost(it)})));
  /* Repeat bodies: lists of parts costing 1 to maxBody blocks in all. */
  let bodies=[],grow=[{list:[],c:0}];
  while(grow.length){const next=[];for(const b of grow)for(const q of parts)if(b.c+q.c<=maxBody){const n={list:b.list.concat([q.it]),c:b.c+q.c};bodies.push(n);next.push(n)}grow=next}
  const items=parts.map(q=>({it:q.it,c:q.c}));
  for(const b of bodies)for(const n of counts)items.push({it:{repeat:n,body:b.list},c:1+b.c});
  const key=(s,m)=>`${s.x},${s.y},${s.dir},${m}`,s0={x:g.start.x,y:g.start.y,dir:g.dir};
  /* Walk one top-level piece: the new place, {done:true}, or null (a bump). */
  function walk(s0,m0,it){let s=s0,m=m0,fin=false,count=0;
    const go=list=>{for(const c of list){if(fin)return true;
      if(typeof c==='string'){if(++count>CAP)return false;const n=stepOf(g,s,c);if(n.bump)return false;s={x:n.x,y:n.y,dir:n.dir};const gi=gemAt(g,s.x,s.y);if(gi>=0)m|=1<<gi;if(done(g,s,m)){fin=true;return true}}
      else if(c.repeat){for(let r=0;r<c.repeat&&!fin;r++)if(!go(c.body))return false}
      else{if(++count>CAP)return false;if(!go(rockAhead(g,s)?c.then:c.else))return false}}return true};
    if(!go([it]))return null;return fin?{done:true}:{s,m}}
  const best=new Map([[key(s0,0),0]]),from=new Map(),buckets=[[{s:s0,m:0}]];
  for(let c=0;c<=cap;c++){
    if(best.has('done')&&best.get('done')<=c){const prog=[];let k='done';while(from.has(k)){const f=from.get(k);prog.unshift(f.it);k=f.k}
      return{blocks:best.get('done'),prog:JSON.parse(JSON.stringify(prog))}}
    for(const st of buckets[c]||[]){const k=key(st.s,st.m);if(best.get(k)!==c)continue;
      for(const item of items){const nc=c+item.c;if(nc>cap)continue;const n=walk(st.s,st.m,item.it);if(!n)continue;const nk=n.done?'done':key(n.s,n.m);
        if(best.has(nk)&&best.get(nk)<=nc)continue;best.set(nk,nc);from.set(nk,{k,it:item.it});if(!n.done)(buckets[nc]=buckets[nc]||[]).push(n)}}}
  return null}

/* ---------- The board (browser only) ---------- */
const S=100;
const pos=(x,y)=>`translate(${x*S}px,${y*S}px)`;
/* What the board shows, in words, for screen readers. */
function describe(p){const g=grid(p),at=c=>`row ${c.y+1}, column ${c.x+1}`,list=a=>a.map(at).join('; ');
  return`A board ${g.w} squares wide and ${g.h} high. Bolt is at ${at(g.start)}${g.turtle?`, facing ${g.dir}`:''}. The charger is at ${at(g.goal)}.`+
    (g.walls.size?` Rocks at ${list([...g.walls].map(k=>{const [x,y]=k.split(',').map(Number);return{x,y}}))}.`:'')+
    (g.gems.length?` ${g.gems.length===1?'A gem':g.gems.length+' gems'} at ${list(g.gems)}.`:'')}
const ROCK=`<path class="rock" d="M18 74 Q12 50 30 36 Q40 20 60 26 Q82 30 86 54 Q90 76 70 82 Q42 88 18 74Z"/><path class="rock-hi" d="M34 42 Q44 32 58 34" fill="none" stroke-width="5" stroke-linecap="round"/>`;
const GEM=`<g class="gem-in"><path class="gem-a" d="M50 20 L74 42 L50 82 L26 42Z"/><path class="gem-b" d="M50 20 L60 42 L50 82 L40 42Z"/><path class="gem-c" d="M26 42 H74"/></g>`;
/* The way Bolt faces (only on boards with facing moves): a yellow arrow beside Bolt. The clear circle keeps it turning round Bolt's middle. */
const NOSE=`<g class="nose"><circle cx="50" cy="50" r="50" fill="none" stroke="none"/><path d="M86 38 L99 50 L86 62Z"/></g>`;
const ROT={right:0,down:90,left:180,up:270};
const PAD=`<rect class="pad" x="12" y="12" width="76" height="76" rx="18"/><path class="pad-bolt" d="M55 20 L34 54 H49 L44 80 L67 44 H52Z"/>`;
const CSS=`.board{width:100%;height:auto;display:block;touch-action:manipulation;overflow:visible}
.board .cell{fill:light-dark(#e7f3f8,#2b4552)}.board .cell.alt{fill:light-dark(#d6ebf3,#36545f)}
.board .cell.flash{fill:var(--sun,#ffcf3d)}.board .cell.peek{fill:light-dark(#bfe6f5,#2f7591);stroke:var(--accent,#0a7ea4);stroke-width:5;stroke-dasharray:10 8}
.board .nose{transition:transform var(--turn,.3s) ease-in-out;transform-box:fill-box;transform-origin:center}
.board .nose path{fill:#ffcf3d;stroke:#8a6400;stroke-width:3;stroke-linejoin:round}
.board .rock{fill:light-dark(#8b8f99,#6c717c);stroke:light-dark(#5b6170,#454a55);stroke-width:3}.board .rock-hi{stroke:rgba(255,255,255,.45)}
.board .gem-a{fill:#d6336c;stroke:#8e1c45;stroke-width:3;stroke-linejoin:round}.board .gem-b{fill:#f27aa3}.board .gem-c{stroke:#8e1c45;stroke-width:2}
.board .gem{transition:opacity .3s,transform .3s;transform-box:fill-box;transform-origin:center}
.board .gem.got{opacity:0;transform:scale(1.6)}
.board .pad{fill:#ffcf3d;stroke:#b98a00;stroke-width:4}.board .pad-bolt{fill:#5a3d00}
.board .goal.lit .pad{fill:#fff3a8;stroke:#ffcf3d;stroke-width:8}
.board .trail{fill:none;stroke:var(--accent,#0a7ea4);stroke-width:9;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:2 20;opacity:.75}
.board .bolt-at{transition:transform var(--step,.45s) ease-in-out}
.board .bolt-nudge.nudge{animation:boltNudge .42s ease-in-out}
@keyframes boltNudge{45%{transform:translate(var(--nx),var(--ny))}}
.board .bump{fill:none;stroke:#e8412c;stroke-width:7;stroke-dasharray:14 10}
@media(prefers-reduced-motion:reduce){.board .bolt-at,.board .gem,.board .nose{transition:none}.board .bolt-nudge.nudge{animation:none}}`;
function style(){if(document.getElementById('runner-css'))return;const s=document.createElement('style');s.id='runner-css';s.textContent=CSS;document.head.appendChild(s)}

/* Runner.board(el, puzzle) draws the board in el and returns:
     reset()                    Bolt back to the start, gems back, no trail
     play(result,{speed,onStep,onDone})  walk Bolt through a run(): onStep(step) as each step starts, onDone(result) at the end.
                                speed: 'normal' | 'slow' (Watch again) | 'fast', or milliseconds per step
     trail(steps)               a dotted path through the squares the steps visit ("Watch me")
     flash(x,y)                 light up one square for a moment
   On boards with facing moves (fwd, turnL, turnR) a yellow arrow beside Bolt shows the way it faces, and a look
   (an if) outlines the square Bolt looks at.
     stop()                     stop a run that is playing
     busy                       true while a run is playing */
/* How wide the board is drawn, as a share of its box (pure, works in Node). The whole board fits in a square the width of
   its box, so every square on a board is about the same size: a tall, narrow board (Loop Land's 3×4 or 1×6) is drawn
   narrower instead of filling the width and growing big squares. Wide and square boards still fill the width. */
function fit(p){const g=grid(p),vw=g.w*S+8,vh=g.h*S+8;return vw/Math.max(vw,vh)}

function board(el,p,o={}){style();const g=grid(p),W=g.w*S,H=g.h*S;let timers=[],busy=false;
  const cells=[];for(let y=0;y<g.h;y++)for(let x=0;x<g.w;x++)cells.push(`<rect class="cell${(x+y)%2?' alt':''}" data-c="${x},${y}" x="${x*S+3}" y="${y*S+3}" width="${S-6}" height="${S-6}" rx="14"/>`);
  const wide=fit(p),size=wide<1?` style="width:${(wide*100).toFixed(2)}%;margin:0 auto"`:'';
  el.innerHTML=`<svg class="board" viewBox="-4 -4 ${W+8} ${H+8}"${size} role="img" aria-label="${describe(p)}">
    <g>${cells.join('')}</g>
    <g class="goal" transform="translate(${g.goal.x*S} ${g.goal.y*S})">${PAD}</g>
    ${[...g.walls].map(k=>{const [x,y]=k.split(',');return`<g transform="translate(${x*S} ${y*S})">${ROCK}</g>`}).join('')}
    ${g.gems.map((q,i)=>`<g transform="translate(${q.x*S} ${q.y*S})"><g class="gem" data-i="${i}">${GEM}</g></g>`).join('')}
    <path class="trail" d=""/><path class="bump" d="" />
    <g class="bolt-at"><g class="bolt-nudge"><g class="bolt-flip">${window.Bolt?Bolt.inner():'<circle cx="50" cy="50" r="34" fill="#1594bd"/>'}</g>${g.turtle?NOSE:''}</g></g></svg>`;
  const svg=el.querySelector('svg'),bolt=svg.querySelector('.bolt-at'),noseEl=svg.querySelector('.nose'),nudge=svg.querySelector('.bolt-nudge'),trailEl=svg.querySelector('.trail'),bumpEl=svg.querySelector('.bump'),goalEl=svg.querySelector('.goal');
  const mood=m=>{svg.classList.remove('happy','bonk');if(m)svg.classList.add(m)};
  const look=d=>{svg.classList.remove('look-up','look-down','look-left','look-right');if(d)svg.classList.add('look-'+d)};
  const place=(x,y,ms)=>{bolt.style.setProperty('--step',(ms||0)/1000*.8+'s');bolt.style.transform=pos(x,y)};
  /* Turn the facing arrow the short way round (rot keeps counting, so left → up never spins all the way back). */
  let rot=0;const face=(d,ms)=>{if(!noseEl||ROT[d]==null)return;let t=ROT[d];while(t-rot>180)t-=360;while(rot-t>180)t+=360;rot=t;
    noseEl.style.setProperty('--turn',(ms||0)/1000*.6+'s');noseEl.style.transform=`rotate(${rot}deg)`};
  function stop(){timers.forEach(clearTimeout);timers=[];busy=false;api.busy=false}
  function reset(){stop();place(g.start.x,g.start.y,0);rot=ROT[g.dir]||0;face(g.dir,0);mood('');look('');svg.querySelectorAll('.gem').forEach(e=>e.classList.remove('got'));
    trailEl.setAttribute('d','');bumpEl.setAttribute('d','');goalEl.classList.remove('lit');svg.querySelectorAll('.cell.flash,.cell.peek').forEach(c=>c.classList.remove('flash','peek'))}
  function flash(x,y,ms=900,cls='flash'){const c=svg.querySelector(`[data-c="${x},${y}"]`);if(!c)return;c.classList.add(cls);timers.push(setTimeout(()=>c.classList.remove(cls),ms))}
  function trail(steps){const pts=[g.start,...steps.filter(s=>!s.bump).map(s=>s.to)].map(c=>`${c.x*S+50} ${c.y*S+50}`);trailEl.setAttribute('d',pts.length>1?'M'+pts.join(' L'):'')}
  function play(res,opt={}){reset();busy=true;api.busy=true;
    const ms=typeof opt.speed==='number'?opt.speed:{slow:1250,fast:320}[opt.speed]||650;
    res.steps.forEach((st,i)=>timers.push(setTimeout(()=>{
      look(MOVES[st.cmd]?st.cmd:st.dir);face(st.dir,ms);if(opt.onStep)opt.onStep(st,i);
      if(st.cmd==='check'){flash(st.ax,st.ay,ms*.85,'peek');if(o.sound)o.sound(st.yes?'rock':'clear')}
      else if(st.bump){const d=MOVES[st.cmd]||MOVES[st.dir]||[0,0];nudge.style.setProperty('--nx',d[0]*30+'px');nudge.style.setProperty('--ny',d[1]*30+'px');
        nudge.classList.remove('nudge');void nudge.getBoundingClientRect();nudge.classList.add('nudge');mood('bonk');
        const tx=st.tx*S,ty=st.ty*S;if(st.bump==='rock')bumpEl.setAttribute('d',`M${tx+8} ${ty+8}h84v84h-84z`);
        else{const x=Math.max(-2,Math.min(W+2,st.from.x*S+50+d[0]*52)),y=Math.max(-2,Math.min(H+2,st.from.y*S+50+d[1]*52));bumpEl.setAttribute('d',d[0]?`M${x} ${y-40}V${y+40}`:`M${x-40} ${y}H${x+40}`)}
        if(o.sound)o.sound('bump')}
      else{place(st.to.x,st.to.y,ms);if(o.sound)o.sound(st.cmd==='turnL'||st.cmd==='turnR'?'turn':'step');
        if(st.gem!=null)timers.push(setTimeout(()=>{const e=svg.querySelector(`.gem[data-i="${st.gem}"]`);if(e)e.classList.add('got');if(o.sound)o.sound('gem')},ms*.55))}},i*ms)));
    timers.push(setTimeout(()=>{busy=false;api.busy=false;
      if(res.ok){mood('happy');goalEl.classList.add('lit');if(o.sound)o.sound('win')}
      else if(res.reason!=='bump'){mood('');if(o.sound&&res.len)o.sound('stop')}
      if(opt.onDone)opt.onDone(res)},res.steps.length*ms+(res.steps.length?250:0)))}
  const api={reset,play,trail,flash:(x,y,ms)=>flash(x,y,ms),stop,busy:false,svg,grid:g};reset();return api}

const R={grid,flatten,run,solve,tiles,blocks:tiles,hasLoop,hasIf,solveTiles,solveBlocks,rockAhead:(p,s)=>rockAhead(grid(p),s),dist:(p,s,m)=>dist(grid(p),s,m),describe,fit,board,MOVES,ARROWS,CAP};
root.Runner=R;if(typeof module!=='undefined'&&module.exports)module.exports=R;
})(typeof window!=='undefined'?window:globalThis);

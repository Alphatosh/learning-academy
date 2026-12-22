/* 🧲 Magnets games. The rules (how the ball rolls, what sticks, the stars) are in magnets.js; this file only draws them.
   Games.maze(box, mz, {onWin(slips)}) → {hint() → text, busy}
     Slide the magnet under the board by dragging it, with the arrow buttons, or with the arrow keys (F flips the magnet).
     Every square the magnet crosses is one Magnets.step(), so dragging and buttons follow exactly the same rules.
   Games.junk(box, ch, {onDone(wrong)}) → {hint() → text, busy}
     Tap the things the magnet will pick up, then lower it. */
window.Games=(()=>{
const A=Academy,P=Phys,M=Magnets,S=Scenes,esc=P.esc,C=60;
const ARROW={U:'⬆️',D:'⬇️',L:'⬅️',R:'➡️'},WAY={U:'up',D:'down',L:'left',R:'right'};
const poleTag=p=>`<span class="pole ${p}">${p}</span>`;

function maze(box,mz,o){
  let st=M.begin(mz),slips=0,over=false,drag=false,timer=0,queue=[],hinted=null;
  const w=mz.rows[0].length,h=mz.rows.length,car=mz.what==='car',thing=car?'car':'ball',mid=p=>[p[0]*C+C/2,p[1]*C+C/2];
  function board(){let s=`<rect class="mz-floor" width="${w*C}" height="${h*C}"/>`;
    for(let x=1;x<w;x++)s+=`<path class="mz-line" d="M${x*C} 0V${h*C}"/>`;for(let y=1;y<h;y++)s+=`<path class="mz-line" d="M0 ${y*C}H${w*C}"/>`;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=mz.rows[y][x],[cx,cy]=mid([x,y]);
      if(c==='#')s+=`<rect class="mz-wall" x="${x*C-.5}" y="${y*C-.5}" width="${C+1}" height="${C+1}"/>`;
      if(c==='T')s+=`<rect class="mz-thick" x="${x*C+2}" y="${y*C+2}" width="${C-4}" height="${C-4}" rx="4"/><path class="mz-hatch" d="M${x*C+8} ${y*C+18}h44 M${x*C+8} ${y*C+30}h44 M${x*C+8} ${y*C+42}h44"/>`;
      if(c==='F')s+=`<circle class="mz-pad" cx="${cx}" cy="${cy}" r="25"/><path d="M${cx-13} ${cy-4}a14 14 0 0 1 25 -3 M${cx+13} ${cy+4}a14 14 0 0 1 -25 3" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M${cx+15} ${cy-15}v11h-11z M${cx-15} ${cy+15}v-11h11z" fill="#fff"/>`;
      if(c==='G')s+=`<rect x="${x*C+3}" y="${y*C+3}" width="${C-6}" height="${C-6}" rx="8" fill="#3fb950" opacity=".3"/><path d="M${cx-10} ${cy+22}V${cy-22}l26 10 -26 10" class="mz-flag" stroke-width="4" stroke-linejoin="round"/>`;
      if(/[A-D]/.test(c))s+=`<circle class="mz-cup" cx="${cx}" cy="${cy}" r="25"/><text class="mz-ltr" x="${cx}" y="${cy+9}" text-anchor="middle">${c}</text>`}
    const [sx,sy]=mid(M.find(mz,'S'));s+=`<circle cx="${sx}" cy="${sy}" r="24" fill="none" class="mz-line" style="stroke-width:4" stroke-dasharray="6 5"/>`;
    return s}
  const label=()=>`The maze board from above, ${w} squares wide and ${h} high. ${car?`The car’s magnet has its ${st.car} pole down. Your magnet has its ${st.pole} pole up. `:''}The ${thing} is at column ${st.b[0]+1}, row ${st.b[1]+1}. The magnet is at column ${st.m[0]+1}, row ${st.m[1]+1}. ${mz.goal?['A','B','C','D'].map(c=>{const p=M.find(mz,c);return`Cup ${c} is at column ${p[0]+1}, row ${p[1]+1}. `}).join(''):`The flag is at column ${M.goalAt(mz)[0]+1}, row ${M.goalAt(mz)[1]+1}. `}Use the arrow keys${car&&!mz.locked?', and F to flip the magnet':''}.`;
  const turn={U:0,R:90,D:180,L:270}[mz.north||'U'];
  box.innerHTML=`<div class="mzwrap">${mz.north?`<div class="mzcomp"><svg viewBox="-100 -100 200 200" role="img" aria-label="A compass beside the board. The red end of its needle points ${{U:'up',R:'to the right',D:'down',L:'to the left'}[mz.north]}.">${S.needle({turn,needle:turn,letters:!!mz.letters,r:82})}</svg><p>The <b>red end</b> points north. It’s kept far from your magnet, so it isn’t fooled.</p></div>`:''}<div class="mzboard" id="mzB" tabindex="0" role="group" aria-label="Magnet maze"><svg viewBox="0 0 ${w*C} ${h*C}" role="img">${board()}<path class="mz-hint" d=""/>
      <g class="mz-mag"><circle r="28" class="ring" stroke="#fff" stroke-width="3"/><g class="mlab"></g></g><path class="mz-tie" d=""/>
      <g class="mz-ball">${car?`<rect x="-19" y="-13" width="38" height="26" rx="7" fill="#ffcf3d" stroke="#6b4800" stroke-width="2.5"/><g class="clab"></g>`:'<circle r="15" fill="#aeb7c4" stroke="#333a45" stroke-width="2.5"/><circle cx="-5" cy="-5" r="4.5" fill="#fff"/>'}</g></svg></div>
    <p class="msg rmsg" aria-live="polite"></p><div class="mzside">
      ${car?'<p class="mzpoles" id="mzP"></p>':''}
      <div class="row" style="align-items:flex-start"><div class="dpad" role="group" aria-label="Slide the magnet">${['U','L','D','R'].map(m=>`<button data-m="${m}" aria-label="Slide the magnet ${WAY[m]}">${ARROW[m]}</button>`).join('')}</div>
      <div class="mzbtns">${car&&!mz.locked?'<button class="btn acc" data-m="flip">🔄 Flip the magnet</button>':''}
        ${mz.swap?`<div class="seg" role="group" aria-label="Pick a magnet">${Object.values(M.MAG).map(g=>`<button data-m="${g.id}" aria-pressed="${g.id===st.mag}">${g.name}</button>`).join('')}</div>`:''}
        <button class="btn alt" data-m="reset">↺ Back to the start</button></div></div></div></div>`;
  const $=s=>box.querySelector(s),B=$('#mzB'),svg=$('#mzB svg'),msg=(t,cls='')=>{const e=$('.rmsg');e.textContent=t;e.className='msg rmsg '+cls};
  const at=(el,p)=>{const [x,y]=mid(p);el.style.transform=`translate(${x}px,${y}px)`};
  function paint(){at($('.mz-mag'),st.m);const strong=st.mag==='strong';$('.ring').setAttribute('r',strong?34:28);$('.ring').setAttribute('fill',st.pole==='N'?'#d2342a':'#1f6fc0');
    $('.mlab').innerHTML=`<circle cx="21" cy="-21" r="12" fill="${st.pole==='N'?'#d2342a':'#1f6fc0'}" stroke="#fff" stroke-width="2"/><text x="21" y="-15" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="17" fill="#fff">${st.pole}</text>`;
    if(car){$('.clab').innerHTML=`<text y="8" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="24" fill="#1d1f24">${st.car}</text>`;
      const same=st.car===st.pole;$('#mzP').innerHTML=`<span>Car ${poleTag(st.car)}</span><span>Your magnet ${poleTag(st.pole)}</span><span>${same?'The same: they push apart':'Different: they pull together'}</span>`}
    box.querySelectorAll('[data-m=small],[data-m=strong]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===st.mag));
    svg.setAttribute('aria-label',label())}
  /* The ball rolls square by square along its path, so it never looks as if it cuts through a wall. */
  function tick(){const p=queue.shift();if(p){at($('.mz-ball'),p);P.Sfx.roll(.4)}
    if(queue.length)timer=setTimeout(tick,Sim.fast?0:85);else{timer=0;P.Sfx.roll(0);tie();if(over)setTimeout(()=>{if(box.isConnected)o.onWin(slips)},Sim.fast?0:220)}}
  function tie(){const a=mid(st.b),b=mid(st.m);$('.mz-tie').setAttribute('d',!over&&M.holds(mz,st)&&!M.pushes(mz,st)&&(a[0]!==b[0]||a[1]!==b[1])?`M${a}L${b}`:'')}
  function oops(t){msg(t,'oops');A.say(t);P.Sfx.play('oops')}
  function move(mv){if(over)return null;const before=st,r=M.step(mz,st,mv);if(r.s===before)return r;
    st=r.s;/* Newt's line stays while the child follows it */
    if(hinted&&(hinted.shift()!==mv||!hinted.length)){$('.mz-hint').setAttribute('d','');hinted=null}
    if(r.slip){slips++;if(o.onSlip)o.onSlip(slips)}
    if(r.event==='lost'){const T=p=>M.cell(mz,...p)==='T',thick=T(st.m)||T(st.b)||(M.cell(mz,(st.m[0]+st.b[0])/2,(st.m[1]+st.b[1])/2)==='T');
      oops(thick&&st.mag==='small'?`Too thick there! The magnet is too far from the ball to pull it. ${mz.swap?'Try a stronger magnet.':'Go back and find another way.'}`
        :`The magnet got too far away and lost the ${thing}. Bring it back close: closer is stronger.`)}
    else if(r.event==='push'&&r.slip)oops(mz.locked?`Pushed the wrong way! Put your magnet behind the car.`:`${st.car} and ${st.pole} are the same, so they push apart! Flip your magnet.`);
    else if(r.event==='stuck')msg(`${st.car} and ${st.pole} push apart, but a wall is in the way. ${mz.locked?'Try pushing from another side.':'Flip your magnet to pull.'}`);
    else if(r.event==='wrong'){const c=M.cell(mz,...st.b);oops(`That’s cup ${c}. It’s ${M.dirName(M.cupDir(mz,c)).toLowerCase()} of the start, and you want ${M.dirName(mz.dir).toLowerCase()}. The red end shows north.`)}
    else if(r.event==='pad'){msg(`The turning pad flipped the car’s magnet over. Now it’s ${st.car}.`);P.Sfx.play('tap')}
    else if(r.event==='win'){over=true;drag=false;box.querySelectorAll('button').forEach(b=>b.disabled=true);msg('')}
    else if(r.path.length||mv==='flip'||mv==='small'||mv==='strong'){msg('');if(!r.path.length)P.Sfx.play('tap')}
    else if(M.holds(mz,st)&&!M.pushes(mz,st))msg('');
    paint();$('.mz-tie').setAttribute('d','');queue.push(...r.path);if(!timer)timer=setTimeout(tick,0);return r}
  function reset(){if(over)return;st=M.begin(mz);queue=[];clearTimeout(timer);timer=0;P.Sfx.roll(0);$('.mz-hint').setAttribute('d','');hinted=null;msg('');paint();at($('.mz-ball'),st.b);tie()}
  box.onclick=e=>{const b=e.target.closest('[data-m]');if(!b||b.disabled)return;if(b.dataset.m==='reset')reset();else move(b.dataset.m)};
  B.onkeydown=e=>{const mv={ArrowUp:'U',ArrowDown:'D',ArrowLeft:'L',ArrowRight:'R',f:'flip',F:'flip'}[e.key];if(!mv||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();move(mv)};
  /* Dragging: the magnet follows the finger square by square, taking the step that keeps hold of the ball when it can. */
  const square=e=>{const p=Sim.svgPoint(svg,e);return[Math.max(0,Math.min(w-1,Math.floor(p.x/C))),Math.max(0,Math.min(h-1,Math.floor(p.y/C))),p]};
  function toward(t){for(let i=0;i<40&&!over;i++){const dx=t[0]-st.m[0],dy=t[1]-st.m[1];if(!dx&&!dy)return;
    const opts=[];if(dx)opts.push([dx>0?'R':'L',Math.abs(dx)]);if(dy)opts.push([dy>0?'D':'U',Math.abs(dy)]);opts.sort((a,b)=>b[1]-a[1]);
    const good=opts.find(([m])=>{const r=M.step(mz,st,m);return!r.slip&&r.path.length})||opts.find(([m])=>!M.step(mz,st,m).slip)||opts[0];move(good[0])}}
  B.onpointerdown=e=>{if(over)return;const p=square(e)[2],[mx,my]=mid(st.m);if(Math.hypot(p.x-mx,p.y-my)>C*1.5){msg('Put your finger on the magnet (the big ring), then slide it.');return}
    drag=true;hold=[p.x-mx,p.y-my];try{B.setPointerCapture(e.pointerId)}catch(x){}};
  let hold=[0,0];
  B.onpointermove=e=>{if(!drag||over)return;const p=square(e)[2];toward([Math.max(0,Math.min(w-1,Math.floor((p.x-hold[0])/C))),Math.max(0,Math.min(h-1,Math.floor((p.y-hold[1])/C)))])};
  B.onpointerup=B.onpointercancel=()=>{drag=false};
  paint();at($('.mz-ball'),st.b);tie();
  /* A Spark Token: Newt draws the next stretch of a right way from where things are now. */
  function hint(){const all=M.solve(mz,st,{clean:true})||M.solve(mz,st);if(!all)return'';const next=all.slice(0,9);let s=st,pts=[mid(s.m)];
    for(const m of next){s=M.step(mz,s,m).s;pts.push(mid(s.m))}
    hinted=[...next];$('.mz-hint').setAttribute('d','M'+pts.map(p=>p.join(' ')).join('L'));
    const words=[];for(const m of next){const t=m==='flip'?'flip the magnet':m==='strong'?'pick the strong magnet':m==='small'?'pick the small magnet':WAY[m],l=words[words.length-1];if(l&&l.t===t)l.n++;else words.push({t,n:1})}
    return`Slide the magnet like this: ${words.map(x=>x.t+(x.n>1?` ${x.n}`:'')).join(', ')}.`}
  return{hint,focus(){B.focus({preventScroll:true})},stop(){clearTimeout(timer);queue=[];P.Sfx.roll(0)},get busy(){return over}}}

/* ---------- Junk Sort ---------- */
function junk(box,ch,o){const items=A.shuffle([...ch.items]),sel=new Set();let over=false;
  box.innerHTML=`<svg class="crane" viewBox="0 0 440 46" aria-hidden="true"><path d="M220 0V8" stroke="#6a7180" stroke-width="6"/><g transform="translate(220 27)">${S.slab(400,36)}</g></svg>
    <div class="heap" role="group" aria-label="The junk heap: tap what the magnet will pick up">${items.map(id=>`<button class="junk" data-id="${id}" aria-pressed="false">${S.item(id)}<span>${esc(M.ITEMS[id].name)}</span><span class="jt"></span></button>`).join('')}</div>
    <div class="row"><button class="btn acc go" id="jGo">▶ Lower the magnet</button></div><div class="msg rmsg" aria-live="polite" style="margin-top:12px"></div>`;
  const $=s=>box.querySelector(s),say=(html,cls='')=>{const e=$('.rmsg');e.innerHTML=html;e.className='msg rmsg '+cls};
  $('.heap').onclick=e=>{const b=e.target.closest('.junk');if(!b||b.disabled)return;const id=b.dataset.id;sel.has(id)?sel.delete(id):sel.add(id);b.setAttribute('aria-pressed',sel.has(id));b.querySelector('.jt').textContent=sel.has(id)?'Will stick':'';P.Sfx.play('tap');say('')};
  $('#jGo').onclick=()=>{if(over)return;if(!sel.size){A.shake($('.heap'));say('First tap the things you think the magnet will pick up.','oops');return}
    over=true;$('#jGo').disabled=true;P.Sfx.play('go');const wrong=[];
    box.querySelectorAll('.junk').forEach(b=>{const id=b.dataset.id,up=M.magnetic(id),right=up===sel.has(id);b.disabled=true;b.classList.toggle('up',up);b.classList.add(right?'good':'miss');b.querySelector('.jt').textContent=(up?'🧲 Stuck':'Left behind')+(right?' ✓':'');if(!right)wrong.push(id)});
    P.Sfx.play(wrong.length?'oops':'good');o.onDone(wrong)};
  /* A Spark Token: Newt sorts one thing that sticks and one that doesn't. */
  function hint(){const free=items.filter(id=>!box.querySelector(`[data-id="${id}"]`).disabled),y=free.find(M.magnetic),n=free.find(id=>!M.magnetic(id));
    [[y,true],[n,false]].forEach(([id,up])=>{if(!id)return;const b=box.querySelector(`[data-id="${id}"]`);up?sel.add(id):sel.delete(id);b.setAttribute('aria-pressed',up);b.disabled=true;b.querySelector('.jt').textContent=up?'Newt: it sticks':'Newt: it doesn’t'});
    return`${M.whyItem(y)} ${M.whyItem(n)} Now you sort the rest.`}
  return{hint,focus(){const b=$('.junk:not(:disabled)');if(b)b.focus({preventScroll:true})},stop(){},get busy(){return over}}}

return{maze,junk}})();

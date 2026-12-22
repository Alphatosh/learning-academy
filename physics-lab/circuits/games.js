/* 💡 Light the Town. The rules (what lights, what's wrong, the wire count, the stars) are in circuits.js; this file only draws them and handles the pen.
   "Think, then test": the power is off while the child draws, and each switch-on counts as one try. The power then goes on with every switch
   closed, and Newt opens the switches one at a time to check them.
   Games.town(box, bd, {onTry(n), onMiss(), onWin(n, dim: some house is dim)}) → {hint() → {text, free (true: no help was needed, so no token is spent)}, focus(), stop(), busy}
     Finger or mouse: slide from dot to dot to lay wire (sliding straight back takes it up again); tap between two dots to add or remove one piece.
     Keyboard: arrows move the pen from dot to dot; Space puts the pen down or lifts it; with it down, moving lays (or rubs out) wire. */
window.Games=(()=>{
const A=Academy,P=Phys,M=Circuits,S=Scenes;
const {K,XY}=M,DIR={ArrowUp:[0,-2],ArrowDown:[0,2],ArrowLeft:[-2,0],ArrowRight:[2,0]};
function town(box,bd,o){const T=M.read(bd),G=S.ground(bd),dotSet=new Set(T.dots),what={};
  [...T.houses.map(h=>[h.k,'house '+h.id]),...T.switches.map(s=>[s.k,'switch '+s.id.toUpperCase()]),...T.mats.map(m=>[m.k,M.MATS[m.id].name.toLowerCase()]),[T.batt.k,'the battery']].forEach(([k,n])=>what[k]=n);
  let wires=new Set(),newt=new Set(),mode='draw',tries=0,over=false,busy=false,alive=true,pen=null,down=false,trail=[],show={r:null},opened=[],go=0,advice='';
  const col=k=>XY(k)[0]/2+1,row=k=>XY(k)[1]/2+1,where=k=>`column ${col(k)}, row ${row(k)}`,between=k=>{const [a,b]=M.ends(k);return`between ${where(a)} and ${where(b)}`};
  const things=[`the battery ${between(T.batt.k)}, with + at the ${T.batt.flat?'left':'top'}`,...Object.entries(what).filter(([,n])=>n!=='the battery').map(([k,n])=>`${n} ${between(k)}`),...T.trees.map(k=>`a tree at ${where(k)}`)];
  const has=l=>l.length>0,keyRow=[[S.icon.battery,'Battery'],[S.icon.house,'House'],...(has(T.switches)?[[S.icon.sw,'Switch']]:[]),...[...new Set(T.mats.map(m=>m.id))].map(id=>[S.icon.mat(id),M.MATS[id].name]),...(has(T.trees)?[[S.icon.tree,'Tree: no wire here']]:[])];
  box.innerHTML=`<div class="twwrap"><div class="twboard" id="twB" tabindex="0" role="application" aria-label="The town. Arrow keys move the pen from dot to dot, and Space puts it down or lifts it."><svg viewBox="0 0 ${G.w} ${G.h}" role="img">${G.under}<g class="tu"></g>${G.over}<g class="to"></g><g class="pen"></g></svg></div>
    <div class="twside"><p class="msg rmsg" aria-live="polite"></p>
      <p class="twleft"><span id="twL"></span><span class="pcs" aria-hidden="true"></span></p>
      <div class="row"><div class="seg" role="group" aria-label="What your finger does"><button data-t="draw" aria-pressed="true">✏️ Draw</button><button data-t="rub" aria-pressed="false">🧽 Rub out</button></div><button class="btn alt" id="twC">Clear all</button></div>
      <div class="row"><button class="btn acc go" id="twGo">▶ Power on</button></div>
      <p class="key">${keyRow.map(([s,t])=>`<span>${s}${t}</span>`).join('')}</p></div><p class="sr" id="twS" aria-live="polite"></p></div>`;
  const $=s=>box.querySelector(s),B=$('#twB'),svg=$('#twB svg'),pcs=$('.pcs'),live=t=>{$('#twS').textContent=t};
  const msg=(t,cls='',talk=true)=>{const e=$('.rmsg');if(e.textContent!==t)e.textContent=t;e.className='msg rmsg '+cls;if(t&&talk)A.say(t)};
  const left=()=>bd.wire-wires.size;
  function paint(){const N=S.townNow(bd,{wires,newt,open:opened,go,...show});svg.querySelector('.tu').innerHTML=N.under;svg.querySelector('.to').innerHTML=N.over}
  function count(){const n=left();$('#twL').textContent=`Wire left: ${n} of ${bd.wire}`;pcs.innerHTML=Array.from({length:bd.wire},(_,i)=>`<i${i>=n?' class="used"':''}></i>`).join('');
    svg.setAttribute('aria-label',`The town, ${(T.w+1)/2} columns and ${(T.h+1)/2} rows of dots: ${things.join('; ')}. ${wires.size?`Wires: ${[...wires].map(between).join('; ')}.`:'No wires yet.'}`)}
  function penAt(){const g=svg.querySelector('.pen');if(!pen||over){g.innerHTML='';return}const [x,y]=S.px(pen);g.innerHTML=`<circle cx="${x}" cy="${y}" r="15" fill="${down?(mode==='rub'?'#ff8a78':'#ffcf3d'):'none'}" fill-opacity=".45" stroke="${mode==='rub'?'#ff8a78':'#ffcf3d'}" stroke-width="3.5"/>`}
  /* The power goes off as soon as anything is changed. Newt's advice stays until the next try. */
  function changed(){show={r:null};opened=[];go=0;msg(advice,advice?'oops':'',false);count();paint()}
  function lay(k){if(wires.has(k)||!T.free.has(k))return false;if(left()<=0){if(drag){if(drag.warned)return null;drag.warned=true}msg('No wire left! Rub some out first.','oops',false);P.Sfx.play('oops');A.shake($('.twleft'));return null}wires.add(k);P.Sfx.play('tap');changed();return true}
  function lift(k){if(!wires.has(k))return false;if(drag)drag.warned=false;wires.delete(k);newt.delete(k);P.Sfx.play('tap');changed();return true}
  /* One step from dot to dot. It can also cross a house, a switch and so on, which lays nothing. → what happened, or null if it can't go that way */
  function step(from,d,inking){const [x,y]=XY(from),to=K(x+d[0],y+d[1]),k=K(x+d[0]/2,y+d[1]/2);if(!dotSet.has(to))return null;let did='';
    if(inking){if(mode==='rub'){if(lift(k))did='rubbed out'}
      else if(trail.length&&trail[trail.length-1]===k&&wires.has(k)){lift(k);trail.pop();did='took the wire back up'}
      else{const l=lay(k);if(l===null)return null;if(l){trail.push(k);did='wire laid'}}}
    pen=to;return{to,k,did}}
  /* ---------- Finger and mouse ---------- */
  let drag=null;
  const at=e=>Sim.svgPoint(svg,e),near=p=>{let best=null,bd2=1e9;T.dots.forEach(k=>{const [x,y]=S.px(k),q=Math.hypot(p.x-x,p.y-y);if(q<bd2){bd2=q;best=k}});return{k:best,d:bd2}};
  B.onpointerdown=e=>{if(over||busy||drag||(e.button!=null&&e.button>0))return; /* one finger at a time */const p=at(e),n=near(p);drag={id:e.pointerId,start:p,moved:false};trail=[];down=false;pen=n.d<S.U?n.k:null;penAt();try{B.setPointerCapture(e.pointerId)}catch(x){}};
  B.onpointermove=e=>{if(!drag||e.pointerId!==drag.id||busy||over)return;const p=at(e),n=near(p);
    if(!pen){if(n.d<26)pen=n.k;penAt();return}if(n.d>32||n.k===pen)return;
    /* walk toward the dot under the finger, one step at a time, the longer way first */
    for(let i=0;i<12&&pen!==n.k;i++){const [x,y]=XY(pen),[u,v]=XY(n.k),dx=u-x,dy=v-y,opts=[];if(dx)opts.push([[Math.sign(dx)*2,0],Math.abs(dx)]);if(dy)opts.push([[0,Math.sign(dy)*2],Math.abs(dy)]);opts.sort((a,b)=>b[1]-a[1]);
      const ok=opts.find(([d])=>dotSet.has(K(x+d[0],y+d[1])));if(!ok||!step(pen,ok[0],true))break;drag.moved=true}
    penAt()};
  const up=(e,cancel)=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;trail=[];if(!d.moved&&!cancel&&!busy&&!over){const p=d.start;let best=null,q=1e9;[...T.free,...Object.keys(what)].forEach(k=>{const [x,y]=S.px(k),r=Math.hypot(p.x-x,p.y-y);if(r<q){q=r;best=k}});
      if(q<36&&T.free.has(best)){if(wires.has(best))lift(best);else if(mode==='draw')lay(best)}
      else if(q<36&&what[best])msg(best===T.batt.k?'That’s the battery. Start at one end of it and finish at the other.':/^switch/.test(what[best])?'I’ll work the switches myself when you press Power on.':`That’s ${/^house/.test(what[best])?what[best]:'the '+what[best]}. It stays where it is, so bring wires to the dots on each side.`,'',false)}
    pen=null;penAt()};
  B.onpointerup=e=>up(e);B.onpointercancel=e=>up(e,true);
  /* ---------- Keyboard ---------- */
  const begin=()=>{if(!pen)pen=M.ends(T.batt.k)[0]};
  B.onfocus=()=>{if(over||drag||!B.matches(':focus-visible'))return;begin();penAt()};B.onblur=()=>{if(!drag){pen=null;down=false;penAt()}};
  B.onkeydown=e=>{if(over||busy||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key===' '||e.key==='Enter'){e.preventDefault();begin();down=!down;trail=[];penAt();live(down?(mode==='rub'?'Rubber down.':'Pen down.'):'Pen up.');return}
    const d=DIR[e.key];if(!d)return;e.preventDefault();begin();const from=pen,r=step(from,d,down);penAt();
    if(!r){const [x,y]=XY(from);live(down&&mode==='draw'&&left()<=0&&dotSet.has(K(x+d[0],y+d[1]))?'No wire left.':'You can’t go that way.');return}
    live(`${cap(where(r.to))}. ${what[r.k]?`Crossed ${what[r.k]}. `:''}${r.did?`${cap(r.did)}, ${left()} left.`:wires.has(r.k)?'There’s wire here.':''}`)};
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  /* ---------- Buttons ---------- */
  box.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{mode=b.dataset.t;box.querySelectorAll('[data-t]').forEach(x=>x.setAttribute('aria-pressed',x===b));penAt()});
  $('#twC').onclick=()=>{if(busy||over||!wires.size)return;advice='';wires.clear();newt.clear();changed();live('All the wire is back.')};
  const lock=on=>box.querySelectorAll('button').forEach(b=>b.disabled=on);
  async function phase(st,ms){opened=st.open;show={r:st.r,flow:st.r.short?null:M.flows(bd,wires,st.open),bad:st.r.short||st.bad};const g0=go,ok=await Sim.play(ms,t=>{go=g0+t*42;paint()},{speed:1});
    if(ok&&T.switches.length&&Sim.fast&&!window.__simFast)await new Promise(r=>setTimeout(r,900)); /* reduced motion: still time to see each switch */
    return ok}
  $('#twGo').onclick=async()=>{if(busy||over)return;busy=true;down=false;pen=null;penAt();lock(true);advice='';msg('Power on…','',false);P.Sfx.play('go');const j=M.judge(bd,wires);if(!j.win)j.steps[j.steps.length-1].bad=j.bad;tries++;if(o.onTry)o.onTry(tries);
    for(const [i,st] of j.steps.entries()){if(i&&st.open.length)msg(`Opening switch ${st.open[0].toUpperCase()}…`,'',false);if(!await phase(st,1.5)||!alive||!box.isConnected)return}
    busy=false;
    if(j.win){over=true;$('.rmsg').hidden=true;P.Sfx.play('win');B.removeAttribute('tabindex');B.style.touchAction='auto';B.style.cursor='default';play();o.onWin(tries,Object.values(j.steps[0].r.on).some(b=>b<.9));return}
    P.Sfx.play('oops');lock(false);$('#twGo').textContent='▶ Try again';if(o.onMiss)o.onMiss();advice=j.text;msg(advice,'oops');$('#twGo').focus({preventScroll:true});$('.rmsg').scrollIntoView({block:'nearest'})};
  /* After a win the child can work the switches. */
  function play(){const side=$('.twside');side.querySelectorAll('.row,.twleft').forEach(e=>e.remove());if(!T.switches.length)return;
    const row=document.createElement('div');row.className='ctrl';row.innerHTML=`<span>Now you work the switch${T.switches.length>1?'es':''}:</span><div class="row">${T.switches.map(s=>`<button class="btn alt" data-s="${s.id}" aria-pressed="true">Switch ${s.id.toUpperCase()}: closed</button>`).join('')}</div>`;side.prepend(row);
    row.onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;const id=b.dataset.s,open=!opened.includes(id);opened=open?[...opened,id]:opened.filter(x=>x!==id);b.textContent=`Switch ${id.toUpperCase()}: ${open?'open':'closed'}`;b.setAttribute('aria-pressed',!open);P.Sfx.play('tap');
      show={r:M.power(bd,wires,opened),flow:M.flows(bd,wires,opened)};paint();const l=T.houses.filter(h=>show.r.on[h.id]).map(h=>h.id);live(l.length?`${cap(M.houses(l))} lit.`:'Every house is dark.')}}
  count();paint();
  function hint(){advice='';const h=M.help(bd,wires);if(h.done)return{free:true,text:'This already works, so keep your Spark Token. Press Power on!'};
    h.drop.forEach(k=>{wires.delete(k);newt.delete(k)});h.add.forEach(k=>{wires.add(k);newt.add(k)});changed();const n=h.add.length,d=h.drop.length;
    return{text:`${d?`I took up ${d} piece${d>1?'s':''} of wire. `:''}${n?`I laid ${n} piece${n>1?'s':''} for you (${n>1?'they’re':'it’s'} green). `:''}${M.judge(bd,wires).win?'Now press Power on!':'The rest is up to you!'}`}}
  return{hint,focus(){B.focus({preventScroll:true})},stop(){alive=false},get busy(){return busy||over}}}
return{town}})();

/* 🔦 Light & Shadows games. The rules (how light bounces, how long shadows are, the stars) are in light.js; this file only draws them.
   Both games are "think, then test": the light is off while the child sets things up, and each switch-on counts as one try.
   Games.laser(box, bd, {onTry(n), onWin(n)}) → {hint() → text, focus(), stop(), busy}
     Tap a mirror to turn it 45° clockwise (or focus it and press Enter), then fire the laser.
   Games.match(box, ch, {onTry(n), onWin(n)}) → the same
     Slide the shape, the lamp or the time of day, then switch on the light and compare the shadow with the dotted line or flag. */
window.Games=(()=>{
const A=Academy,P=Phys,L=Light,S=Scenes,C=S.C;
function base(box){const m=box.querySelector('.rmsg');return(t,cls='')=>{m.textContent=t;m.className='msg rmsg '+cls;if(t)A.say(t)}}

function laser(box,bd,o){const w=bd.rows[0].length,h=bd.rows.length,ms=L.mirrors(bd),need=L.crystals(bd).length,has=c=>bd.rows.join('').includes(c);
  let set=[...bd.start],tries=0,over=false,busy=false,alive=true;const locked=new Set();
  const NAME={'#':'solid wall',G:'clear glass',F:'frosted glass','*':'crystal','/':'fixed mirror leaning like a forward slash','\\':'fixed mirror leaning like a backslash','>':'laser pointing right','<':'laser pointing left','^':'laser pointing up',v:'laser pointing down'};
  const list=[];bd.rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(NAME[c])list.push(`${NAME[c]} at row ${y+1}, column ${x+1}`)}));
  const icon=c=>`<svg viewBox="0 0 60 60" aria-hidden="true">${S.tiles({rows:[c]})}${S.over({rows:[c]})}</svg>`;
  box.innerHTML=`<div class="lzwrap"><div class="lzboard"><svg viewBox="0 0 ${w*C} ${h*C}" role="img" aria-label="The board from above, ${w} columns and ${h} rows: ${list.join('; ')}.">${S.tiles(bd)}${S.beamLayer}${S.over(bd)}</svg>
      ${ms.map(([x,y],k)=>`<button class="mbtn" data-k="${k}" style="left:${x/w*100}%;top:${y/h*100}%;width:${100/w}%;height:${100/h}%"><svg viewBox="-30 -30 60 60" aria-hidden="true"></svg></button>`).join('')}</div>
    <p class="key">${[['*','Crystal: light it'],...(has('G')?[['G','Clear glass']]:[]),...(has('F')?[['F','Frosted glass']]:[]),...(has('#')?[['#','Solid wall']]:[]),...(/[\/\\]/.test(bd.rows.join(''))?[['/','Bolted: can’t turn']]:[])].map(([c,t])=>`<span>${icon(c)}${t}</span>`).join('')}</p>
    <div class="row"><button class="btn acc go" id="lzGo">▶ Fire the laser</button></div><p class="msg rmsg" aria-live="polite"></p></div>`;
  const $=s=>box.querySelector(s),pic=$('.lzboard>svg'),msg=base(box),btns=[...box.querySelectorAll('.mbtn')];
  const paintM=k=>{const b=btns[k],[x,y]=ms[k];b.firstElementChild.innerHTML=S.mirrorPic(set[k]);b.setAttribute('aria-label',`Mirror at row ${y+1}, column ${x+1}, ${S.LEANA[set[k]]}. ${locked.has(k)?'Newt set this one.':'Press to turn it.'}`);b.classList.toggle('newt',locked.has(k))};
  const clear=()=>S.paintBeam(pic,bd,L.trace(bd,set),0);
  const lock=on=>{btns.forEach((b,k)=>b.disabled=on||locked.has(k));$('#lzGo').disabled=on};
  ms.forEach((_,k)=>paintM(k));clear();
  $('.lzboard').onclick=e=>{const b=e.target.closest('.mbtn');if(!b||b.disabled||busy||over)return;const k=+b.dataset.k;set[k]=L.tap(set[k]);paintM(k);clear();P.Sfx.play('tap');msg('')};
  $('#lzGo').onclick=async()=>{if(busy||over)return;busy=true;lock(true);msg('');P.Sfx.play('go');const tr=L.trace(bd,set);tries++;if(o.onTry)o.onTry(tries);
    const ok=await Sim.play(1,u=>S.paintBeam(pic,bd,tr,u),{speed:1/Math.min(2.6,.12*tr.path.length+.4)});if(!ok||!alive||!box.isConnected)return;busy=false;
    if(tr.win){over=true;$('.rmsg').hidden=true;P.Sfx.play('win');o.onWin(tries);return}
    P.Sfx.play('oops');lock(false);$('#lzGo').textContent='▶ Fire again';
    const n=tr.lit.length,why={wall:'The beam hit something solid. It’s opaque, so the light stopped.',frosted:'The frosted glass scattered the beam. It’s translucent, so no clear beam came out.',edge:'The beam hit a mirror’s thin edge. Turn that mirror so its shiny face meets the light.',
      back:'The mirror was facing the beam, so the light went straight back.',out:'The beam left the board.'}[tr.end];
    msg(`${need>1||n?`${n} of ${need} crystals lit. `:''}${why}`,'oops');$('#lzGo').focus({preventScroll:true})};
  function hint(){const nx=L.nextMirror(bd,set);if(!nx)return'Every mirror is right. Fire the laser!';set[nx.k]=nx.a;locked.add(nx.k);paintM(nx.k);btns[nx.k].disabled=true;clear();msg('');const [x,y]=ms[nx.k];
    return`I turned the mirror in row ${y+1}, column ${x+1} for you (it’s green now). The rest are up to you!`}
  return{hint,focus(){(btns.find(b=>!b.disabled)||$('#lzGo')).focus({preventScroll:true})},stop(){alive=false},get busy(){return busy||over}}}

function match(box,ch,o){const pup=!!ch.who,opts=L.matchOpts(ch),nm=pup&&L.WHO[ch.who].name;let v=L.matchStart(ch),tries=0,over=false,busy=false,alive=true,shown=false;
  const thing=pup?(ch.move==='obj'?`the ${nm}`:'the lamp'):'the time';
  const words=()=>pup?(ch.move==='obj'?`The ${nm} is ${v-ch.lamp} cm from the lamp`:`The lamp is ${ch.obj-v} cm from the ${nm}`):`The time is ${L.hourName(v)}`;
  const [less,more]=pup?['←','→']:['−','+'],lessA=pup?`Move ${thing} left`:'One hour earlier',moreA=pup?`Move ${thing} right`:'One hour later';
  box.innerHTML=`<div class="smwrap"><div class="smpic">${pup?S.room(ch.who,`A dark room with a lamp on the floor, a cardboard ${nm} ${L.WHO[ch.who].h} cm tall, and a wall with a green dotted line ${ch.target} cm up.`)
      :S.day(`A stick 1 metre tall on flat ground, with east on the left and west on the right.${ch.riddle?'':` A red flag stands ${S.long(L.sun(ch.flag))} from the stick${Math.abs(L.sun(ch.flag).tip[0])<.01?', straight in front of it':L.sun(ch.flag).tip[0]<0?', on the west side':', on the east side'}.`}`)}</div>
    <p class="smval" id="smV" aria-live="polite"></p>
    <div class="smslide"><button data-d="-1" aria-label="${lessA}">${less}</button><input type="range" id="smR" min="0" max="${opts.length-1}" step="1" value="${opts.indexOf(v)}" aria-label="${pup?`Where ${thing} stands`:'The time of day'}"><button data-d="1" aria-label="${moreA}">${more}</button></div>
    <div class="row"><button class="btn acc go" id="smGo">${pup?'▶ Lamp on':'▶ Let the Sun shine'}</button></div><p class="msg rmsg" aria-live="polite"></p></div>`;
  const $=s=>box.querySelector(s),pic=$('svg.scene'),msg=base(box),r=$('#smR');
  if(!pup&&!ch.riddle)pic.querySelector('.flag').innerHTML=S.flagAt(L.sun(ch.flag).tip);
  function paint(on){if(pup)S.paint(pic,ch.who,{lamp:ch.lamp,obj:ch.obj,[ch.move]:v,on,goal:ch.target});else S.paintDay(pic,v,on,{clock:L.hourShort(v)});
    $('#smV').textContent=words()+'.';r.setAttribute('aria-valuetext',words())}
  function to(i){if(busy||over)return;i=Math.max(0,Math.min(opts.length-1,i));if(opts[i]===v)return;v=opts[i];r.value=i;P.Sfx.play('tap');if(shown){shown=false;msg('')}paint(0)}
  const lock=on=>box.querySelectorAll('button,input').forEach(b=>b.disabled=on);
  r.oninput=()=>to(+r.value);box.querySelector('.smslide').onclick=e=>{const b=e.target.closest('[data-d]');if(b)to(opts.indexOf(v)+ +b.dataset.d)};
  $('#smGo').onclick=async()=>{if(busy||over)return;busy=true;lock(true);msg('');P.Sfx.play('go');tries++;if(o.onTry)o.onTry(tries);
    const ok=await Sim.play(1.2,t=>paint(Math.min(1,t/1.2)),{speed:1});if(!ok||!alive||!box.isConnected)return;busy=false;shown=true;const m=L.match(ch,v);
    if(m.win){over=true;$('.rmsg').hidden=true;P.Sfx.play('win');o.onWin(tries);return}
    P.Sfx.play('oops');lock(false);$('#smGo').textContent='▶ Try again';
    msg(pup?`The shadow is ${S.cmText(m.m.tall)}, and the line is at ${ch.target} cm. ${m.d>0?`Too tall! Move ${thing} ${ch.move==='obj'?'away from the lamp':`away from the ${nm}`}.`:`Too short! Move ${thing} closer to ${ch.move==='obj'?'the lamp':`the ${nm}`}.`}`
      :!m.side&&Math.abs(m.d)<.05?'That’s the right length, but it points the wrong way. Shadows point away from the Sun.'
      :!m.side?`It points to the wrong side. ${L.sun(ch.flag).tip[0]<0?'To point west, the Sun has to be in the east, in the morning.':'To point east, the Sun has to be in the west, in the afternoon.'}`
      :m.d>0?'The shadow is too long. Pick a time closer to midday, when the Sun is higher.':'The shadow is too short. Pick a time further from midday, when the Sun is lower.','oops');$('#smGo').focus({preventScroll:true})};
  paint(0);
  /* A Spark Token: Newt narrows it down to the right place and one next to it. */
  function hint(){const w=L.matchWins(ch)[0],i=opts.indexOf(w),n=opts[i+1]!=null?opts[i+1]:opts[i-1],[a,b]=[w,n].sort((x,y)=>x-y);
    return pup?`Try ${thing} ${ch.move==='obj'?`${a-ch.lamp} cm or ${b-ch.lamp} cm from the lamp`:`${ch.obj-b} cm or ${ch.obj-a} cm from the ${nm}`}. One of those is right!`:`Try ${L.hourName(a)} or ${L.hourName(b)}. One of those is right!`}
  return{hint,focus(){r.focus({preventScroll:true})},stop(){alive=false},get busy(){return busy||over}}}

return{laser,match}})();

/* 🏋️ Lift It!: choose a setup, then lift. The rules (what lifts, the least rope, the advice, the stars) are in machines.js; this file only draws them.
   Games.lift(box, ch, {onTry(n), onMiss(), onChange() (a setting was changed), onLift(firstTries, isLeast, text)}) → {hint() → {text, free (true: no help was needed, so no token is spent)}, retry(), focus(), stop(), busy}
     Each ▶ Lift is a try. The load has to go up with Newt's weak pull; onLift is called every time it does. After a lift that used more rope than it
     had to, retry() unlocks the settings, so the child can go for the extra star without losing anything. */
window.Games=(()=>{
const P=Phys,A=Academy,M=Machines,S=Scenes;
const TAB={lever:'⚖️ Lever',pulley:'🏗️ Pulley',ramp:'📐 Ramp',wheel:'☸️ Wheel'},ASK={lever:'How far the pivot is from the load',pulley:'Supporting ropes',ramp:'How long the ramp is',wheel:'How many times as wide as the axle'};
const opt=(kind,v)=>kind==='pulley'?String(v):kind==='ramp'?(v===1?'No ramp':v+' m'):kind==='wheel'?v+'×':v+' m';
const nm=c=>c.kind==='ramp'&&c.v===1?'lifting straight up':c.kind==='ramp'?`a ramp ${c.v} metres long`:c.kind==='pulley'?`${c.v} supporting rope${c.v>1?'s':''}`:c.kind==='wheel'?`a wheel ${c.v} times as wide as its axle`:`the pivot ${c.v} metres from the load${c.tie?c.tie==='half'?' with the rope tied halfway':' with the rope at the far end':''}`;
function lift(box,ch,o){const kinds=Object.keys(ch.sets),last={};let c={...ch.start},tries=0,first=0,over=false,busy=false,alive=true,sc=null;
  if(ch.tie&&!c.tie)c.tie='end';kinds.forEach(k=>last[k]=k===c.kind?c.v:ch.sets[k][0]);
  box.innerHTML='<div class="lfwrap"><div class="lfpic"></div><div class="lfside"><p class="msg rmsg" aria-live="polite"></p><div class="ctrls"></div><div class="row"><button class="btn acc go" id="lfGo">▶ Lift!</button></div></div></div>';
  const $=s=>box.querySelector(s),msg=(t,cls='')=>{const e=$('.rmsg');e.textContent=t;e.className='msg rmsg '+cls;if(t)A.say(M.spoken(t))};
  const seg=(d,label,list)=>`<div class="ctrl"><span id="lb-${d}">${label}</span><div class="seg" role="group" aria-labelledby="lb-${d}">${list.map(([v,t,on])=>`<button data-d="${d}" data-v="${v}" aria-pressed="${!!on}">${t}</button>`).join('')}</div></div>`;
  function ctrls(){$('.ctrls').innerHTML=(kinds.length>1?seg('m','Which machine?',kinds.map(k=>[k,TAB[k],k===c.kind])):'')+seg('v',ASK[c.kind],ch.sets[c.kind].map(v=>[v,opt(c.kind,v),v===c.v]))
    +(ch.tie&&c.kind==='lever'?seg('t','Where the rope is tied',[['end','Far end',c.tie==='end'],['half','Halfway',c.tie==='half']]):'')}
  function paint(){sc=S.make(c.kind,M.setup(ch,c));$('.lfpic').innerHTML=sc.html;sc.mount($('.lfpic'))}
  const lock=on=>box.querySelectorAll('button').forEach(b=>b.disabled=on);
  $('.ctrls').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled||busy||over)return;const {d,v}=b.dataset;
    if(d==='m'){last[c.kind]=c.v;c={kind:v,v:last[v],...(ch.tie?{tie:c.tie}:{})}}else if(d==='v')c={...c,v:+v};else c={...c,tie:v};
    P.Sfx.play('tap');ctrls();paint();if(o.onChange)o.onChange();const f=$(`[data-d="${d}"][data-v="${v}"]`);if(f)f.focus({preventScroll:true})}; /* Newt's advice stays while the child changes things */
  $('#lfGo').onclick=async()=>{if(busy||over)return;busy=true;lock(true);msg('');P.Sfx.play('go');tries++;if(o.onTry)o.onTry(tries);
    paint();const ok=await sc.run();if(!ok||!alive||!box.isConnected)return;busy=false;
    if(sc.model.ok){over=true;first=first||tries;const l=M.least(ch,c);P.Sfx.play('win');o.onLift(first,l,l?`Newt pulled only ${M.metres(sc.model.rope)} of rope. That’s the least for his pull!`:M.moreText(ch,c));return}
    P.Sfx.play('oops');lock(false);$('#lfGo').textContent='▶ Lift again';if(o.onMiss)o.onMiss();msg(M.missText(ch,c),'oops');$('#lfGo').focus({preventScroll:true});$('.rmsg').scrollIntoView({block:'nearest'})};
  ctrls();paint();
  function retry(t){over=false;lock(false);$('#lfGo').textContent='▶ Lift again';msg(t);paint();$('.ctrls button[data-d="v"]').focus({preventScroll:true})}
  function hint(){if(M.least(ch,c))return{free:true,text:'This setup is the best one already, so keep your Spark Token. Press Lift!'};
    return{text:`Try ${M.help(ch).map(nm).join(', or ')}. One of those lifts it with the least rope!`}}
  return{hint,retry,focus(){const b=$('.ctrls button');if(b)b.focus({preventScroll:true})},stop(){alive=false},get busy(){return busy||over}}}
return{lift,opt}})();

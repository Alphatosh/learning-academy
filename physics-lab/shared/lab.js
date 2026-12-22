/* Physics Lab experiment engine: Predict → Test → Explain. Every module's Practice runs through this.
   Lab.experiment(box, item, kit, onDone)
     item: one experiment from the module's data (ask, say (how to read it aloud, if different), key, result, why:{q,opts,a}, plus the setups the kit understands)
     kit:  {choices(item) → [{id,label}], outcome(item) → id, lanes(item) → [{label,letter,colour,kind,setup}],
            scene(kind, setup, lane) → {html, mount(el), run() → Promise, text(what)}, skill}
     onDone(firstTry): called when the child presses Next; firstTry is true if the "why" was right the first time.
   1. Predict: tap a guess. A wrong guess never costs anything ("scientists get surprised all the time").
   2. Test: ▶ runs every lane's simulation side by side, and each lane shows what happened.
   3. Explain: Professor Newt says what happened, then asks why (3 choices). A wrong "why" is recorded with Academy.miss,
      shakes, and shows the right reason. */
window.Lab=(()=>{
const A=Academy,P=Phys,esc=P.esc;
function experiment(box,item,kit,onDone){
  const choices=kit.choices(item),key=kit.outcome(item),lanes=kit.lanes(item);
  const scenes=lanes.map(l=>kit.scene(l.kind,l.setup,l));
  let guess=null,missed=false;
  box.innerHTML=`<div class="exp">
    <ol class="pte" aria-label="Experiment steps"><li class="now" data-s="p">Predict</li><li data-s="t">Test</li><li data-s="e">Explain</li></ol>
    <div class="prompt"><button class="spk" id="xSay" aria-label="Hear the question">🔊</button><p class="ask" tabindex="-1">${esc(item.ask)}</p></div>
    <div class="lanes">${scenes.map((s,i)=>`<div class="lane" data-i="${i}">${s.html}<p class="lres" aria-live="polite"></p></div>`).join('')}</div>
    <div class="guess" role="group" aria-label="Your prediction">${choices.map(c=>`<button class="gpick" data-id="${c.id}">${esc(c.label)}</button>`).join('')}</div>
    <div class="row" id="xTestRow" hidden><button class="btn acc go" id="xTest">▶ Test it</button><span class="muted" id="xYour"></span></div>
    <div id="xOut" aria-live="polite"></div>
    <div id="xWhy" hidden></div></div>`;
  const $=s=>box.querySelector(s),ORDER='pte';
  const step=s=>box.querySelectorAll('.pte li').forEach(li=>{li.classList.toggle('now',li.dataset.s===s);li.classList.toggle('did',ORDER.indexOf(li.dataset.s)<ORDER.indexOf(s))});
  scenes.forEach((s,i)=>s.mount(box.querySelector(`.lane[data-i="${i}"]`)));
  const sayAsk=()=>A.say(item.say||item.ask);$('#xSay').onclick=sayAsk;sayAsk();
  box.querySelector('.guess').onclick=e=>{const b=e.target.closest('.gpick');if(!b||guess)return;guess=b.dataset.id;P.Sfx.play('tap');
    box.querySelectorAll('.guess .gpick').forEach(x=>{x.disabled=true;x.setAttribute('aria-pressed',x===b)});
    $('#xYour').textContent=`You predicted: ${choices.find(c=>c.id===guess).label}.`;$('#xTestRow').hidden=false;step('t');$('#xTest').focus();
    A.say('Good prediction. Now press Test to find out.')};
  $('#xTest').onclick=async()=>{const b=$('#xTest');b.disabled=true;P.Sfx.play('go');
    await Promise.all(scenes.map(s=>s.run()));if(!box.isConnected)return;P.Sfx.play('stop');
    scenes.forEach((s,i)=>{box.querySelector(`.lane[data-i="${i}"] .lres`).textContent=s.text(item.what)});
    $('#xTestRow').hidden=true;step('e');explain()};
  function explain(){const right=guess===key,ans=choices.find(c=>c.id===key).label;
    box.querySelectorAll('.guess .gpick').forEach(x=>{if(x.dataset.id===key)x.classList.add('good');else if(x.dataset.id===guess)x.classList.add('miss')});
    const head=right?'<b>You predicted it!</b> ':`<b>Surprise!</b> The answer was: ${esc(ans)}. `;
    const tail=right?'':' Scientists get surprised all the time. That’s how they learn.';
    $('#xOut').innerHTML=P.Newt.says(`<p>${head}${esc(item.result)}${tail}</p>`,right?'happy':'think');
    P.Sfx.play(right?'good':'oops');
    /* The "why" question: the right reason and two others, in a shuffled order. */
    const opts=A.shuffle(item.why.opts.map((t,i)=>({t,ok:i===item.why.a})));
    $('#xWhy').hidden=false;
    $('#xWhy').innerHTML=`<div class="prompt"><button class="spk" id="wSay" aria-label="Hear the question">🔊</button><p class="ask">${esc(item.why.q)}</p></div>
      <div class="whys" role="group" aria-label="Pick the reason">${opts.map((o,i)=>`<button class="why" data-i="${i}">${esc(o.t)}</button>`).join('')}</div><div id="wFb" aria-live="polite"></div>`;
    const sayWhy=()=>A.say(item.why.q+' '+opts.map(o=>o.t).join('. Or, '));
    $('#wSay').onclick=sayWhy;
    A.say((right?'You predicted it! ':'Surprise! ')+item.result+' '+item.why.q);
    $('#xWhy .why').focus();
    $('#xWhy').querySelector('.whys').onclick=e=>{const b=e.target.closest('.why');if(!b||b.disabled)return;const o=opts[+b.dataset.i];
      const good=[...box.querySelectorAll('.why')].find(x=>opts[+x.dataset.i].ok),right=opts.find(x=>x.ok).t;
      box.querySelectorAll('.why').forEach(x=>x.disabled=true);good.classList.add('good');
      if(!o.ok){missed=true;A.miss(kit.skill);b.classList.add('miss');A.shake(b);P.Sfx.play('oops')}else P.Sfx.play('good');
      $('#wFb').innerHTML=`<p class="explain"><b>${missed?'Not quite. Here’s the reason:':'Yes!'}</b> ${esc(right)}.</p><div class="row" style="margin-top:12px"><button class="btn acc" id="wNext">Next &rarr;</button></div>`;
      A.say((missed?'Not quite. Here is the reason: ':'Yes! ')+right);$('#wNext').focus();$('#wNext').onclick=()=>onDone(!missed)}}
}
return{experiment}})();

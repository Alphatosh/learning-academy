/* The in-page part of the Habitats & Adaptations play-through. tests/playthrough.js loads this into the real page (in Playwright)
   and calls window.__bioPlay(); it presses the page's own buttons the way a child would and returns a list of problems.
   For each level it: checks the next level is locked until this one is practised; opens every Learn tab and presses its ▶
   (or taps the first picture); does all 5 questions, getting the first one wrong (a wrong prediction and a wrong "why",
   or a wrong sort) and the rest right, and checks the star, the 🍃 Leaf Token and the "practised" mark; checks that the miss
   puts the level in Coach's pick; plays every game round (spending the Leaf Token on the first card or beak, one wrong
   answer, then the right one) and checks the stars saved and shown on the level card. Then it runs every Free lab tab. */
window.__bioPlay=async function(o={}){
const H=Habitats,A=Academy,probs=[],bad=m=>probs.push(m),$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(f,what,ms=4000){const t0=Date.now();while(Date.now()-t0<ms){try{const v=f();if(v)return v}catch(e){}await sleep(15)}bad(`timed out waiting for ${what} (${location.hash})`);return null}
async function go(h){location.hash=h;await sleep(40)}
const click=el=>{if(!el){bad(`nothing to press (${location.hash})`);return}el.click()};
const text=el=>el?el.textContent:'';
window.__simFast=true;A.set('unlock',false);
await go('#');
const levels=H.LEVELS;
for(const L of levels){const w=`level ${L.n}`;A.set('miss',{});
  /* Locked until practised */
  const next=levels[L.n];
  if(next){await go('#');const card=$$('#levels .lvl')[next.n-1];if(!card||!card.classList.contains('off'))bad(`${w}: level ${next.n} should be locked before level ${L.n} is practised`)}
  /* Learn */
  for(const id of L.learn){await go(`#${L.n}-learn-${id}`);const h2=await until(()=>$('#lbody h2'),`${w} Learn tab ${id}`);if(!h2)continue;
    const run=$('#lpic .rgo, #lpic #pgo');if(run){click(run);await until(()=>text($('#lpic .rmsg'))||text($('#lpic .lres')),`${w} ${id}: a result after ▶`)}
    const pic=$('#lpic .hab, #lpic [data-a]');if(pic){click(pic);await until(()=>text($('#habAbout'))||text($('#anOut')),`${w} ${id}: something after tapping a picture`)}}
  /* Practice */
  const stars0=A.get('stars',0);await go(`#${L.n}-practice`);await until(()=>$('#xbox .ask'),`${w} first question`);
  for(let k=0;k<L.practice.length;k++){const it=L.practice[k],key=H.outcome(it),wrong=k===0,qw=`${w} question ${k+1}`;
    await until(()=>$('#xbox .ask')&&$('#xn').textContent===String(k+1),`${qw} to show`);
    if(it.type==='sort'){const bs=$$('#xbox .sorts .gpick');const b=bs.find(x=>wrong?x.dataset.id!==key:x.dataset.id===key);click(b);
      await until(()=>$('#sNext'),`${qw}: the reason and Next`);if(!$('#xbox .gpick.good')||$('#xbox .gpick.good').dataset.id!==key)bad(`${qw}: the right answer isn't marked`);
      if(wrong&&!$('#xbox .gpick.miss'))bad(`${qw}: the wrong answer isn't marked`);click($('#sNext'))}
    else{const bs=$$('#xbox .guess .gpick');const b=bs.find(x=>wrong?x.dataset.id!==key:x.dataset.id===key);click(b);
      await until(()=>!$('#xTestRow').hidden,`${qw}: the Test button`);click($('#xTest'));
      await until(()=>!$('#xWhy').hidden&&$('#xWhy .why'),`${qw}: the "why" question`);
      if(!$$('#xbox .lres').every(x=>x.textContent.length>5))bad(`${qw}: a lane shows no result`);
      if($('#xbox .guess .gpick.good').dataset.id!==key)bad(`${qw}: the right prediction isn't marked`);
      const right=it.why.opts[it.why.a],wb=$$('#xWhy .why').find(x=>wrong?x.textContent!==right:x.textContent===right);click(wb);
      await until(()=>$('#wNext'),`${qw}: Next after the why`);if(!text($('#wFb')).includes(right))bad(`${qw}: the right reason isn't shown`);click($('#wNext'))}}
  await until(()=>$('#done')&&!$('#done').hidden,`${w}: the "done" card`);
  if(A.get('stars',0)!==stars0+1)bad(`${w}: finishing should give 1 star`);
  if((A.tokens()[`bio.habitats.${L.n}`]||0)!==1)bad(`${w}: finishing should give a Leaf Token`);
  if(!A.get('habitats-done',{})[L.n])bad(`${w}: not saved as practised`);
  const c=Bio.coach();if(!c||c.n!==L.n||!(A.get('miss',{})[L.skill]>0))bad(`${w}: the missed question should put this level in Coach's pick (got ${c&&c.n})`);
  /* Play */
  await go(`#${L.n}-play`);const best0=A.get('habitats-best',{});let tokenUsed=false;const expect={};
  for(const r of L.play){
    if(L.game==='hop'){let slips=0;
      for(let k=0;k<r.cards.length;k++){const cd=r.cards[k];await until(()=>$('#hopts .hopt'),`${w} ${r.id} card ${k+1}`);
        if(!tokenUsed&&$('#useTok')){click($('#useTok'));tokenUsed=true;await sleep(20);if(!$$('#hopts .hopt.gone').length)bad(`${w}: the Leaf Token took nothing away`)}
        const live=$$('#hopts .hopt:not(:disabled)'),wr=live.find(x=>!H.cardRight(cd,x.dataset.id));
        if(k===1&&wr){click(wr);slips++;await sleep(20);if(!$('#hmsg.oops'))bad(`${w} ${r.id}: a wrong tap shows no advice`)}
        const rb=$$('#hopts .hopt').find(x=>H.cardRight(cd,x.dataset.id));click(rb);await until(()=>$('#hNext'),`${w} ${r.id}: Next after a right tap`);click($('#hNext'))}
      expect[r.id]=H.hopStars(slips)}
    else{await until(()=>$('#game .beaks button'),`${w} ${r.id}`);const win=H.buffetWins(r)[0];let tries=0;
      if(!tokenUsed&&$('#useTok')){click($('#useTok'));tokenUsed=true;await sleep(20);if($$('#game .beaks .gone').length!==2)bad(`${w}: the Leaf Token should take away two beaks`)}
      const wr=$$('#game .beaks button:not(:disabled)').find(x=>x.dataset.b!==win);
      if(wr){click(wr);click($('#bgo'));tries++;await until(()=>$('#bmsg.oops'),`${w} ${r.id}: advice after a wrong beak`)}
      click($$('#game .beaks button').find(x=>x.dataset.b===win));click($('#bgo'));tries++;
      await until(()=>$('#gNext'),`${w} ${r.id}: the win`);click($('#gNext'));expect[r.id]=H.buffetStars(tries)}}
  await until(()=>$('#done')&&!$('#done').hidden,`${w}: the game's done card`);
  if(!tokenUsed)bad(`${w}: no Leaf Token button in the game`);
  const best=A.get('habitats-best',{});for(const [id,s] of Object.entries(expect))if(best[id]!==Math.max(s,best0[id]||0))bad(`${w}: round ${id} saved ${best[id]} stars, expected ${s}`);
  await go('#');const lvCard=$$('#levels .lvl')[L.n-1],want=Object.values(expect).reduce((a,b)=>a+b,0);
  if(!text(lvCard).includes(`★ ${want} of ${L.play.length*3}`))bad(`${w}: the level card should show ★ ${want} of ${L.play.length*3}`)}
/* Free lab */
await go('#free');await until(()=>$('#stage .freetabs'),'the Free lab');
for(const b of $$('#stage .freetabs button')){click(b);await sleep(20);const seg=$('#fbox .ctrls .seg button[aria-pressed="false"]');if(seg){click(seg);await sleep(10)}
  click($('#fbox .rgo'));await until(()=>text($('#fbox .rmsg')),`Free lab ${b.dataset.k}: a result`)}
return probs};

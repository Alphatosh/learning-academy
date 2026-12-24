/* 🔔 Little sounds made by the browser, so a right answer, a finished picture or a sticker feels like a game.
   Nothing is downloaded: every sound is a few notes made with the Web Audio API.
   The sounds are soft and short, sit under the voice, and are never harsh: a wrong answer gets a quiet "hmm" note,
   never a buzzer. A room decides whether they play: Fx.use(() => Academy.soundOn()) ties them to its Sound switch.

   Fx.right(step)   a bright two-note chime. step 0, 1, 2 ... climbs a scale, so a picture filling up sounds like it.
   Fx.wrong()       one low, soft note: "let's look again", not "wrong!"
   Fx.done()        a short happy tune for a finished game
   Fx.sticker()     a sparkly run for a new sticker
   Fx.pop()         a tiny pop for placing a sticker or tapping a buddy */
window.Fx=(()=>{
const AC=window.AudioContext||window.webkitAudioContext;let ctx=null,allowed=()=>true;
function c(){if(!AC||!allowed())return null;if(!ctx)try{ctx=new AC()}catch(e){return null}
  if(ctx.state==='suspended')try{ctx.resume()}catch(e){}return ctx}
/* one note: a sine with a soft attack and a ring-out; `bell` adds a quiet overtone for a chime */
function note(f,at,dur,o={}){const a=c();if(!a)return;const t=a.currentTime+at+.02,vol=o.vol||.16;
  const g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+(o.att||.012));g.gain.exponentialRampToValueAtTime(.0001,t+dur);g.connect(a.destination);
  const parts=o.bell?[[1,1],[2.01,.28],[3.02,.08]]:[[1,1]];
  for(const[m,v]of parts){const os=a.createOscillator(),gg=a.createGain();os.type=o.type||'sine';os.frequency.setValueAtTime(f*m,t);
    if(o.slide)os.frequency.exponentialRampToValueAtTime(f*m*o.slide,t+dur);gg.gain.value=v;os.connect(gg).connect(g);os.start(t);os.stop(t+dur+.05)}}
/* C major from middle C upwards: the chime ladder */
const SCALE=[523.25,587.33,659.25,698.46,783.99,880,987.77,1046.5,1174.66,1318.51];
const at=i=>SCALE[Math.max(0,Math.min(SCALE.length-1,i|0))];
return{
  use(fn){if(typeof fn==='function')allowed=fn},
  right(step=0){const f=at(step);note(f,0,.35,{bell:true,vol:.14});note(f*1.5,.09,.5,{bell:true,vol:.11})},
  wrong(){note(220,0,.32,{vol:.09,slide:.92})},
  done(){[0,2,4,7].forEach((s,i)=>note(at(s),i*.11,.45,{bell:true,vol:.12}));note(at(7),.48,.9,{bell:true,vol:.1});note(at(4),.48,.9,{vol:.06})},
  sticker(){[4,5,6,7,9].forEach((s,i)=>note(at(s),i*.06,.3,{bell:true,vol:.08}));note(at(7),.34,.7,{bell:true,vol:.1})},
  pop(){note(660,0,.12,{vol:.1,slide:1.6})}
};
})();

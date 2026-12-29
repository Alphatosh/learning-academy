/* Music Studio content and engine. Load after shared/academy.js.
   - Sound: instrument tones made in the browser (Web Audio), no sound files. Muted when the sound switch is off.
   - Notes: names, the keyboard drawing, the treble staff drawing (our own clef drawing, no font needed).
   - Rhythm: ta, ti-ti, ta-a and shh, bar makers and drawings.
   - ROOMS: the levels and questions for Keyboard Corner, Note Reader, Rhythm Drum, Ear Games, Play Along and Sing Studio
     (Sing Studio also needs shared/sing.js, loaded before this file).
   - room(): the shared Learn → Practice → Play → Stars engine every room page runs.
   Skill IDs: music.key.D (a key), music.note.64 (a note on the staff, by MIDI number), music.rhythm.ee (a rhythm). */
window.Music=(()=>{
const A=Academy;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- Sound ---------- */
const Sound=(()=>{let ctx=null,out=null,comp=null,until=0;
  function fresh(){out=ctx.createGain();out.gain.value=.55;out.connect(comp)}
  /* Silence every note already scheduled (leaving a question, or turning the sound off). */
  function stop(){until=0;if(!ctx||!out)return;try{out.disconnect()}catch(e){}fresh()}
  function ac(){if(!A.soundOn())return null;
    if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
      try{ctx=new C({latencyHint:'interactive'})}catch(e){try{ctx=new C()}catch(e2){return null}}
      comp=ctx.createDynamicsCompressor();comp.connect(ctx.destination);fresh()}
    if(ctx.state==='suspended')ctx.resume();return ctx}
  const time=()=>{const c=ac();return c?c.currentTime:0};
  /* How long after scheduling a sound the ear actually hears it (Bluetooth speakers add a lot). */
  const lag=()=>ctx?(ctx.outputLatency||0)+(ctx.baseLatency||0):0;
  const hz=m=>440*Math.pow(2,(m-69)/12);
  /* A soft piano-like tone: a few harmonics that fade away. */
  /* The listening engine (shared/listen.js) ignores the mic until the app's own notes have faded: busy() says when. */
  const busy=()=>performance.now()/1000<until;
  function tone(m,t,dur=1.3,vol=.5){const c=ac();if(!c)return;t=t==null?c.currentTime+.02:t;
    until=Math.max(until,performance.now()/1000+(t-c.currentTime)+Math.min(dur,1.5)*.8+.15);
    const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+dur);g.connect(out);
    [[1,1,'triangle'],[2,.35,'sine'],[3,.14,'sine'],[4,.06,'sine']].forEach(([h,a,ty])=>{const o=c.createOscillator(),og=c.createGain();o.type=ty;o.frequency.value=hz(m)*h;og.gain.value=a;o.connect(og);og.connect(g);o.start(t);o.stop(t+dur+.05)})}
  function blip(f,t,dur,vol,ty='sine',f2){const c=ac();if(!c)return;t=t==null?c.currentTime+.02:t;
    until=Math.max(until,performance.now()/1000+(t-c.currentTime)+dur+.1);
    const o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.02)}
  const click=(t,accent)=>blip(accent?1760:1200,t,.05,accent?.5:.32,'square');
  const clap=t=>blip(330,t,.12,.7,'triangle',110);   /* the sound of a rhythm note ("ta") */
  const drum=t=>blip(190,t,.18,.9,'sine',55);           /* the child's own drum tap */
  /* A tone that slides (Sing Studio): points [seconds, MIDI], sliding evenly between them. Returns its length. */
  function glide(points,vol=.5){const c=ac();if(!c)return 0;const t=c.currentTime+.05,dur=points[points.length-1][0];
    until=Math.max(until,performance.now()/1000+dur+.3);
    const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.05);g.gain.setValueAtTime(vol,t+dur-.08);g.gain.linearRampToValueAtTime(0,t+dur+.05);g.connect(out);
    [[1,.8,'triangle'],[2,.3,'sine'],[3,.1,'sine']].forEach(([h,a,ty])=>{const o=c.createOscillator(),og=c.createGain();o.type=ty;og.gain.value=a;
      points.forEach(([s,m],i)=>i?o.frequency.exponentialRampToValueAtTime(hz(m)*h,t+s):o.frequency.setValueAtTime(hz(m)*h,t+s));
      o.connect(og);og.connect(g);o.start(t);o.stop(t+dur+.1)});return dur}
  /* Play a list of notes, one after another. */
  function melody(ms,gap=.42){const c=ac();if(!c)return 0;const t0=c.currentTime+.05;ms.forEach((m,i)=>{if(m!=null)tone(m,t0+i*gap,gap*2.2,.45)});return ms.length*gap} /* null = a rest */
  return{ac,time,lag,tone,click,clap,drum,melody,glide,hz,stop,busy}})();

/* ---------- Notes and the keyboard ---------- */
const NAMES=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const LETTERS=['C','D','E','F','G','A','B'];
const isWhite=m=>[0,2,4,5,7,9,11].includes(((m%12)+12)%12);
const letter=m=>NAMES[((m%12)+12)%12][0];
const name=m=>NAMES[((m%12)+12)%12];
const octave=m=>Math.floor(m/12)-1;
/* Words the voice reads well. A on its own is often read as "uh". */
const SAYL={C:'C',D:'D',E:'E',F:'F',G:'G',A:'A.',B:'B'};
const WHERE={
  C:'C is the white key just left of the 2 black keys.',
  D:'D sits in the middle of the 2 black keys.',
  E:'E is the white key just right of the 2 black keys.',
  F:'F is the white key just left of the 3 black keys.',
  G:'G is between the first and second of the 3 black keys.',
  A:'A is between the second and third of the 3 black keys.',
  B:'B is the white key just right of the 3 black keys.'};

/* An on-screen piano. o.from/o.to: MIDI range (60 = middle C). o.lit: {midi: 'hl'|'good'|'bad'}.
   o.labels: true = every white key, or a list of MIDI numbers to label. o.play: keys are buttons that make a sound. */
function keyboard(o={}){const from=o.from||60,to=o.to||72,lit=o.lit||{},ws=[];for(let m=from;m<=to;m++)if(isWhite(m))ws.push(m);
  const n=ws.length,lab=m=>o.labels===true||(Array.isArray(o.labels)&&o.labels.includes(m));
  const tag=o.play?'button':'span';
  const key=(m,cls,style,label)=>`<${tag} class="${cls}${lit[m]?' '+lit[m]:''}" data-m="${m}" style="${style}"${o.play?` type="button" aria-label="${label}"`:''}>${cls==='wk'&&lab(m)?`<b>${letter(m)}</b>`:''}</${tag}>`;
  let h=ws.map(m=>key(m,'wk','',`${letter(m)}${m===60?' (middle C)':''}`)).join('');
  for(let m=from;m<=to;m++)if(!isWhite(m)){const i=ws.indexOf(m-1);if(i<0||i>=n-1)continue;
    h+=key(m,'bk',`left:${(i+1)/n*100}%;width:${62/n}%`,`Black key ${name(m)}`)}
  return`<div class="kb${o.play?' play':''}${o.small?' small':''}" ${o.play?'role="group" aria-label="Piano keyboard"':`role="img" aria-label="${o.aria||'Piano keyboard'}"`}>${h}</div>`}
/* Light up keys on a keyboard that's already on screen. */
function light(el,lit){el.querySelectorAll('[data-m]').forEach(k=>{k.classList.remove('hl','good','bad','tap');const c=lit[k.dataset.m];if(c)k.classList.add(c)})}
/* Computer keys for the on-screen piano: a s d f g h j k = C D E F G A B C, w e t y u = the black keys. */
const KEYMAP={a:60,w:61,s:62,e:63,d:64,f:65,t:66,g:67,y:68,h:69,u:70,j:71,k:72};
/* In a "Tap the E key" question, typing a letter means that letter's key, so typing E answers E. */
const LETTERKEY={c:60,d:62,e:64,f:65,g:67,a:69,b:71};

/* ---------- The treble staff ---------- */
const STEP=6,BOTTOM=68; /* lines at y = 20 32 44 56 68 (F5 D5 B4 G4 E4) */
const deg=m=>octave(m)*7+LETTERS.indexOf(letter(m));
const ny=m=>BOTTOM-(deg(m)-30)*STEP;
const CLEF='<path class="clef" d="M27 57 C21 58 20 51 25 49.5 C32 48 35 58 27 62.5 C17 66 10 56 16 46 C21 37 31 31 32 18 C33 9 27 6 25 13 C23 20 25 40 28 78 C29 87 21 89 19 83 C18 79 23 77 25 81"/>';
/* where a note sits, in words */
const SPOT={60:'Middle C sits on its own little line below the staff.',62:'D hangs just below the bottom line.',64:'E sits on the bottom line.',
  65:'F is in the bottom space.',67:'G is on the second line. The treble clef curls around this line.',69:'A is in the second space.',
  71:'B is on the middle line.',72:'This C is in the third space.',74:'D is on the fourth line.',76:'E is in the top space.',77:'F is on the top line.'};
const LINES='The lines, from the bottom, are E G B D F: Every Good Bird Does Fly.',SPACES='The spaces, from the bottom, spell F A C E: face.';
const onLine=m=>(deg(m)-30)%2===0;
function memo(m){return m===60||m===62?'':onLine(m)?' '+LINES:' '+SPACES}
/* A staff with notes. o.w: width. o.clef: draw the clef (default yes). o.labels: show letter names under the notes. */
function staff(ms,o={}){ms=[].concat(ms);const w=o.w||(o.clef===false?70:56)+ms.length*44,x0=o.clef===false?14:62;
  let h=`<svg class="staff" viewBox="0 0 ${w} 98" role="img" aria-label="${o.aria||'A note on the staff: '+ms.map(m=>letter(m)).join(' ')}"><g class="lines">${[20,32,44,56,68].map(y=>`<path d="M2 ${y}H${w-2}"/>`).join('')}</g>${o.clef===false?'':CLEF}`;
  ms.forEach((m,i)=>{const x=x0+i*44+14,y=ny(m),cls=(o.cls&&o.cls[i])||'';
    if(y>=80)for(let ly=80;ly<=y;ly+=12)h+=`<path class="ledger" d="M${x-12} ${ly}H${x+12}"/>`;
    if(y<=8)for(let ly=8;ly>=y;ly-=12)h+=`<path class="ledger" d="M${x-12} ${ly}H${x+12}"/>`;
    h+=`<ellipse class="head ${cls}" cx="${x}" cy="${y}" rx="7.4" ry="5.2" transform="rotate(-20 ${x} ${y})"/>`;
    if(o.labels)h+=`<text class="nl" x="${x}" y="96" text-anchor="middle">${letter(m)}</text>`});
  return h+'</svg>'}

/* ---------- Rhythm ---------- */
const U={
  q:{beats:1,on:[0],name:'ta',say:'ta',what:'ta is one clap that lasts one beat.'},
  r:{beats:1,on:[],name:'shh',say:'shh',what:'shh is a rest: one beat with no clap. Stay quiet for one beat.'},
  ee:{beats:1,on:[0,.5],name:'ti-ti',say:'ti ti',what:'ti-ti is two quick claps that fit into one beat.'},
  h:{beats:2,on:[0],name:'ta-a',say:'taa ah',what:'ta-a is one sound held for two beats.'}};
const claps=u=>U[u].on.length;
/* A colon, then a capital: the voice says each beat's word from its own recording (shared/voice.js, split). */
const cap1=s=>s.charAt(0).toUpperCase()+s.slice(1);
/* A 4-beat bar using the units given. The newest unit (last in the list) is always in it. */
function makeBar(units,o={}){const newest=units[units.length-1];
  for(let tries=0;tries<200;tries++){const b=[];let left=4;
    while(left>0){const ok=units.filter(u=>U[u].beats<=left&&!(o.startNote&&!b.length&&u==='r'));b.push(A.pick(ok));left-=U[b[b.length-1]].beats}
    const n=b.reduce((s,u)=>s+claps(u),0);if(n<2)continue;if(!b.includes(newest))continue;
    if(b.filter(u=>u==='r').length>2)continue;if(o.not&&o.not.includes(b.join(' ')))continue;return b}
  return units.includes('h')?['q','q','h']:['q','q','r','q']}
/* Where each clap falls, in beats from the start of the bar. */
function onsets(bar){let t=0;const out=[];bar.forEach((u,i)=>{U[u].on.forEach(o=>out.push({t:t+o,i}));t+=U[u].beats});return out}
/* Drawing of a bar. Each beat is 50 wide. o.labels: say the words under the notes. o.now: index of the note being played. */
function barSVG(bar,o={}){let x=0,h='';const W=bar.reduce((s,u)=>s+U[u].beats,0)*50;
  bar.forEach((u,i)=>{const w=U[u].beats*50,cls=`ru${o.now===i?' now':''}${o.mark&&o.mark[i]?' '+o.mark[i]:''}`;
    h+=`<g class="${cls}" transform="translate(${x} 0)"><rect class="rb" x="2" y="2" width="${w-4}" height="${o.labels?84:68}" rx="10"/>${glyph(u,w)}${o.labels?`<text class="rl" x="${w/2}" y="80" text-anchor="middle">${U[u].name}</text>`:''}</g>`;x+=w});
  return`<svg class="bar${o.cls?' '+o.cls:''}" viewBox="0 0 ${W} ${o.labels?88:72}" role="img" aria-label="${o.aria||'Rhythm: '+bar.map(u=>U[u].name).join(', ')}">${h}</svg>`}
function glyph(u,w){const head=(x,fill)=>`<ellipse class="${fill?'nh':'nh open'}" cx="${x}" cy="52" rx="7.4" ry="5.2" transform="rotate(-20 ${x} 52)"/>`,stem=x=>`<path class="st" d="M${x+6.4} 50V14"/>`;
  if(u==='q')return head(22,1)+stem(22);
  if(u==='h')return head(22,0)+stem(22);
  if(u==='ee')return head(13,1)+stem(13)+head(34,1)+stem(34)+`<path class="bm" d="M19.4 14H40.4V20H19.4Z"/>`;
  return`<path class="rest" d="M21 18 L30 29 L22 38 L30 48 C22 45 19 51 25 57"/>`}

/* ---------- Rooms: levels and questions ---------- */
const KEY_RANGE=[60,72];
const whitesIn=(a,b)=>{const o=[];for(let m=a;m<=b;m++)if(isWhite(m))o.push(m);return o};
/* answer choices for a letter: Pros get all 7 letters in order, like a keypad; Rookies get up to 4. */
function letterChoices(ans,pool,band){
  if(band==='pro')return LETTERS.map(l=>({v:l,html:l,label:l}));
  const others=A.shuffle([...new Set(pool)].filter(l=>l!==ans)).slice(0,3);
  return A.shuffle([ans,...others]).map(l=>({v:l,html:l,label:l}))}
function focusPick(list,skill,last){const m=A.get('miss',{}),f=list.filter(x=>m[skill(x)]&&x!==last);
  if(f.length&&Math.random()<.5)return A.pick(f);const ok=list.filter(x=>x!==last);return A.pick(ok.length?ok:list)}

const ROOMS={
 keys:{id:'keys',name:'Keyboard Corner',icon:'🎹',page:'keys/index.html',skill:'Finding the keys on a piano',
  intro:'The piano has a pattern: black keys in groups of 2 and 3. Use them to find every white key, and light up the stage.',
  play:'Light the stage',token:{name:'Spotlight',icon:'💡',head:2,gives:'turns on 2 stage lights when your next show starts'},
  levels:[
   {n:1,name:'C D E',sub:'Around the 2 black keys',notes:['C','D','E'],tabs:['two','C','D','E']},
   {n:2,name:'F G A B',sub:'Around the 3 black keys',notes:['F','G','A','B'],tabs:['three','F','G','A','B']},
   {n:3,name:'Every white key',sub:'C D E F G A B',notes:LETTERS,tabs:['abc','high']}],
  skillOf:l=>'music.key.'+l,
  levelOfSkill:s=>{const l=s.split('.')[2];return l==='C'||l==='D'||l==='E'?1:2},
  order:['find','name','find','name','find'],playTypes:['find','name'],
  question(lv,{type,band,last}){const L=focusPick(lv.notes,this.skillOf,last),ws=whitesIn(...KEY_RANGE);
    const rights=ws.filter(m=>letter(m)===L);
    if(type==='find')return{id:L,skill:this.skillOf(L),text:`Tap the ${L} key.`,speak:`Tap the key ${SAYL[L]}`,icon:'👆',
      answer:'keys',kb:{from:KEY_RANGE[0],to:KEY_RANGE[1]},ok:m=>isWhite(m)&&letter(m)===L,rights,
      why:m=>`${isWhite(m)?`That's ${letter(m)}.`:"That's a black key."} ${WHERE[L]}`,explainSay:WHERE[L]};
    const m=A.pick(rights.filter(x=>x<72)); /* the top C has no black keys after it, so its landmark can't be seen */
    return{id:L,skill:this.skillOf(L),text:'What is the name of this key?',speak:'What is the name of the blue key?',icon:'🎹',
      show:keyboard({from:KEY_RANGE[0],to:KEY_RANGE[1],lit:{[m]:'hl'},aria:`A piano keyboard with one key lit up`}),
      answer:'choices',choices:letterChoices(L,lv.notes.length>=3?lv.notes:LETTERS,band),ans:L,play:m,
      explain:`This key is <b>${L}</b>. ${WHERE[L]}`,explainSay:`This key is ${SAYL[L]} ${WHERE[L]}`}},
  learn(lv,id){const ws=whitesIn(...KEY_RANGE);
    if(id==='two')return{title:'Groups of 2 black keys',kb:{lit:{61:'hl',63:'hl'}},
      text:'Look at the black keys. They come in a group of <b>2</b>, then a group of <b>3</b>. Find the group of 2 first. The keys C, D and E live around it.',
      say:'Look at the black keys. They come in a group of 2, then a group of 3. Find the group of 2 first. The keys C, D and E live around it.'};
    if(id==='three')return{title:'Groups of 3 black keys',kb:{lit:{66:'hl',68:'hl',70:'hl'}},
      text:'Now find the group of <b>3</b> black keys. The keys F, G, A and B live around it.',say:'Now find the group of 3 black keys. The keys F, G, A and B live around it.'};
    if(id==='abc')return{title:'The music alphabet',kb:{labels:true},melody:ws,
      text:'Piano keys use just 7 letters: <b>C D E F G A B</b>. After B, the letters start again at C. Tap <b>Play it</b> to hear them climb.',
      say:'Piano keys use just 7 letters: C, D, E, F, G, A, B. After B, the letters start again at C.'};
    if(id==='high')return{title:'Left is low, right is high',kb:{labels:[60,72],lit:{60:'hl',72:'hl'}},melody:[60,72],
      text:'Keys on the <b>left</b> sound <b>low</b>. Keys on the <b>right</b> sound <b>high</b>. Both blue keys are called C: the right one is a higher C.',
      say:'Keys on the left sound low. Keys on the right sound high. Both blue keys are called C. The right one is a higher C.'};
    const lit={};ws.filter(m=>letter(m)===id).forEach(m=>lit[m]='hl');
    return{title:`This is ${id}`,big:id,kb:{lit,labels:ws.filter(m=>letter(m)===id)},melody:ws.filter(m=>letter(m)===id),
      text:WHERE[id]+' Every '+id+' on the piano is in the same spot in the pattern.',say:WHERE[id]}},
  tabLabel:id=>({two:'2',three:'3',abc:'A–G',high:'↗'}[id]||id),
  tabAria:id=>({two:'Groups of 2',three:'Groups of 3',abc:'The music alphabet',high:'Low and high'}[id]||'Key '+id)},

 notes:{id:'notes',name:'Note Reader',icon:'🎼',page:'notes/index.html',skill:'Reading notes on the staff',
  intro:'Music is written on five lines called a staff. Read each note, name it, and fill the music box with a tune.',
  play:'Fill the music box',token:{name:'Wind-up Key',icon:'🗝️',head:2,gives:'puts 2 notes in your next music box'},
  levels:[
   {n:1,name:'Middle C, D, E',sub:'At the bottom of the staff',notes:[60,62,64],tabs:['staff',60,62,64]},
   {n:2,name:'F G A B',sub:'In the middle of the staff',notes:[65,67,69,71],tabs:[65,67,69,71,'face']},
   {n:3,name:'C D E F up high',sub:'At the top of the staff',notes:[72,74,76,77],tabs:[72,74,76,77,'lines']},
   {n:4,name:'The whole staff',sub:'Middle C up to top F',notes:whitesIn(60,77),tabs:['lines','face']}],
  skillOf:m=>'music.note.'+m,
  levelOfSkill:s=>{const m=+s.split('.')[2];return m<=64?1:m<=71?2:3},
  order:['read','read','where','read','where'],playTypes:['read','read','where'],
  question(lv,{type,band,last}){const m=focusPick(lv.notes,this.skillOf,last),L=letter(m),sk=this.skillOf(m);
    const explain=SPOT[m]+memo(m);
    if(type==='where'){const others=A.shuffle(lv.notes.filter(x=>letter(x)!==L)).slice(0,band==='pro'?3:Math.min(3,lv.notes.length-1));
      const ch=A.shuffle([m,...others]);
      return{id:m,skill:sk,text:`Which note is ${L}?`,speak:`Which note is ${SAYL[L]}`,icon:'🔎',answer:'choices',wide:true,
        choices:ch.map(x=>({v:String(x),html:staff(x,{clef:false,aria:'A note on the staff'}),label:'Note '+(ch.indexOf(x)+1),cls:'stf'})),ans:String(m),play:m,
        explain:`${L} is this one. ${explain}`,explainSay:`${SAYL[L]} is this one. ${explain}`,reveal:staff(m)}}
    return{id:m,skill:sk,text:'What is this note called?',speak:'What is this note called?',icon:'🎼',show:staff(m,{aria:'A note on the staff'}),
      answer:'choices',choices:letterChoices(L,lv.notes.map(letter),band),ans:L,play:m,
      explain:`This note is <b>${L}</b>. ${explain}`,explainSay:`This note is ${SAYL[L]} ${explain}`}},
  learn(lv,id){
    if(id==='staff')return{title:'The staff',staff:[60,64,67,71,74,77],
      text:'Music is written on <b>5 lines</b> called a <b>staff</b>. A note sits <b>on a line</b> or <b>in a space</b>. The higher a note sits, the higher it sounds. The curly sign at the start is the <b>treble clef</b>.',
      say:'Music is written on 5 lines called a staff. A note sits on a line or in a space. The higher a note sits, the higher it sounds. The curly sign at the start is the treble clef.',melody:[60,64,67,71,74,77]};
    if(id==='lines')return{title:'Line notes: E G B D F',staff:[64,67,71,74,77],labels:true,melody:[64,67,71,74,77],
      text:'The notes <b>on the lines</b>, from the bottom, are <b>E G B D F</b>. To remember them: <b>E</b>very <b>G</b>ood <b>B</b>ird <b>D</b>oes <b>F</b>ly.',say:LINES};
    if(id==='face')return{title:'Space notes: F A C E',staff:[65,69,72,76],labels:true,melody:[65,69,72,76],
      text:'The notes <b>in the spaces</b>, from the bottom, spell <b>F A C E</b>: face!',say:SPACES};
    const m=+id,L=letter(m);
    return{title:m===60?'Middle C':`This is ${L}`,staff:[m],kb:{from:60,to:77,small:true,lit:{[m]:'hl'},labels:[m]},melody:[m],
      text:SPOT[m]+memo(m),say:SPOT[m]+memo(m)}},
  tabLabel:id=>id==='staff'?'Staff':id==='lines'?'Lines':id==='face'?'FACE':letter(+id)+(+id>=72?'′':''),
  tabAria:id=>id==='staff'?'The staff':id==='lines'?'Line notes':id==='face'?'Space notes':(+id===60?'Middle C':'Note '+letter(+id)+(+id>=72?' up high':''))},

 rhythm:{id:'rhythm',name:'Rhythm Drum',icon:'🥁',page:'rhythm/index.html',skill:'Keeping the beat and tapping rhythms',
  intro:'Every song has a steady beat. Learn ta, ti-ti, ta-a and shh, then tap them on the drum in the parade.',
  play:'Drum parade',token:{name:'Steady Drum',icon:'🪘',gives:'slows the beat down for your next drum parade'},
  levels:[
   {n:1,name:'Ta and shh',sub:'One beat: a clap or a rest',units:['q','r'],tabs:['beat','q','r']},
   {n:2,name:'Ti-ti',sub:'Two quick claps in one beat',units:['q','r','ee'],tabs:['ee']},
   {n:3,name:'Ta-a',sub:'One clap held for two beats',units:['q','r','ee','h'],tabs:['h']}],
  skillOf:u=>'music.rhythm.'+u,
  levelOfSkill:s=>({q:1,r:1,ee:2,h:3}[s.split('.')[2]]||1),
  order:['say','hear','count','say','hear'],
  question(lv,{type,band,last}){const units=lv.units,newest=units[units.length-1],labels=band!=='pro';
    if(type==='hear'&&!A.soundOn())type='count';
    if(type==='say'){const u=focusPick(units,this.skillOf,last);
      return{id:u,skill:this.skillOf(u),text:'What do we say for this?',speak:'What do we say for this?',icon:'🗣️',
        show:`<div class="one">${barSVG([u],{aria:'A rhythm symbol'})}</div>`,answer:'choices',
        choices:A.shuffle(units.slice()).map(x=>({v:x,html:U[x].name,label:U[x].name,cls:'word'})),ans:u,
        explain:`This is <b>${U[u].name}</b>. ${U[u].what}`,explainSay:`This is ${U[u].say}. ${U[u].what}`}}
    const bar=makeBar(units,{startNote:band!=='pro'});
    if(type==='hear'){const sig=b=>onsets(b).map(o=>o.t).join(','),opts=[bar];
      /* Options must SOUND different: ta-a and ta + shh both make one clap, so compare when the claps fall. */
      for(let k=0;k<300&&opts.length<4;k++){const b=makeBar(units);if(!opts.some(x=>sig(x)===sig(b)))opts.push(b)}
      const ch=A.shuffle(opts.slice());
      return{id:bar.join(' '),skill:this.skillOf(newest),text:'Listen. Which rhythm did you hear?',speak:'Listen. Which rhythm did you hear?',icon:'👂',
        ear:bar,answer:'choices',wide:true,choices:ch.map((b,i)=>({v:b.join(' '),html:barSVG(b,{labels}),label:'Rhythm '+(i+1)+': '+b.map(u=>U[u].name).join(', '),cls:'rh'})),ans:bar.join(' '),
        explain:`You heard <b>${bar.map(u=>U[u].name).join(' ')}</b>. Tap ▶ Hear it and clap along.`,explainSay:'You heard: '+cap1(bar.map(u=>U[u].say).join(', '))+'.',reveal:barSVG(bar,{labels:true}),replay:bar}}
    const n=bar.reduce((s,u)=>s+claps(u),0),nums=new Set([n]);
    for(const d of A.shuffle([-2,-1,1,2,3]))if(nums.size<4&&n+d>=1&&n+d<=8)nums.add(n+d);
    return{id:bar.join(' '),skill:this.skillOf(bar.includes(newest)?newest:'q'),text:'How many claps are in this rhythm?',speak:'How many claps are in this rhythm?',icon:'👏',
      show:barSVG(bar,{labels}),answer:'choices',choices:[...nums].sort((a,b)=>a-b).map(x=>({v:String(x),html:String(x),label:String(x)})),ans:String(n),replay:bar,
      explain:`${bar.map(u=>`${U[u].name} = ${claps(u)}`).join(', ')}. So ${bar.map(claps).join(' + ')} = <b>${n}</b> claps.`,
      explainSay:`${bar.map(u=>`${U[u].say} is ${claps(u)}`).join('. ')}. So that's ${n} claps.`}},
  learn(lv,id){
    if(id==='beat')return{title:'The steady beat',beat:true,
      text:'Music has a <b>steady beat</b>, like a ticking clock or your heartbeat: 1, 2, 3, 4. Tap <b>Play it</b> and pat your knees on every beat.',
      say:'Music has a steady beat, like a ticking clock or your heartbeat. 1, 2, 3, 4. Pat your knees on every beat.'};
    const ex={q:['q','q','q','q'],r:['q','r','q','r'],ee:['q','ee','q','ee'],h:['q','q','h']}[id];
    return{title:`This is ${U[id].name}`,unit:id,bar:ex,text:`${U[id].what} Tap <b>Play it</b> and say it out loud: <b>${ex.map(u=>U[u].name).join(' ')}</b>.`,
      say:`${U[id].what} Listen and say it with me.`}},
  tabLabel:id=>id==='beat'?'1 2 3 4':U[id].name,tabAria:id=>id==='beat'?'The steady beat':U[id].name},

 /* Ear Games: two notes (or two short tunes) are played; the child says higher, lower, same or different.
    Question types: hl (higher or lower, big jumps), sd (same or different), step (higher or lower, tiny steps), tune (same or different tunes).
    With the sound off, each one becomes a looking question: the same idea shown as notes on the staff. */
 ear:{id:'ear',name:'Ear Games',icon:'👂',page:'ear/index.html',skill:'Hearing higher, lower, same and different',
  intro:'Listen closely! Is the second note higher or lower? Are two notes the same or different? Every right answer wakes up a bird in the song tree.',
  play:'Wake the birds',token:{name:'Feather',icon:'🪶',head:2,gives:'wakes up 2 birds when your next song tree starts'},
  levels:[
   {n:1,name:'Higher or lower',sub:'Big jumps up and down',tabs:['up','down'],order:['hl','hl','hl','hl','hl'],playTypes:['hl']},
   {n:2,name:'Same or different',sub:'Two notes: the same, or not?',tabs:['same','diff'],order:['sd','sd','hl','sd','sd'],playTypes:['sd','sd','hl']},
   {n:3,name:'Tiny steps',sub:'Small steps and short tunes',tabs:['step','tune'],order:['step','tune','step','tune','step'],playTypes:['step','tune']}],
  order:['hl'],playTypes:['hl'],
  skillOf:t=>'music.ear.'+({hl:'up',sd:'same'}[t]||t),
  levelOfSkill:s=>({up:1,same:2,step:3,tune:3}[s.split('.')[2]]||1),
  question(lv,{type,band}){const pro=band==='pro',on=A.soundOn(),t=!on&&type==='tune'?'step':type;return earQ(t,pro,on,this.skillOf(t))},
  learn(lv,id){
    if(id==='up')return{title:'Going up',kb:{lit:{60:'hl',67:'hl'}},melody:[60,67],
      text:'When the second note is <b>higher</b>, the music goes <b>up</b>, like climbing stairs. Higher notes live on the <b>right</b> of the piano. Tap <b>Play it</b> and point up when you hear the jump.',
      say:'When the second note is higher, the music goes up, like climbing stairs. Higher notes live on the right of the piano.'};
    if(id==='down')return{title:'Going down',kb:{lit:{72:'hl',64:'hl'}},melody:[72,64],
      text:'When the second note is <b>lower</b>, the music goes <b>down</b>, like sliding down a slide. Lower notes live on the <b>left</b> of the piano. Tap <b>Play it</b> and point down when you hear it fall.',
      say:'When the second note is lower, the music goes down, like sliding down a slide. Lower notes live on the left of the piano.'};
    if(id==='same')return{title:'The same',kb:{lit:{64:'hl'}},melody:[64,64],
      text:'<b>Same</b> means you hear the very same sound twice: the same key played two times. Tap <b>Play it</b>.',
      say:'Same means you hear the very same sound twice: the same key played two times.'};
    if(id==='diff')return{title:'Different',kb:{lit:{64:'hl',69:'hl'}},melody:[64,69],
      text:'<b>Different</b> means the second note moved, up or down. Even a small move makes it different. Tap <b>Play it</b>.',
      say:'Different means the second note moved, up or down. Even a small move makes it different.'};
    if(id==='step')return{title:'Tiny steps',kb:{lit:{64:'hl',65:'hl',67:'hl'}},melody:[64,65,67,65,64],
      text:'Some steps are <b>tiny</b>: just one or two keys away. Listen to tiny steps going <b>up</b>, then back <b>down</b>. Small steps are harder to hear, so listen closely.',
      say:'Some steps are tiny: just one or two keys away. Listen to tiny steps going up, then back down.'};
    return{title:'Same tune or different?',kb:{lit:{60:'hl',64:'hl',67:'hl',65:'hl'}},melody:[60,64,67,null,60,65,67],
      text:'A <b>tune</b> is a few notes in a row. You will hear a tune twice. If even one note changes, the tunes are <b>different</b>. Tap <b>Play it</b>: the second time, the middle note is different.',
      say:'A tune is a few notes in a row. You will hear a tune twice. If even one note changes, the tunes are different. Listen: the second time, the middle note is different.'}},
  tabLabel:id=>({up:'⬆',down:'⬇',same:'=',diff:'≠',step:'Steps',tune:'Tunes'}[id]||id),
  tabAria:id=>({up:'Going up',down:'Going down',same:'The same',diff:'Different',step:'Tiny steps',tune:'Same tune or different'}[id]||id)}};

/* ---------- Play Along: songs played one note at a time on a real piano (Stage 2) ----------
   All in the C position: right thumb on middle C, one finger per key up to G. lines: the notes, one list per line.
   For the steady-beat mode (shared/beat.js): beats = how many beats each note lasts, for the whole song in order, and
   phrases = how many notes to play at a time. Each phrase is one or two whole 4-beat bars, so every count-in lands on
   beat 1 (Mary's last two lines are cut in a different place from `lines` for that reason). */
const SONGS={
  hcb:{title:'Hot Cross Buns',lines:[[64,62,60],[64,62,60],[60,60,60,60,62,62,62,62],[64,62,60]],
    beats:[1,1,2, 1,1,2, .5,.5,.5,.5,.5,.5,.5,.5, 1,1,2],phrases:[3,3,8,3]},
  mary:{title:'Mary Had a Little Lamb',lines:[[64,62,60,62,64,64,64],[62,62,62],[64,67,67],[64,62,60,62,64,64,64],[64,62,62,64,62,60]],
    beats:[1,1,1,1,1,1,2, 1,1,2, 1,1,2, 1,1,1,1,1,1,1,1, 1,1,1,1,4],phrases:[7,6,8,5]},
  ode:{title:'Ode to Joy',lines:[[64,64,65,67],[67,65,64,62],[60,60,62,64],[64,62,62],[64,64,65,67],[67,65,64,62],[60,60,62,64],[62,60,60]],
    beats:[1,1,1,1, 1,1,1,1, 1,1,1,1, 1.5,.5,2, 1,1,1,1, 1,1,1,1, 1,1,1,1, 1.5,.5,2],phrases:[8,7,8,7]}};
const FINGER={60:1,62:2,64:3,65:4,67:5};
ROOMS.play={id:'play',name:'Play Along',icon:'🎤',page:'play/index.html',skill:'Playing a real piano while the studio listens',
  intro:'Play a real piano or keyboard and the studio listens! Find each note on your piano, then play whole songs one note at a time. The song can wait for you, or you can keep up with a steady beat.',
  play:'Play the song',token:{name:'Balloon',icon:'🎈',gives:'means 2 wrong notes don\'t count in your next song'},
  levels:[
   {n:1,name:'Hot Cross Buns',sub:'E D C',song:'hcb',notes:[60,62,64],tabs:['hand','C','D','E','song']},
   {n:2,name:'Mary Had a Little Lamb',sub:'C D E and G',song:'mary',notes:[60,62,64,67],tabs:['G','song']},
   {n:3,name:'Ode to Joy',sub:'C D E F G',song:'ode',notes:[60,62,64,65,67],tabs:['F','song']}],
  order:['find','find','find','find','find'],playTypes:['find'],
  skillOf:L=>'music.play.'+L,
  levelOfSkill:s=>({C:1,D:1,E:1,G:2,F:3}[s.split('.')[2]]||1),
  /* anyOctave: count the right note in any octave (the page passes the player's setting). */
  question(lv,{band,last,anyOctave}){const L=focusPick(lv.notes.map(letter),this.skillOf,last),m=lv.notes.find(x=>letter(x)===L),pro=band==='pro';
    const ws=whitesIn(60,72),rights=anyOctave?ws.filter(x=>letter(x)===L):[m];
    return{id:L,skill:this.skillOf(L),note:m,listen:true,anyOctave:!!anyOctave,icon:'🎹',
      text:pro?'Play this note on your piano.':`Play ${L} on your piano.`,speak:pro?'Play this note on your piano.':`Play ${SAYL[L]} on your piano.`,
      show:pro?staff(m,{aria:'A note on the staff'}):`<span class="bigl" aria-hidden="true">${L}</span>`,
      answer:'keys',kb:{from:60,to:72,lit:pro?{}:{[m]:'hl'}},ok:x=>anyOctave?letter(x)===L&&isWhite(x):x===m,rights,
      why:x=>`That was ${name(x)}${letter(x)===L&&isWhite(x)?`, but a ${x>m?'higher':'lower'} one. Play the ${L} ${m===60?'in the middle of the piano':'near middle C'}`:''}. ${pro?`This note is ${L}. `:''}${WHERE[L]}`,explainSay:`${pro?`This note is ${SAYL[L]}. `:''}${WHERE[L]}`}},
  learn(lv,id){const S=SONGS[lv.song];
    if(id==='hand')return{title:'Your hand on the keys',kb:{lit:{60:'hl',62:'hl',64:'hl',65:'hl',67:'hl'},labels:[60,62,64,65,67]},melody:[60,62,64,65,67],
      text:'Find <b>middle C</b> on your piano: the C just left of the 2 black keys nearest the middle. Put your right <b>thumb</b> on it. Your other fingers rest on <b>D E F G</b>, one finger for each key. Then tap <b>🎤 Turn on listening</b> so the studio can hear your piano.',
      say:'Find middle C on your piano, the C just left of the 2 black keys nearest the middle. Put your right thumb on it. Your other fingers rest on D, E, F and G, one finger for each key. Then turn on listening so the studio can hear your piano.'};
    if(id==='song')return{title:S.title,lines:S.lines,melody:S.lines.flat(),
      text:`Here is the whole song. Tap <b>Play it</b> to hear it, then try it on your piano. The letters under the notes tell you which keys to play.`,
      say:`Here is ${S.title}. Listen, then try it on your piano.`};
    const m=lv.notes.find(x=>letter(x)===id);
    return{title:`Play ${id}`,big:id,kb:{lit:{[m]:'hl'},labels:[m]},melody:[m],staff:[m],
      text:`${WHERE[id]} Use finger <b>${FINGER[m]}</b>${FINGER[m]===1?' (your thumb)':''}. Play it on your piano: when the studio hears it, the key lights up here.`,
      say:`${WHERE[id]} Play it on your piano. When the studio hears it, the key lights up.`}},
  tabLabel:id=>({hand:'✋',song:'♫'}[id]||id),
  tabAria:id=>({hand:'Your hand on the keys',song:'The whole song'}[id]||'Note '+id)};

/* ---------- Sing Studio: the studio listens to a child's singing (Stage 3) ----------
   Judging lives in shared/sing.js (window.Sing); the page (sing/index.html) plays the guide note, then listens
   and draws the live voice line. Notes come from the child's own range (the range check), any octave counts. */
const SingRules=()=>window.Sing;
ROOMS.sing={id:'sing',name:'Sing Studio',icon:'🎙️',page:'sing/index.html',skill:'Singing in tune while the studio shows your voice as a line',
  intro:'Sing and watch your voice turn into a line! Match my note, hold it steady, slide like a siren, echo little tunes and sing do re mi.',
  play:'Light the lanterns',token:{name:'Firefly',icon:'✨',head:2,gives:'lights 2 lanterns when your next lantern walk starts'},
  cheers:['Yes!','Lovely singing!','Right on it!','Super!','What a voice!'],
  levels:[
   {n:1,name:'Match My Note',sub:'Hear a note, sing it back',tabs:['warm','range','line','match'],order:['match','match','match','match','match'],playTypes:['match']},
   {n:2,name:'Steady Note',sub:'Hold a note in the green zone',tabs:['breath','steady','line'],order:['steady','steady','match','steady','steady'],playTypes:['steady','steady','match']},
   {n:3,name:'Slide Up and Down',sub:'Follow a line that rises and falls',tabs:['slide','siren'],order:['up','down','siren','down','siren'],playTypes:['up','down','siren']},
   {n:4,name:'Echo Me',sub:'Sing back a 3-note tune',tabs:['tune','high'],order:['tune','tune','match','tune','tune'],playTypes:['tune','tune','match']},
   {n:5,name:'Sing the Scale',sub:'Do, re, mi and up the steps',tabs:['scale','climb'],order:['scale3','scale3','scale5','scale3','scale5'],playTypes:['scale3','scale5','tune']}],
  order:['match'],playTypes:['match'],
  /* question types → games: up, down and siren are slides; scale3 and scale5 are scales */
  kindOf:t=>({up:'slide',down:'slide',siren:'slide',scale3:'scale',scale5:'scale',five:'scale'}[t]||t),
  skillOf(t){return'music.sing.'+this.kindOf(t)},
  levelOfSkill:s=>({match:1,steady:2,slide:3,tune:4,scale:5}[s.split('.')[2]]||1),
  /* range: the player's comfy range {lo, hi} from the range check (or null); tol: the player's zone, in cents */
  question(lv,{type,band,last,range,tol}){const S=SingRules(),pro=band==='pro',kind=this.kindOf(type);
    if(kind==='slide'||kind==='tune'||kind==='scale')return singMore(this,type,kind,{band:pro?'pro':'rookie',last,range,tol:tol||S.TOL.start});
    const ts=S.targets(range),pool=ts.filter(m=>m!==last),m=A.pick(pool.length?pool:ts),L=letter(m);
    const hold=S.STEADY.hold[pro?'pro':'rookie'];tol=tol||S.TOL.start;
    const text=kind==='match'?'Listen to my note, then sing it back.':`Listen to my note, then hold it for ${hold} seconds.`;
    return{id:m,skill:this.skillOf(kind),kind,target:m,letter:L,tol,hold,band:pro?'pro':'rookie',answer:'custom',listen:true,
      icon:kind==='match'?'🎙️':'🎈',text,speak:kind==='match'?'Listen to my note, then sing it back.':`Listen to my note, then hold it steady for ${hold} seconds.`,
      show:pro&&m>=57&&m<=81?staff(m,{aria:`My note on the staff: ${L}`}):'',replay:{notes:[[m]]}}},
  learn(lv,id){const S=SingRules(),r=A.get('singRange',null),mid=S.middle(r);
    if(id==='warm')return{title:'Warm up your voice',melody:[60,62,64,65,67,65,64,62,60],
      text:'Stand tall with your feet flat and your shoulders loose. Breathe in slowly through your nose, like smelling a flower. Breathe out with a long <b>sss</b>, like a tyre letting out air. Then tap <b>Play it</b> and hum along: <b>mmm</b> up the hill and back down.',
      say:'Stand tall with your feet flat and your shoulders loose. Breathe in slowly through your nose, like smelling a flower. Breathe out with a long sss, like a tyre letting out air. Then hum along, up the hill and back down.'};
    if(id==='range')return{title:'Find your voice',mount:'range',
      text:'Everybody\'s voice is different. Sing your <b>lowest comfy note</b>, then your <b>highest comfy note</b>, on <b>ooo</b>. Comfy means it doesn\'t hurt or squeak. I\'ll pick notes in between, just right for you.',
      say:'Everybody\'s voice is different. Sing your lowest comfy note, then your highest comfy note, on ooo. Comfy means it doesn\'t hurt or squeak. I\'ll pick notes in between, just right for you.'};
    if(id==='line')return{title:'Your voice line',mount:'line',melody:[mid],
      text:'When you sing, your voice turns into a line. Sing <b>higher</b> and the line goes <b>up</b>. Sing <b>lower</b> and it goes <b>down</b>. Tap <b>Play it</b> to hear my note, then try to keep your line in the <b>green zone</b>.',
      say:'When you sing, your voice turns into a line. Sing higher and the line goes up. Sing lower and it goes down. Hear my note, then try to keep your line in the green zone.'};
    if(id==='match')return{title:'Match my note',melody:[mid],
      text:'First <b>listen</b> to my note. Then <b>sing it back</b> on <b>ooo</b> or <b>la</b>. If your line is below the green zone, slide <b>up</b>. If it\'s above, slide <b>down</b>. Singing it higher or lower than me, like a grown-up and a child singing together, counts too!',
      say:'First listen to my note. Then sing it back on ooo or la. If your line is below the green zone, slide up. If it\'s above, slide down.'};
    if(id==='breath')return{title:'A breath for a long note',
      text:'Put a hand on your tummy. Breathe in slowly and feel your tummy grow like a balloon. Now let the air out very slowly with <b>ooo</b>, like a long train whistle. The slower the air comes out, the longer your note lasts.',
      say:'Put a hand on your tummy. Breathe in slowly and feel your tummy grow like a balloon. Now let the air out very slowly with ooo, like a long train whistle. The slower the air comes out, the longer your note lasts.'};
    if(id==='slide'||id==='siren'){const s=id==='siren',text=s?'Now put them together: <b>up</b> and back <b>down</b> again, like a fire engine. Use one long <b>ooo</b>. If you run out of breath, take a quick one and join in again.'
        :'Your voice can <b>slide</b> without stopping, like a playground slide. Sing <b>ooo</b> on the first note and the ball sets off. Go <b>with the ball</b> and keep your line in the green road.';
      return{title:s?'Sing like a siren':'Slide your voice',mount:s?'try-siren':'try-up',text:text+' Tap <b>Try it</b>: I go first, then it\'s your turn.',say:text.replace(/<[^>]+>/g,'')}}
    if(id==='tune')return{title:'Echo a tune',mount:'try-tune',
      text:'An echo sings back just what it hears. Listen to my <b>3 notes</b>, then sing them back <b>in the same order</b>. Each block turns green when you reach its note. No rush: the next block waits for you.',
      say:'An echo sings back just what it hears. Listen to my 3 notes, then sing them back in the same order. Each block turns green when you reach its note. No rush. The next block waits for you.'};
    if(id==='high'){const t=S.targets(r),lo=t[0],hi=t[t.length-1];return{title:'Does it go up or down?',melody:[lo,hi,null,hi,lo],
      text:'Before you sing, think: does the tune step <b>up</b> or <b>down</b>? Tap <b>Play it</b> and draw the tune in the air with your finger: first <b>low, high</b>, then <b>high, low</b>. Your hand helps your voice find the note.',
      say:'Before you sing, think: does the tune step up or down? Draw the tune in the air with your finger. First low, high. Then high, low. Your hand helps your voice find the note.'}}
    if(id==='scale')return{title:'Do, re, mi',mount:'try-scale3',
      text:'A <b>scale</b> is a ladder of notes. Singers give each step a name: <b>do, re, mi, fa, sol, la, ti, do</b>. Start with the first three. Listen, then sing <b>do… re… mi…</b> and climb one block at a time.',
      say:'A scale is a ladder of notes. Singers give each step a name: doh, ray, mee, fah, soh, lah, tee, doh. Start with the first three. Listen, then sing doh, ray, mee, and climb one block at a time.'};
    /* a small comfy range has no room for fa and sol yet: scaleFor() keeps to do re mi there, and so do these words */
    if(id==='climb'&&S.scaleFor(r,'five','rookie').notes.length<5)return{title:'Climb again',mount:'try-scale3',
      text:'Climb <b>do re mi</b> again, from any note I pick. Each step is a little <b>higher</b>. Stand tall, and take a breath whenever you need one. When your voice can reach further, I\'ll add <b>fa</b> and <b>sol</b>.',
      say:'Climb doh, ray, mee again, from any note I pick. Each step is a little higher. Stand tall, and take a breath whenever you need one. When your voice can reach further, I\'ll add fah and soh.'};
    if(id==='climb')return{title:'Climb to sol',mount:'try-five',
      text:'Now climb higher: <b>do re mi fa sol</b>. The step from <b>mi</b> to <b>fa</b> is a <b>tiny</b> one, half as big as the others. Stand tall, and take a breath whenever you need one.',
      say:'Now climb higher: doh, ray, mee, fah, soh. The step from mee to fah is a tiny one, half as big as the others. Stand tall, and take a breath whenever you need one.'};
    return{title:'Hold it steady',melody:[mid],
      text:`Sing my note and <b>keep it still</b>, like a car on a straight road. Rookies hold it for <b>3</b> seconds and Pros for <b>4</b>. Your line doesn't have to be perfect: staying in the green zone <b>most of the time</b> is great singing.`,
      say:'Sing my note and keep it still, like a car on a straight road. Staying in the green zone most of the time is great singing.'}},
  tabLabel:id=>({warm:'🧘',range:'↕',line:'〰',match:'🎙️',breath:'🎈',steady:'━',slide:'⤴',siren:'🚒',tune:'♪♪♪',high:'↕',scale:'do re mi',climb:'🪜'}[id]||id),
  tabAria:id=>({warm:'Warm up',range:'Find your voice',line:'Your voice line',match:'Match my note',breath:'Breathing',steady:'Hold it steady',slide:'Slide your voice',siren:'Sing like a siren',tune:'Echo a tune',high:'Does it go up or down?',scale:'Do, re, mi',climb:'Climb higher'}[id]||id)};

/* Slide Up/Down, Echo Me and Sing the Scale questions. tol is the zone the game uses (Sing.zoneFor), in cents. */
function singMore(R,type,kind,{band,last,range,tol}){const S=SingRules(),pro=band==='pro';
  const q={skill:R.skillOf(type),kind,type,band,tol:S.zoneFor(kind,tol),answer:'custom',listen:true,show:''};
  if(kind==='slide'){const s=S.slideFor(range,type,band,last);
    const text={up:'Listen, then slide your voice up with the ball.',down:'Listen, then slide your voice down with the ball.',siren:'Listen, then slide up and back down, like a siren.'}[type];
    return Object.assign(q,{id:s.id,shape:type,path:s.path,lo:s.lo,hi:s.hi,target:s.path.at(0),letter:letter(s.path.at(0)),icon:{up:'⤴️',down:'⤵️',siren:'🚒'}[type],text,speak:text,replay:{glide:s.path.points}})}
  const s=kind==='tune'?S.tuneFor(range,band,last):S.scaleFor(range,type,band,last),names=s.names||s.notes.map(letter),says=s.says||s.notes.map(m=>SAYL[letter(m)].replace('.',''));
  const text=kind==='tune'?'Listen to my tune, then sing it back.':`Listen, then sing ${names.join(' ')}.`;
  return Object.assign(q,{id:s.id,notes:s.notes,names,says,gap:pro?.5:.6,target:s.notes[0],letter:names[0],icon:kind==='tune'?'🦜':'🪜',text,speak:kind==='tune'?text:`Listen, then sing ${says.join(', ')}.`,
    show:pro&&s.notes.every(m=>isWhite(m)&&m>=57&&m<=81)?staff(s.notes,{aria:`The notes on the staff: ${s.notes.map(letter).join(' ')}`}):'',replay:{notes:[s.notes],gap:pro?.5:.6}})}

/* A song written as one staff per line, all drawn at the same size. o.cls: a class for each note of the whole song. */
function songLines(lines,o={}){
  /* long lines are split in two so the notes stay big on a phone */
  lines=lines.flatMap(l=>l.length>4?[l.slice(0,Math.ceil(l.length/2)),l.slice(Math.ceil(l.length/2))]:[l]);
  const w=56+Math.max(...lines.map(l=>l.length))*44;let k=0;
  return`<div class="song">${lines.map((l,i)=>{const cls=o.cls?l.map(()=>o.cls[k++]):null;
    return staff(l,{w,labels:o.labels,cls,aria:`Line ${i+1} of ${lines.length}: ${l.map(letter).join(' ')}`})}).join('')}</div>`}

/* ---------- Ear Games questions ---------- */
const EAR=[60,76];                 /* sounds: middle C up to the E at the top of the staff */
const STAFFW=whitesIn(60,77);      /* looking questions: white notes on the treble staff */
const ORD=['first','second','third'];
const HL=[{v:'up',html:'<span class="arw" aria-hidden="true">⬆️</span>Higher',label:'Higher',cls:'ear2'},{v:'down',html:'<span class="arw" aria-hidden="true">⬇️</span>Lower',label:'Lower',cls:'ear2'}];
const SAME={v:'same',html:'<span class="arw" aria-hidden="true">🟰</span>Same',label:'Same',cls:'ear2'},DIFF={v:'diff',html:'<span class="arw" aria-hidden="true">↕️</span>Different',label:'Different',cls:'ear2'};
/* Two notes `min` to `max` semitones apart, going up (dir 1), down (-1), or the same note twice (0). */
function earPair(min,max,dir){const [lo,hi]=EAR;if(!dir){const a=A.rnd(lo,hi);return[a,a]}
  for(;;){const a=A.rnd(lo,hi),b=a+dir*A.rnd(min,max);if(b>=lo&&b<=hi)return[a,b]}}
/* The same, as white notes on the staff, `min` to `max` lines-and-spaces apart. */
function staffPair(min,max,dir){const n=STAFFW.length;if(!dir){const a=A.pick(STAFFW);return[a,a]}
  for(;;){const i=A.rnd(0,n-1),j=i+dir*A.rnd(min,max);if(j>=0&&j<n)return[STAFFW[i],STAFFW[j]]}}
const dirOf=(a,b)=>b>a?'up':b<a?'down':'same';
const earPic=(a,b)=>keyboard({from:EAR[0],to:EAR[1],lit:{[a]:'hl',[b]:'good'},aria:a===b?`A piano keyboard with ${name(a)} lit up green, played twice`:`A piano keyboard: the first note, ${name(a)}, lit blue and the second, ${name(b)}, lit green`});
function earQ(type,pro,on,skill){
  if(!on&&type==='tune')type='step';  /* a tune can't be shown well without sound: ask about tiny steps instead */
  const ask={id:type,skill,icon:on?'👂':'👀'};
  if(type==='hl'||type==='step'){const small=type==='step',withSame=pro;
    const dir=A.pick(withSame?[1,-1,1,-1,0]:[1,-1]);
    const choices=withSame?[...HL,SAME]:HL.slice();
    const q3=withSame?'higher, lower or the same':'higher or lower';
    if(!on){const [a,b]=small?staffPair(1,1,dir):staffPair(3,6,dir),ans=dirOf(a,b);
      return Object.assign(ask,{look:true,notes:[a,b],text:`Look at the two notes. Is the second one ${q3}?`,speak:`Look at the two notes. Is the second one ${q3}?`,
        show:staff([a,b],{aria:`Two notes on the staff: first ${letter(a)}, second ${letter(b)}`})+'<p class="muted" style="margin:0">Higher on the staff means higher in sound.</p>',answer:'choices',choices,ans,
        explain:ans==='same'?'Both notes sit in the very same place, so they are the same.':`The second note sits ${ans==='up'?'higher':'lower'} on the staff, so it sounds ${ans==='up'?'higher':'lower'}.`,
        explainSay:ans==='same'?'Both notes sit in the very same place, so they are the same.':`The second note sits ${ans==='up'?'higher':'lower'} on the staff, so it sounds ${ans==='up'?'higher':'lower'}.`,
        reveal:staff([a,b],{labels:true,aria:`The two notes: first ${letter(a)}, second ${letter(b)}`})})}
    const [a,b]=small?(pro?earPair(1,2,dir):earPair(2,3,dir)):(pro?earPair(3,12,dir):earPair(5,12,dir)),ans=dirOf(a,b);
    const why={up:'The second note was higher: the music went up, like climbing stairs.',down:'The second note was lower: the music went down, like a slide.',same:'Both notes were the very same sound.'}[ans];
    return Object.assign(ask,{notes:[a,b],text:`Listen. Was the second note ${q3}?`,speak:`Listen. Was the second note ${q3}?`,ear:{notes:[[a],[b]]},replay:{notes:[[a],[b]]},
      answer:'choices',choices,ans,explain:`${why} ${ans==='same'?'It is the green key.':'The first note is blue and the second is green.'}`,explainSay:why,reveal:earPic(a,b)})}
  if(type==='sd'){const dir=A.pick([1,-1,0,0]),ans=dir?'diff':'same';
    if(!on){const [a,b]=staffPair(pro?1:2,4,dir);
      return Object.assign(ask,{look:true,notes:[a,b],text:'Look at the two notes. Are they the same or different?',speak:'Look at the two notes. Are they the same or different?',
        show:staff([a,b],{aria:`Two notes on the staff: first ${letter(a)}, second ${letter(b)}`}),answer:'choices',choices:[SAME,DIFF],ans,
        explain:dir?'The second note sits in a different place, so the notes are different.':'Both notes sit in the very same place, so they are the same.',
        explainSay:dir?'The second note sits in a different place, so the notes are different.':'Both notes sit in the very same place, so they are the same.',reveal:staff([a,b],{labels:true,aria:`The two notes: first ${letter(a)}, second ${letter(b)}`})})}
    const [a,b]=earPair(pro?1:3,7,dir);
    const why=dir?`They were different: the second note went ${dir>0?'up':'down'}.`:'They were the same: the very same sound twice.';
    return Object.assign(ask,{notes:[a,b],text:'Listen. Were the two notes the same or different?',speak:'Listen. Were the two notes the same or different?',ear:{notes:[[a],[b]]},replay:{notes:[[a],[b]]},
      answer:'choices',choices:[SAME,DIFF],ans,explain:`${why} ${dir?'The first note is blue and the second is green.':'It is the green key.'}`,explainSay:why,reveal:earPic(a,b)})}
  /* tune: three notes from C D E F G A B C, then the same tune or one note moved */
  const scale=whitesIn(60,72),t1=[A.pick(scale),A.pick(scale),A.pick(scale)],t2=t1.slice(),same=Math.random()<.5;let i=-1;
  if(!same){i=A.rnd(0,2);const opts=scale.filter(m=>m!==t1[i]&&Math.abs(m-t1[i])>=(pro?1:3)&&Math.abs(m-t1[i])<=(pro?4:7));t2[i]=A.pick(opts)}
  const why=same?'The two tunes were exactly the same.':`They were different: the ${ORD[i]} note changed. It went ${t2[i]>t1[i]?'up':'down'}.`;
  return Object.assign(ask,{tunes:[t1,t2],text:'Listen to two tunes. Were they the same or different?',speak:'Listen to two tunes. Were they the same or different?',
    ear:{notes:[t1,t2],gap:.42,pause:.7},replay:{notes:[t1,t2],gap:.42,pause:.7},answer:'choices',choices:[SAME,DIFF],ans:same?'same':'diff',
    explain:`${why} First: <b>${t1.map(letter).join(' ')}</b>. Then: <b>${t2.map(letter).join(' ')}</b>.`,explainSay:why})}

/* Coach's pick for the whole studio, or one room. Returns {room, level, id, html} or null. */
const KIND={keys:'key',notes:'note',rhythm:'rhythm',ear:'ear',play:'play',sing:'sing'};
function coach(only){const w=A.weakest('music.'+(only&&KIND[only]?KIND[only]+'.':''));if(!w)return null;
  const kind=w.split('.')[1],R=ROOMS[{key:'keys',note:'notes',rhythm:'rhythm',ear:'ear',play:'play',sing:'sing'}[kind]];if(!R)return null;
  const n=R.levelOfSkill(w),id=w.split('.')[2];if(!isOpen(R,n))return null;
  const what=kind==='key'?`finding the <b>${id}</b> key`:kind==='note'?`reading <b>${letter(+id)}</b> on the staff`:kind==='play'?`playing <b>${id}</b> on your piano`:kind==='sing'?{match:'<b>matching a note</b> with your voice',steady:'<b>holding a steady note</b>',slide:'<b>sliding your voice</b>',tune:'<b>echoing a tune</b>',scale:'<b>singing do re mi</b>'}[id]:kind==='ear'?{up:'hearing <b>higher or lower</b>',same:'hearing <b>same or different</b>',step:'hearing <b>tiny steps</b>',tune:'spotting a <b>changed tune</b>'}[id]:`the <b>${U[id].name}</b> rhythm`;
  if(!what)return null;
  return{room:R,n,id,what,href:`${R.id}/index.html#${n}-learn-${id}`,local:`#${n}-learn-${id}`}}
const isOpen=(R,n)=>n===1||A.get('unlock',false)||(A.get(R.id+'-best',{})[n-1]||0)>0;

/* ---------- The room engine: Learn → Practice → Play → Stars ---------- */
function room(R,hooks={}){
  const $=s=>document.querySelector(s),GOAL=5,FULL=10;
  let lv=null,mode='',q=null,busy=false,done=0,res=[],got=[],misses=0,qi=0,last=null,timer=0,boosted=false,pr={};
  function later(fn,ms){clearTimeout(timer);const n=lv&&lv.n,m=mode;timer=setTimeout(()=>{if(lv&&lv.n===n&&mode===m)fn()},ms)}
  /* moves on, but only once the voice has finished (shared/voice.js) */ function afterTalk(fn,ms){clearTimeout(timer);const n=lv&&lv.n,m=mode;timer=Voice.after(()=>{if(lv&&lv.n===n&&mode===m)fn()},ms)}
  const band=()=>A.get('band','rookie');
  const tokenId=()=>`music.${R.id}.${lv.n}`;
  function paintBand(){document.querySelectorAll('#band button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.b===band()))}
  $('#band').onclick=e=>{const b=e.target.closest('button');if(!b)return;A.set('band',b.dataset.b);paintBand()};

  function levels(){const best=A.get(R.id+'-best',{}),tk=A.tokens();
    $('#levels').innerHTML=R.levels.map(L=>{const sub=`<span class="sub">${L.sub}</span>`;
      if(!isOpen(R,L.n))return`<div class="lvl off"><span class="tag soon">🔒 Finish level ${L.n-1} first</span><b>Level ${L.n}: ${L.name}</b>${sub}</div>`;
      const b=best[L.n]||0,t=tk[`music.${R.id}.${L.n}`]||0;
      return`<a class="lvl" href="#${L.n}">${t?`<span class="tag tk">${R.token.icon} ${t} ${R.token.name}${t>1?'s':''}</span>`:''}<b>Level ${L.n}: ${L.name}</b>${sub}<span class="stars" aria-label="Best ${R.play.toLowerCase()}: ${b} of 3 stars">${'★'.repeat(b)}${'☆'.repeat(3-b)}</span></a>`}).join('');
    const c=coach(R.id);$('#pick').innerHTML=c?`<p style="margin:0"><b>Coach's pick:</b> ${c.what} was tricky last time.</p><a class="btn" href="${c.local}">Learn it again</a>`:''}

  function steps(cur){const n=lv.n,s=[['learn','Learn','#'+n],['practice','Practice','#'+n+'-practice'],['play',R.play,'#'+n+'-play']];
    $('#steps').innerHTML=s.map(([k,t,h],i)=>`<a href="${h}"${k===cur?' aria-current="step"':''}><i>${i+1}</i>${t}</a>`).join('')}

  /* ---------- Learn ---------- */
  function learn(arg){mode='learn';busy=false;q=null;steps('learn');const ids=lv.tabs.map(String),id=ids.includes(arg)?arg:ids[0],i=ids.indexOf(id),c=R.learn(lv,id);
    const kb=c.kb?keyboard(Object.assign({from:60,to:72,play:true},c.kb)):'';
    $('#stage').innerHTML=`<div class="card">
      <div class="ltabs">${ids.map(k=>`<a href="#${lv.n}-learn-${k}" aria-label="${esc(R.tabAria(k))}"${k===id?' aria-current="true"':''}>${R.tabLabel(k)}</a>`).join('')}</div>
      <div class="lbody">
        <div class="prompt left"><button class="spk" id="lSay" aria-label="Hear this">🔊</button><h2 class="ltitle">${c.title}</h2></div>
        <div class="lshow">${c.big?`<span class="bigl" aria-hidden="true">${c.big}</span>`:''}${c.staff?staff(c.staff,{labels:c.labels,aria:c.labels?'Notes on the staff: '+c.staff.map(letter).join(' '):undefined}):''}${c.lines?songLines(c.lines,{labels:true}):''}${c.bar?barSVG(c.bar,{labels:true,cls:'big'}):''}${c.beat?'<div class="beats" id="beats" aria-hidden="true"><i></i><i></i><i></i><i></i></div>':''}${c.unit&&!c.bar?barSVG([c.unit],{labels:true}):''}</div>
        <p class="ltext">${c.text}</p>
        ${c.mount?'<div class="lmount" id="lMount"></div>':''}
        ${c.melody||c.bar||c.beat?'<div class="row"><button class="btn acc" id="lPlay">▶ Play it</button></div>':''}
        ${kb?`<div class="kbwrap">${kb}<p class="muted kbhint" id="kbSaid" aria-live="polite">Tap the keys to play them${matchMedia('(hover:hover)').matches?' (or use the keys A S D F G H J K)':''}.</p></div>`:''}
      </div>
      <div class="row lnext">${i>0?`<a class="btn alt" href="#${lv.n}-learn-${ids[i-1]}">&larr; Back</a>`:''}${i<ids.length-1?`<a class="btn acc" href="#${lv.n}-learn-${ids[i+1]}">Next &rarr;</a>`:`<a class="btn" href="#${lv.n}-practice">Start practice &rarr;</a>`}</div></div>`;
    $('#lSay').onclick=()=>A.say(c.say);
    const pl=$('#lPlay');if(pl)pl.onclick=()=>{if(!A.soundOn()){$('#stage .ltext').classList.add('flash');setTimeout(()=>$('#stage .ltext').classList.remove('flash'),600)}
      if(c.melody)Sound.melody(c.melody);if(c.bar||c.beat)(hooks.playBar||playBar)(c.bar||['q','q','q','q'],$('#stage'),{beatsOnly:!!c.beat})};
    const k=$('#stage .kb.play');if(k)wireKeys(k,m=>{$('#kbSaid').textContent=`You played ${letter(m)}${isWhite(m)?'':' sharp (a black key)'}.`});
    A.say(c.say);if(hooks.onLearn)hooks.onLearn(c)}

  /* Keys you can tap, click or press on a computer keyboard. */
  function wireKeys(k,cb){k.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-m]');if(!b||b.disabled)return;e.preventDefault();hit(b)});
    k.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b&&e.detail===0)hit(b)}); /* keyboard Enter / Space */
    function hit(b){const m=+b.dataset.m;Sound.tone(m);b.classList.remove('tap');void b.offsetWidth;b.classList.add('tap');cb(m,b)}
    k._hit=hit}
  addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA/.test(e.target.tagName)||document.querySelector('.pf-ov'))return;
    const ch=e.key.toLowerCase(),m=(q&&q.answer==='keys'&&(mode==='practice'||mode==='play'))||(mode==='play'&&!q)?LETTERKEY[ch]:KEYMAP[ch];if(m==null)return;const k=$('#stage .kb.play');if(!k||!k._hit||busy)return;const b=k.querySelector(`[data-m="${m}"]`);if(b&&!b.disabled){e.preventDefault();k._hit(b)}});

  /* What a listening question plays: a bar of rhythm, or (Ear Games) groups of notes, {notes:[[..],[..]]}. */
  function playEar(ear,el){if(ear&&ear.glide)return Sound.glide(ear.glide);if(ear&&ear.notes)return playNotes(ear,el);(hooks.playBar||playBar)(ear,el)}
  /* Groups of notes one after another; the numbered dots light up with the group that's playing. */
  function playNotes(ear,el){const c=Sound.ac(),gap=ear.gap||.9,pause=ear.pause||.25,dots=[...el.querySelectorAll('#beats i')],me=q;let t=0;
    ear.notes.forEach((g,i)=>{const s=t;if(c)g.forEach((m,j)=>Sound.tone(m,c.currentTime+.1+s+j*gap,Math.min(gap*1.8,1.4),.5));
      const len=g.length*gap;setTimeout(()=>{if(q===me)dots.forEach((d,k)=>d.classList.toggle('on',k===i))},100+s*1000);
      setTimeout(()=>{if(q===me)dots[i]&&dots[i].classList.remove('on')},100+(s+len)*1000);t+=len+pause})}
  /* A bar of rhythm played out loud, with the note being played lit up. */
  function playBar(bar,el,o={}){const c=Sound.ac(),bpm=o.bpm||80,beat=60/bpm;const t0=c?c.currentTime+.15:0,start=performance.now()+150;
    if(c)for(let b=0;b<4;b++)Sound.click(t0+b*beat,b===0);
    if(c&&!o.beatsOnly)onsets(bar).forEach(x=>Sound.clap(t0+x.t*beat));
    const dots=el.querySelectorAll('#beats i'),svg=el.querySelector('svg.bar');let t=0;const starts=bar.map(u=>{const s=t;t+=U[u].beats;return s});
    for(let b=0;b<=4;b++)setTimeout(()=>{dots.forEach((d,i)=>d.classList.toggle('on',i===b));
      if(svg&&!o.beatsOnly){const i=starts.reduce((acc,s,j)=>s<=b?j:acc,-1);svg.querySelectorAll('.ru').forEach((g,j)=>g.classList.toggle('now',j===i&&b<4))}},start-performance.now()+b*beat*1000)}

  /* ---------- Practice and Play share one question card ---------- */
  function frame(){$('#stage').innerHTML=`<div class="card qcard">
      ${mode==='practice'?'<div class="dots" id="dots" role="img"></div>':`<div class="meter" id="meter" role="img"></div>`}
      <p class="note" id="note"></p>
      <div class="prompt" id="qPrompt"><span class="picon" id="qIcon" aria-hidden="true"></span><button class="spk" id="qSay" aria-label="Hear the question">🔊</button><p id="qText"></p></div>
      <div class="qshow" id="qShow"></div>
      <div id="qAns"></div>
      <div class="fb" id="fb" aria-live="polite"></div>
      <div class="done" id="done" hidden></div></div>`;
    $('#qSay').onclick=()=>A.say(q.speak);
    $('#qShow').onclick=e=>{if(e.target.closest('#ear'))playEar(q.ear,$('#qShow'))}}
  function paintDots(){const d=$('#dots');if(!d)return;d.setAttribute('aria-label',`Question ${Math.min(done+1,GOAL)} of ${GOAL}`);
    d.innerHTML=Array.from({length:GOAL},(_,i)=>`<i class="${res[i]===1?'on':res[i]===0?'try':''}"></i>`).join('')}
  function paintMeter(grow){const m=$('#meter');if(!m)return;m.setAttribute('aria-label',hooks.meterLabel(got.length,FULL));m.innerHTML=hooks.meter(got,FULL,grow)}

  function startPractice(){mode='practice';steps('practice');done=0;res=[];pr={};qi=0;last=null;frame();paintDots();nextQ()}
  function startPlay(){if(hooks.startPlay){mode='play';steps('play');return hooks.startPlay(api)}
    mode='play';steps('play');got=[];misses=0;qi=0;last=null;frame();
    /* The token is only used up when the game is finished, so leaving or reloading never wastes it. */
    boosted=(A.tokens()[tokenId()]||0)>0;if(boosted){got=hooks.head(lv,R.token.head);$('#note').textContent=`${R.token.icon} ${R.token.name}: ${R.token.head} are already done!`}
    paintMeter(false);nextQ()}

  function nextQ(){busy=false;if(q&&q.answer==='custom')Sound.stop(); /* a slide or tune being replayed must not run into the next one */
    const order=lv.order||R.order,type=mode==='practice'?order[qi%order.length]:A.pick(lv.playTypes||R.playTypes);qi++;
    q=R.question(lv,Object.assign({type,band:band(),last},hooks.questionOpts?hooks.questionOpts():{}));last=q.id;
    $('#qText').textContent=q.text;$('#qIcon').textContent=q.icon||'';
    $('#qShow').innerHTML=q.ear?(q.ear.notes?`<button class="ear" id="ear" aria-label="Play the ${q.ear.notes[0].length>1?'tunes':'notes'} again">👂<span>Play it again</span></button><div class="beats nums${q.ear.notes[0].length>1?' tunes':''}" id="beats" aria-hidden="true">${q.ear.notes.map((g,i)=>`<i>${i+1}</i>`).join('')}</div>`
      :'<button class="ear" id="ear" aria-label="Play the rhythm again">👂<span>Play it again</span></button><div class="beats" id="beats" aria-hidden="true"><i></i><i></i><i></i><i></i></div>'):(q.show||'');
    $('#qShow').hidden=!q.ear&&!q.show;
    if(q.answer==='custom'){$('#qAns').innerHTML='';if(hooks.mount)hooks.mount(q,$('#qAns'),api)}
    else if(q.answer==='keys'){$('#qAns').innerHTML=keyboard(Object.assign({play:true},q.kb));const k=$('#qAns .kb');wireKeys(k,(m,b)=>answerKey(m,b))}
    else{$('#qAns').innerHTML=`<div class="choices big${q.wide?' wide':''}${q.choices.length===7?' keypad':''}" id="qCh">${q.choices.map(c=>`<button class="choice ${c.cls||''}" data-v="${esc(c.v)}" aria-label="${esc(c.label)}">${c.html}</button>`).join('')}</div>`;
      $('#qCh').onclick=answer}
    $('#fb').innerHTML='';
    const f=$('#qAns button');if(f&&!q.listen)f.focus({preventScroll:true});
    if(hooks.onQuestion)hooks.onQuestion(q);
    if(q.ear){const me=q,go=()=>{if(q===me)playEar(me.ear,$('#qShow'))};A.hush();
      /* Rookies hear the question first, then the rhythm. */
      if(!(band()==='rookie'&&A.say(q.speak,{onend:()=>setTimeout(go,250)})))setTimeout(go,350)}
    else if(band()==='rookie')A.say(q.speak)}

  function right(){const p=A.pick(R.cheers||['Yes!','Great job!','You got it!','Super!','Nice playing!']);$('#fb').innerHTML=`<p class="yes">${p}</p>`;
    if(mode==='practice'){res[done]=1;done++;pr[q.skill]=pr[q.skill]||'ok';paintDots();afterTalk(done>=GOAL?finishPractice:nextQ,1200)}
    else{got.push(q);paintMeter(true);afterTalk(got.length>=FULL?finishPlay:nextQ,1300)}}
  function wrong(explain,say,extra=''){A.miss(q.skill);
    if(mode==='practice'){res[done]=0;done++;pr[q.skill]='miss';paintDots()}else misses++;
    $('#fb').innerHTML=`${extra}<p class="explain">Not quite. ${explain}</p><div class="row" style="justify-content:center">${q.replay?'<button class="btn alt" id="again2">▶ Hear it</button>':''}<button class="btn acc" id="go">Next &rarr;</button></div>`;
    A.say('Not quite. '+say);
    const ag=$('#again2');if(ag)ag.onclick=()=>{Sound.stop();const box=q.replay.notes?$('#qShow'):$('#fb .reveal')||$('#qShow');playEar(q.replay,box)};
    $('#go').onclick=()=>mode==='practice'&&done>=GOAL?finishPractice():nextQ();$('#go').focus()}
  function answer(e){const b=e.target.closest('button');if(!b||b.disabled||busy)return;busy=true;
    const all=[...$('#qCh').querySelectorAll('button')],r=all.find(x=>x.dataset.v===q.ans);
    all.forEach(x=>x.disabled=true);if(q.play!=null)Sound.tone(q.play);
    if(b===r){b.classList.add('good');right()}
    else{A.shake(b);r.classList.add('good');wrong(q.explain,q.explainSay,q.reveal?`<div class="reveal">${q.reveal}</div>`:'')}}
  function answerKey(m,b){if(busy||!q||q.answer!=='keys')return false;busy=true;const k=$('#qAns .kb');k.querySelectorAll('[data-m]').forEach(x=>x.disabled=true);
    b=b||k.querySelector(`[data-m="${m}"]`);const lit={};q.rights.forEach(x=>lit[x]='good');
    if(q.ok(m)){if(b)lit[m]='good';light(k,lit);right()}
    else{if(b)lit[m]='bad';light(k,lit);A.shake(b||k);wrong(q.why(m),q.explainSay)}return true}

  /* A room's own answer (Sing Studio: the page judges the voice and says right or not). */
  function answerCustom(ok,explain,say,extra){if(busy||!q||q.answer!=='custom')return false;busy=true;if(ok)right();else wrong(explain,say,extra);return true}
  function finish(html,speak){['#qPrompt','#qShow','#qAns','#fb','#note'].forEach(s=>{const e=$(s);if(e)e.hidden=true});
    const d=$('#done');d.innerHTML=html;d.hidden=false;A.confetti();A.say(speak);const f=d.querySelector('.btn');if(f)f.focus()}
  /* Misses are cleared only for skills answered right, with no slips, in this practice. */
  function finishPractice(){const got1=A.trained(tokenId(),Object.keys(pr).filter(k=>pr[k]==='ok'),1);A.addStars(1);
    const n=res.filter(x=>x===1).length,T=R.token;
    finish(`<h2>Practice done!</h2><p>You got ${n} of ${GOAL}. You earned a ⭐ star${got1?` and a ${T.icon} <b>${T.name}</b>.<br>A ${T.name} ${T.gives}.`:`. You already have a ${T.icon} ${T.name} waiting.`}</p>
      <div class="row" style="justify-content:center"><a class="btn acc" href="#${lv.n}-play">${R.play} &rarr;</a><button class="btn alt" id="again">Practise again</button></div>`,
      got1?`Practice done! You earned a star and a ${T.name}.`:'Practice done! You earned a star.');
    $('#again').onclick=()=>{startPractice();$('#stage').scrollIntoView({block:'start'})}}
  function finishPlay(s,extra='',say=''){if(s==null)s=misses<=1?3:misses<=3?2:1;
    if(boosted||api.boosted)A.useToken([tokenId()]);boosted=false;api.boosted=false;A.addStars(s);
    const best=A.get(R.id+'-best',{});best[lv.n]=Math.max(best[lv.n]||0,s);A.set(R.id+'-best',best);
    const nx=R.levels[lv.n];
    finish(`<h2>${hooks.doneTitle}</h2><div class="bigstars" role="img" aria-label="${s} of 3 stars">${'★'.repeat(s)}${'☆'.repeat(3-s)}</div>
      <p>You earned ${s} star${s>1?'s':''}.${s<3?' Practice helps you earn more next time.':''}</p>${extra}
      <div class="row" style="justify-content:center">${nx?`<a class="btn acc" href="#${lv.n+1}">Next: Level ${nx.n} &rarr;</a>`:''}<button class="btn ${nx?'alt':'acc'}" id="again">Play again</button><a class="btn alt" href="#">All levels</a><a class="btn alt" href="../index.html">Studio</a></div>`,
      `${say}You earned ${s} star${s>1?'s':''}.`);
    $('#again').onclick=()=>{startPlay();$('#stage').scrollIntoView({block:'start'})};
    if(hooks.afterPlay)hooks.afterPlay(got)}

  /* If the sound is turned off during a listening question, swap in a looking question. */
  document.addEventListener('academy-sound',()=>{if(!A.soundOn())Sound.stop();if((mode==='practice'||mode==='play')&&!busy&&q&&q.ear&&!A.soundOn()){qi--;nextQ()}});

  function route(){A.hush();Sound.stop();q=null;busy=false;clearTimeout(timer);if(hooks.stop)hooks.stop();const [n,step,arg]=location.hash.slice(1).split('-');const L=R.levels.find(x=>String(x.n)===n&&isOpen(R,x.n));
    if(!L){lv=null;mode='';$('#vLevel').hidden=true;$('#vLevels').hidden=false;levels()}
    else{lv=L;$('#vLevels').hidden=true;$('#vLevel').hidden=false;$('#lvTitle').textContent=`Level ${L.n}: ${L.name}`;
      if(step==='practice')startPractice();else if(step==='play')startPlay();else learn(arg)}
    if(lv&&(step==='practice'||step==='play'))$('#stage').scrollIntoView({block:'start'});else scrollTo({top:0})}
  const api={get lv(){return lv},get q(){return q},get mode(){return mode},get busy(){return busy},band,steps,later,finishPlay,finish,tokenId,boosted:false,playBar,answerKey,answerCustom,$};
  addEventListener('hashchange',route);paintBand();route();
  return api}

return{Sound,NAMES,LETTERS,letter,name,isWhite,keyboard,light,KEYMAP,staff,SPOT,WHERE,SAYL,U,makeBar,onsets,barSVG,claps,ROOMS,SONGS,FINGER,songLines,room,coach,isOpen,esc}})();

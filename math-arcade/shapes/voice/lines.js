/* Every question and end-of-game line the Shape Lab can say, for the recorded voice. Run from the repo root:
     node math-arcade/shapes/voice/lines.js      prints them as JSON
   shared/voice-make/make.py cuts them into pieces and records each piece once; shared/voice-make/check.js checks that
   every piece has a clip. Pip's lines in Learn are found by playing the room (shared/voice-make/harvest.js writes
   heard.json). The lines are built the same way as in shapes/index.html: if you change one there, change it here too.
   Each line goes through the Hands-on Lab's spoken() first, as Lab.say does, so the keys match what the page looks up. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const S=require('../shapes.js');
/* the page's words go through Lab.spoken() (math-arcade/shared/lab.js) before the voice looks them up */
const ctx={window:{},console};ctx.window.window=ctx.window;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..','shared','lab.js'),'utf8'),ctx);
const L=ctx.window.Lab,out=new Set(),add=t=>out.add(L.spoken(t));

/* questions: the question with any word choices after it, and the "Not quite" line. Choices are random, so ask many times. */
for(const lv of S.LEVELS)for(const type of lv.types)for(let i=0;i<6000;i++){const q=S.question({type,n:lv.nCh});
  const t=q.say||q.ask,w=q.choices.filter(o=>o.say).map(o=>o.say);add(w.length?`${t} ${w.join(', or, ')}?`:t);
  add('Not quite. '+q.explainSay+' Tap Next.')}
for(const p of L.PRAISE)add(p);

/* end of practice and of the castle; 3 stars the first time also gives the level's sticker for My Burrow (shared/burrow.js) */
const STK=(()=>{const b={window:{},localStorage:{getItem:()=>null,setItem(){}}};vm.createContext(b);
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..','..','shared','burrow.js'),'utf8'),b);
  return Object.fromEntries(Object.entries(b.window.Burrow.STICKERS).map(([k,v])=>[k,v.name]))})();
for(let r=0;r<=5;r++)add(`Practice done! You got ${r} of 5. Now build Pip’s Block Castle.`);
for(const lv of S.LEVELS){const nx=S.LEVELS[lv.n];
  for(let s=1;s<=3;s++)for(let was=0;was<=3;was++){const word=s>=3?'Mastered!':s===2?'Getting there!':'Keep building!';
    const more=s>was?` You earned ${s-was} more star${s-was>1?'s':''}.`:'';
    const tip=s<3?' Get 3 stars, with one slip or none, to master it'+(nx?' and open the next grade.':'.'):'';
    for(const opened of [false,true]){if(opened&&!(s>=3&&was<3&&nx))continue;
      for(const stk of ['',' Pip gives you a sticker for your burrow: the '+STK['shapes-'+lv.n]+'!'])if(!stk||s>=3)
        add(`The castle is built! ${word}${opened?` ${nx.name} is open now!`:''}${more}${tip}${stk}`)}}}

/* Learn: Pip's lines in each tool (shapes/index.html, TOOLS) */
const {FLAT,THING,TKINDS,FKINDS,SOLID,NAMED,PICTURES,FACES_ON,an,cap,listWords}=S;
for(const k of FKINDS){const F=FLAT[k],n=F.corners;
  if(!n){add('This is a circle. Does it have corners? Tap the button and go around it.');add('Round and round, and no corners anywhere! A circle has one curved side and no corners.');continue}
  add(`This is ${an(F.name)}. Tap each corner to count it.`);for(let i=1;i<n;i++)add(i+'.');add(`${n}! ${cap(an(F.name))} has ${n} corners and ${F.sides} straight sides.`)}
add('This is my test bench. Pick a thing, then roll it down the ramp, or stack a block on it.');
for(const k of TKINDS){const t=THING[k];add(`The ${t.w}. Will it roll? Can you stack a block on it? Try it!`);
  add(t.rolls?`Whee! The ${t.w} rolls, because it has a curved side.`:`The ${t.w} stays put. It has flat sides, so it can’t roll.`);
  add(t.stacks?`The block sits on top! The ${t.w} has a flat top, so you can stack on it.`:`Oops, the block slides off! The ${t.w} has no flat top.`)}
add('Let’s build a tower! Tap things to stack them. Which ones can hold something on top?');add('A new tower. What goes at the bottom?');add('What a tall tower! Start a new one to try again.');
for(const k of TKINDS){const t=THING[k];add(`The ${t.w} is at the bottom. What goes on top?`);
  add(t.stacks?`The ${t.w} has a flat top. Add another!`:`The ${t.w} is on top. It has no flat top, so nothing more can go on it.`);
  for(const top of TKINDS)if(!THING[top].stacks)add(`The ${t.w} falls off! The ${THING[top].w} has no flat top. Start a new tower, or put it on top.`)}
for(const [f,v,r] of [['k','circle','all circles'],['k','triangle','all triangles'],['c','red','all red'],['c','blue','all blue'],['s','big','all big'],['s','small','all small']]){
  const w=f==='k'?an(v):v;add(`My rule is “${r}”. Tap the 3 shapes that follow my rule.`);add(`Yes, that one is ${w}.`);
  add(`You found all 3! The sorting rule was “${r}”. Tap New rule to play again.`);add(`Not that one: it isn’t ${w}. The rule is “${r}”.`)}
for(const P of Object.values(PICTURES)){const ps=P.parts;add(`Let’s copy ${P.w}. Which shape do we need first? Look at the ${ps[0][1]} part.`);
  ps.forEach((p,j)=>{const c=FLAT[p[0]].corners;add(`That one doesn’t fit. The ${p[1]} part ${c?`has ${c} corners`:'is round, with no corners'}.`);
    const nx=ps[j+1];if(nx)add(`Yes, ${an(p[0])}! Now the ${nx[1]} part.`)});
  add(`You built ${P.w} from ${listWords(ps.map(p=>p[0]))}! Pick another picture.`)}
add('Solid things have flat shapes on them. Tap a card to find the flat shape.');
for(const [k,part,s] of FACES_ON)add(`The ${part} of the ${THING[k].w} is ${an(s)}. Flat shapes are hiding on solid things!`);
add('Solids are shapes you can hold. Tap each one to meet it: cube, sphere, cone, cylinder and pyramid.');
for(const k of NAMED)add(`${cap(an(k))}. ${SOLID[k].learn}`);
add('Turning a shape doesn’t change it. Pick a shape and turn it.');
for(const k of ['triangle','square','rectangle']){add(`${cap(an(k))}. Tap Turn it.`);
  for(let r=0;r<360;r+=45)add(`I turned it. Is it still ${an(k)}? Yes! It still has ${FLAT[k].sides} straight sides and ${FLAT[k].corners} corners.${k==='square'&&r%90?' A square on its corner is still a square.':''}`)}
add('This is my stamp pad. Pick a solid, press it in paint, and see what flat shape it prints.');
add('Now we’ll press a side of the pyramid.');add('Now we’ll press the bottom of the pyramid.');add('The sphere has no flat face. It just rolls away, and there’s no print!');
for(const k of ['cube','cylinder','cone','pyramid','sphere']){add(`The ${k}. What print will it make? Press it and see.`);const fs=SOLID[k].faces;
  if(k==='pyramid'){add(`The pyramid made a square! Its bottom is a square. Tap Use another face to press a side.`);add(`The pyramid made a triangle! Its sides are triangles.`)}
  else if(fs.length)add(`The ${k} made ${an(fs[0])}! Its flat face is ${an(fs[0])}.`)}

/* Grade 3 (level 5): count the sides, what is a polygon, faces, edges and vertices */
const {PNAME,PSIDES,POLY3,P3KINDS,NOTPOLY,faceWords}=S;
add('Polygons are named by how many sides they have. Pick a shape, and tap each corner to count it. A corner is also called a vertex.');
add('Tap each corner to count it.');for(let i=1;i<8;i++)add(i+'.');
for(const v of ['3a','4reg','4d','5a','5reg','6reg','6b','8reg','8b']){const n=parseInt(v),nm=PNAME[n];
  const odd=!v.endsWith('reg')?` Its sides aren’t all the same length, and it’s still ${an(nm)}.`:n===4?' A square is a quadrilateral too.':'';
  add(`${n}! It has ${n} vertices and ${n} straight sides, so it’s ${an(nm)}.${odd}`)}
add('A polygon is a closed shape with only straight sides. Tap each shape. Is it a polygon?');
for(const n of [5,6,3,8])add(`Yes, a polygon! It’s closed, with ${n} straight sides: ${an(PNAME[n])}.`);
for(const k of ['circle','opentri','curvytri','oval'])add(`Not a polygon. ${NOTPOLY[k][1]}`);
add('Solids have faces, edges and vertices. Pick a solid, then pick what to count. Dashed lines are the edges at the back.');
add('A face is a flat side. Tap Next face to light them up one at a time. Some are at the back.');
add('An edge is where two faces meet. Tap Next edge to light them up. The dashed ones are at the back.');
add('A vertex is a corner, where edges meet. Tap each one to count it. Some are at the back.');add('A vertex is a corner, where edges meet. Tap each one to count it.');
for(let i=1;i<12;i++)add(i+'.');
for(const k of P3KINDS){const P=POLY3[k],nm=P.name;add(`${cap(an(nm))}, like ${P.like}. Pick faces, edges or vertices to count.`);
  S.layout3(k).faceOrder.forEach((fi,i)=>{if(i<P.kinds.length-1)add(`${i+1}. ${cap(an(P.kinds[fi]))}.`)});
  add(`${P.counts.faces} faces! ${cap(an(nm))} has ${faceWords(k)}.`);add(`${P.counts.edges} edges! ${cap(an(nm))} has ${P.counts.edges} edges.`);
  add(`${P.counts.vertices} vertices! ${cap(an(nm))} has ${P.counts.vertices} vertices.`)}

module.exports=[...out];
if(require.main===module)console.log(JSON.stringify(module.exports,null,1));

/* The hollow at dusk: Wick, his glowing door, the hills, the lights. Load after stage.js. */
const HC={night:'#173b66',warm:'#e07a1f',glow:'#ffe27a',glow2:'#ffd257',amber:'#f6b51e',teal:'#6fb7a8',tealD:'#4f9c8e',door:'#5b3a1f',grass:'#55a447',nose:'#2c5f56',cream:'#fffdf6'};
/* a pool of light */
function light(x,y,r,col,a=1,op='screen'){g.save();g.globalCompositeOperation=op;g.globalAlpha=a;const G=g.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,col);G.addColorStop(.45,col+'66');G.addColorStop(1,col+'00');g.fillStyle=G;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}
const line=(pts,col,w)=>{g.save();g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(...pts[0]);pts.length===3?g.quadraticCurveTo(...pts[1],...pts[2]):g.lineTo(...pts[1]);g.stroke();g.restore()};
const oval=(x,y,rx,ry,col,r=0)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,r,0,7);g.fill()};
function flame(x,y,k,sway){at(x,y,k,sway,()=>{const f=(w,h,l)=>{const p=new Path2D();p.moveTo(0,1);p.bezierCurveTo(-w,-h*.28,-w*.75,-h*.6,l,-h);p.bezierCurveTo(w*.75,-h*.6,w,-h*.28,0,1);p.closePath();return p};
 cut(f(12,33,2),HC.amber,{sh:0,edge:0});g.fillStyle=HC.glow;g.fill(f(8,25,1));g.fillStyle='#fffbe0';g.fill(f(4,14,0))})}
/* Wick, from the brand's own drawing (brand/svg/wick-character.svg), as paper. x,y = between the feet.
   lx,ly: where he looks · mouth 0..1 · brow -1..1 · blink · happy (eyes shut, smiling) · armL,armR 0..1 · flame (1 = calm) · wag · tail -1 left, 1 right · chew */
function wick(x,y,s,o,t=0){at(x,y,s*.42,o.r,()=>{g.translate(-100,-206);const lx=o.lx||0,ly=o.ly||0,q=o.tail||1,F=o.flame||1,sway=Math.sin(t*3.1)*.09+Math.sin(t*7.3)*.04-(o.r||0)*1.5;
 oval(100,208,60,7,'rgba(20,20,40,.28)');const sq=o.sq||0;g.translate(100,206);g.scale(1+sq*.6,1-sq);g.translate(-100,-206);
 g.save();g.translate(100,0);g.scale(q,1);g.translate(-100,0);g.translate(140,176);g.rotate((o.wag||0)*Math.sin(t*11)*.22+Math.sin(t*1.9)*.05);g.translate(-140,-176);
 line([[134,176],[168,184],[163,158]],HC.tealD,13);light(162,156,44,HC.glow,.75);cut(blob(162,156,14,14,61,.02),HC.glow,{sh:0,edge:2});oval(160,153,6,6,'#fffbe0');g.restore();
 for(const e of[-1,1]){g.save();g.translate(100+e*34,82);g.rotate(e*((o.ear||0)*.5+Math.sin(t*1.3+e)*.02));cut(blob(0,-18,16,20,62+e,.014),HC.tealD,{sh:5,edge:2.5});cut(blob(0,-16,8,11,64+e,.014),'#cfeee6',{sh:0,edge:0});g.restore()}
 for(const e of[76,124])cut(blob(e,202,16,7,e,.02),HC.tealD,{sh:3,edge:2});
 light(100,52,34*F,HC.glow,.55);flame(100,74,.95*F,sway);
 {const B=blob(100,136,58,66,65,.009,34);cut(B,HC.teal,{sh:9,edge:3.5});lit(B,42,158,70,202)}cut(blob(100+lx*2,150,36,44,66,.011,30),'#eef8f3',{sh:0,edge:2});
 for(const e of[-1,1]){if(e===o.no)continue;const a=(e<0?o.armL:o.armR)||0;g.save();g.translate(100+e*52,138);g.rotate(-e*(.18+a*2.1));cut(blob(0,15,8.5,17,68+e,.02),HC.tealD,{sh:4,edge:2.5});g.restore()}
 g.save();g.translate(lx*6,ly*5);
 if(o.chew)cut(blob(100+(o.chew>0?17:-17),126,11,9,71,.02),'#7fc4b5',{sh:0,edge:1.5});
 for(const e of[82,118]){const d=e<100?-1:1;
  if(o.happy){g.strokeStyle='#1d1f24';g.lineWidth=4.5;g.lineCap='round';g.beginPath();g.arc(e,109,9,Math.PI+.35,-.35);g.stroke()}
  else if(o.blink){g.strokeStyle='#1d1f24';g.lineWidth=4;g.lineCap='round';g.beginPath();g.arc(e,99,10,.5,Math.PI-.5);g.stroke()}
  else{oval(e,104,11,11,'#1d1f24');oval(e+3+lx*2,100+ly*2,3.9,3.9,'#fff');oval(e-4+lx*2,108.5+ly,1.7,1.7,'rgba(255,255,255,.75)')}
  if(o.brow){const b=o.brow*4;line([[e-9,88-(d>0?b:-b)*.5-Math.abs(b)*.3],[e,84-Math.abs(b)*.6],[e+9,88+(d>0?b:-b)*.5-Math.abs(b)*.3]],HC.nose,3.4)}}
 oval(100,121,6.2,4.6,HC.nose);oval(98.4,119.6,1.8,1.1,'rgba(255,255,255,.45)');
 const m=o.mouth||0;if(m>.05){cut(blob(100,132+m*3.4,8+m*3.2,2.6+m*8.2,69,.02),'#6b2436',{sh:0,edge:0});oval(100,134.5+m*7.6,5.2,1.3+m*2.8,'#f08a94')}
 else line([[91,128.5],[100,(o.smile??1)*6+130],[109,128.5]],HC.nose,3.4);
 g.restore()})}
/* a small face beside the caption, so a child who can't read yet can see who is talking */
function capFace(who,x,y){if(who==='wick'){for(const e of[-1,1])cut(blob(x+e*10,y-14,6,8,81+e,.01),HC.tealD,{sh:0,edge:1});cut(blob(x,y+2,18,17,83,.01),HC.teal,{sh:3,edge:1.5});for(const e of[-6,6]){oval(x+e,y,3.6,3.6,'#1d1f24');oval(x+e+1,y-1.3,1.3,1.3,'#fff')}oval(x,y+6,2.2,1.6,HC.nose);line([[x-4,y+9],[x,y+12.5],[x+4,y+9]],HC.nose,1.8);
  const p=new Path2D();p.moveTo(x,y-14);p.quadraticCurveTo(x-6,y-20,x,y-28);p.quadraticCurveTo(x+6,y-20,x,y-14);g.fillStyle=HC.glow;g.fill(p)}
 else{for(const e of[-1,1])cut(blob(x+e*9,y-10,8,8,85+e,.01),'#3fa34d',{sh:0,edge:1});cut(blob(x,y+4,19,14,87,.01),'#3fa34d',{sh:3,edge:1.5});for(const e of[-9,9]){oval(x+e,y-10,5.4,5.4,'#fffdf6');oval(x+e+.6,y-9.6,2.7,2.7,'#14261a')}line([[x-8,y+4],[x,y+10],[x+8,y+4]],'#174d22',2)}}
/* Wick's front door: the brown arch from the logo, with a warm light inside. x = middle, y = doorstep */
function doorway(x,y,k,t){at(x,y,k,0,()=>{g.translate(-100,-168);const arch=(l,r,top)=>{const p=new Path2D(),R=(r-l)/2;p.moveTo(l,170);p.lineTo(l,top+R);p.arc((l+r)/2,top+R,R,Math.PI,0);p.lineTo(r,170);p.closePath();return p};
 light(100,100,175,HC.amber,.5+.05*Math.sin(t*2.3));
 cut(arch(30,170,40),HC.door,{sh:12,edge:3});g.save();g.clip(arch(30,170,40));g.strokeStyle='rgba(255,220,150,.16)';g.lineWidth=2;for(let i=0;i<9;i++){const a=Math.PI+i*Math.PI/8;g.beginPath();g.moveTo(100+54*Math.cos(a),110+54*Math.sin(a));g.lineTo(100+72*Math.cos(a+.03),110+72*Math.sin(a+.03));g.stroke()}g.restore();
 const I=arch(46,154,60);g.save();g.clip(I);const G=g.createRadialGradient(100,152,6,100,140,84);G.addColorStop(0,'#fff0b0');G.addColorStop(.42,'#fbc04e');G.addColorStop(.8,'#c56f22');G.addColorStop(1,'#a65818');g.fillStyle=G;g.fillRect(40,50,120,125);
 /* inside: a shelf with a jar and books, seen as shapes against the light */
 g.fillStyle='rgba(120,62,20,.5)';g.fillRect(46,104,108,3.5);g.fillRect(58,90,5,14);g.fillRect(64,87,6,17);g.fillRect(71,91,5,13);oval(132,97,7,7,'rgba(120,62,20,.5)');g.fillRect(128,88,8,3);g.restore();
 g.save();g.lineWidth=5;g.strokeStyle='rgba(60,30,10,.35)';g.clip(I);g.stroke(I);g.restore()})}
function lantern(x,y,i,t){const a=.8+.2*Math.sin(t*1.7+i*2.1),c=['#ffd257','#ffe9b0','#f6a13e'][i%3],w=Math.sin(t*1.1+i)*.06;at(x,y,1,w,()=>{light(0,18,46,c,.5*a);line([[0,-4],[0,4]],'#0f2a4a',2);cut(blob(0,18,12,14,90+i,.02),c,{sh:0,edge:2});g.fillStyle='rgba(140,70,10,.35)';g.fillRect(-7,4,14,3);g.fillRect(-6,30,12,3);line([[-4,8],[-6,18],[-4,28]],'rgba(160,80,10,.25)',1.4);line([[4,8],[6,18],[4,28]],'rgba(160,80,10,.25)',1.4)})}
function lights(t){for(const[x0,x1,n]of[[-60,560,5],[720,1340,5]]){const Y=u=>-14+4*62*u*(1-u);g.save();g.strokeStyle='#0f2a4a';g.lineWidth=2.5;g.beginPath();for(let i=0;i<=20;i++){const u=i/20;g[i?'lineTo':'moveTo'](mix(x0,x1,u),Y(u))}g.stroke();g.restore();for(let i=0;i<n;i++){const u=(i+.5)/n;lantern(mix(x0,x1,u),Y(u)+3,i+(x0>0?2:0),t)}}}
function fireflies(t,n=12){for(let i=0;i<n;i++){const x=hash(i+.1)*1240+30*Math.sin(t*(.3+hash(i)*.3)+i),y=150+hash(i+.6)*215+18*Math.sin(t*(.5+hash(i+.2)*.4)+i*2),a=Math.max(0,Math.sin(t*(.8+hash(i+.9)*.6)+i*1.9));if(a>.05){light(x,y,17,HC.glow,.8*a);oval(x,y,2.4,2.4,`rgba(255,250,215,${a})`)}}}
function cottage(x,y,k,roof){at(x,y,k,0,()=>{cut(rect(-20,-26,40,28,x|0,1),'#e9dcc0',{sh:4,edge:1.5});cut(poly([[-27,-24],[0,-48],[27,-24]],x|0,1),roof,{sh:3,edge:1.5});light(-8,-12,16,HC.glow,.7);g.fillStyle=HC.glow;g.fillRect(-13,-18,9,10);g.fillStyle=HC.door;g.fillRect(4,-17,9,19)})}
/* o.day: morning light in place of dusk. o.ground: 'cloth' (supper), 'grass' or 'pond' in front */
function hollow(t,o={}){const D=o.day,cc=(dusk,day)=>D?day:dusk;
 /* sky: torn sheets of paper, from night down to the last light */
 g.fillStyle=cc(HC.night,'#8ccdec');g.fillRect(0,0,W,H);
 if(!D)for(let i=0;i<26;i++){const x=hash(i+.33)*W,y=hash(i+.77)*200,a=.45+.4*Math.sin(t*(.7+hash(i))+i);oval(x,y,1.4+hash(i)*1.5,1.4+hash(i)*1.5,`rgba(255,250,225,${Math.max(.12,a)})`)}
 if(D){light(1166,112,230,'#fff6c8',.7);for(let i=0;i<12;i++){const a=i*Math.PI/6+t*.05;line([[1166+58*Math.cos(a),112+58*Math.sin(a)],[1166+76*Math.cos(a),112+76*Math.sin(a)]],'#ffd257',7)}cut(blob(1166,112,46,46,3,.012),'#ffdf6b',{sh:5,edge:3});
  for(const[x,y,k,v]of[[470,96,1,5],[840,150,.72,8],[250,64,.6,6]]){const X=(x+t*v+200)%1500-100;at(X,y,k,0,()=>{cut(blob(0,0,74,21,x,.02),'#fffdf6',{sh:7,edge:2});cut(blob(-24,-17,30,24,x+1,.02),'#fffdf6',{sh:0,edge:0});cut(blob(18,-20,36,28,x+2,.02),'#fffdf6',{sh:0,edge:0})})}}
 else{light(1166,118,150,'#fff0b8',.35);cut(blob(1166,118,44,44,3,.012),'#fff3cd',{sh:0,edge:3});oval(1152,108,8,7,'rgba(214,180,110,.3)');oval(1178,130,11,9,'rgba(214,180,110,.25)')}
 cut(hill([[-20,196],[200,172],[430,202],[700,168],[960,206],[1300,176]]),cc('#28588a','#a6daf0'),{sh:8});
 cut(hill([[-20,250],[260,234],[520,256],[820,228],[1080,254],[1300,236]]),cc('#4f7f98','#bfe6f2'),{sh:7});
 cut(hill([[-20,292],[300,282],[640,296],[960,280],[1300,292]]),cc('#eba66c','#d9f0e4'),{sh:6});
 /* far hills and the town */
 cut(hill([[-20,340],[300,300],[480,322],[650,288],[840,324],[1010,286],[1300,330]]),cc('#2f6f6a','#86c793'),{sh:9});
 cottage(596,312,.8,'#8a5ae0');cottage(652,306,.95,'#c2503a');cottage(708,316,.75,'#1f6fc0');
 cut(hill([[-20,372],[380,356],[620,334],[900,364],[1300,336]]),cc('#3f8a55','#68b765'),{sh:10});
 for(const[x,k,c]of[[812,.8,'#255c50'],[838,1.05,'#2a6656'],[868,.75,'#255c50'],[520,.7,'#255c50'],[498,.95,'#2a6656'],[1010,.9,'#255c50'],[1034,1.15,'#2a6656']])pine(x,352,k,c,t);
 /* a path from the town, and a lit window's worth of lamps along it */
 g.save();g.globalAlpha=.85;const R=new Path2D();R.moveTo(646,322);R.bezierCurveTo(660,345,742,350,716,372);R.bezierCurveTo(690,392,700,400,730,420);R.lineTo(806,420);R.bezierCurveTo(758,398,742,390,760,372);R.bezierCurveTo(782,346,672,342,660,322);R.closePath();g.fillStyle='#d9bd84';g.fill(R);g.restore();
 for(const[x,y,k]of[[704,364,.7],[790,392,1]])at(x,y,k,0,()=>{light(0,-26,40,HC.glow2,.6);line([[0,0],[0,-20]],'#3a2a20',3);cut(blob(0,-26,6,7,x,.02),HC.glow,{sh:0,edge:1.5})});
 /* Wick's hill, with the door in it */
 const Hl=new Path2D();Hl.moveTo(-20,560);Hl.lineTo(-20,112);Hl.bezierCurveTo(130,70,310,130,372,262);Hl.bezierCurveTo(410,350,480,385,620,416);Hl.lineTo(620,560);Hl.closePath();cut(Hl,cc('#3f8c48','#57ab52'),{sh:14,edge:4});
 g.save();g.clip(Hl);for(let i=0;i<46;i++){const x=hash(i+.15)*500,y=110+hash(i+.55)*300;line([[x-4,y],[x-5,y-9]],'rgba(20,70,36,.45)',2.4);line([[x+2,y],[x+5,y-8]],'rgba(20,70,36,.45)',2.4)}g.restore();
 doorway(130,414,1.92,t);
 /* Hoppy's side: a pond with lily pads, reeds and little glowing mushrooms */
 const P=blob(1150,386,210,30,18,.02);cut(P,cc('#2f6d9a','#4fa3d4'),{sh:0,edge:3});g.save();g.clip(P);for(const[x,c]of[[1060,'#ffd257'],[1166,'#fff3cd'],[1250,'#f6a13e']])for(let j=0;j<4;j++)oval(x+Math.sin(t*2+j)*3,370+j*9,13-j*2,2,c+'88');g.restore();
 cut(blob(1236,396,26,8,19,.02),'#7cc06a',{sh:3,edge:1.5});cut(blob(1052,392,20,6,20,.02),'#7cc06a',{sh:3,edge:1.5});
 for(const[x,h]of[[1262,112],[1246,84],[1274,72]]){const w=Math.sin(t*.9+x)*4;line([[x,404],[x+w*.4,404-h*.5],[x+w,404-h]],'#2c6b3c',4);cut(blob(x+w,404-h-9,5,14,x,.02),'#8a5a30',{sh:2,edge:1})}
 for(const[x,k]of[[846,1],[872,.7]])at(x,404,k,0,()=>{light(0,-20,38,'#ffb765',.55);cut(poly([[-5,0],[-4,-18],[4,-18],[5,0]],x,.5),'#fff0d2',{sh:2,edge:1});cut(poly([[-17,-15],[-11,-28],[0,-33],[11,-28],[17,-15]],x+1,.8),HC.warm,{sh:3,edge:2});oval(-6,-23,2.6,2.2,'#ffe9b0');oval(5,-25,2.2,2,'#ffe9b0')});
 for(const[x,y,c]of[[300,402,'#ffb3c7'],[322,408,'#fff0b8'],[452,402,'#cdb8ff'],[474,408,'#ffb3c7'],[968,404,'#fff0b8'],[948,408,'#cdb8ff']]){const w=Math.sin(t*1.2+x)*1.5;line([[x,y+8],[x+w,y-9]],'#2c6b3c',2.4);for(let i=0;i<5;i++)oval(x+w+4.6*Math.cos(i*1.257),y-11+4.6*Math.sin(i*1.257),3.5,3.5,c);oval(x+w,y-11,2.6,2.6,HC.amber)}
 if(!D)lights(t);
 if(o.ground)return ground(t,o);
 /* the picnic cloth, in candle colours */
 const T=poly([[-20,412],[640,406],[1300,412],[1300,740],[-20,740]],7,2);cut(T,'#fff4de',{sh:16});
 g.save();g.clip(T);for(let i=0;i<17;i++){g.fillStyle='rgba(40,96,140,.34)';g.fillRect(i*80-20,400,40,340)}for(let j=0;j<5;j++){g.fillStyle='rgba(40,96,140,.34)';g.fillRect(0,424+j*66,W,33)}
 const N=g.createLinearGradient(0,0,W,0);N.addColorStop(0,'rgba(23,40,90,0)');N.addColorStop(.5,'rgba(23,40,90,.06)');N.addColorStop(1,'rgba(23,40,90,.2)');g.fillStyle=D?'rgba(0,0,0,0)':N;g.fillRect(0,400,W,340);g.restore();
 {const F=g.createLinearGradient(0,406,0,440);F.addColorStop(0,'rgba(20,30,70,.28)');F.addColorStop(1,'rgba(20,30,70,0)');g.fillStyle=F;g.fillRect(0,406,W,34)}
 light(150,470,430,'#ffc766',.75,'soft-light');if(!D)fireflies(t)}
/* light on a body: warm from Wick's door on the left, cool night on the right */
function lit(p,x0,x1,y0,y1,a=1){g.save();g.clip(p);let G=g.createLinearGradient(x0,0,x1,0);G.addColorStop(0,`rgba(255,196,96,${.42*a})`);G.addColorStop(.34,'rgba(255,196,96,0)');G.addColorStop(.62,'rgba(18,40,100,0)');G.addColorStop(1,`rgba(18,40,100,${.2*a})`);g.fillStyle=G;g.fillRect(x0-9,y0-9,x1-x0+18,y1-y0+18);
 G=g.createLinearGradient(0,y0,0,y1);G.addColorStop(.6,'rgba(16,34,80,0)');G.addColorStop(1,`rgba(16,34,80,${.26*a})`);g.fillStyle=G;g.fillRect(x0-9,y0-9,x1-x0+18,y1-y0+18);g.restore()}
/* a round hill through the points */
function hill(P){const p=new Path2D();p.moveTo(-20,560);p.lineTo(...P[0]);for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[c,d]=P[i],m=(a+c)/2;p.bezierCurveTo(m,b,m,d,c,d)}p.lineTo(1300,560);p.closePath();return p}
function pine(x,y,k,c,t){at(x,y,k,Math.sin(t*.7+x)*.012,()=>{g.fillStyle='#4a3426';g.fillRect(-2.5,-8,5,10);for(const[w,b,h]of[[17,-6,-30],[14,-20,-44],[10,-34,-58]])cut(poly([[-w,b],[0,h],[w,b]],x+w,.8),c,{sh:3,edge:1.2})})}
/* Hoppy, rounder than before, with spots, toes, eyelids that move with his mood, and the same light as Wick.
   brow: above 0 = worried, below 0 = scheming. sq: squash (above 0) or stretch */
function hoppy(x,y,s,o){at(x,y,s,o.r,()=>{const c='#46ad54',d='#2f8a3d',k='#287a35',sq=o.sq||0;g.scale(1+sq*.7,1-sq);
 for(const q of[-1,1]){for(const i of[-1,0,1])cut(blob(q*(20+i*5),2.2,3.4,2.4,50+i+q,.02),d,{sh:0,edge:.7});cut(blob(q*17,-1.2,10,5,21+q,.015),d,{sh:3,edge:1})}
 cut(blob(-10,-31,9,9,24,.012),c,{sh:3,edge:1});cut(blob(10,-31,9,9,25,.012),c,{sh:3,edge:1});const B=blob(0,-15,22.5,16.8,23,.01,30);cut(B,c,{sh:4,edge:1.3});
 g.save();g.clip(B);for(const[a,b,r]of[[-17,-24,2.6],[-13,-27.5,1.6],[17.5,-23,2.2],[14,-27,1.4],[19,-13,1.8]])oval(a,b,r,r*.8,'rgba(40,122,53,.55)');g.restore();
 cut(blob(0,-8.6,13.5,8,26,.012,28),'#bdeb9f',{sh:0,edge:.8});lit(B,-23,23,-32,2,.9);
 const a=o.arm||0;for(const q of[-1,1]){if(q===o.no)continue;g.save();g.translate(q*18,-15);g.rotate(q*(.5-((q>0?o.armR:o.armL)??a)*2.1));cut(blob(q*1,8,3.7,9.5,28+q,.015),d,{sh:3,edge:.9});for(const i of[-1,0,1])oval(q*1+i*2.5,17,1.5,1.7,k);g.restore()}
 for(const e of[-10,10]){const q=e<0?-1:1,E=blob(e,-31.5,6.4,6.4,e+40,.008,26);cut(E,'#fffdf6',{sh:1.5,edge:0});g.save();g.clip(E);const px=e+(o.lx||0)*2.7,py=-31+(o.ly||0)*2.6;oval(px,py,3.5,3.7,'#14261a');oval(px+1.1,py-1.3,1.2,1.2,'#fff');oval(px-1.2,py+1.3,.6,.6,'rgba(255,255,255,.8)');
   const b=o.brow||0;if(b){const inn=e-q*8,outx=e+q*8,yi=-38+(b<0?-b*5.5:-1.5),yo=-38+(b>0?b*5:0);g.fillStyle=c;g.beginPath();g.moveTo(inn,-42);g.lineTo(outx,-42);g.lineTo(outx,yo+2.4);g.lineTo(inn,yi+2.4);g.closePath();g.fill();line([[inn,yi+2.4],[outx,yo+2.4]],k,1.1)}g.restore();
   if(o.blink){cut(blob(e,-31.5,6.9,6.9,8,.008,26),c,{sh:0,edge:0});g.strokeStyle='#174d22';g.lineWidth=1.2;g.lineCap='round';g.beginPath();g.arc(e,-33,4.8,.45,Math.PI-.45);g.stroke()}}
 oval(-1.6,-24.6,.6,.45,k);oval(1.6,-24.6,.6,.45,k);oval(-15.5,-18.4,3.3,2.7,'rgba(255,140,120,.72)');oval(15.5,-18.4,3.3,2.7,'rgba(255,140,120,.72)');
 const m=o.mouth||0;if(m>.05){cut(blob(0,-17.6+m*1.2,6.8+m*1.2,1.6+m*4.8,33,.01,26),'#7d2436',{sh:0,edge:0});oval(0,-16+m*3.2,4,1+m*1.7,'#f08a94')}
 else{const u=o.smile??1;g.strokeStyle='#174d22';g.lineWidth=1.9;g.lineCap='round';g.beginPath();g.moveTo(-8.5,-19-u);g.quadraticCurveTo(0,-19+u*6,8.5,-19-u);g.stroke()}})}
/* supper things in the near corners, clear of the food and the captions */
function supper(t){
 at(64,690,1,0,()=>{oval(4,4,52,9,'rgba(20,20,40,.25)');const J=new Path2D();J.moveTo(-34,-86);J.lineTo(-30,0);J.quadraticCurveTo(0,8,30,0);J.lineTo(34,-86);J.closePath();line([[34,-66],[66,-50],[31,-24]],'rgba(225,240,250,.75)',7);cut(J,'rgba(214,234,246,.55)',{sh:6,edge:3});g.save();g.clip(J);g.fillStyle='rgba(255,196,92,.92)';g.fillRect(-40,-62,80,80);oval(0,-62,40,6,'#ffd98a');for(const[a,b]of[[-12,-44],[13,-28]]){oval(a,b,12,12,'#ffe27a');oval(a,b,9,9,'#fff3b8');for(let i=0;i<6;i++)line([[a,b],[a+8*Math.cos(i*1.05),b+8*Math.sin(i*1.05)]],'#ffd257',1.3)}g.restore();oval(-22,-48,2.6,17,'rgba(255,255,255,.6)')});
 at(1214,708,.95,0,()=>{oval(0,4,62,9,'rgba(20,20,40,.25)');for(const[a,b,c]of[[-28,-34,'#c2334d'],[-8,-42,'#d8455c'],[14,-40,'#c2334d'],[32,-33,'#d8455c'],[2,-30,'#5b4bb0'],[-18,-28,'#5b4bb0'],[22,-28,'#7462c9']]){cut(blob(a,b,12,12,a+90,.015),c,{sh:3,edge:1.5});oval(a-4,b-4,2.6,2,'rgba(255,255,255,.55)')}const B=new Path2D();B.moveTo(-54,-28);B.quadraticCurveTo(-44,4,0,5);B.quadraticCurveTo(44,4,54,-28);B.closePath();cut(B,HC.warm,{sh:7,edge:3});line([[-46,-17],[0,-6],[46,-17]],'#ffe27a',3)})}

/* what is in front when there is no supper: a meadow, or the whole pond with its lily pads left to the film */
function ground(t,o){const D=o.day,wet=o.ground==='pond';const G=new Path2D();G.moveTo(-20,414);for(let i=0;i<=16;i++)G.lineTo(-20+i*83,412+Math.sin(i*1.7)*4);G.lineTo(1300,740);G.lineTo(-20,740);G.closePath();
 cut(G,wet?(D?'#4fa3d4':'#2b6796'):(D?'#6fbd5f':'#4a9a55'),{sh:16,edge:4});g.save();g.clip(G);
 if(wet){for(let i=0;i<34;i++){const x=hash(i+.21)*1300,y=432+hash(i+.63)*280,w=26+hash(i)*46;line([[x+Math.sin(t*1.4+i)*7,y],[x+w+Math.sin(t*1.4+i)*7,y]],D?'rgba(255,255,255,.32)':'rgba(190,225,250,.2)',4)}
  if(!D)for(const[x,c]of[[1120,'#ffd257'],[1190,'#fff3cd'],[420,'#f6a13e'],[180,'#ffd257']])for(let j=0;j<7;j++)oval(x+Math.sin(t*2+j)*5,436+j*14,24-j*2.6,3,c+'66')}
 else for(let i=0;i<120;i++){const x=hash(i+.15)*1300,y=424+hash(i+.55)*300,c=D?'rgba(40,110,50,.4)':'rgba(15,60,40,.42)';line([[x-4,y],[x-6,y-11]],c,2.6);line([[x+2,y],[x+6,y-10]],c,2.6)}
 if(!D){const N=g.createLinearGradient(0,0,W,0);N.addColorStop(0,'rgba(18,36,86,.04)');N.addColorStop(1,'rgba(18,36,86,.3)');g.fillStyle=N;g.fillRect(0,400,W,340)}
 g.restore();{const F=g.createLinearGradient(0,408,0,442);F.addColorStop(0,'rgba(20,40,60,.22)');F.addColorStop(1,'rgba(20,40,60,0)');g.fillStyle=F;g.fillRect(0,412,W,30)}
 if(!D){light(150,470,430,'#ffc766',.75,'soft-light');fireflies(t)}}

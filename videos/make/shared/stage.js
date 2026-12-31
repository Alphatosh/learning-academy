/* The paper cut-out stage every film shares: paper, characters, camera, captions, tags. A film sets window.SCENE={cam,scene}. */
const cv=document.getElementById('c'),g=cv.getContext('2d'),W=1280,H=720,E=TL.ev,C={};TL.cues.forEach(c=>C[c.id]=c);
const TH=window.THEME||{},FONT=TH.font||'"Comic Relief","Comic Neue",sans-serif',FW=TH.weight||'bold',INK=TH.ink||'#2b2140';   /* a film can set window.THEME before this file */
const hash=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const cl=x=>Math.max(0,Math.min(1,x)),ez=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
/* back: a little overshoot, like a hand putting paper down */
const bk=x=>{x=cl(x);const c=1.9;return 1+(c+1)*(x-1)**3+c*(x-1)**2};
const step=(t,a,d=.5)=>ez((t-a)/d),popk=(t,a,d=.35)=>t<a?0:bk((t-a)/d);
let boil=0;
/* paper grain, made once */
const grain=document.createElement('canvas');grain.width=W;grain.height=H;{const x=grain.getContext('2d'),d=x.createImageData(W,H);
 for(let i=0;i<W*H;i++){const r=hash(i*.731+3)*.5+hash((i%W>>1)+(i/W>>1)*977)*.5,v=255-r*15;d.data[i*4]=v;d.data[i*4+1]=v;d.data[i*4+2]=v;d.data[i*4+3]=255}x.putImageData(d,0,0);
 x.globalAlpha=.10;x.lineWidth=1;for(let i=0;i<900;i++){x.strokeStyle=i%2?'#7a5a30':'#fff';const a=hash(i)*W,b=hash(i+.5)*H,q=hash(i+.25)*6.3;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+9*Math.cos(q),b+9*Math.sin(q),a+16*Math.cos(q+.6),b+16*Math.sin(q+.6));x.stroke()}}
/* one cut-out: soft shadow, flat colour, pale cut edge */
function cut(path,fill,o={}){g.save();if(o.sh!==0){g.shadowColor='rgba(50,25,20,.38)';g.shadowBlur=o.sh||9;g.shadowOffsetX=2;g.shadowOffsetY=(o.sh||9)*.55}g.fillStyle=fill;g.fill(path);g.restore();
 if(o.edge!==0){g.save();g.clip(path);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=o.edge||3;g.stroke(path);g.restore()}}
function blob(cx,cy,rx,ry,seed=1,rough=.022,n=22){const p=new Path2D(),P=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,k=1+(hash(seed*31+i+boil*97)-.5)*2*rough;P.push([cx+rx*k*Math.cos(a),cy+ry*k*Math.sin(a)])}
 if(TH.smooth){const m=i=>[(P[i][0]+P[(i+1)%n][0])/2,(P[i][1]+P[(i+1)%n][1])/2];p.moveTo(...m(n-1));for(let i=0;i<n;i++)p.quadraticCurveTo(...P[i],...m(i))}   /* round, for close-ups */
 else P.forEach((q,i)=>p[i?'lineTo':'moveTo'](...q));p.closePath();return p}
function poly(pts,seed=1,j=1.6){const p=new Path2D();pts.forEach(([x,y],i)=>p[i?'lineTo':'moveTo'](x+(hash(seed*17+i+boil*53)-.5)*2*j,y+(hash(seed*19+i+.3+boil*53)-.5)*2*j));p.closePath();return p}
const rect=(x,y,w,h,s=1,j=2)=>poly([[x,y],[x+w*.5,y],[x+w,y],[x+w,y+h],[x+w*.5,y+h],[x,y+h]],s,j);
function text(s,x,y,size,fill=INK,o={}){g.save();g.translate(x,y);g.rotate(o.r||0);g.font=`${FW} ${size}px ${FONT}`;g.textAlign=o.al||'center';g.textBaseline='middle';g.fillStyle=fill;g.fillText(s,0,0);g.restore()}
function at(x,y,k,r,f){if(k<=0.01)return;g.save();g.translate(x,y);g.rotate(r||0);g.scale(k,k);f();g.restore()}

/* ---------- characters (the Academy's own Pip and Hoppy) ---------- */
function lids(x,y,r,blink,brow,col,flip){if(blink){cut(blob(x,y,r+.6,r+.6,8,.01),col,{sh:1,edge:0});g.strokeStyle=INK;g.lineWidth=r*.17;g.lineCap='round';g.beginPath();g.arc(x,y-r*.25,r*.72,.45,Math.PI-.45);g.stroke()}
 if(brow){g.strokeStyle=INK;g.lineWidth=1.9;g.lineCap='round';g.beginPath();const s=flip?-1:1;g.moveTo(x-r*.8,y-r-2.5+brow*s*2.2);g.lineTo(x+r*.8,y-r-2.5-brow*s*2.2);g.stroke()}}
function pip(x,y,s,o){at(x,y,s,o.r,()=>{g.translate(-40,-76);const c='#8a5ae0',d='#6c3fc4';
 cut(poly([[33,72],[30,80],[37,80]],2,.4),'#f2a30a',{sh:3,edge:1});cut(poly([[47,72],[44,80],[51,80]],3,.4),'#f2a30a',{sh:3,edge:1});
 cut(poly([[15,27],[21,8],[31,24]],4,.6),d,{sh:3,edge:1});cut(poly([[65,27],[59,8],[49,24]],5,.6),d,{sh:3,edge:1});
 cut(blob(40,48,27,28,6),c,{sh:5,edge:1.4});
 const w=o.wing||0;for(const q of[-1,1]){g.save();g.translate(40+q*24,42);g.rotate(q*(-.15-w));cut(blob(q*3,12,7,15,7+q),d,{sh:4,edge:1.2});g.restore()}
 cut(blob(40,57,16,16,9),'#e7dcff',{sh:2,edge:1});g.strokeStyle='#b9a2ee';g.lineWidth=1.5;for(const[a,b]of[[34,54],[46,54],[40,60],[34,66],[46,66]]){g.beginPath();g.arc(a,b,3,.3,2.8);g.stroke()}
 for(const e of[29,51]){cut(blob(e,34,11,11,e,.012),'#fffdf6',{sh:3,edge:0});g.fillStyle='#1d1f24';g.beginPath();g.arc(e+(o.lx||0)*4,35+(o.ly||0)*4,5,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(e+(o.lx||0)*4+1.6,33+(o.ly||0)*4,1.7,0,7);g.fill();lids(e,34,11,o.blink,o.brow,c,e>40)}
 const m=o.mouth||0;if(m>.05)cut(poly([[36.5,44],[43.5,44],[40,48+m*7]],12,.2),'#c9700a',{sh:2,edge:0});cut(poly([[35.5,41.5],[44.5,41.5],[40,48]],11,.3),'#ffb52e',{sh:2,edge:.8})})}
function hop(x,y,s,o){at(x,y,s,o.r,()=>{const c='#3fa34d',d='#2f8a3d';
 cut(blob(-17,-1,10,5,21),d,{sh:3,edge:1});cut(blob(17,-1,10,5,22),d,{sh:3,edge:1});
 cut(blob(-10,-31,9,9,24),c,{sh:3,edge:1});cut(blob(10,-31,9,9,25),c,{sh:3,edge:1});cut(blob(0,-15,22.5,16.5,23),c,{sh:4,edge:1.3});cut(blob(0,-9,13,7.5,26),'#b4e796',{sh:1.5,edge:.8});
 const a=o.arm||0;for(const q of[-1,1]){g.save();g.translate(q*18,-15);g.rotate(q*(.5-a*2.1));cut(blob(q*1,8,3.6,9.5,28+q),d,{sh:3,edge:.9});g.restore()}
 for(const e of[-10,10]){cut(blob(e,-31.5,6,6,e+40,.012),'#fffdf6',{sh:1.5,edge:0});g.fillStyle='#14261a';g.beginPath();g.arc(e+(o.lx||0)*2.6,-31+(o.ly||0)*2.6,2.9,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(e+(o.lx||0)*2.6+.9,-32+(o.ly||0)*2.6,.95,0,7);g.fill();lids(e,-31.5,6,o.blink,o.brow,c,e>0)}
 g.fillStyle='rgba(255,140,120,.75)';g.beginPath();g.arc(-15,-18,3.2,0,7);g.arc(15,-18,3.2,0,7);g.fill();
 const m=o.mouth||0;if(m>.05){cut(blob(0,-18.5,6.5,1.5+m*4.5,33),'#7d2436',{sh:0,edge:0});g.fillStyle='#f08a94';g.beginPath();g.ellipse(0,-17+m*2.4,3.6,1+m*1.4,0,0,7);g.fill()}
 else{g.strokeStyle='#174d22';g.lineWidth=2.2;g.lineCap='round';g.beginPath();const u=o.smile??1;g.moveTo(-8,-19-u);g.quadraticCurveTo(0,-19+u*6,8,-19-u);g.stroke()}})}

function frac(n,d,x,y,s,col=INK){g.save();g.translate(x,y);text(n,0,-s*.5,s,col);text(d,0,s*.58,s,col);g.fillStyle=col;g.fillRect(-s*.42,-s*.035,s*.84,s*.085);g.restore()}
function tag(n,d,x,y,k,col='#fffdf6',s=30){at(x,y,k,(hash(x)-.5)*.1,()=>{cut(rect(-s*.72,-s*1.18,s*1.44,s*2.4,x|0,1.5),col,{sh:7});frac(n,d,0,0,s)})}

/* ---------- acting ---------- */
const talk=(who,t)=>{const c=TL.cues.find(c=>c.who===who&&t>=c.a&&t<c.b);return c?cl((TL.amp[Math.floor(t*12+.01)]||0)*7):0};
const blink=(t,s)=>((t+s)%3.7)<.12;
const during=(t,a,b)=>t>=a&&t<b;
/* what is being said, on a paper strip; a long line is split into two so it never runs off the picture */
function captions(t){const c=TL.cues.find(c=>t>=c.a-.05&&t<c.b+.45);if(!c||c.nocap)return;g.font=`${FW} 32px ${FONT}`;let L=[c.text];
 if(g.measureText(c.text).width>1060){const w=c.text.split(' ');let best=1e9;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),m=Math.max(g.measureText(a).width,g.measureText(b).width)-(/[.!?]$/.test(a)?120:0);if(m<best){best=m;L=[a,b]}}}
 const w=Math.max(...L.map(l=>g.measureText(l).width))+110,x=(W-w)/2,h=18+L.length*40,y=698-h;
 cut(rect(x,y,w,h,c.a|0,1.5),TH.strip||'#fffdf6',{sh:9});TH.face?TH.face(c.who,x+36,y+h/2):cut(blob(x+30,y+h/2,17,17,2),c.who==='pip'?'#8a5ae0':'#3fa34d',{sh:3});L.forEach((l,i)=>text(l,x+w/2+20,y+31+i*40+(TH.dy||0),32,TH.stripInk||INK))}

/* camera: keys are [time, x, y, zoom]; it eases to each one in about half a second and never shows past the edge */
function camera(t,keys){let c=[640,360,1];for(const[a,x,y,z]of keys){const k=step(t,a,.55);c=[mix(c[0],x,k),mix(c[1],y,k),mix(c[2],z,k)]}
 const z=Math.max(1,c[2]);return[Math.min(W-640/z,Math.max(640/z,c[0])),Math.min(H-360/z,Math.max(360/z,c[1])),z]}
/* a wooden board to put things on, so nothing floats */
function board(x,y,w,h,k=1){if(k<=0)return;at(x+w/2,y+h/2,k,0,()=>{let p=rect(-w/2,-h/2,w,h,44,2.5);if(TH.smooth){p=new Path2D();p.roundRect(-w/2,-h/2,w,h,22)}cut(p,'#c98d55',{sh:14,edge:4});g.save();g.clip(p);g.strokeStyle='rgba(110,62,25,.22)';g.lineWidth=3;for(let i=1;i<Math.ceil(h/34);i++){const Y=-h/2+i*34;g.beginPath();g.moveTo(-w/2,Y);g.bezierCurveTo(-w/6,Y+9*(hash(i)-.5),w/6,Y-9*(hash(i+.4)-.5),w/2,Y+4*(hash(i+.7)-.5));g.stroke()}g.restore()})}
/* a paper sign with one or two lines */
function sign(lines,x,y,k,r=-.012,col='#fffdf6'){at(x,y,k,r,()=>{let w=0;for(const[s,z]of lines){g.font=`${FW} ${z}px ${FONT}`;w=Math.max(w,g.measureText(s).width)}const h=lines.reduce((a,l)=>a+l[1]*1.32,0)+34;cut(rect(-w/2-34,-h/2,w+68,h,x|0,3),col,{sh:14});let Y=-h/2+17;for(const[s,z,c]of lines){text(s,0,Y+z*.68,z,c);Y+=z*1.32}})}
function draw(t){boil=Math.floor(t*12/4)%3;const[cx,cy,z]=camera(t,window.SCENE.cam);g.save();g.translate(640,360);g.scale(z,z);g.translate(-cx,-cy);SCENE.scene(t);g.restore();
 SCENE.over&&SCENE.over(t);captions(t);g.save();g.globalCompositeOperation='multiply';g.drawImage(grain,0,0);g.restore()}
function start(){document.fonts.load(`${FW} 40px ${FONT}`).then(()=>{draw(+(location.hash.slice(1)||0));window.ready=1})}

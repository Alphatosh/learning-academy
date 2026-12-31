/* Small helps for acting, shared by the newer films. */
/* the characters move 12 times a second, like paper */
const beat=t=>Math.floor(t*12+1e-3)/12;
const PW=(q,m,o={})=>({mouth:m,lx:.8,ly:.2,blink:blink(q,0),r:Math.sin(q*2.1)*.015+(m>.1?Math.sin(q*9)*.012:0),tail:-1,flame:1,armL:.05,armR:.05,ear:0,...o});
const PH=(q,m,o={})=>({mouth:m,lx:-.7,ly:.3,blink:blink(q,1.6),r:Math.sin(q*2.6+1)*.02,arm:.1,...o});
/* a hop: how high, and the squash that goes with it */
const hopOf=(q,a,v,h)=>{const j=Math.abs(Math.sin((q-a)*v));return[j*h,j<.25?.09*(1-j*4):-.05*j]};
const frog=(x,y,s,o,jump=0)=>{oval(x,y+3,34*s/1.25,8,'rgba(20,20,40,.25)');hoppy(x,y-jump,s,o)};
/* an arrow made of paper, from one point to another */
function arrow(x0,y0,x1,y1,w,col,k=1){if(k<=.02)return;const L=Math.hypot(x1-x0,y1-y0)*k,h=w*1.15;g.save();g.translate(x0,y0);g.rotate(Math.atan2(y1-y0,x1-x0));const p=new Path2D();p.moveTo(0,-w/2);p.lineTo(L-h,-w/2);p.lineTo(L-h,-w);p.lineTo(L,0);p.lineTo(L-h,w);p.lineTo(L-h,w/2);p.lineTo(0,w/2);p.closePath();cut(p,col,{sh:7,edge:3});g.restore()}
/* a red ring drawn round something */
function ring(x,y,rx,ry,k,col='#c8401f'){if(k<=0)return;g.save();g.strokeStyle=col;g.lineWidth=7;g.lineCap='round';g.beginPath();g.ellipse(x,y,rx,ry,-.08,-1.4,-1.4+k*6.4);g.stroke();g.restore()}
const disc=(x,y,n,k,col='#fffdf6',s=28)=>at(x,y,k,(hash(n)-.5)*.14,()=>{cut(blob(0,0,s*.76,s*.74,n+110,.02),col,{sh:6});text(String(n),0,2.5,s)});
const RED='#c8401f',SUN='#ffe27a';
const HEAD=(s,y,x=640,k)=>sign([[s,56,'#fff']],x,y,k,-.015,RED);

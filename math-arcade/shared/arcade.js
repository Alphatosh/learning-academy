/* Math Arcade shared engine: saved progress, celebrations, question generators and teaching drawings.
   Every page in the arcade loads this file, so stars, Turbo Tokens and practice tips follow the player.
   Kid profiles: load ../shared/profiles.js (repo root) first. Each player's saves then live under their own
   keys (arcade-p1.stars, arcade-p2.stars ...). Old saves from before profiles move into the first player. */
window.Arcade=(()=>{
const PR=window.Profiles;if(PR)PR.adopt('arcade-');
const P=()=>PR?PR.prefix('arcade-'):'arcade-';
const get=(k,d)=>{try{const v=localStorage.getItem(P()+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const set=(k,v)=>{try{localStorage.setItem(P()+k,JSON.stringify(v))}catch(e){}};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const fmt=v=>v<0?'−'+(-v):String(v);
const paren=v=>v<0?'('+fmt(v)+')':fmt(v);
const ord=n=>n+(n===1?'st':n===2?'nd':n===3?'rd':'th');
const MINUS='−';

function paintStars(){const s=get('stars',0);document.querySelectorAll('[data-stars]').forEach(e=>e.textContent=s)}
function addStars(n){set('stars',get('stars',0)+n);paintStars();
  document.querySelectorAll('.badge').forEach(b=>{b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')})}
function confetti(){if(reduce)return;const cols=['#ffcf3d','#e8412c','#55a447','#1f6fc0','#8a5ae0'];
  for(let i=0;i<32;i++){const d=document.createElement('i');d.className='cf';d.style.left=(28+Math.random()*44)+'%';d.style.background=cols[i%5];
    d.style.setProperty('--dx',(Math.random()*420-210)+'px');d.style.setProperty('--r',(Math.random()*720-360)+'deg');d.style.animationDelay=(Math.random()*.15)+'s';
    document.body.appendChild(d);setTimeout(()=>d.remove(),1700)}}
function shake(el){el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')}
function miss(c){const m=get('miss',{});m[c]=(m[c]||0)+1;set('miss',m)}
function trained(c){const m=get('miss',{});delete m[c];set('miss',m);const t=get('tokens',{});t[c]=(t[c]||0)+1;set('tokens',t)}
function tokens(){return get('tokens',{})}
function useToken(cs){const t=get('tokens',{}),c=cs.find(x=>t[x]>0);if(!c)return null;t[c]--;set('tokens',t);return c}
/* skills only in the Lab (cup 'lab') have no Arena bay, so they're never the coach's pick */
function weakest(){const e=Object.entries(get('miss',{})).filter(([c])=>!CONCEPTS[c]||CONCEPTS[c].cup!=='lab').sort((a,b)=>b[1]-a[1])[0];return e&&e[1]>0?e[0]:null}

const CONCEPTS={
 'count-on':{name:'Counting on',skill:'Adding up to 10',cup:'rookie'},
 'count-back':{name:'Counting back',skill:'Taking away up to 10',cup:'rookie'},
 'make-ten':{name:'Make a ten',skill:'Adding and taking away up to 20',cup:'rookie'},
 'negatives':{name:'Below zero',skill:'Hopping past zero',cup:'rookie'},
 'place-value':{name:'Tens and ones',skill:'Adding and subtracting up to 100',cup:'pro'},
 'times':{name:'Times as rows',skill:'Multiplication facts',cup:'pro'},
 'share':{name:'Fair sharing',skill:'Division facts',cup:'pro'},
 'integers':{name:'Positive and negative',skill:'Adding and subtracting integers',cup:'pro'},
 'order':{name:'Which step first?',skill:'Order of operations',cup:'pro'},
 /* cup 'lab': only in the Hands-on Lab so far (no Arena bay or race yet) */
 'fractions':{name:'Fractions',skill:'Fractions',cup:'lab'},
 'equals':{name:'Equals and missing numbers',skill:'Missing numbers',cup:'lab'}};
const OF={add5:'count-on',add10:'count-on',sub10:'count-back',add20:'make-ten',sub20:'make-ten',negR:'negatives',
  add100:'place-value',sub100:'place-value',mul:'times',div:'share',int:'integers',order:'order'};
const conceptOf=spec=>OF[spec.split(':')[0]];
const SPEC={'count-on':['add10'],'count-back':['sub10'],'make-ten':['add20','sub20'],'negatives':['negR'],
  'place-value':['add100','sub100'],'times':['mul:2..10'],'share':['div:2..10'],'integers':['int'],'order':['order']};
const specFor=c=>pick(SPEC[c]);
function tables(arg){if(!arg)return[2,3,4,5,6,7,8,9,10];if(arg.includes('..')){const[a,b]=arg.split('..').map(Number);return Array.from({length:b-a+1},(_,i)=>a+i)}return arg.split(',').map(Number)}

function gen(spec){const[k,arg]=spec.split(':');let a,b,op='+';
 switch(k){
  case'add5':a=rnd(0,4);b=rnd(1,5-a);break;
  case'add10':a=rnd(1,9);b=rnd(1,10-a);break;
  case'sub10':a=rnd(2,10);b=rnd(1,a);op='-';break;
  case'add20':a=rnd(4,9);b=rnd(11-a,9);break;
  case'sub20':a=rnd(11,18);b=rnd(a-9,9);op='-';break;
  case'add100':a=rnd(12,78);b=rnd(11,99-a);break;
  case'sub100':a=rnd(30,99);b=rnd(11,a-10);op='-';break;
  case'negR':a=rnd(-5,5);b=rnd(1,5);op=pick(['+','-']);if(a>=0){op='-';b=rnd(a+1,Math.min(10,a+5))}break;
  case'mul':{a=pick(tables(arg));b=rnd(2,10);if(Math.random()<.5)[a,b]=[b,a];return{t:`${a} × ${b}`,ans:a*b,c:'times',a,b,alt:a*b+(Math.random()<.5?a:-a)}}
  case'div':{const d=pick(tables(arg)),q=rnd(2,10);return{t:`${d*q} ÷ ${d}`,ans:q,c:'share',total:d*q,d,q,alt:d}}
  case'int':{a=rnd(-15,15);b=rnd(1,10)*(Math.random()<.5?-1:1);op=pick(['+','-']);if(a>=0&&b>0)b=-b;
    const ans=op==='+'?a+b:a-b;return{t:`${fmt(a)} ${op==='+'?'+':MINUS} ${paren(b)}`,ans,c:'integers',a,b,op,alt:op==='+'?a-b:a+b}}
  case'order':{const t=rnd(0,2);let c,ans,txt,steps,trap;
    if(t===0){a=rnd(1,10);b=rnd(2,6);c=rnd(2,6);ans=a+b*c;txt=`${a} + ${b} × ${c}`;trap=(a+b)*c;steps=`Multiply first: ${b} × ${c} = ${b*c}. Then add: ${a} + ${b*c} = ${ans}.`}
    else if(t===1){a=rnd(2,9);b=rnd(2,6);c=rnd(1,Math.min(9,a*b-1));ans=a*b-c;txt=`${a} × ${b} ${MINUS} ${c}`;trap=a*(b-c);steps=`Multiply first: ${a} × ${b} = ${a*b}. Then subtract: ${a*b} ${MINUS} ${c} = ${ans}.`}
    else{a=rnd(1,8);b=rnd(1,8);c=rnd(2,5);ans=(a+b)*c;txt=`(${a} + ${b}) × ${c}`;trap=a+b*c;steps=`Brackets first: ${a} + ${b} = ${a+b}. Then multiply: ${a+b} × ${c} = ${ans}.`}
    return{t:txt,ans,c:'order',steps,alt:trap}}
 }
 const ans=op==='+'?a+b:a-b;
 return{t:`${fmt(a)} ${op==='+'?'+':MINUS} ${b}`,ans,c:OF[k],a,b,op,alt:op==='+'?a-b:a+b};
}

function choices(q,n=4){const s=new Set([q.ans]);const signed=q.c==='negatives'||q.c==='integers';
 const big=q.c==='place-value'?[q.ans+10,q.ans-10]:[];
 const pool=shuffle([q.alt,...big,q.ans+1,q.ans-1,q.ans+2,q.ans-2,signed?-q.ans:q.ans+3]);
 for(const v of pool){if(s.size>=n)break;if(v===undefined||Number.isNaN(v))continue;if(!signed&&v<0)continue;s.add(v)}
 let g=3;while(s.size<n){const v=q.ans+g*(s.size%2?1:-1);if(signed||v>=0)s.add(v);g++}
 return shuffle([...s])}

function explain(q){const{a,b,ans}=q;
 switch(q.c){
  case'count-on':return b===0?`${a} + 0 stays ${a}.`:`Start at ${a}. Count on ${b}: ${Array.from({length:b},(_,i)=>a+i+1).join(', ')}. So ${a} + ${b} = ${ans}.`;
  case'count-back':return`Start at ${a}. Count back ${b}: ${Array.from({length:b},(_,i)=>a-i-1).join(', ')}. So ${a} ${MINUS} ${b} = ${ans}.`;
  case'make-ten':if(q.op==='+'){const need=10-a;return`${a} needs ${need} more to make 10. Split ${b} into ${need} and ${b-need}. Then 10 + ${b-need} = ${ans}.`}
    {const over=a-10;return`First take away ${over} to get down to 10. That leaves ${b-over} more to take away: 10 ${MINUS} ${b-over} = ${ans}.`}
  case'negatives':return`Start at ${fmt(a)} and hop ${b} to the ${q.op==='+'?'right':'left'}. You land on ${fmt(ans)}.`;
  case'place-value':{const ta=Math.floor(a/10)*10,oa=a%10,tb=Math.floor(b/10)*10,ob=b%10;
    if(q.op==='+')return`Tens: ${ta} + ${tb} = ${ta+tb}. Ones: ${oa} + ${ob} = ${oa+ob}. Put them together: ${ta+tb} + ${oa+ob} = ${ans}.`;
    return`Take away the tens first: ${a} ${MINUS} ${tb} = ${a-tb}. Then the ones: ${a-tb} ${MINUS} ${ob} = ${ans}.`}
  case'times':return`${a} rows of ${b}. Count by ${b}s: ${Array.from({length:a},(_,i)=>(i+1)*b).join(', ')}. So ${a} × ${b} = ${ans}.`;
  case'share':return`Share ${q.total} into ${q.d} equal groups. Each group gets ${q.q}. Check: ${q.d} × ${q.q} = ${q.total}.`;
  case'integers':if(q.op==='-'&&b<0)return`Taking away a negative is the same as adding: ${fmt(a)} ${MINUS} ${paren(b)} = ${fmt(a)} + ${-b} = ${fmt(ans)}.`;
    if(q.op==='+'&&b<0)return`Adding a negative moves left. Start at ${fmt(a)} and move ${-b} left to ${fmt(ans)}.`;
    return q.op==='+'?`Adding moves right. Start at ${fmt(a)} and move ${b} right to ${fmt(ans)}.`:`Subtracting moves left. Start at ${fmt(a)} and move ${b} left to ${fmt(ans)}.`;
  case'order':return q.steps;
 }return''}

function nline(s,d){const e=s+d;let lo=Math.min(0,s,e),hi=Math.max(s,e,lo+10);if(hi-lo>24){lo=Math.min(s,e)-2;hi=Math.max(s,e)+2}
 const W=640,H=124,pad=26,n=hi-lo,sx=v=>pad+(v-lo)*(W-2*pad)/n,Y=84,every=n>20?5:n>12?2:1;
 let g=`<line x1="${pad}" y1="${Y}" x2="${W-pad}" y2="${Y}" class="nl"/>`;
 for(let v=lo;v<=hi;v++){g+=`<line x1="${sx(v)}" y1="${Y-6}" x2="${sx(v)}" y2="${Y+6}" class="nl"/>`;
   if(v%every===0||v===s||v===e)g+=`<text x="${sx(v)}" y="${Y+28}" class="nt${v===0?' z':''}" text-anchor="middle">${fmt(v)}</text>`}
 const steps=Math.abs(d),dir=Math.sign(d);
 if(steps<=10){for(let i=0;i<steps;i++){const a=sx(s+i*dir),b=sx(s+(i+1)*dir),m=(a+b)/2;g+=`<path class="hop" d="M${a} ${Y-5} Q${m} ${Y-46} ${b} ${Y-5}"/>`}}
 else{const a=sx(s),b=sx(e),m=(a+b)/2;g+=`<path class="hop" d="M${a} ${Y-5} Q${m} ${Y-78} ${b} ${Y-5}"/><text x="${m}" y="${Y-50}" class="nt" text-anchor="middle">${d>0?'+':MINUS}${steps}</text>`}
 g+=`<circle cx="${sx(s)}" cy="${Y}" r="7" class="st"/><circle cx="${sx(e)}" cy="${Y}" r="8" class="en"/>`;
 return`<svg viewBox="0 0 ${W} ${H}" class="vis" role="img" aria-label="Number line from ${fmt(s)} to ${fmt(e)}">${g}</svg>`}
function frames(q){const tot=q.op==='+'?q.a+q.b:q.a;let g='';
 for(let i=0;i<20;i++){const f=Math.floor(i/10),j=i%10,x=10+f*300+(j%5)*54,y=10+Math.floor(j/5)*54;
   g+=`<rect x="${x}" y="${y}" width="50" height="50" rx="8" class="cell"/>`;
   if(i<tot){const cls=q.op==='+'?(i<q.a?'da':'db'):(i>=q.a-q.b?'dg':'da');g+=`<circle cx="${x+25}" cy="${y+25}" r="17" class="${cls}"/>`}}
 return`<svg viewBox="0 0 592 124" class="vis" role="img" aria-label="Two ten frames">${g}</svg>`}
function blocks(n,cls,x0){const t=Math.floor(n/10),o=n%10;let s='';
 for(let i=0;i<t;i++)s+=`<rect x="${x0+i*16}" y="12" width="12" height="100" rx="2" class="${cls}"/>`;
 for(let i=0;i<o;i++)s+=`<rect x="${x0+t*16+6+(i%2)*16}" y="${100-Math.floor(i/2)*16}" width="12" height="12" rx="2" class="${cls}"/>`;
 return[s,x0+t*16+(o?44:6)]}
function tens(q){let[s1,x]=blocks(q.a,'rod',8);if(q.op==='+'){s1+=`<text x="${x+6}" y="74" class="opt">+</text>`;const[s2,x2]=blocks(q.b,'rod2',x+36);s1+=s2;x=x2}
 return`<svg viewBox="0 0 ${Math.max(x+8,200)} 122" class="vis" style="max-width:${Math.max(x+8,200)*1.1}px" role="img" aria-label="Tens rods and ones cubes">${s1}</svg>`}
function visual(q){let v='';
 if(q.c==='count-on'||q.c==='negatives')v=nline(q.a,q.op==='+'?q.b:-q.b);
 else if(q.c==='count-back')v=nline(q.a,-q.b);
 else if(q.c==='integers')v=nline(q.a,q.op==='+'?q.b:-q.b);
 else if(q.c==='make-ten')v=frames(q);
 else if(q.c==='place-value')v=tens(q);
 else if(q.c==='times')v=`<div class="arr" style="grid-template-columns:repeat(${q.b},18px)" role="img" aria-label="${q.a} rows of ${q.b}">${'<i></i>'.repeat(q.a*q.b)}</div>`;
 else if(q.c==='share')v=`<div class="groups" role="img" aria-label="${q.d} groups of ${q.q}">${`<span class="grp">${'<i></i>'.repeat(q.q)}</span>`.repeat(q.d)}</div>`;
 return`<div class="visbox">${v}<p class="explain">${explain(q)}</p></div>`}

const STAR='<svg viewBox="0 0 50 50" aria-hidden="true"><path fill="#fff7d1" stroke="#c98f00" stroke-width="2" d="M25 4l6.2 13.4 14.6 1.6-10.9 9.9 3 14.4L25 36l-12.9 7.3 3-14.4L4.2 19l14.6-1.6z"/></svg>';
document.addEventListener('DOMContentLoaded',()=>{document.querySelectorAll('.badge[data-star]').forEach(b=>b.insertAdjacentHTML('afterbegin',STAR));paintStars()});
return{get,set,rnd,pick,shuffle,fmt,ord,addStars,paintStars,confetti,shake,miss,trained,tokens,useToken,weakest,CONCEPTS,conceptOf,specFor,gen,choices,explain,visual,reduce};
})();

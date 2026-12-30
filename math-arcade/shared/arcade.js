/* Math Arcade shared engine: saved progress, celebrations, question generators and teaching drawings.
   Every page in the arcade loads this file, so stars, Turbo Tokens and practice tips follow the player.
   Kid profiles: load ../shared/profiles.js (repo root) first. Each player's saves then live under their own
   keys (arcade-p1.stars, arcade-p2.stars ...). Old saves from before profiles move into the first player. */
window.Arcade=(()=>{
const PR=window.Profiles;if(PR)PR.adopt('arcade-');
const P=()=>PR?PR.prefix('arcade-'):'arcade-';
const get=(k,d)=>{try{const v=localStorage.getItem(P()+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const set=(k,v)=>{let old=null;try{old=localStorage.getItem(P()+k);localStorage.setItem(P()+k,JSON.stringify(v))}catch(e){}try{if(PR&&PR.played)PR.played('arcade-',k,v,old)}catch(e){}};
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
/* trained(c) also remembers the skill was learned, which opens that skill's race even before the races in front of it */
function trained(c){const m=get('miss',{});delete m[c];set('miss',m);const t=get('tokens',{});t[c]=(t[c]||0)+1;set('tokens',t);
  const l=get('learned',{});if(!l[c]){l[c]=1;set('learned',l)}}
function learned(c){return!!get('learned',{})[c]}
function tokens(){return get('tokens',{})}
function useToken(cs){const t=get('tokens',{}),c=cs.find(x=>t[x]>0);if(!c)return null;t[c]--;set('tokens',t);return c}
/* a skill only in the Lab (cup 'lab') would have no Arena bay, so it's never the coach's pick (money, from the Coin Shop Lab).
   Nor is a skill that isn't one of the CONCEPTS below: the Shape Lab (shape.*) and the Graph Lab (data.*) save their misses here too, and each has its own pick. */
function weakest(){const e=Object.entries(get('miss',{})).filter(([c])=>CONCEPTS[c]&&CONCEPTS[c].cup!=='lab').sort((a,b)=>b[1]-a[1])[0];return e&&e[1]>0?e[0]:null}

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
 /* these two started in the Hands-on Lab (Balance and Fraction Bars) and got a race and an Arena bay in Dec 2026.
    A new skill that lives only in the Lab gets cup:'lab': a star but no Turbo Token, no bay and no "Race with it". */
 'equals':{name:'Equals and missing numbers',skill:'Finding what makes both sides equal',cup:'rookie'},
 'fractions':{name:'Fractions',skill:'Comparing and equal fractions',cup:'pro'},
 /* the Coin Shop Lab (Dec 2026) lives only in the Lab for now: a star for each lesson, but no race, bay or Turbo Token */
 'money':{name:'Money',skill:'Counting Canadian coins and making change',cup:'lab'}};
const OF={add5:'count-on',add10:'count-on',sub10:'count-back',add20:'make-ten',sub20:'make-ten',negR:'negatives',
  add100:'place-value',sub100:'place-value',mul:'times',div:'share',int:'integers',order:'order',
  miss:'equals',frcmp:'fractions',freq:'fractions',frnear:'fractions'};
const conceptOf=spec=>OF[spec.split(':')[0]];
const SPEC={'count-on':['add10'],'count-back':['sub10'],'make-ten':['add20','sub20'],'negatives':['negR'],
  'place-value':['add100','sub100'],'times':['mul:2..10'],'share':['div:2..10'],'integers':['int'],'order':['order'],
  'equals':['miss'],'fractions':['frcmp','freq','frnear']};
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
  /* missing number up to 20: 8 + ? = 13, ? + 6 = 14 or 15 = 9 + ?. Written as the whole question, so there's no " = ?" after it */
  case'miss':{a=rnd(2,10);const c=rnd(a+1,Math.min(20,a+10));b=c-a;const form=rnd(0,2);
    const t=form===0?`${a} + ? = ${c}`:form===1?`? + ${a} = ${c}`:`${c} = ${a} + ?`;
    return{t,whole:true,ans:b,c:'equals',a,b,total:c,form,alt:c}}
  /* which is bigger? (the same words as the Lab, with a curly ’) same bottom (3⁄8, 5⁄8), same top (2⁄3, 2⁄5) or equal (1⁄2, 2⁄4). Answer 0 = first, 1 = second, 2 = same */
  case'frcmp':{const kind=pick(['bottom','bottom','top','top','same']);let n1,d1,n2,d2;
    if(kind==='bottom'){d1=d2=rnd(3,10);n1=rnd(1,d1-1);do n2=rnd(1,d2-1);while(n2===n1)}
    else if(kind==='top'){n1=n2=rnd(1,3);d1=rnd(n1+1,8);do d2=rnd(n2+1,10);while(d2===d1)}
    else{d1=pick([2,3,4,5]);n1=rnd(1,d1-1);const k=rnd(2,Math.floor(10/d1));n2=n1*k;d2=d1*k}
    if(Math.random()<.5)[n1,d1,n2,d2]=[n2,d2,n1,d1];
    const v=n1*d2-n2*d1,ans=v>0?0:v<0?1:2;
    return{t:`${n1}⁄${d1} or ${n2}⁄${d2}`,whole:true,lead:'Which is bigger?',ans,c:'fractions',kind:'cmp',sub:kind,n1,d1,n2,d2,
      opts:[{v:0,t:`${n1}⁄${d1}`},{v:1,t:`${n2}⁄${d2}`},{v:2,t:'They’re the same'}]}}
  /* which is closer to 1? (after Fractions on a number line, PR #51) three fractions less than 1, so a wrong tap in the Arena still
     leaves two to choose from (the Lab's "closer to 0 or 1?" has only two). Every choice is a different amount, so exactly one is closest.
     gap: each is the same 1, 2 or 3 parts short of 1 (2⁄3, 4⁄5, 7⁄8): the smallest parts leave the smallest gap. With 2 or 3 parts short, only
       fractions in lowest terms (3⁄5, 5⁄7, not 3⁄6, which is ½ in disguise).
     bottom: the same bottom (2⁄8, 5⁄8, 7⁄8): the fewest parts missing.
     half: only one is more than ½ (the line's middle), and a fraction less than ½ has a bigger top (4⁄9, 3⁄7 or 2⁄3), so "the biggest top
       number wins" doesn't work. Answer = its place */
  case'frnear':{const sub=pick(['gap','gap','bottom','half','half']),diff=(a,b)=>a[0]*b[1]!==b[0]*a[1],gcd=(a,b)=>b?gcd(b,a%b):a;let fr,g=0;
    if(sub==='gap'){g=Math.random()<.5?1:rnd(2,3);fr=shuffle(Array.from({length:10-g},(_,i)=>i+g+1).filter(d=>gcd(d-g,d)===1)).slice(0,3).map(d=>[d-g,d])}
    else if(sub==='bottom'){const d=rnd(5,10);fr=shuffle(Array.from({length:d-1},(_,i)=>i+1)).slice(0,3).map(n=>[n,d])}
    else{/* every fraction less than ½ with up to 10 parts (its top is at most 4), so the one more than ½ has a top of 2 or 3 */
      const lows=[];for(let d=3;d<=10;d++)for(let n=1;2*n<d;n++)lows.push([n,d]);
      const c=pick([[2,3],[3,4],[3,5]]),a=pick(lows.filter(f=>f[0]>c[0]));let b;do b=pick(lows);while(!diff(a,b));fr=shuffle([a,b,c])}
    const val=f=>f[0]/f[1],ans=fr.reduce((k,f,i)=>val(f)>val(fr[k])?i:k,0),T=fr.map(([n,d])=>`${n}⁄${d}`);
    return{t:`${T[0]}, ${T[1]} or ${T[2]}`,whole:true,lead:'Which is closer to 1?',ans,c:'fractions',kind:'near',sub,g,fr,
      opts:T.map((t,v)=>({v,t}))}}
  /* equal fractions: 1⁄2 = ?⁄8 (missing top) or 2⁄3 = 4⁄? (missing bottom), sometimes the other way round (4⁄8 = ?⁄2) */
  case'freq':{const d=pick([2,2,3,3,4,4,5]),n=rnd(1,d-1),k=rnd(2,Math.max(2,Math.floor(10/d))),N=n*k,D=d*k;
    const down=Math.random()<.3,top=Math.random()<.65;
    const[pn,pd,qn,qd]=down?[N,D,n,d]:[n,d,N,D];
    const t=top?`${pn}⁄${pd} = ?⁄${qd}`:`${pn}⁄${pd} = ${qn}⁄?`,ans=top?qn:qd;
    /* the usual slip: adding the same to top and bottom (1⁄2 = 7⁄8) */
    const alt=top?pn+(qd-pd):pd+(qn-pn);
    return{t,whole:true,ans,c:'fractions',kind:'eq',top,down,pn,pd,qn,qd,k,alt:alt>0&&alt!==ans?alt:ans+k}}
 }
 const ans=op==='+'?a+b:a-b;
 return{t:`${fmt(a)} ${op==='+'?'+':MINUS} ${b}`,ans,c:OF[k],a,b,op,alt:op==='+'?a-b:a+b};
}

function choices(q,n=4){if(q.opts)return q.opts.map(o=>o.v);const s=new Set([q.ans]);
 /* a fraction's top or bottom is at least 1, and a missing bottom is bigger than its top (no 3⁄0 or 6⁄8 = 3⁄2) */
 const fit=v=>q.kind!=='eq'||(v>=1&&(q.top||v>q.qn));const signed=q.c==='negatives'||q.c==='integers';
 const big=q.c==='place-value'?[q.ans+10,q.ans-10]:[];
 const pool=shuffle([q.alt,...big,q.ans+1,q.ans-1,q.ans+2,q.ans-2,signed?-q.ans:q.ans+3]);
 for(const v of pool){if(s.size>=n)break;if(v===undefined||Number.isNaN(v))continue;if(!signed&&v<0)continue;if(!fit(v))continue;s.add(v)}
 let g=3;while(s.size<n){const v=q.ans+g*(s.size%2?1:-1);if((signed||v>=0)&&fit(v))s.add(v);g++}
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
  case'equals':{const c=q.total,cnt=Array.from({length:b},(_,i)=>a+i+1).join(', ');
    return`Count on from ${a} to ${c}: ${cnt}. That's ${b}. Or take away: ${c} ${MINUS} ${a} = ${b}. So ${said(q)}.`}
  case'fractions':if(q.kind==='near'){const{fr,g,ans}=q,T=fr.map(([n,d])=>`${n}⁄${d}`),best=T[ans],others=T.filter((t,i)=>i!==ans);
      if(q.sub==='gap')return`Each one is ${g} part${g>1?'s':''} short of 1. A bar cut into ${fr[ans][1]} parts has the smallest parts, so its gap is the smallest. ${best} is closest to 1.`;
      if(q.sub==='bottom'){const d=fr[0][1],by=fr.map((f,i)=>i).sort((x,y)=>fr[y][0]-fr[x][0]),short=i=>{const m=d-fr[i][0];return`${m} part${m>1?'s':''} short`};
        return`All three are cut into ${d} parts. ${T[by[0]]} is ${short(by[0])} of 1, ${T[by[1]]} is ${short(by[1])} and ${T[by[2]]} is ${short(by[2])}. ${best} has the fewest parts missing, so it's closest to 1.`}
      const[n,d]=fr[ans];return`½ is the middle of the line from 0 to 1. ${best} is more than half (${n} is more than half of ${d}), and ${others[0]} and ${others[1]} are less than half. So ${best} is past the middle, closest to 1.`}
    if(q.kind==='eq'){const{pn,pd,qn,qd,k}=q;
      return q.down?`${pd} parts is ${k} times as many as ${qd}, so put every ${k} parts together: the top is ${pn} ÷ ${k} = ${qn} and the bottom is ${pd} ÷ ${k} = ${qd}. So ${pn}⁄${pd} = ${qn}⁄${qd}.`
        :`Cut every part into ${k}. The top is ${pn} × ${k} = ${qn} and the bottom is ${pd} × ${k} = ${qd}. So ${pn}⁄${pd} = ${qn}⁄${qd}.`}
    {const{n1,d1,n2,d2}=q,big=q.ans===0?`${n1}⁄${d1}`:`${n2}⁄${d2}`,small=q.ans===0?`${n2}⁄${d2}`:`${n1}⁄${d1}`;
     if(q.ans===2)return`Line the bars up: ${n1}⁄${d1} and ${n2}⁄${d2} end in the same place. They're the same amount.`;
     if(q.sub==='bottom')return`Both bars are cut into ${d1} equal parts. ${Math.max(n1,n2)} parts are more than ${Math.min(n1,n2)} part${Math.min(n1,n2)>1?'s':''}, so ${big} is bigger.`;
     return`Both have ${n1} part${n1>1?'s':''} coloured. A bar cut into ${Math.min(d1,d2)} parts has bigger parts than one cut into ${Math.max(d1,d2)}, so ${big} is bigger than ${small}.`}
 }return''}
/* the question as text: "8 + 3 = ?", or the whole question when it already has its ? in it ("8 + ? = 13") */
function question(q){return q.whole?q.t:`${q.t} = ?`}
/* the question with its answer: "8 + 3 = 11", "8 + 5 = 13", "5⁄8 is bigger", "1⁄2 = 2⁄4" */
function said(q){if(q.kind==='near')return`${q.opts[q.ans].t} is closest to 1`;
  if(q.opts)return q.ans===2?`${q.opts[0].t} = ${q.opts[1].t}`:`${q.opts[q.ans].t} is bigger than ${q.opts[1-q.ans].t}`;
  return q.whole?q.t.replace('?',fmt(q.ans)):`${q.t} = ${fmt(q.ans)}`}
/* bar labels for screen readers: "3 eighths" */
const PART=['','whole','half','third','quarter','fifth','sixth','seventh','eighth','ninth','tenth'];
function fracWords(n,d){if(n==='?')return`how many ${d===2?'halves':PART[d]+'s'}`;if(d==='?')return`${n} of what size parts`;
  return`${n} ${n===1?PART[d]:d===2?'halves':PART[d]+'s'}`}
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
/* text to show: fractions written 3⁄8 become stacked fractions (the same markup as LabTools.frac), and the ? swapped for the answer box when box is given (the Pro keypad) */
const fracs=h=>h.replace(/(\d+|\?)⁄(\d+|\?)/g,(m,n,d)=>`<span class=fr><sup>${n}</sup><span class=fs>⁄</span><sub>${d}</sub></span>`);
function html(t,box){return fracs(esc(t)).replace('?',box==null?'?':`<span class="ansbox">${box}</span>`)}
/* the question on screen: a small lead line if it has one ("Which is bigger?"), then the question.
   box: what goes in the answer box (Pro keypad); left out, the ? stays a plain ? */
function prompt(q,box){return(q.lead?`<span class="qlead">${esc(q.lead)}</span>`:'')+html(question(q),q.opts?null:box)}
/* what goes on the answer buttons: [{v, html, wide}] */
function options(q,n=4){return q.opts?q.opts.map(o=>({v:o.v,html:html(o.t),wide:o.t.length>6})):choices(q,n).map(v=>({v,html:fmt(v)}))}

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
/* a level balance: a + ? on one side, the total on the other (the box shows its number once open) */
function scalePic(q,open){const W=420,H=150,box=(x,w,txt,cls)=>`<rect x="${x}" y="40" width="${w}" height="44" rx="8" class="${cls}"/><text x="${x+w/2}" y="71" class="opt" text-anchor="middle">${txt}</text>`;
 const two=q.form===1?[['?','mbox'],[q.a,'wt']]:[[q.a,'wt'],['?','mbox']],one=[[q.total,'wt']];
 const L=q.form===2?one:two,R=q.form===2?two:one;
 const pan=(items,cx)=>{const w=54,gap=8,tw=items.length*w+(items.length-1)*gap;return items.map(([v,c],i)=>box(cx-tw/2+i*(w+gap),w,v==='?'?(open?q.b:'?'):v,c)).join('')};
 const g=`<path d="M${W/2} 94 L${W/2-26} 146 H${W/2+26} Z" class="wt"/><line x1="40" y1="90" x2="${W-40}" y2="90" class="beam"/>
  ${pan(L,105)}${pan(R,W-105)}<text x="${W/2}" y="74" class="opt" text-anchor="middle">=</text>`;
 return`<svg viewBox="0 0 ${W} ${H}" class="vis" style="max-width:460px" role="img" aria-label="A level balance: ${esc(open?said(q):question(q))}">${g}</svg>`}
/* fraction bars of the same length, one under the other: [[n,d],…]; a dashed line shows where each colour ends */
function barsPic(bars){const W=440,pad=16,bw=W-2*pad-70,bh=40,H=12+bars.length*(bh+18);let g='';
 bars.forEach(([n,d],k)=>{const y=12+k*(bh+18);for(let i=0;i<d;i++)g+=`<rect x="${pad+i*bw/d}" y="${y}" width="${bw/d}" height="${bh}" class="${i<n?'bon':'boff'}"/>`;
   g+=`<text x="${pad+bw+12}" y="${y+30}" class="nt" style="font-size:26px">${n}/${d}</text>`});
 bars.forEach(([n,d])=>{const x=pad+n/d*bw;g+=`<line x1="${x}" y1="4" x2="${x}" y2="${H-6}" class="bedge"/>`});
 return`<svg viewBox="0 0 ${W} ${H}" class="vis" style="max-width:480px" role="img" aria-label="Fraction bars lined up: ${bars.map(([n,d])=>fracWords(n,d)).join(' and ')}">${g}</svg>`}
function visual(q){let v='';
 if(q.c==='count-on'||q.c==='negatives')v=nline(q.a,q.op==='+'?q.b:-q.b);
 else if(q.c==='count-back')v=nline(q.a,-q.b);
 else if(q.c==='integers')v=nline(q.a,q.op==='+'?q.b:-q.b);
 else if(q.c==='make-ten')v=frames(q);
 else if(q.c==='place-value')v=tens(q);
 else if(q.c==='times')v=`<div class="arr" style="grid-template-columns:repeat(${q.b},18px)" role="img" aria-label="${q.a} rows of ${q.b}">${'<i></i>'.repeat(q.a*q.b)}</div>`;
 else if(q.c==='equals')v=scalePic(q,true);
 else if(q.c==='fractions')v=q.kind==='near'?barsPic(q.fr):q.kind==='eq'?barsPic([[q.pn,q.pd],[q.qn,q.qd]]):barsPic([[q.n1,q.d1],[q.n2,q.d2]]);
 else if(q.c==='share')v=`<div class="groups" role="img" aria-label="${q.d} groups of ${q.q}">${`<span class="grp">${'<i></i>'.repeat(q.q)}</span>`.repeat(q.d)}</div>`;
 return`<div class="visbox">${v}<p class="explain">${html(explain(q))}</p></div>`}

const STAR='<svg viewBox="0 0 50 50" aria-hidden="true"><path fill="#fff7d1" stroke="#c98f00" stroke-width="2" d="M25 4l6.2 13.4 14.6 1.6-10.9 9.9 3 14.4L25 36l-12.9 7.3 3-14.4L4.2 19l14.6-1.6z"/></svg>';
document.addEventListener('DOMContentLoaded',()=>{document.querySelectorAll('.badge[data-star]').forEach(b=>b.insertAdjacentHTML('afterbegin',STAR));paintStars()});
return{get,set,rnd,pick,shuffle,fmt,ord,addStars,paintStars,confetti,shake,miss,trained,learned,tokens,useToken,weakest,CONCEPTS,conceptOf,specFor,gen,choices,options,explain,question,said,html,fracs,prompt,fracWords,visual,scalePic,barsPic,reduce};
})();

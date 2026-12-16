/* Binary Bulbs content (no page code here, so tests/puzzles.js can check it in Node).
   A row of bulbs worth …16, 8, 4, 2, 1 from left to right. A lit bulb adds its number; on = 1, off = 0.
   bits are a list of true/false, left (biggest) to right (1). Skill IDs: code.bin.make, code.bin.read, code.bin.code. */
(function(root){
const LEVELS=[
 {n:1,name:'Three bulbs',sub:'Make 1 to 7 with the 4, 2 and 1 bulbs',bulbs:3,min:1,icon:'💡',order:['make','read','make','read','make'],playTypes:['make','read']},
 {n:2,name:'Four bulbs',sub:'Add the 8 bulb and make up to 15',bulbs:4,min:1,icon:'💡',order:['make','read','make','read','make'],playTypes:['make','read']},
 {n:3,name:'Five bulbs',sub:'Add the 16 bulb and make up to 31',bulbs:5,min:1,icon:'💡',order:['make','read','make','read','make'],playTypes:['make','read']},
 {n:4,name:'Secret code',sub:'Read 1s and 0s like a computer',bulbs:5,min:1,icon:'🔢',order:['code','make','code','read','code'],playTypes:['code','make','read']}];
const values=k=>Array.from({length:k},(_,i)=>Math.pow(2,k-1-i));
const max=k=>Math.pow(2,k)-1;
const bitsOf=(n,k)=>values(k).map(v=>(n&v)>0);
const valueOf=bits=>bits.reduce((s,on,i)=>s+(on?Math.pow(2,bits.length-1-i):0),0);
const code=bits=>bits.map(b=>b?'1':'0').join('');
/* "8 + 4 + 1" for the lit bulbs ("0" when none are lit). */
const sumWords=bits=>{const v=values(bits.length).filter((_,i)=>bits[i]);return v.length?v.join(' + '):'0'};
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* A number for the level. Half the time it uses the newest (biggest) bulb, so the new idea gets practice. */
function pickN(lv,last){const top=Math.pow(2,lv.bulbs-1),hi=max(lv.bulbs);let n,tries=0;
  do{n=lv.n>1&&Math.random()<.5?rnd(top,hi):rnd(lv.min,hi);tries++}while(n===last&&tries<20);return n}
/* 4 answer choices: the answer and likely slips (one bulb missed or added, the number of lit bulbs, a neighbour). */
function choices(n,k){const hi=max(k),b=bitsOf(n,k),cands=new Set();
  values(k).forEach((v,i)=>cands.add(b[i]?n-v:n+v));cands.add(b.filter(Boolean).length);cands.add(n+1);cands.add(n-1);cands.add(n+2);
  const pool=shuffle([...cands].filter(x=>x!==n&&x>=0&&x<=hi)).slice(0,3);
  while(pool.length<3){const x=rnd(0,hi);if(x!==n&&!pool.includes(x))pool.push(x)}
  return[n,...pool].sort((a,c)=>a-c)}
function question(lv,type,last){const k=lv.bulbs,n=pickN(lv,last),on=bitsOf(n,k),sum=sumWords(on);
  if(type==='make')return{type,answer:'bulbs',n,target:on,skill:'code.bin.make',text:`Light up ${n}`,speak:`Light up the bulbs to make ${n}.`,
    explain:`${n} = ${sum}. Start with the biggest bulb that fits, then add smaller ones.`,explainSay:`${n} is ${sum.replace(/\+/g,'plus')}. Start with the biggest bulb that fits.`};
  if(type==='code'){const c=code(on);return{type,n,code:c,ans:n,choices:choices(n,k),skill:'code.bin.code',text:`What number is the code ${c}?`,
    speak:`What number is the code ${c.split('').join(' ')}? One means on, zero means off.`,
    explain:`1 means on and 0 means off. ${c} lights ${sum}, so it's ${n}.`,explainSay:`One means on and zero means off. The lit bulbs make ${sum.replace(/\+/g,'plus')}, which is ${n}.`}}
  return{type:'read',n,on,ans:n,choices:choices(n,k),skill:'code.bin.read',text:'What number do the lit bulbs make?',speak:'What number do the lit bulbs make? Add up the lit bulbs.',
    explain:`Add the lit bulbs: ${sum} = ${n}.`,explainSay:`Add the lit bulbs. ${sum.replace(/\+/g,'plus')} makes ${n}.`}}
const B={LEVELS,values,max,bitsOf,valueOf,code,sumWords,question,choices};
root.Bulbs=B;if(typeof module!=='undefined'&&module.exports)module.exports=B;
})(typeof window!=='undefined'?window:globalThis);

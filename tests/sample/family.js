/* A made-up family for trying the grown-ups' page: four children who don't exist, at different points. No page of the site
   loads this file, so a real family never sees it. In Node, require() gives the saves as {key: text}. In a browser (a preview
   built by tests/sample/preview.js), it swaps the page's storage for one in memory that holds these saves, so nothing real is read or
   written.   Maya: going well, with one thing to practise. Leo: stuck. Ava: older and doing well. Sam: brand new. */
(()=>{
const DAY=86400000,H=3600000;
function sampleFamily(now=Date.now()){
  const noon=new Date(now);noon.setHours(Math.min(noon.getHours(),16),5,0,0);const at=(d,h=0)=>+noon-d*DAY-h*H;
  const key=t=>{const d=new Date(t),z=n=>String(n).padStart(2,'0');return`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`};
  const y=(d=>d.getMonth()>=8?d.getFullYear():d.getFullYear()-1)(new Date(now)),S={},put=(k,v)=>{S[k]=JSON.stringify(v)};
  const W=['arcade-','academy-','music-','write-','code-','sci-','phys-','bio-','chem-','geo-','meas-','burrow-'];
  put('academy-profiles',{v:1,next:5,current:'p1',adopted:Object.fromEntries(W.map(w=>[w,true])),list:[
    {id:'p1',avatar:'fox',name:'Maya'},{id:'p2',avatar:'frog',name:'Leo'},{id:'p3',avatar:'owl',name:'Ava'},{id:'p4',avatar:'bee',name:'Sam'}]});
  /* days: {days ago: [rooms]}; the last visit to each room and the day record both come from it */
  const played=(id,days,since)=>{const last={},d={};Object.keys(days).map(Number).sort((a,b)=>b-a).forEach(n=>{d[key(at(n))]=days[n];days[n].forEach((r,i)=>{last[r]=at(n,1-i*.2)})});
    put(`hub-${id}.played`,last);put(`hub-${id}.days`,{since:key(at(since)),d})};
  /* minutes a day, by world: {days ago: {world: minutes}} */
  const time=(id,days,since)=>put(`hub-${id}.time`,{since:key(at(since)),d:Object.fromEntries(Object.entries(days).map(([n,w])=>[key(at(+n)),Object.fromEntries(Object.entries(w).map(([k,m])=>[k,m*60]))]))});
  const Y='reading-town/',MA='math-arcade/',ME='measure-lab/',SC='science-explorers/',CQ='code-quest/',PH='physics-lab/';

  /* Maya, Grade 1 */
  put('meas-p1.grade',{g:1,y});
  played('p1',{0:[Y+'yard/'],1:[ME+'clock/',Y+'yard/'],3:[SC+'weather/',MA+'lab/'],5:[Y+'garden/',ME+'clock/'],9:[SC+'weather/'],12:[Y+'garden/',Y+'harbor/']},20);
  time('p1',{0:{'reading-town':14},1:{'measure-lab':12,'reading-town':9},3:{'science-explorers':11,'math-arcade':16},5:{'reading-town':8,'measure-lab':10}},20);
  put('hub-p1.won',{[Y+'garden/']:{4:at(12),5:at(5)},[Y+'yard/']:{3:at(9),4:at(1)},[ME+'clock/']:{1:at(5),2:at(1)},[SC+'weather/']:{1:at(9)}});
  put('academy-p1.stars',41);put('academy-p1.read-best',{1:3,2:3,3:3,4:3,5:3});put('academy-p1.read-rhyme-best',{1:3,2:3,3:2});put('academy-p1.read-yard-best',{1:3,2:3,3:3,4:3});
  put('academy-p1.tokens',{'read.crane.5':1});put('academy-p1.miss',{'read.build.e':5,'read.rhyme.an':1});
  put('meas-p1.stars',11);put('meas-p1.clock-best',{1:3,2:3});put('meas-p1.tokens',{'meas.head.clock.1':0,'meas.head.clock.2':0});
  put('sci-p1.stars',9);put('sci-p1.weather-best',{1:3,2:2});put('arcade-p1.stars',6);put('arcade-p1.lab',{done:{'equal-groups':1},games:{line:{plays:1,best:2,bestGot:6}}});put('arcade-p1.learned',{'count-on':1});
  put('burrow-p1.stickers',{got:{'weather-1':at(9)},at:{}});

  /* Leo, Kindergarten: tries a lot, and two things aren't clicking */
  put('meas-p2.grade',{g:0,y});
  played('p2',{0:[Y+'garden/'],1:[Y+'garden/',MA+'graphs/'],2:[MA+'graphs/'],4:[Y+'garden/']},14);
  time('p2',{0:{'reading-town':9},1:{'reading-town':12,'math-arcade':6},2:{'math-arcade':7},4:{'reading-town':15}},14);
  put('academy-p2.stars',7);put('academy-p2.read-best',{1:3,2:1});put('academy-p2.tokens',{'read.sounds.1':0,'read.sounds.2':1});put('academy-p2.miss',{'read.letter.d':6,'read.letter.g':4,'read.letter.m':1});
  put('arcade-p2.stars',2);put('arcade-p2.graphs-best',{1:1});put('arcade-p2.miss',{'data.sort.rule':4,'count-on':1});put('hub-p2.won',{[Y+'garden/']:{1:at(13)}});

  /* Ava, Grade 4 */
  put('meas-p3.grade',{g:4,y});
  played('p3',{0:[PH+'circuits/',CQ+'turtle/'],2:[PH+'circuits/'],3:['globe-trotters/canada/'],6:[CQ+'turtle/'],10:[PH+'magnets/']},30);
  time('p3',{0:{'physics-lab':18,'code-quest':17},2:{'physics-lab':24},3:{'globe-trotters':31},6:{'code-quest':22}},30);
  const st={};for(const[n,d]of[['magnets-1',12],['magnets-2',12],['magnets-3',11],['magnets-4',10],['circuits-1',2],['circuits-2',0],['turtle-1',9],['turtle-2',6],['blocks-1',20],['blocks-2',20],['blocks-3',19],['blocks-4',18],['can-1',3],['can-2',3]])st[n]=at(d);
  put('burrow-p3.stickers',{got:st,at:{}});put('phys-p3.stars',38);put('phys-p3.magnets-done',{1:true,2:true,3:true,4:true});put('phys-p3.circuits-done',{1:true,2:true});put('code-p3.turtle-done',{1:true,2:true});put('code-p3.blocks-done',{1:true,2:true,3:true,4:true});put('code-p3.stars',52);put('geo-p3.stars',12);put('geo-p3.can-best',{1:3,2:3,3:2});put('phys-p3.miss',{'phys.conductors':2});put('code-p3.tokens',{'code.turtle.3':1});
  put('hub-p3.won',{'globe-trotters/canada/':{1:at(3),2:at(3)}});
  return S}
if(typeof module!=='undefined'&&module.exports){module.exports=sampleFamily;return}
const S=sampleFamily(),box=s=>({getItem:k=>Object.prototype.hasOwnProperty.call(s,k)?s[k]:null,setItem:(k,v)=>{s[k]=String(v)},removeItem:k=>{delete s[k]},key:i=>Object.keys(s)[i]??null,get length(){return Object.keys(s).length}});
const local=new Proxy(box(S),{ownKeys:()=>Object.keys(S),getOwnPropertyDescriptor:(t,k)=>k in S?{enumerable:true,configurable:true,value:S[k]}:undefined,get:(t,k)=>t[k]});
Object.defineProperty(window,'localStorage',{configurable:true,value:local});Object.defineProperty(window,'sessionStorage',{configurable:true,value:box({'academy-player':'p1'})});
window.SAMPLE=true})();

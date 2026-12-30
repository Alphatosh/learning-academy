/* What the Lab's tools say when a build isn't right yet, or a move isn't allowed ("The tray has 35 cents."). Those lines
   depend on what the child does, so this plays them: for every build in every number set (Lab.SETS, in
   ../../shared/lab.js) it takes the real tool, taps its buttons at random, and writes down each thing the tool says.
   Usage, from the repo root:   node math-arcade/lab/voice/toolsay.js [runs]
   Adds the lines to heard.json, next to this file, which shared/voice-make/make.py records with those of lines.js.
   Needs jsdom, found as shared/voice-make/harvest.js finds it. */
const fs=require('fs'),path=require('path'),LAB=path.join(__dirname,'..'),RUNS=+process.argv[2]||6;
let J;for(const p of ['jsdom','/tmp/hv/node_modules/jsdom'])try{J=require(p);break}catch(e){}
if(!J){console.error('Needs jsdom: npm install jsdom@26');process.exit(2)}
const html=fs.readFileSync(path.join(LAB,'index.html'),'utf8');
const dom=new J.JSDOM('<!DOCTYPE html><html><body></body></html>',{url:'http://academy.test/',runScripts:'outside-only',virtualConsole:new J.VirtualConsole()}),w=dom.window;
w.matchMedia=()=>({matches:true,addEventListener(){}});w.Element.prototype.scrollIntoView=w.Element.prototype.setPointerCapture=()=>{};
w.Element.prototype.animate=undefined;w.setTimeout=(f)=>{try{f()}catch(e){}return 0};w.requestAnimationFrame=()=>0;
for(const m of html.matchAll(/<script src="([^"]+)"><\/script>/g))if(!/profiles|voice\.js|clips\.js|fx\.js|buddy/.test(m[1]))w.eval(fs.readFileSync(path.join(LAB,m[1]),'utf8')+'\n;'+['Lab','Arcade'].map(n=>`try{window.${n}=${n}}catch(e){}`).join(';'));
const Lab=w.Lab,said=new Set(),say=t=>{if(t)said.add(Lab.spoken(t))};
const plays=[...Lab.LESSONS.map(l=>[l.id,()=>l.make()]),...Object.values(Lab.GAMES).map(g=>['game-'+g.id,()=>g.rounds()])];
for(let r=0;r<RUNS;r++)for(const [id,make] of plays)for(let n=0;n<Lab.SETS;n++){
  let tool=null,st=null;const el=w.document.createElement('div');w.document.body.appendChild(el);
  for(st of Lab.numbers(id,n,make)){const now=st;
    if(st.tool){el.innerHTML='';tool=w.LabTools[st.tool](el,st.setup,{nudge:say,goal:()=>now.goal})}
    if(!st.goal||!tool)continue;tool.lock(false);
    const check=()=>{const c=tool.check(st.goal);if(!c.ok)say(c.msg);return c.ok};check();
    for(let k=0;k<26;k++){const b=[...el.querySelectorAll('button,[role=button]')].filter(x=>!x.disabled);if(!b.length)break;
      try{b[Math.floor(Math.random()*b.length)].dispatchEvent(new w.MouseEvent('click',{bubbles:true}))}catch(e){}
      if(check())break}}
  el.remove()}
const f=path.join(__dirname,'heard.json');let old=[];try{old=JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){}
fs.writeFileSync(f,JSON.stringify([...new Set([...old,...said])].sort(),null,1)+'\n');
console.log(`${said.size} lines from the tools, ${new Set([...old,...said]).size} in heard.json`);process.exit(0);

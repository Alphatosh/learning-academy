/* Python Path: turns what the child's Python did (kidpy.py's trace) into the runs the other rooms use.
   Bolt puzzles: each bolt.forward(), bolt.left(), bolt.right() becomes 'fwd', 'turnL', 'turnR', and each
   bolt.rock_ahead() becomes {if:'rock', then:[], else:[]}, so shared/runner.js runs exactly what Python did (and lights
   each look). Python already chose which way to go after each look; tests/python.js checks that Python's board and the
   runner always agree. Drawing puzzles: the turtle's commands become Turtle Art's {c:'move', n} … list, checked with
   Turtle Art's line comparison (turtle/turtle.js).
   Every step's src is [i], its place in the trace; lines[i] is the line of the child's code that did it.
   Works in the browser (window.PyPath) and in Node (require). */
(function(root){
function bolt(trace){const prog=[],lines=[];
  for(const t of trace||[]){prog.push(t.c==='check'?{if:'rock',then:[],else:[]}:t.c);lines.push(t.line)}
  return{prog,lines}}
function turtle(trace){const prog=[],lines=[];
  for(const t of trace||[]){prog.push(t.n!=null?{c:t.c,n:t.n}:{c:t.c});lines.push(t.line)}
  return{prog,lines}}
/* Run Python's result on a puzzle. Returns the runner's (or Turtle Art's) result, plus lines. */
function run(p,kind,res){const R=root.Runner||(typeof require!=='undefined'&&require('../shared/runner.js')),
    TU=root.Turtle||(typeof require!=='undefined'&&require('../turtle/turtle.js'));
  if(kind==='bolt'){const c=bolt(res.trace),r=R.run(p,c.prog);r.lines=c.lines;return r}
  const c=turtle(res.trace),r=c.prog.length?TU.run(p,c.prog):{ok:false,reason:'empty',steps:[],missing:[],extra:[],firstOff:null,stopAt:null};r.lines=c.lines;return r}
/* The line of code a step came from. */
const lineOf=(r,st)=>st&&st.src&&r.lines?r.lines[st.src[0]]||0:0;
const PP={bolt,turtle,run,lineOf};
root.PyPath=PP;if(typeof module!=='undefined'&&module.exports)module.exports=PP;
})(typeof window!=='undefined'?window:globalThis);

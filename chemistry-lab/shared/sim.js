/* Chemistry Lab simulation clock (copied from the Physics Lab, with one fix: a frame stamped a moment before the run began is drawn at time 0, not before it). The models (in each module's data file) are plain functions of time that also run in Node;
   this file only plays them on screen.
   Sim.play(end, draw, {speed, maxMs}) calls draw(t) for model time t from 0 to end, on animation frames, then resolves true.
     speed: how many model seconds pass per real second (default 1.5). maxMs: the longest a run may take on screen; longer runs play faster.
     With reduced motion (or window.__simFast, used by the play-through check) it draws the end at once.
   Sim.stop() cancels every run in progress (its promise resolves false), for when the child leaves the page or starts again.
   Sim.svgPoint(svg, event) turns a pointer position into the SVG's own units. */
window.Sim=(()=>{
let gen=0;
const reduce=()=>window.__simFast||matchMedia('(prefers-reduced-motion: reduce)').matches;
function play(end,draw,o={}){const me=gen,speed=o.speed||1.5,maxMs=o.maxMs||7000;
  return new Promise(res=>{
    if(reduce()){draw(end);res(true);return}
    const ms=Math.max(300,Math.min(maxMs,end/speed*1000)),k=end/ms,t0=performance.now();
    function f(now){if(me!==gen){res(false);return}const t=Math.max(0,Math.min(end,(now-t0)*k));draw(t);if(t>=end)res(true);else requestAnimationFrame(f)}
    requestAnimationFrame(f)})}
function stop(){gen++}
function svgPoint(svg,e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())}
return{play,stop,svgPoint,get fast(){return reduce()}}})();

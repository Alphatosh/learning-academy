/* Learning Academy kid profiles, shared by every world.
   Each child picks an animal (and an optional nickname). Their stars, tokens and progress are kept apart
   on this device only: nothing is sent anywhere and no accounts are made.

   How a world uses it (load this file before the world's own core file):
     Profiles.adopt('arcade-')            once at start-up: moves this world's old saves into the first profile
     Profiles.key('arcade-','stars')      the storage key for the current player ('arcade-p1.stars')
     Profiles.prefix('arcade-')           the prefix for the current player ('arcade-p1.')
     <button data-player></button>         becomes a "who's playing" chip that opens the picker
     Profiles.picker()                     shows the "Who's playing?" screen
     Profiles.grownUp({title,why,yes})     asks a grown-up to type a sum first; resolves true if they did
     Profiles.played('arcade-','stars')    a world's core calls this when it saves something for the player: it notes the
                                           room and the time, for "last played" on the hub and the grown-ups' page
   A world that hasn't called adopt() keeps its old, shared keys, so adding profiles never loses progress. */
window.Profiles=(()=>{
const STORE='academy-profiles', TAB='academy-player', MAX=6;
const AVATARS=[
  {id:'fox',e:'🦊',name:'Fox',c:'#f08a24'},{id:'frog',e:'🐸',name:'Frog',c:'#55a447'},
  {id:'owl',e:'🦉',name:'Owl',c:'#8a5ae0'},{id:'panda',e:'🐼',name:'Panda',c:'#5b6170'},
  {id:'tiger',e:'🐯',name:'Tiger',c:'#e0a100'},{id:'octopus',e:'🐙',name:'Octopus',c:'#e8618c'},
  {id:'turtle',e:'🐢',name:'Turtle',c:'#2f8a3d'},{id:'unicorn',e:'🦄',name:'Unicorn',c:'#c86dd7'},
  {id:'dino',e:'🦕',name:'Dino',c:'#1f9e8f'},{id:'penguin',e:'🐧',name:'Penguin',c:'#1f6fc0'},
  {id:'bee',e:'🐝',name:'Bee',c:'#d9a400'},{id:'lion',e:'🦁',name:'Lion',c:'#c9761a'}];
const AV=Object.fromEntries(AVATARS.map(a=>[a.id,a]));

/* Storage that never throws (private browsing can block it); falls back to memory for this page. */
const mem={};
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return k in mem?mem[k]:null}},
  set(k,v){try{localStorage.setItem(k,v)}catch(e){mem[k]=v}},
  del(k){try{localStorage.removeItem(k)}catch(e){}delete mem[k]},
  keys(){try{return Object.keys(localStorage)}catch(e){return Object.keys(mem)}}};
const smem={};
const ss={get(k){try{return sessionStorage.getItem(k)}catch(e){return k in smem?smem[k]:null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){smem[k]=v}}};
/* Can this browser keep saves at all? (Private modes and some embedded views can't.) */
const canSave=(()=>{try{const k='academy-test';localStorage.setItem(k,'1');const ok=localStorage.getItem(k)==='1';localStorage.removeItem(k);return ok}catch(e){return false}})();
/* Ask the browser, once on this device, to keep these saves: Safari and others may otherwise clear them after
   some weeks without a visit. Most browsers decide quietly; Firefox may ask once. */
if(canSave&&!ls.get('academy-persist'))try{if(navigator.storage&&navigator.storage.persist){ls.set('academy-persist','1');navigator.storage.persist().catch(()=>{})}}catch(e){}

function load(){let s=null;try{s=JSON.parse(ls.get(STORE))}catch(e){}
  if(!s||!Array.isArray(s.list))s={v:1,list:[],current:null,next:1,adopted:{}};
  s.adopted=s.adopted||{};s.next=Math.max(s.next||1,...s.list.map(p=>+String(p.id).slice(1)+1));
  return s}
let S=load();
function save(){ls.set(STORE,JSON.stringify(S))}
function makeProfile(avatar,name){const p={id:'p'+S.next++,avatar:AV[avatar]&&!taken(avatar)?avatar:freeAvatar(),name:clean(name)};S.list.push(p);return p}
const taken=(av,except)=>S.list.some(p=>p.avatar===av&&p.id!==except);
function freeAvatar(){const used=new Set(S.list.map(p=>p.avatar));return(AVATARS.find(a=>!used.has(a.id))||AVATARS[0]).id}
const clean=n=>String(n||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,12);
/* Only writes when there's no player yet. Reading never writes, so open tabs can't fight. */
function ensure(){if(!S.list.length){makeProfile('fox','');S.current=S.list[0].id;save()}}

/* Each tab keeps its own player (sessionStorage). S.current is only the "last played" player,
   used by a new tab until someone picks. */
const list=()=>S.list.slice();
const find=id=>S.list.find(p=>p.id===id);
function current(){ensure();return find(ss.get(TAB))||find(S.current)||S.list[0]}
const avatar=p=>AV[p&&p.avatar]||AVATARS[0];
const label=p=>p?(p.name||avatar(p).name):'';
const isAdopted=prefix=>!!S.adopted[prefix];
function prefix(world){return isAdopted(world)?world+current().id+'.':world}
const key=(world,k)=>prefix(world)+k;
const OWN=/^p\d+\./;

/* Move a world's old saves (from before profiles) into the first profile. Runs once per world.
   keep: keys that stay device-wide (like sound settings). An existing profile save is never overwritten. */
function adopt(world,o={}){S=load();ensure();if(S.adopted[world])return;
  const keep=new Set(['profiles','player-picked','persist',...(o.keep||[])]),first=S.list[0].id;
  if(!canSave)return;
  try{for(const k of Object.keys(localStorage)){if(!k.startsWith(world))continue;const rest=k.slice(world.length);
      if(!rest||keep.has(rest)||OWN.test(rest))continue;
      const to=world+first+'.'+rest,v=localStorage.getItem(k);
      /* If the player already has this save, the old one is left where it is (never overwrite, never lose). */
      if(localStorage.getItem(to)!=null)continue;
      localStorage.setItem(to,v);
      if(localStorage.getItem(to)===v)localStorage.removeItem(k);else return}}
  catch(e){return} /* storage full or blocked: keep the old saves and try again next time */
  S.adopted[world]=true;save()}

/* ---------- What each player played, and when ----------
   A world's core calls played(world,key) each time it saves something for the current player. The room is this page's
   folder ("code-quest/robot-path/"); the time goes in hub-p1.played, at most once a minute per room, so a busy game
   doesn't write all the time. Settings (sound, voice, band, unlock, the piano's listening options) don't count as playing. Like every save, it stays
   on this device and is deleted with the player. */
const ROOT=(()=>{try{const s=document.currentScript&&document.currentScript.src;return s?new URL('..',s).pathname:''}catch(e){return''}})();
const NOTPLAY=/^(sound|voice|rate|band|unlock|playMode|anyOct|singTol|.*-(unlock|band|voice|rate)|read-soundstyle|read-soundcheck)$/,noted={};
function here(){try{const p=location.pathname;if(!ROOT||!p.startsWith(ROOT))return'';return decodeURIComponent(p.slice(ROOT.length)).replace(/[^/]*$/,'')}catch(e){return''}}
const playedKey=id=>'hub-'+id+'.played',daysKey=id=>'hub-'+id+'.days',wonKey=id=>'hub-'+id+'.won';
const readMap=k=>{try{const m=JSON.parse(ls.get(k));return m&&typeof m==='object'&&!Array.isArray(m)?m:{}}catch(e){return{}}};
const playedMap=id=>readMap(playedKey(id));
/* Two more small records for the grown-ups' page (shared/progress.js), kept the same way:
     hub-p1.days  {since:'2026-12-30', d:{'2026-12-30':['reading-town/garden/', ...]}}   which rooms were played on which day, for the
                  last 60 days, and the day this record began (nothing is known about days before it)
     hub-p1.won   {'reading-town/garden/':{'2':time}}   when a level's best game first reached 3 stars (mastered) */
const DAYS=60,dayOf=t=>{const d=new Date(t),z=n=>String(n).padStart(2,'0');return`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`};
function daysMap(id){const m=readMap(daysKey(id));return{since:m.since||'',d:m.d&&typeof m.d==='object'?m.d:{}}}
const wonMap=id=>readMap(wonKey(id));
/* v and old: what a world is saving under k, and what was there (as saved text), so a level that just reached 3 stars is seen */
function played(world,k,v,old){if(!canSave||NOTPLAY.test(String(k||'')))return;const room=here();if(!room||!room.includes('/'))return;
  const id=current().id,t=Date.now(),tag=id+' '+room;if(clock)active=t;
  if(v&&typeof v==='object'&&/-best$/.test(k)){let was={};try{was=JSON.parse(old)||{}}catch(e){}
    const now=Object.keys(v).filter(n=>v[n]>=3&&!(was[n]>=3));
    if(now.length){const w=wonMap(id),r=w[room]=w[room]||{};now.forEach(n=>{r[n]=r[n]||t});ls.set(wonKey(id),JSON.stringify(w))}}
  if(noted[tag]&&t-noted[tag]<60000)return;noted[tag]=t;
  const m=playedMap(id);m[room]=t;ls.set(playedKey(id),JSON.stringify(m));
  const D=daysMap(id),day=dayOf(t),list=D.d[day]=D.d[day]||[];
  if(!list.includes(room)){list.push(room);D.since=D.since||day;Object.keys(D.d).sort().slice(0,-DAYS).forEach(x=>delete D.d[x]);ls.set(daysKey(id),JSON.stringify(D))}}

/* Time played: how long a room was open and in use, for the grown-ups' page. hub-p1.time holds
     {since:'2026-12-30', d:{'2026-12-30':{'reading-town':540, ...}}}   seconds for each world on each day, for the last 60 days
   The clock starts at the first tap or key in a room. It runs while the page is showing and something happened in the last
   IDLE ms (a tap, a key, the mouse moving, a save, or a guide talking), and stops when the tablet is put down or another app opens.
   It is saved about twice a minute and when the page is left. The hub, a world's front page and the grown-ups' page don't count. */
const TICK=10000,IDLE=90000,timeKey=id=>'hub-'+id+'.time';let clock=0,ticked=0,active=0,pend={};
function timeMap(id){const m=readMap(timeKey(id));return{since:m.since||'',d:m.d&&typeof m.d==='object'?m.d:{}}}
/* The last day this player spent a full minute in rooms, and the world they spent most of it in: {t: that midnight, world} or null.
   "Last played" on the hub and the grown-ups' page goes by this as well as by saves: a child can work in a room without saving
   anything. Opening a room and leaving again isn't playing. */
const secsOf=d=>Object.values(d&&typeof d==='object'?d:{}).reduce((a,s)=>a+(+s||0),0);
function clockDay(id){const d=timeMap(id).d,k=Object.keys(d).filter(x=>secsOf(d[x])>=60).sort().pop();
  return k?{t:+new Date(k+'T00:00:00'),world:Object.entries(d[k]).sort((a,b)=>b[1]-a[1])[0][0]}:null}
const inRoom=()=>/^[^/]+\/[^/]+\//.test(here())?here().split('/')[0]:'';
function saveTime(){for(const[tag,s]of Object.entries(pend)){const[id,day,w]=tag.split(' ');if(s<1||!find(id))continue;
    const T=timeMap(id),d=T.d[day]=T.d[day]||{};d[w]=Math.round((+d[w]||0)+s);T.since=T.since||day;Object.keys(T.d).sort().slice(0,-DAYS).forEach(x=>delete T.d[x]);ls.set(timeKey(id),JSON.stringify(T))}
  pend={}}
function tick(){const t=Date.now(),w=inRoom(),gone=t-ticked;ticked=t;if(window.Voice&&window.Voice.busy&&window.Voice.busy())active=t;
  /* a gap much longer than a tick means the device slept: that isn't playing */
  if(w&&gone>0&&gone<TICK*3&&t-active<IDLE){const tag=current().id+' '+dayOf(t)+' '+w;pend[tag]=(pend[tag]||0)+gone/1000;if(pend[tag]>=30)saveTime()}
  if(t-active>=IDLE)stopClock()}
function stopClock(){if(clock)clearInterval(clock);clock=0;saveTime()}
function inUse(){if(!canSave)return;active=Date.now();if(!clock&&!document.hidden&&inRoom()){ticked=active;clock=setInterval(tick,TICK)}}
if(typeof addEventListener==='function'){for(const e of['pointerdown','keydown','pointermove'])addEventListener(e,inUse,{passive:true,capture:true});
  const leave=()=>{if(clock){tick();stopClock()}};addEventListener('pagehide',leave);document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()})}

function emit(){document.dispatchEvent(new CustomEvent('academy-profile',{detail:current()}))}
function select(id){S=load();if(!find(id))return false;if(clock)tick();const changed=current().id!==id||!picked();ss.set(TAB,id);S.current=id;save();paintChips();emit();return changed}
function add(av,name){S=load();if(S.list.length>=MAX)return null;const p=makeProfile(av,name);save();return p}
function update(id,o){S=load();const p=find(id);if(!p)return;if(o.avatar&&AV[o.avatar]&&!taken(o.avatar,id))p.avatar=o.avatar;if('name'in o)p.name=clean(o.name);save();paintChips();emit()}
/* Removing a player deletes every save that belongs to them, in every world. Ids are never reused. */
function remove(id){S=load();if(S.list.length<2)return false;const wasCurrent=current().id===id;S.list=S.list.filter(p=>p.id!==id);
  const own=new RegExp('^[a-z][a-z0-9]*-'+id+'\\.');ls.keys().filter(k=>own.test(k)).forEach(k=>ls.del(k));
  if(S.current===id)S.current=S.list[0].id;if(wasCurrent)ss.set(TAB,'');save();paintChips();emit();return wasCurrent}
/* Resetting one world for one player (the grown-ups' page): deletes that player's saves in that world only (stars,
   best scores, tokens, misses, finished levels, stories) and the world's rooms in their "last played", days and time played and mastery dates. Settings stay:
   sound, voice, speed, level band, "unlock every level", the singing range. Other players and other worlds are never
   touched, and it works with one player too. A world not opened since profiles came in still has its old shared saves,
   which belong to the first player: those named in OLDSAVE go for them too. Stickers are cleared by the page (they
   belong to My Burrow). Returns how many saves were deleted. */
const SETTING=/^(sound|voice|rate|band|unlock|playMode|anyOct|singTol|singRange|.*-(unlock|band|voice|rate)|read-soundstyle|read-soundcheck)$/,
  OLDSAVE=/^(stars|miss|tokens|learned|done|lab|race|stories|rules-heard|[a-z0-9]+(-[a-z0-9]+)*-(best|done|count|mine|draft))$/;
function resetWorld(id,world,folder){S=load();if(!find(id)||!/^[a-z][a-z0-9]*-$/.test(String(world)))return 0;
  const own=world+id+'.',old=!isAdopted(world)&&S.list[0].id===id;let n=0;
  ls.keys().forEach(k=>{let rest=null;if(k.startsWith(own))rest=k.slice(own.length);
    else if(old&&k.startsWith(world)&&OLDSAVE.test(k.slice(world.length)))rest=k.slice(world.length);
    if(rest&&!SETTING.test(rest)){ls.del(k);n++}});
  if(folder){const m=playedMap(id),rooms=Object.keys(m).filter(r=>r.startsWith(folder));
    if(rooms.length){rooms.forEach(r=>delete m[r]);ls.set(playedKey(id),JSON.stringify(m));n+=rooms.length}
    const D=daysMap(id);if(D.since){Object.keys(D.d).forEach(x=>{D.d[x]=D.d[x].filter(r=>!r.startsWith(folder));if(!D.d[x].length)delete D.d[x]});ls.set(daysKey(id),JSON.stringify(D))}
    const T=timeMap(id),tw=folder.split('/')[0];if(T.since){Object.values(T.d).forEach(d=>{delete d[tw]});ls.set(timeKey(id),JSON.stringify(T))}Object.keys(pend).forEach(k=>{if(k.startsWith(id+' ')&&k.endsWith(' '+tw))delete pend[k]});
    const w=wonMap(id),wr=Object.keys(w).filter(r=>r.startsWith(folder));if(wr.length){wr.forEach(r=>delete w[r]);ls.set(wonKey(id),JSON.stringify(w))}
    Object.keys(noted).forEach(t=>{if(t.startsWith(id+' '+folder))delete noted[t]})}
  return n}
const picked=()=>!!find(ss.get(TAB));

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function face(p,cls=''){const a=avatar(p);return`<span class="pf-face ${cls}" style="--pc:${a.c}" aria-hidden="true">${a.e}</span>`}
function paintChips(){if(!document.body)return;const p=current();
  document.querySelectorAll('[data-player]').forEach(b=>{b.classList.add('pf-chip');b.innerHTML=`${face(p)}<span class="pf-chip-name">${esc(label(p))}</span>`;
    b.setAttribute('aria-label',`Playing: ${label(p)}. Change player`);b.title='Change player'})}

/* ---------- "Who's playing?" screen ---------- */
const CSS=`
.pf-chip{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:3px 14px 3px 3px;border-radius:999px;border:2px solid rgba(255,255,255,.35);background:rgba(255,255,255,.13);color:inherit;font:800 18px 'Baloo 2',Nunito,sans-serif;cursor:pointer}
.pf-chip:hover{border-color:var(--sun,#ffcf3d)}
.pf-chip .pf-face{width:36px;height:36px;font-size:22px}
.pf-chip-name{max-width:9em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pf-face{display:inline-grid;place-items:center;flex:none;width:56px;height:56px;border-radius:50%;background:var(--pc);font-size:34px;line-height:1;box-shadow:inset 0 -4px 0 rgba(0,0,0,.16)}
.pf-ov{position:fixed;inset:0;z-index:80;background:rgba(15,16,20,.62);display:grid;place-items:center;padding:16px;overflow:auto}
.pf-box{width:min(100%,760px);background:var(--card,#fff);color:var(--ink,#1d1f24);border-radius:28px;padding:clamp(18px,4vw,32px);box-shadow:0 20px 60px rgba(0,0,0,.35);max-height:calc(100dvh - 32px);overflow:auto}
.pf-box h2{font:800 clamp(30px,5vw,44px)/1.05 'Baloo 2',Nunito,sans-serif;margin:0 0 6px}
.pf-box p{margin:0 0 14px}
.pf-head{display:flex;align-items:flex-start;gap:12px}.pf-head h2{margin-right:auto}
.pf-x{min-width:48px;min-height:48px;border-radius:50%;border:2px solid var(--line,#dde1e8);background:transparent;color:inherit;font-size:24px;cursor:pointer}
.pf-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,150px),1fr));gap:14px;margin:14px 0}
.pf-tile{display:grid;justify-items:center;align-content:start;gap:8px;padding:16px 10px;border-radius:22px;border:3px solid var(--line,#dde1e8);background:var(--bg,#f3f4f6);color:inherit;font:800 21px/1.1 'Baloo 2',Nunito,sans-serif;cursor:pointer;min-height:150px;text-align:center}
.pf-tile:hover{border-color:var(--sun,#ffcf3d)}
.pf-tile .pf-face{width:84px;height:84px;font-size:52px}
.pf-tile.now{border-color:var(--sun,#ffcf3d)}
.pf-tile small{font:700 14px Nunito,sans-serif;opacity:.75}
.pf-new .pf-face{background:transparent;border:3px dashed var(--line,#dde1e8);box-shadow:none;color:inherit}
.pf-card{display:grid;justify-items:center;gap:8px;padding:14px 10px;border-radius:22px;border:3px solid var(--line,#dde1e8);text-align:center}
.pf-card b{font:800 21px/1.1 'Baloo 2',Nunito,sans-serif}
.pf-card .pf-face{width:70px;height:70px;font-size:42px}
.pf-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:46px;padding:6px 18px;border-radius:999px;border:2px solid var(--line,#dde1e8);background:var(--card,#fff);color:inherit;font:800 17px 'Baloo 2',Nunito,sans-serif;cursor:pointer;text-decoration:none}
.pf-btn.go{background:var(--sun,#ffcf3d);border-color:var(--sun,#ffcf3d);color:#2e2300}
.pf-btn.no{background:#c4301d;border-color:#c4301d;color:#fff}
.pf-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.pf-avs{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:10px;margin:8px 0 16px;border:0;padding:0}
.pf-avs legend{font:800 20px 'Baloo 2',Nunito,sans-serif;margin-bottom:8px;padding:0}
.pf-avs label{position:relative;display:grid;justify-items:center;gap:2px;padding:8px 4px;border-radius:18px;border:3px solid transparent;cursor:pointer;font:700 14px Nunito,sans-serif}
.pf-avs input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}
.pf-avs label:has(input:checked){border-color:var(--sun,#ffcf3d);background:var(--bg,#f3f4f6)}
.pf-avs label:has(input:focus-visible){outline:3px solid var(--sun,#ffcf3d);outline-offset:2px}
.pf-avs label:has(input:disabled){opacity:.3;cursor:default}
.pf-nick{display:grid;gap:6px;margin-bottom:18px;font:800 20px 'Baloo 2',Nunito,sans-serif}
.pf-nick input{font:700 20px Nunito,sans-serif;min-height:50px;padding:6px 14px;border-radius:14px;border:2px solid var(--line,#dde1e8);background:var(--bg,#f3f4f6);color:inherit;max-width:320px}
.pf-note{font:400 15px/1.45 Nunito,sans-serif;opacity:.8}
.pf-gate .pf-nick input{max-width:9em}
.pf-box :focus-visible{outline:3px solid var(--sun,#ffcf3d);outline-offset:3px}
@media(prefers-reduced-motion:no-preference){.pf-box{animation:pfIn .25s ease-out}@keyframes pfIn{from{transform:translateY(16px) scale(.97);opacity:0}}}`;
function style(){if(document.getElementById('pf-css'))return;const s=document.createElement('style');s.id='pf-css';s.textContent=CSS;document.head.appendChild(s)}

let ov=null,back=null,optsNow={},closing=null;
/* The picker can be closed unless a player must be chosen first (first visit, or the player was removed). */
const mustPick=()=>optsNow.required&&!picked();
function close(){if(!ov)return;const f=closing;closing=null;ov.remove();ov=null;window.removeEventListener('keydown',onKey,true);document.removeEventListener('focusin',onFocus);if(back&&back.focus)back.focus();if(f)f()}
/* While the picker is open, keys belong to it: the game page behind it never sees them. */
function onKey(e){if(!ov)return;e.stopPropagation();
  if(e.key==='Escape'){e.preventDefault();if(!mustPick())close();return}
  if(e.key==='Tab'){const f=[...ov.querySelectorAll('button,input,a[href]')].filter(x=>!x.disabled&&x.offsetParent!==null&&!(x.type==='radio'&&!x.checked));if(!f.length)return;
    const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}}
function onFocus(e){if(ov&&!ov.contains(e.target)){const t=ov.querySelector('button,input');if(t)t.focus()}}
/* opts.required: no closing until a player is picked.  opts.reload (default true): reload after switching,
   so nothing half-loaded mixes two players' saves (skipped when this browser can't save anyway). */
function openBox(){back=document.activeElement;ov=document.createElement('div');ov.className='pf-ov';
  ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','pfT');
  document.body.appendChild(ov);window.addEventListener('keydown',onKey,true);document.addEventListener('focusin',onFocus)}
function picker(opts={}){style();optsNow=opts;if(!ov)openBox();
  showPick(false)}
function done(id){const changed=select(id);if(changed&&optsNow.reload!==false&&canSave){location.reload();return}close()}
function head(t,canClose){return`<div class="pf-head"><h2 id="pfT">${t}</h2>${canClose?'<button class="pf-x" data-a="close" aria-label="Close">✕</button>':''}</div>`}
function showPick(edit){S=load();const cur=current(),can=!mustPick();
  ov.innerHTML=`<div class="pf-box">${head(edit?'Players':'Who’s playing?',can)}
    <p>${edit?'Change a player’s animal or nickname, or remove a player.':'Tap your animal.'}</p>
    <div class="pf-grid">${S.list.map(p=>edit
      ?`<div class="pf-card" data-id="${p.id}">${face(p)}<b>${esc(label(p))}</b><div class="pf-row" style="justify-content:center"><button class="pf-btn" data-a="edit" data-id="${p.id}" aria-label="Change ${esc(label(p))}"><span aria-hidden="true">✏️</span> Change</button>${S.list.length>1?`<button class="pf-btn" data-a="ask" data-id="${p.id}" aria-label="Remove ${esc(label(p))}"><span aria-hidden="true">🗑</span> Remove</button>`:''}</div></div>`
      :`<button class="pf-tile${p.id===cur.id?' now':''}" data-a="pick" data-id="${p.id}">${face(p)}<span>${esc(label(p))}</span>${p.id===cur.id?'<small>last played</small>':''}</button>`).join('')}
      ${!edit&&S.list.length<MAX?'<button class="pf-tile pf-new" data-a="new"><span class="pf-face" aria-hidden="true">＋</span><span>New player</span></button>':''}</div>
    <div class="pf-row">${edit?'<button class="pf-btn go" data-a="back">Done</button>':'<button class="pf-btn" data-a="manage">⚙️ Change players</button>'}</div>
    ${canSave?edit?'<p class="pf-note" style="margin-top:14px">Each player’s stars, tokens and progress are saved only in this browser on this device.</p>':''
      :'<p class="pf-note" style="margin-top:14px">This browser can’t save progress (it may be in private mode), so players and stars last only until the page closes.</p>'}</div>`;
  ov.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>act(b.dataset.a,b.dataset.id,b));
  (ov.querySelector('.pf-tile.now')||ov.querySelector('[data-a=back]')||ov.querySelector('button')).focus()}
function act(a,id,b){
  if(a==='close')return close();
  if(a==='pick')return done(id);
  if(a==='new')return showForm(null);
  if(a==='manage')return showPick(true);
  if(a==='back')return showPick(false);
  if(a==='edit')return showForm(id);
  if(a==='ask'){const p=S.list.find(x=>x.id===id);
    return grownUp({title:`Remove ${label(p)}?`,why:`All of ${label(p)}’s stars and progress will be deleted.`,yes:'Remove',no:'Keep',danger:true})
      .then(ok=>{if(!ov)return;if(!ok)return showPick(true);const wasCurrent=remove(id);if(wasCurrent){optsNow.required=true;return showPick(false)}showPick(true)})}}
function showForm(id){const p=id?S.list.find(x=>x.id===id):null,taken=new Set(S.list.filter(x=>x!==p).map(x=>x.avatar)),
    sel=p?p.avatar:freeAvatar();
  ov.innerHTML=`<div class="pf-box"><form>${head(p?'Change player':'New player',false)}
    <fieldset class="pf-avs"><legend>Pick an animal</legend>${AVATARS.map(a=>`<label><input type="radio" name="av" value="${a.id}"${a.id===sel?' checked':''}${taken.has(a.id)?' disabled':''} aria-label="${a.name}${taken.has(a.id)?' (taken)':''}"><span class="pf-face" style="--pc:${a.c}" aria-hidden="true">${a.e}</span><span aria-hidden="true">${a.name}</span></label>`).join('')}</fieldset>
    <label class="pf-nick">Nickname (you can skip this)<input name="nick" maxlength="12" autocomplete="off" value="${p?esc(p.name):''}" placeholder="${esc(AV[sel].name)}"></label>
    <div class="pf-row"><button class="pf-btn" type="button" data-a="cancel">Back</button><button class="pf-btn go" type="submit">${p?'Save':'Let’s play!'}</button></div>
    <p class="pf-note" style="margin-top:14px">Grown-ups: a nickname is optional and stays on this device. There’s no need to use a real name.</p></form></div>`;
  const f=ov.querySelector('form'),nick=f.nick;
  f.querySelectorAll('input[name=av]').forEach(r=>r.onchange=()=>{nick.placeholder=AV[r.value].name});
  f.querySelector('[data-a=cancel]').onclick=()=>showPick(!!p);
  f.onsubmit=e=>{e.preventDefault();const av=(f.querySelector('input[name=av]:checked')||{}).value;
    if(p){update(p.id,{avatar:av,name:nick.value});showPick(true)}else{const np=add(av,nick.value);if(np)done(np.id);else showPick(false)}};
  (f.querySelector('input[name=av]:checked')||f.querySelector('input')).focus()}

/* ---------- Grown-up check ----------
   A few steps are for grown-ups: unlocking every level, removing a player (which deletes their saves), and resetting
   one world for a player on the grown-ups' page.
   Before one takes effect, a grown-up types the answer to a sum that young players can't do yet. It stops taps
   by accident, not a determined older child. Shows in the open picker, or in a box of its own.
   o: title, why (one line), yes and no (button words), danger (a red yes). Resolves true only for the right answer. */
const sum=()=>{const a=12+Math.floor(Math.random()*8),b=6+Math.floor(Math.random()*4);return{a,b,ans:a*b}};
function grownUp(o={}){style();return new Promise(res=>{const own=!ov;if(own){optsNow={};openBox()}
  let q=sum();const end=ok=>{closing=null;if(own)close();res(ok)};closing=()=>res(false);
  const paint=msg=>{ov.innerHTML=`<div class="pf-box"><form class="pf-gate" autocomplete="off">${head(esc(o.title||'For grown-ups'),false)}
    ${o.why?`<p>${esc(o.why)}</p>`:''}
    <label class="pf-nick">Grown-ups: what is ${q.a} × ${q.b}?<input name="ans" inputmode="numeric" maxlength="4" aria-describedby="pfGm"></label>
    <p class="pf-note" id="pfGm" aria-live="polite">${msg||'This check keeps the change from happening by accident.'}</p>
    <div class="pf-row"><button class="pf-btn" type="button" data-a="no">${esc(o.no||'Back')}</button><button class="pf-btn ${o.danger?'no':'go'}" type="submit">${esc(o.yes||'OK')}</button></div></form></div>`;
    const f=ov.querySelector('form');f.querySelector('[data-a=no]').onclick=()=>end(false);
    f.onsubmit=e=>{e.preventDefault();const v=f.ans.value.replace(/\D/g,'');if(!v)return paint('Type the answer in the box first.');
      if(+v===q.ans)return end(true);q=sum();paint('That isn’t it, so nothing changed. Here’s a new sum.')};
    f.ans.focus()};
  paint()})}

function init(){style();paintChips();document.querySelectorAll('[data-player]').forEach(b=>b.addEventListener('click',()=>picker({reload:true})));
  /* this tab's player was removed (in another tab): ask again before anything is saved */
  const t=ss.get(TAB);if(t&&!find(t))picker({required:true,reload:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
/* Another tab changed the players: pick up new names, but keep this tab on its own player.
   If this tab's player was removed there, reload so nothing is saved for a deleted player. */
window.addEventListener('storage',e=>{if(e.key!==STORE)return;const mine=current().id;S=load();
  if(!find(mine)){location.reload();return}paintChips()});

return{canSave,AVATARS,list,current,select,add,update,remove,resetWorld,adopt,isAdopted,prefix,key,label,avatar,face,picker,picked,paintChips,grownUp,played,playedMap,daysMap,wonMap,timeMap,clockDay,dayOf,MAX};
})();

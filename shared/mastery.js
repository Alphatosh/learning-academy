/* Wickhollow mastery: which levels each player has mastered (3 stars in the level's game), room by room, for the town map.
   It only reads what the rooms already save, so nothing new is kept and a child's earlier play counts from the start:
     - the room's best-stars save ({level: stars}), named in shared/academy-map.js (TRACK), and
     - the room's My Burrow stickers (shared/burrow.js), one per mastered level.
   A level counts as mastered if either says so. A room with no levels counts as done once it has been played.

   Load shared/profiles.js, shared/academy-map.js and shared/burrow.js first.
     Mastery.room('code-quest/binary/')  {room, world, total, done, played, state}
                                         done: how many levels are mastered; played: when it was last played (0 if never)
                                         state: 'dark' (not played yet), 'started' (played, nothing mastered yet),
                                                'glow' (some levels mastered), 'lit' (every level mastered, or played if it has none)
     Mastery.world('code')               the same for a whole world: {world, rooms:[...], total, done, lit}
     Mastery.suggest()                   a room to go back to: the most recently played one that isn't lit yet, or null
   Everything is for the player who is playing now, on this device only. Lights never go out: nothing here is ever lowered. */
window.Mastery=(()=>{
const PR=()=>window.Profiles,MAP=()=>window.AcademyMap;
function read(k){try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v==='object'?v:{}}catch(e){return{}}}
const keyOf=(prefix,k)=>{const P=PR();return P?P.key(prefix,k):prefix+k};
/* each room's mastered levels from its stickers: {room path: Set of level names} */
function fromStickers(){const B=window.Burrow,out={};if(!B||!B.mine)return out;
  for(const s of B.mine()){const S=B.STICKERS[s.id];if(!S||!S.room)continue;(out[S.room]=out[S.room]||new Set()).add(String(S.level!=null?S.level:s.id))}
  return out}
function playedMap(){const P=PR();try{return P&&P.playedMap?P.playedMap(P.current().id):{}}catch(e){return{}}}

function roomState(r,stk,pl){const w=MAP().world(r.world),total=r.levels||0,keys=r.keys||Array.from({length:total},(_,i)=>String(i+1));
  const got=new Set(stk[r.path]||[]);
  if(r.best){const b=read(keyOf(w.prefix,r.best));for(const k of keys)if((+b[k]||0)>=3)got.add(k)}
  const done=keys.filter(k=>got.has(k)).length,played=+pl[r.path]||0;
  const state=total?(done>=total?'lit':done?'glow':played?'started':'dark'):(played?'lit':'dark');
  return{room:r,world:w,total,done,played,state}}

function room(path){const r=MAP()&&MAP().roomAt(path);return r?roomState(r,fromStickers(),playedMap()):null}
function all(){const M=MAP();if(!M)return[];const stk=fromStickers(),pl=playedMap();return M.ROOMS.map(r=>roomState(r,stk,pl))}
function world(id){const rooms=all().filter(x=>x.room.world===id);
  return{world:MAP().world(id),rooms,total:rooms.reduce((a,x)=>a+x.total,0),done:rooms.reduce((a,x)=>a+x.done,0),lit:rooms.filter(x=>x.state==='lit').length}}
function suggest(){return all().filter(x=>x.played&&x.state!=='lit').sort((a,b)=>b.played-a.played)[0]||null}
return{room,all,world,suggest}})();

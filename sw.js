/* Offline copies for the Academy (registered by shared/voice.js).
   - Recorded voice clips (…/voice/<10 hex>.mp3): never change once made (their name comes from their words), so they
     are served from the copy on this device when there is one, and saved the first time they are fetched.
     Most clips now live inside packs (…/voice/pack-<10 hex>.mp3): shared/voice.js fetches a clip's part of its pack and
     saves the clip in the same store itself, so packs and parts of files pass straight through here and are not kept.
     The grown-ups' page can also save every clip at once into the same store, or remove them.
   - Everything else on this site but the films (pages, scripts, pictures, fonts): fetched fresh when online, so updates arrive at once,
     and saved, so a page that was opened once still opens offline.
   Only this site's own files are kept. Nothing is sent anywhere; this only keeps copies of what the device already loaded. */
const CLIPS='academy-voice-v1',PAGES='academy-pages-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('academy-')&&k!==CLIPS&&k!==PAGES)await caches.delete(k);
  await self.clients.claim()})()));
const isClip=u=>/\/voice\/[0-9a-f]{10}\.mp3$/.test(u.pathname),isPack=u=>/\/voice\/pack-[0-9a-f]{10}\.mp3$/.test(u.pathname);
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(new URL('./',self.registration.scope).pathname))return;
  if(r.headers.has('range')||isPack(u)||/\.(mp4|webm|m4v|mov)$/i.test(u.pathname))return;   // films and voice packs come from the site as before
  if(isClip(u)){e.respondWith((async()=>{const c=await caches.open(CLIPS),hit=await c.match(r,{ignoreSearch:true});if(hit)return hit;
    const res=await fetch(r);if(res.ok)c.put(r,res.clone()).catch(()=>{});return res})());return}
  e.respondWith((async()=>{const c=await caches.open(PAGES);
    try{const res=await fetch(r);if(res.ok&&res.type==='basic')c.put(r,res.clone()).catch(()=>{});return res}
    catch(err){const hit=await c.match(r,{ignoreSearch:true});if(hit)return hit;
      if(r.mode==='navigate'){const home=await c.match(new URL('./index.html',self.registration.scope).href);if(home)return home}
      throw err}})())});

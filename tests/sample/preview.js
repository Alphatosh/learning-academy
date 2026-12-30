/* Builds one self-contained page that shows the grown-ups' page with the made-up family in family.js, to look at or share as
   a preview:   node tests/sample/preview.js /tmp/preview.html
   It is the real page with its scripts and fonts put inside it and its storage swapped for one in memory. It isn't part of the
   site: don't save it in the repo. Buttons that would open a room say so instead. */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'../..'),F=p=>fs.readFileSync(path.join(ROOT,p));
const out=process.argv[2];if(!out){console.error('Say where to write it: node tests/sample/preview.js /tmp/preview.html');process.exit(2)}
let h=String(F('grown-ups.html'));const js=p=>`<script>${String(F(p)).replace(/<\/script/g,'<\\/script')}</script>`;
h=h.replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n/g,'');
h=h.replace('<link href="shared/fonts/fonts.css" rel="stylesheet">',()=>`<style>${String(F('shared/fonts/fonts.css')).replace(/url\((['"]?)([^)'"]+)\1\)/g,(m,q,u)=>`url(data:font/woff2;base64,${F('shared/fonts/'+u).toString('base64')})`)}</style>`);
h=h.replace(/<script src="([^"]+)"><\/script>/g,(m,p)=>/^voice\/|shared\/voice\.js/.test(p)?'':js(p));
h=h.replace('<script>',()=>js('tests/sample/family.js')+'\n<script>');
h=h.replace('<main>','<p style="margin:0;padding:8px 16px;background:#ffcf3d;color:#2e2300;font-weight:700;text-align:center">Preview with made-up children. Nothing here is a real child’s progress.</p>\n<main>');
h=h.replace('</body>',`<script>document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||/^https?:/.test(a.getAttribute('href')))return;e.preventDefault();e.stopPropagation();
const s=document.querySelector('#said');s.textContent=a.matches('[data-play]')?'In the app, this opens “'+a.querySelector('.nm').firstChild.textContent+'” with '+Profiles.label(Profiles.list().find(p=>p.id===shown))+' playing.':'In the app, this goes back to the town.';s.scrollIntoView({block:'center',behavior:'smooth'})},true)</script>\n</body>`);
fs.writeFileSync(out,h);console.log(`Wrote ${out} (${Math.round(h.length/1024)} KB)`);

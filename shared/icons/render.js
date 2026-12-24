/* Makes the PNG app icons from icon.svg. Run from the repo root: node shared/icons/render.js shared/icons
   Needs Playwright with Chromium (CHROME=<path> to use another Chrome). */
const {chromium}=(()=>{for(const p of['playwright','/opt/node22/lib/node_modules/playwright'])try{return require(p)}catch(e){}throw new Error('Playwright is not installed')})(),fs=require('fs'),path=require('path');
const dir=process.argv[2]||__dirname,svg=fs.readFileSync(path.join(dir,'icon.svg'),'utf8');
(async()=>{const b=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{})});
for(const[name,size]of[['icon-192.png',192],['icon-512.png',512],['apple-touch-icon.png',180]]){
  const p=await b.newPage({viewport:{width:size,height:size}});
  await p.setContent(`<html><body style="margin:0">${svg.replace('<svg ',`<svg width="${size}" height="${size}" `)}</body></html>`);
  await p.screenshot({path:path.join(dir,name),omitBackground:false});await p.close()}
await b.close()})();

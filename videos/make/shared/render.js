/* Draws a film without a browser: runs film.html's canvas code with Skia. Needs npm's @napi-rs/canvas (put it outside the repo and
   set NODE_PATH), and the folder in FONTS holding ComicRelief-Bold.ttf and Baloo2.ttf (Google Fonts, open licence).
     node ../shared/render.js . sheet out.jpg 1 12.5 30     a sheet of stills at those seconds
     node ../shared/render.js . frames 0 240 folder         pictures 0 to 239, FPS a second (render.sh does the whole film) */
const fs=require('fs'),path=require('path'),vm=require('vm');
const {createCanvas,Path2D,GlobalFonts,ImageData}=require('@napi-rs/canvas');
const FONTS=process.env.FONTS||'/tmp/fonts';
for(const[f,n]of[['ComicRelief-Bold.ttf','Comic Relief'],['Baloo2.ttf','Baloo 2']])if(!GlobalFonts.registerFromPath(path.join(FONTS,f),n))throw new Error('No '+f+' in '+FONTS);
const FPS=+process.env.FPS||24;
const dir=path.resolve(process.argv[2]),mode=process.argv[3];
const html=fs.readFileSync(path.join(dir,'film.html'),'utf8');
const cv=createCanvas(1280,720);
const ctx={console,Math,JSON,Path2D,ImageData,location:{hash:''},
 document:{getElementById:()=>cv,createElement:()=>createCanvas(1,1),fonts:{load:()=>({then:f=>f()})}}};
ctx.window=ctx;vm.createContext(ctx);
const srcs=[...html.matchAll(/<script(?: src=([^>]+))?>([\s\S]*?)<\/script>/g)].map(m=>m[1]?fs.readFileSync(path.join(dir,m[1]),'utf8'):m[2]);
// let/const at the top level of separate scripts share one global scope in a browser: run them as one script
vm.runInContext(srcs.join('\n;\n')+'\n;globalThis.__draw=draw;globalThis.__TL=TL;',ctx);
const pic=t=>{ctx.__draw(t);return cv.toBuffer('image/jpeg',92)};
if(mode==='sheet'){
 const out=process.argv[4],ts=process.argv.slice(5).map(Number),n=ts.length,rows=Math.ceil(n/2);
 const S=createCanvas(1288,rows*364),s=S.getContext('2d');s.fillStyle='#fff';s.fillRect(0,0,S.width,S.height);
 ts.forEach((t,i)=>{ctx.__draw(t);s.drawImage(cv,(i%2)*644+2,Math.floor(i/2)*364+2,640,360);s.fillStyle='#000';s.font='bold 18px sans-serif';s.fillText(String(t),(i%2)*644+8,Math.floor(i/2)*364+22)});
 fs.writeFileSync(out,S.toBuffer('image/jpeg',90));
}else if(mode==='frames'){
 const N=Math.round(ctx.__TL.dur*FPS),A=+process.argv[4]||0,B=+process.argv[5]||N;for(let i=A;i<Math.min(B,N);i++){const b=pic(i/FPS+1e-4);if(process.argv[6])fs.writeFileSync(path.join(process.argv[6],String(i).padStart(5,'0')+'.jpg'),b);else fs.writeSync(1,b)}
}

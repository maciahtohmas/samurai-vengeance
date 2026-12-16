// Player light: close-ups of the samurai standing on stages 2, 26 and 31 (dark backdrops).
// Usage: node light.js <repo> <out-dir>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],out=process.argv[3];const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png'}[path.extname(f)]||'application/octet-stream');
const PORT=8700+Math.floor(Math.random()*90);
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(PORT);
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:2});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','1');`);
await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(1200);await p.evaluate(()=>{try{enterGame('tap');}catch(e){}});await p.waitForTimeout(400);
for(const L of [2,26,31]){await p.evaluate(L=>{goMenu();highestLvl=Math.max(highestLvl,L);startGame('normal',L);try{dismissBoss();}catch(e){}enemies.forEach(e=>e.x=-9999);P.x=60;},L);await p.waitForTimeout(1500);
 await p.screenshot({path:`${out}/light_${L}.png`,clip:{x:0,y:180,width:200,height:140}});}
console.log('errs',errs);await b.close();process.exit(0);})();

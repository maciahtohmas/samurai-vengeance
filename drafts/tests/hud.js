// HUD check: health and Ki bars at low health and full Ki on phone (landscape, portrait) and desktop, and that the "?" help button hides after stage 3.
// Usage: node hud.js <repo> <out-dir>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],out=process.argv[3];const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png'}[path.extname(f)]||'application/octet-stream');
const PORT=8700+Math.floor(Math.random()*90);
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(PORT);
(async()=>{const b=await chromium.launch();const errs=[];
for(const [tag,vp] of [['land',{width:844,height:390}],['port',{width:390,height:844}],['desk',{width:1280,height:720}]]){
 const c=await b.newContext({viewport:vp,isMobile:tag!=='desk',hasTouch:tag!=='desk',deviceScaleFactor:2});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','1');`);
 await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(1200);await p.evaluate(()=>{try{enterGame('tap');}catch(e){}});await p.waitForTimeout(400);
 await p.evaluate(()=>{goMenu();startGame('normal',2);});await p.waitForTimeout(1500);
 await p.evaluate(()=>{P.hp=P.maxHp*.22;P.focus=P.maxFocus;updateHUD();});await p.waitForTimeout(300);
 const h=Math.min(vp.height,200);await p.screenshot({path:`${out}/hud_${tag}.png`,clip:{x:0,y:0,width:vp.width,height:h}});
 const hb=await p.evaluate(()=>getComputedStyle(document.getElementById('helpBtn')).display);
 await p.evaluate(()=>{goMenu();highestLvl=Math.max(highestLvl,6);startGame('normal',6);});await p.waitForTimeout(800);
 const hb6=await p.evaluate(()=>getComputedStyle(document.getElementById('helpBtn')).display+' lvl'+lvl);
 console.log(tag,'help stage2',hb,'stage6',hb6);await c.close();}
console.log('errs',errs);await b.close();process.exit(0);})();

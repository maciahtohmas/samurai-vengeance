// TODOME prompt at phone, small phone, landscape and desktop sizes. Usage: node todome-fit.js <repo> <asset-root> <out-prefix>
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],asset=process.argv[3],out=process.argv[4];
const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4','.webm':'video/webm'}[path.extname(f)]||'application/octet-stream');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(u==='/'||u==='/index.html'?root:asset,u);if(u==='/')f=path.join(root,'index.html');fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(0);
const VP=[['port',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}],['land',{viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1}],['se',{viewport:{width:375,height:667},isMobile:true,hasTouch:true,deviceScaleFactor:1}],['desk',{viewport:{width:1280,height:720},deviceScaleFactor:1}]];
(async()=>{const b=await chromium.launch();const res={};
for(const [n,o] of VP){for(const first of [true,false]){
 const c=await b.newContext(o);const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','${first?0:1}');`);
 await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1500);
 await p.evaluate(()=>{try{enterGame('tap');}catch(e){}});await p.waitForTimeout(300);
 await p.evaluate(()=>{highestLvl=10;goMenu();startGame('normal',10);});await p.waitForTimeout(2500);await p.evaluate(()=>{for(const id of ['bossIntro','storyP']){try{document.getElementById(id).classList.remove('active');}catch(e){}}try{gState='playing';}catch(e){}});await p.waitForTimeout(300);
 const info=await p.evaluate(()=>{try{if(typeof dismissBoss==='function')dismissBoss();}catch(e){}
   const e=enemies.find(x=>x.isBoss);if(!e)return {err:'noboss',lvl,n:enemies.length};
   if(!localStorage.getItem('x'))localStorage.removeItem('x');
   _todomeStart(e);return {VW,VH,WZ};});
 await p.waitForTimeout(first?600:400);
 // measure the widest text line the prompt draws
 const m=await p.evaluate(()=>{const g=fx,H=VH,W=VW;const out={};g.save();
   g.font='800 '+Math.round(H*.045)+'px "Cinzel",Georgia,serif';out.prompt=g.measureText('Press these buttons in order').width;
   g.font='900 '+Math.round(H*.12)+'px "Cinzel Decorative","Cinzel",Georgia,serif';out.title=g.measureText('TODOME!').width;g.restore();out.W=W;out.H=H;return out;});
 await p.screenshot({path:`${out}_${n}_${first?'first':'later'}.png`});
 res[n+(first?'_first':'_later')]={...info,...m,errs};await c.close();}}
console.log(JSON.stringify(res,null,0));await b.close();srv.close();})();

// Close-ups of an archer drawing and loosing with the player level, above and
// below, one row each, saved as <out>.d/row_col.png.
// Usage: node archer-pose.js <repo> <out.png>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],out=process.argv[3]||'enemy.png';const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(0);
const DRAW=[40,27,20,13,6,1,89,86,84];
const ROWS=[['level',DRAW.map(c=>({c,py:0}))],['above',DRAW.map(c=>({c,py:-140}))],['below',DRAW.map(c=>({c,py:110}))]];
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:960,height:560},deviceScaleFactor:2});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','1');`);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1500);await p.evaluate(()=>{try{enterGame('tap');}catch(e){}});await p.waitForTimeout(400);
await p.evaluate(()=>{goMenu();startGame('normal',3);window.loop=function(){};});
await p.waitForTimeout(400);
const shots=[];
for(const [name,cells] of ROWS){const row=[];
 for(const q of cells){
  const st=await p.evaluate(q=>{
   let e=enemies.find(x=>x.type==='archer'&&!x.isBoss);
   if(!e){e=enemies.find(x=>!x.isBoss);if(!e)return {err:'no enemy'};e.type='archer';}
   enemies.forEach(x=>{if(x!==e)x.x=-9999;});
   e.x=420;e.face=-1;e.vx=0;e.hop=null;e.landT=0;e.hurtT=0;e.dieAt=0;e.ph=0;e.shotCD=q.c;
   P.gnd=true;P.x=e.x-260;P.y=e.y+e.h-P.h+q.py;
   try{ drawBG();drawGame();drawFG();}catch(x){return {err:x.message};}
   const r=document.querySelector('canvas').getBoundingClientRect();
   return {x:r.left+(e.x+e.w/2)*WZ,y:r.top+(e.y+e.h)*WZ,s:WZ};},q);
  if(st.err){errs.push(st.err);continue;}
  const w=130*st.s,h=130*st.s;
  row.push(await p.screenshot({clip:{x:st.x-w/2,y:st.y-h+14*st.s,width:w,height:h}}));}
 shots.push([name,row]);}
const tmp=path.resolve(out)+'.d';fs.mkdirSync(tmp,{recursive:true});
shots.forEach(([n,row],i)=>row.forEach((buf,j)=>fs.writeFileSync(`${tmp}/${i}_${j}.png`,buf)));
console.log('rows',shots.map(r=>r[0]+':'+r[1].length).join(' '),'errs',JSON.stringify([...new Set(errs)]));await b.close();srv.close();})();

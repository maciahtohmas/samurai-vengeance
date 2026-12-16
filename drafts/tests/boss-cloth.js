// Cloak and hakama secondary motion on the stage 10 boss: walking forward,
// stopping (the cloth should keep swaying, then settle), and a swing.
// Frames are drawn in sequence so the springs carry over between cells.
// Usage: node boss-cloth.js <repo> <out.png>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],out=process.argv[3]||'enemy.png';const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(0);
const ROWS=[
 ['walk then stop',[0,1,2,3,4,5,6,7,8,9].map(i=>({k:i<5?'walk':'stop'}))],
 ['swing',[8,18,28,34,38,42,46,50,54,57].map(t=>({k:'sw',t}))]];
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:960,height:560},deviceScaleFactor:2});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','1');`);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1500);await p.evaluate(()=>{try{enterGame('tap');}catch(e){}});await p.waitForTimeout(400);
await p.evaluate(()=>{goMenu();highestLvl=Math.max(highestLvl||1,10);startGame('normal',10);window.loop=function(){};});
await p.waitForTimeout(300);await p.addStyleTag({content:'#bossIntro,.ov{display:none!important}'});
await p.waitForTimeout(400);
const shots=[];
for(const [name,cells] of ROWS){const row=[];
 for(const q of cells){
  const st=await p.evaluate(q=>{
   const e=enemies.find(x=>x.isBoss);if(!e)return {err:'no boss'};
   enemies.forEach(x=>{if(x!==e)x.x=-9999;});
   if(!window._clInit){e.x=420;e._clA=null;window._clInit=1;}
   e.face=-1;e.vx=0;e.hurtT=0;e.dieAt=0;e.stun=0;e._kneel=false;e.shotT=40;e._lastShotT=40;e._recAn=null;
   P.gnd=true;P.y=e.y+e.h-P.h;P.x=100;P.atk=false;
   let n=1;
   if(q.k==='walk'){n=6;}
   if(q.k==='stop'){n=5;}
   if(q.k==='sw'){e.sw=1;e.swT=q.t;n=1;}else{e.sw=0;e.swT=0;}
   for(let i=0;i<n;i++){e.an+=1;if(q.k==='walk'){e.x-=2.6;e.vx=-2.6;}
    if(i<n-1){try{drawGame();}catch(x){return {err:x.message};}}}
   try{ drawBG();drawGame();drawFG();}catch(x){return {err:x.message};}
   const r=document.querySelector('canvas').getBoundingClientRect();
   return {x:r.left+(e.x+e.w/2)*WZ,y:r.top+(e.y+e.h)*WZ,s:WZ};},q);
  if(st.err){errs.push(st.err);continue;}
  const w=190*st.s,h=200*st.s;
  row.push(await p.screenshot({clip:{x:st.x-w/2,y:st.y-h+14*st.s,width:w,height:h}}));}
 shots.push([name,row]);}
const tmp=path.resolve(out)+'.d';fs.mkdirSync(tmp,{recursive:true});
shots.forEach(([n,row],i)=>row.forEach((buf,j)=>fs.writeFileSync(`${tmp}/${i}_${j}.png`,buf)));
console.log('rows',shots.map(r=>r[0]+':'+r[1].length).join(' '),'errs',JSON.stringify([...new Set(errs)]));await b.close();srv.close();})();

// Close-ups of a swordsman in its poses (walk, ready as the player closes in,
// strike, flinch), one row each, saved as <out>.d/row_col.png.
// Usage: node enemy-pose.js <repo> <out.png>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],out=process.argv[3]||'enemy.png';const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(0);
const ROWS=[
 ['walk',[0,1,2,3,4,5,6,7].map(i=>({k:'walk',ph:i*Math.PI/4}))],
 ['ready',[160,130,110,95,80,65,50,40].map(d=>({k:'ready',d}))],
 ['strike',[82,80,78,76,73,70,66,62].map(a=>({k:'atk',a}))],
 ['death',[0,.1,.2,.35,.5,.65,.75,.9,1].map(d=>({k:'die',d}))],
 ['heavy hit',[14,12,10,8,6,4,2,0].map(h=>({k:'big',h}))],
 ['guard break',[64,60,56,48,36,24,12,4].map(g=>({k:'gb',g}))],
 ['flinch',[7,6,5,4,3,2,1,0].map(h=>({k:'hurt',h}))]];
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:960,height:560},deviceScaleFactor:2});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','1');`);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1500);await p.evaluate(()=>{try{enterGame('tap');}catch(e){}});await p.waitForTimeout(400);
await p.evaluate(()=>{goMenu();startGame('normal',3);window.loop=function(){};});
await p.waitForTimeout(400);
const shots=[];
for(const [name,cells] of ROWS){const row=[];
 for(const q of cells){
  const st=await p.evaluate(q=>{
   const e=enemies.find(x=>!x.isBoss&&x.type!=='archer'&&x.type!=='tengu');if(!e)return {err:'no swordsman'};
   enemies.forEach(x=>{if(x!==e)x.x=-9999;});
   e.x=420;e.face=-1;e.vx=0;e.hop=null;e.landT=0;e.hurtT=0;e.atkCD=0;e.dieAt=0;e.ph=0;e._rdy=0;e._hT0=7;e._hBig=0;e._gb=0;e._flashT=0;e.shieldBroken=true;
   P.gnd=true;P.y=e.y+e.h-P.h;P.x=1200;P.atk=false;
   if(q.k==='walk'){e.vx=-2.5;e.ph=q.ph;}
   if(q.k==='ready'){P.x=e.x+e.w/2-q.d-P.w/2;for(let i=0;i<30;i++){try{drawEnemy&&0}catch(x){}} }
   if(q.k==='atk'){e.atkCD=q.a;}
   if(q.k==='hurt'){e.hurtT=q.h;e.hurtDir=1;}
   if(q.k==='big'){e.hurtT=q.h;e._hT0=14;e._hBig=1;e.hurtDir=1;}
   if(q.k==='gb'){e._gb=q.g;}
   if(q.k==='die'){e.dieAt=performance.now()-q.d*CORPSE_MS;}
   try{ if(q.k==='ready'){for(let i=0;i<30;i++){gx.save();drawEnemy(e);gx.restore();}} drawBG();drawGame();drawFG();}catch(x){return {err:x.message};}
   const r=document.querySelector('canvas').getBoundingClientRect();
   return {x:r.left+(e.x+e.w/2)*WZ,y:r.top+(e.y+e.h)*WZ,s:WZ};},q);
  if(st.err){errs.push(st.err);continue;}
  const w=130*st.s,h=130*st.s;
  row.push(await p.screenshot({clip:{x:st.x-w/2,y:st.y-h+14*st.s,width:w,height:h}}));}
 shots.push([name,row]);}
const tmp=path.resolve(out)+'.d';fs.mkdirSync(tmp,{recursive:true});
shots.forEach(([n,row],i)=>row.forEach((buf,j)=>fs.writeFileSync(`${tmp}/${i}_${j}.png`,buf)));
console.log('rows',shots.map(r=>r[0]+':'+r[1].length).join(' '),'errs',JSON.stringify([...new Set(errs)]));await b.close();srv.close();})();

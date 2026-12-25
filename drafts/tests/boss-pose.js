// Close-ups of a boss (stage 10 unless given): entrance roar, throw wind-up and
// follow-through, melee swing with its recovery, and the flinch, one row each, saved as
// <out>.d/row_col.png. Usage: node boss-pose.js <repo> <out.png> [stage]
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],out=process.argv[3]||'enemy.png';const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(0);
const ROWS=[
 ['walk',[0,8,16,24,32,40,48,56].map(t=>({k:'walk',t}))],
 ['rage',[0,10,20,30,40,50,60,70].map(t=>({k:'rage',t}))],
 ['roar',[2,10,18,24,30,40,50,60,68].map(t=>({k:'roar',t}))],
 ['throw',[{w:18},{w:10},{w:4},{w:1},{r:0},{r:3},{r:6},{r:9},{r:12}].map(q=>({k:'throw',...q}))],
 ['swing',[8,18,28,34,38,42,46,50,54,57].map(t=>({k:'sw',t}))],
 ['parried',[50,46,42,36,28,20,12,4].map(t=>({k:'stun',t}))],
 ['flinch',[7,6,5,4,3,2,1,0].map(h=>({k:'hurt',h}))]];
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:960,height:560},deviceScaleFactor:2});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','1');`);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1500);await p.evaluate(()=>{try{enterGame('tap');}catch(e){}});await p.waitForTimeout(400);
await p.evaluate(L=>{goMenu();highestLvl=Math.max(highestLvl||1,L);startGame('normal',L);window.loop=function(){};},+process.argv[4]||10);
await p.waitForTimeout(700);await p.addStyleTag({content:'#bossIntro,.ov{display:none!important}'});
await p.waitForTimeout(400);
const shots=[];
for(const [name,cells] of ROWS){const row=[];
 for(const q of cells){
  const st=await p.evaluate(q=>{
   const e=enemies.find(x=>x.isBoss);if(!e)return {err:'no boss'};
   enemies.forEach(x=>{if(x!==e)x.x=-9999;});
   e.x=380;e.face=-1;e.vx=0;e.hurtT=0;e.dieAt=0;e.sw=0;e.swT=0;e.stun=0;e._kneel=false;e.an=500;e._roarT=0;e.phase=1;e.shotT=40;e._lastShotT=40;e._recAn=null;
   P.gnd=true;P.y=e.y+e.h-P.h;P.x=150;P.atk=false;
   if(q.k==='throw'){if(q.w!=null){e.shotT=q.w;e._lastShotT=q.w;}else{e.shotT=68-q.r;e._lastShotT=e.shotT;e._recAn=e.an-q.r;}}
   if(q.k==='sw'){e.sw=1;e.swT=q.t;}
   if(q.k==='walk'){e.vx=-1.5;e.an=500+q.t;}
   if(q.k==='rage'){e.phase=2;e.an=500+q.t;}
   if(q.k==='roar'){e._roarN=ROAR_T;e._roarT=ROAR_T-q.t;}
   if(q.k==='stun'){e.stun=q.t;}
   if(q.k==='hurt'){e.hurtT=q.h;e.hurtDir=1;}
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

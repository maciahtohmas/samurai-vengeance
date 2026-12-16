// Close-ups of the samurai in every pose (run cycle, jump, tuck, land, dash,
// the three sword swings), stitched into one sheet to check by eye.
// Usage: node player-pose.js <repo> <out.png>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],out=process.argv[3]||'poses.png';const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(0);
const ROWS=[
 ['run',[0,1,2,3,4,5,6,7].map(i=>({k:'run',ph:i*Math.PI/4}))],
 ['jump',[{k:'idle'},{k:'takeoff'},{k:'rise'},{k:'tuck',d:14},{k:'tuck',d:6},{k:'fall'},{k:'land',l:8},{k:'land',l:4}]],
 ['cut 1',[0,.1,.2,.27,.34,.42,.55,.8].map(t=>({k:'atk',s:0,t}))],
 ['cut 2',[0,.1,.2,.27,.34,.42,.55,.8].map(t=>({k:'atk',s:1,t}))],
 ['cut 3',[0,.1,.2,.27,.34,.42,.55,.8].map(t=>({k:'atk',s:2,t}))],
 ['double jump',[28,25,22,19,16,12,8,4].map(d=>({k:'tuck',d}))],
 ['idle',[0,1,2,3,4,5,6,7].map(i=>({k:'idle',g:i*70}))],
 ['parry',[{k:'parry',h:0},{k:'parry',h:13},{k:'parry',h:10},{k:'parry',h:7},{k:'parry',h:4},{k:'parry',h:1}]],
 ['hurt',[14,12,10,8,6,4,2,0].map(h=>({k:'hurt',h}))],
 ['death',[0,.1,.2,.35,.5,.65,.75,.9,1].map(d=>({k:'death',d}))],
 ['dash',[10,8,6,4,2,1].map(t=>({k:'dash',t})).concat([10,7,4,1].map(t=>({k:'skid',t})))],
 ['walk',[{k:'walk',ph:1},{k:'walk',ph:2.5}]]];
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:960,height:560},deviceScaleFactor:2});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','1');`);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1500);await p.evaluate(()=>{try{enterGame('tap');}catch(e){}});await p.waitForTimeout(400);
await p.evaluate(()=>{goMenu();startGame('normal',2);window.loop=function(){};enemies.forEach(e=>{e.x=-9999});P.x=300;});
await p.waitForTimeout(300);
const shots=[];
for(const [name,cells] of ROWS){const row=[];
 for(const q of cells){
  const st=await p.evaluate(q=>{
   P.atk=false;P.dash=false;P.parry=false;P.vx=0;P.vy=0;P.gnd=true;_wasGnd=true;_landT=0;_dblT=0;_airT=0;_hurtT=0;_lastHp=P.hp;_phT=0;_parry=0;P.parry=false;_pStop=0;_deathAt=0;_dashOn=false;_skidT=0;_lastJumps=P.jumps=2;P.ph=0;
   if(q.k==='run'){P.vx=9;P.ph=q.ph;}
   if(q.k==='walk'){P.vx=3;P.ph=q.ph;}
   if(q.k==='takeoff'){P.gnd=false;_wasGnd=false;P.vy=-11;_airT=2;P.jumps=1;_lastJumps=1;}
   if(q.k==='rise'){P.gnd=false;_wasGnd=false;P.vy=-6;_airT=20;P.jumps=1;_lastJumps=1;}
   if(q.k==='fall'){P.gnd=false;_wasGnd=false;P.vy=7;_airT=30;P.jumps=1;_lastJumps=1;}
   if(q.k==='tuck'){P.gnd=false;_wasGnd=false;P.vy=q.d>12?-9:q.d>6?-3:3;_airT=20;_dblT=q.d+1;P.jumps=0;_lastJumps=0;}
   if(q.k==='land'){_landT=q.l+1;}
   if(q.k==='idle'){gt=q.g;}
   if(q.k==='death'){_deathAt=performance.now()-q.d*DEATH_MS;}
   if(q.k==='parry'){P.parry=true;_parry=1;_phT=q.h;_phStr=1.05;}
   if(q.k==='hurt'){_hurtT=q.h;_hurtSide=-1;}
   if(q.k==='dash'){P.dash=true;P.dashT=q.t;P.vx=17;_dashOn=true;_dashT0=10;}
   if(q.k==='skid'){_dashOn=false;_skidT=q.t;}
   if(q.k==='atk'){P.atk=true;P.comboStep=q.s;P.maxAtk=COMBO_MOVES[q.s].maxAtk;P.atkT=Math.round(P.maxAtk*(1-q.t));}
   try{drawBG();drawGame();drawFG();}catch(x){return {err:x.message};}
   const r=document.querySelector('canvas').getBoundingClientRect();
   return {x:r.left+(P.x+P.w/2)*WZ,y:r.top+(P.y+P.h)*WZ,s:WZ};},q);
  if(st.err){errs.push(st.err);continue;}
  const w=120*st.s,h=130*st.s;
  row.push(await p.screenshot({clip:{x:st.x-w/2,y:st.y-h+14*st.s,width:w,height:h}}));}
 shots.push([name,row]);}
fs.mkdirSync(path.dirname(path.resolve(out)),{recursive:true});
const tmp=path.resolve(out)+'.d';fs.mkdirSync(tmp,{recursive:true});
shots.forEach(([n,row],i)=>row.forEach((buf,j)=>fs.writeFileSync(`${tmp}/${i}_${j}.png`,buf)));
console.log('rows',shots.map(r=>r[0]+':'+r[1].length).join(' '),'errs',JSON.stringify(errs));await b.close();srv.close();})();

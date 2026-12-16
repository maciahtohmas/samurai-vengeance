// Threat-sense ring: an archer draws and fires at the player; saves close-ups
// while it draws, while the arrow flies, and inside parry reach.
// Usage: node sense.js <repo> <out.png>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],out=process.argv[3]||'sense.png';const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const PORT=8700+Math.floor(Math.random()*90);
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(PORT);
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:960,height:560},deviceScaleFactor:2});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','1');`);
await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(1500);await p.evaluate(()=>{try{enterGame('tap');}catch(e){}});await p.waitForTimeout(400);
const info=await p.evaluate(()=>{let L=0;for(let l=5;l<60&&!L;l++){if(l%10===0)continue;goMenu();highestLvl=Math.max(highestLvl,l);startGame('normal',l);if(enemies.some(e=>e.type==='archer'))L=l;}
 _devGodMode=true;window.loop=function(){};const a=enemies.find(e=>e.type==='archer');
 enemies.forEach(e=>{if(e!==a){e.x=-9999;}});P.x=a.x+(a.x>400?-330:330);P.y=a.y+a.h-P.h;P.vy=0;a.shotCD=27;window._A=a;
 return {L};});
const shots=[],log=[];
for(let f=0;f<80;f++){
 const st=await p.evaluate(()=>{update();try{drawBG();drawGame();drawFG();}catch(x){return {err:x.message};}
   const q=projs.find(q=>!q.done);const r=document.querySelector('canvas').getBoundingClientRect();
   return {x:r.left+(P.x+P.w/2)*WZ,y:r.top+(P.y+P.h/2)*WZ,s:WZ,cd:Math.round(window._A.shotCD),q:q?Math.round(Math.hypot(q.x-P.x-P.w/2,q.y-P.y-P.h/2)):null};});
 if(st.err){errs.push(st.err);break;}
 log.push(st.q);
 const pick=(f===14)||(st.q!==null&&st.q<420&&st.q>300&&!shots.mid)||(st.q!==null&&st.q<200&&!shots.near);
 if(pick){if(st.q!==null&&st.q<200)shots.near=1;else if(st.q!==null)shots.mid=1;const w=200*st.s,h=140*st.s;shots.push(await p.screenshot({clip:{x:Math.max(0,st.x-w/2),y:Math.max(0,st.y-h/2),width:w,height:h}}));}
}
shots.forEach((s,i)=>fs.writeFileSync(out.replace('.png',`_${i}.png`),s));
console.log(JSON.stringify(info),'shots',shots.length,'dists',log.filter(x=>x!==null).slice(0,40).join(','),'errs',errs);await b.close();process.exit(0);})();

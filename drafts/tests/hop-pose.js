// Renders one enemy jump (crouch, rise, fall, land) and saves a strip of
// close-ups, so the jump pose can be checked by eye. Usage: node hop-pose.js <repo> <out.png>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],out=process.argv[3]||'hop.png';const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const PORT=8700+Math.floor(Math.random()*90);
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(PORT);
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:960,height:560},deviceScaleFactor:3});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','1');`);
await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(1500);await p.evaluate(()=>{try{enterGame('tap');}catch(e){}});await p.waitForTimeout(400);
const info=await p.evaluate(()=>{goMenu();highestLvl=Math.max(highestLvl,4);startGame('normal',4);_devGodMode=true;window.loop=function(){};
 const e=enemies.find(x=>x.type==='grunt'||x.type==='shield');P.x=e.x-300;
 const pl={l:{y:e.y+e.h-90},tx:e.x+90,lo:e.x,hi:e.x+200};_hopStart(e,pl);window._E=e;
 return {type:e.type,parts:_epartsReady,T:e.hop.T};});
const shots=[];const total=info.T+6+12;
for(let f=0;f<total;f++){
 const st=await p.evaluate(()=>{update();const e=window._E;e.vx=0;try{drawBG();drawGame();drawFG();}catch(x){}
   const r=document.querySelector('canvas').getBoundingClientRect();
   return {x:r.left+(e.x+e.w/2)*WZ,y:r.top+e.y*WZ,s:WZ,w:e.hop?e.hop.w:-1,l:e.landT||0};}).catch(x=>({err:x.message}));
 if(st.err){errs.push(st.err);break;}
 if([2,5,10,18,24].includes(f)||f===total-10||f===total-6){const cw=110*st.s,chh=130*st.s;shots.push(await p.screenshot({clip:{x:st.x-cw/2,y:st.y-40*st.s,width:cw,height:chh}}));}
}
fs.mkdirSync(path.dirname(path.resolve(out)),{recursive:true});shots.forEach((s,i)=>fs.writeFileSync(out.replace('.png',`_${i}.png`),s));
console.log(JSON.stringify(info),'shots',shots.length,'errs',errs);await b.close();process.exit(0);})();

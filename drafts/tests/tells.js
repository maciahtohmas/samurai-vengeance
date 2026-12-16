// Attack warnings: screenshots a tengu mid wind-up and an archer just before release.
// Usage: node tells.js <repo> <outdir>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],out=process.argv[3];const PORT=8900+Math.floor(Math.random()*90);
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.end(d);});}).listen(PORT);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:844,height:390}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');`);
await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(1500);
const info=await p.evaluate(()=>{try{enterGame('tap');}catch(e){}try{goMenu();}catch(e){}highestLvl=999;
 let T=0,A=0;for(let l=2;l<400&&(!T||!A);l++){startGame('normal',l);if(!T&&enemies.some(e=>e.type==='tengu'))T=l;if(!A&&enemies.some(e=>e.type==='archer'))A=l;}return {T,A};});
console.log('found',JSON.stringify(info));
// tengu: put it above the player and trigger the wind-up
await p.evaluate(L=>{let t;for(let k=0;k<200&&!t;k++){startGame('normal',L);t=enemies.find(e=>e.type==='tengu');}try{dismissBoss();}catch(e){}
 enemies=enemies.filter(e=>e===t);t.x=P.x+P.w/2-t.w/2;t.y=P.y-150;t.hoverY=t.y;t.diveT=0;window._tg=t;},info.T);
let st=[];for(let i=0;i<60;i++){await p.waitForTimeout(16);const v=await p.evaluate(()=>({w:_tg.windT||0,d:_tg.diving||0}));st.push(v);if(v.w>0&&v.w<8)break;}
await p.screenshot({path:out+'/tengu_wind.png'});
// archer: hold just before release
await p.evaluate(L=>{let a;for(let k=0;k<200&&!a;k++){startGame('normal',L);a=enemies.find(e=>e.type==='archer');}enemies=enemies.filter(e=>e===a);a.x=P.x+260;a.y=P.y+P.h-a.h;a.face=-1;a.shotCD=6;a.patMin=a.x-1;a.patMax=a.x+1;window._ar=a;},info.A);
await p.waitForTimeout(40);await p.screenshot({path:out+'/archer_tell.png'});
console.log(JSON.stringify(info),JSON.stringify(st.slice(0,3)),JSON.stringify(st.slice(-2)),'errs',errs);await b.close();process.exit(0);})();

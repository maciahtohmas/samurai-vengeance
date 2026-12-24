// Records one boss fighting, camera on the boss. Same random seed for every build so two versions can be compared.
// Usage: node record-boss-compare.js <repo> <outdir> <stage> <frames>
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const [d,out,L,NF]=[process.argv[2],process.argv[3],+process.argv[4],+process.argv[5]];fs.mkdirSync(out,{recursive:true});
const T={html:'text/html',webp:'image/webp',png:'image/png',jpg:'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(d,u),(e,x)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':T[u.split('.').pop()]||'application/octet-stream'});r.end(x);});}).listen(0,async()=>{
const b=await chromium.launch();const errs=[];const p=await (await b.newContext({viewport:{width:854,height:480},deviceScaleFactor:3})).newPage();await p.route(/^https?:\/\/(?!127)/,r=>r.abort());p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{for(const [k,v] of [['sv5_gdpr','declined'],['sv5_tut_done','1'],['sv5_todome_seen','1'],['sv5_news_2026_12','1'],['sv5_news_2026_12b','1']])localStorage.setItem(k,v);});
await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(2000);
await p.evaluate(L=>{enterGame('tap');highestLvl=100;startGame('normal',L);},L);await p.waitForTimeout(1200);
await p.addStyleTag({content:'body>*:not(canvas):not(:has(canvas)){visibility:hidden!important}#tc,#pauseBtn,.notif,#notifs,#notif,#hintPill{display:none!important}'});
await p.evaluate(()=>{try{dismissBoss()}catch(e){}_hintsOn=false;window.loop=function(){};_devGodMode=true;
 DPR=window.devicePixelRatio;[[bgC,bx],[gc,gx],[fgC,fx]].forEach(([c,ctx])=>{c.width=Math.round(innerWidth*DPR);c.height=Math.round(innerHeight*DPR);ctx.setTransform(DPR*WZ,0,0,DPR*WZ,0,0);});
 let s=7;Math.random=()=>(s=s*16807%2147483647)/2147483647;
 const e=enemies.find(x=>x.isBoss);P.x=VW*.42;P.y=_groundY-P.h;P.face=1;e.x=VW*.42+130;e.y=_groundY-e.h;for(let i=0;i<30;i++)update();});
let cx=null;const W=270,H=225;
for(let i=0;i<NF;i++){const q=await p.evaluate(()=>{for(let k=0;k<2;k++){P.hp=P.maxHp;P.inv=5;P.vx=0;floats&&(floats.length=0);update();}drawBG();drawGame();drawFG();const e=enemies.find(x=>x.isBoss);P.face=e.x>P.x?1:-1;return [((e.x+e.w/2)*.72+(P.x+P.w/2)*.28)*WZ,_groundY*WZ,e.sw];});
 cx=cx===null?q[0]:cx+(q[0]-cx)*.12;await p.screenshot({path:`${out}/f${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:90,clip:{x:Math.max(0,Math.min(854-W,cx-W/2)),y:Math.min(480-H,q[1]-H*.86),width:W,height:H}});}
console.log(L,d.split('/').pop(),errs.slice(0,2));await b.close();srv.close();});

// Parrying the boss (reach parry and contact parry) must leave him facing
// the player and pushed away, with no facing flip-flop afterwards. Dec 16
// playtest: he turned his back and jittered.
// Usage: node boss-parry.js <repo>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(0);
(async()=>{const b=await chromium.launch();const errs=[];const p=await b.newPage({viewport:{width:960,height:560}});p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_tut_done','1');`);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1500);
await p.evaluate(()=>{try{enterGame('tap');}catch(e){}goMenu();highestLvl=Math.max(highestLvl||1,10);startGame('normal',10);});
await p.waitForTimeout(500);await p.evaluate(()=>{try{dismissBoss();}catch(e){}});await p.waitForTimeout(2500);
const r=await p.evaluate(()=>{const e=enemies.find(x=>x.isBoss);if(!e)return {err:'no boss'};
 e._roarT=0;e.sw=0;e.atkCD=0;e.stun=0;e.x=500;P.x=e.x-60;P.y=e.y+e.h-P.h;P.gnd=true;P.hp=P.maxHp;
 const x0=e.x;P.parry=true;P.parryT=10;_reachParry();
 const face0=e.face,toward=(P.x+P.w/2)>(e.x+e.w/2)?1:-1;P.parry=false;
 const faces=[];for(let i=0;i<90;i++){update();faces.push(e.face);}
 let flips=0;for(let i=1;i<faces.length;i++)if(faces[i]!==faces[i-1])flips++;
 return {face0,toward,stunN:e._stunN,moved:e.x-x0,flips};});
const ok=!r.err&&r.face0===r.toward&&r.moved>5&&r.flips<=1;
console.log(JSON.stringify(r),'errs',JSON.stringify(errs));console.log(ok?'PASS':'FAIL');await b.close();srv.close();})();

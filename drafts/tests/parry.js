// Parry a swordsman in real play: no damage taken, its guard breaks (it
// staggers back facing the player, can't hit), then it fights again.
// Usage: node parry.js <repo>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':ct(f)});r.end(d);});}).listen(0,async()=>{
const b=await chromium.launch();const errs=[];const p=await (await b.newContext({viewport:{width:960,height:560}})).newPage();p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','1');`);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1500);await p.evaluate(()=>{try{enterGame('tap');}catch(e){}});await p.waitForTimeout(300);
const r=await p.evaluate(async()=>{goMenu();highestLvl=Math.max(highestLvl||1,3);startGame('normal',3);
  const wait=ms=>new Promise(r=>setTimeout(r,ms));await wait(600);
  const e=enemies.find(x=>!x.isBoss&&x.type!=='archer'&&x.type!=='tengu'&&x.type!=='shield');if(!e)return {err:'no swordsman'};
  enemies.forEach(x=>{if(x!==e)x.x=-9999;});
  P.inv=0;P.gnd=true;P.y=e.y+e.h-P.h;P.x=e.x-P.w+10;P.face=1;e.face=-1;e.atkCD=0;e.vx=-2;
  const hp0=P.hp;doParry();
  let got=null;for(let i=0;i<40&&!got;i++){await wait(16);if(e._gb>0)got={gb:e._gb,face:e.face,toward:(P.x+P.w/2)>(e.x+e.w/2)?1:-1};}
  if(!got)return {err:'no guard break',hp0,hp:P.hp};
  const x1=e.x;await wait(500);const mid={face:e.face,toward:(P.x+P.w/2)>(e.x+e.w/2)?1:-1,moved:e.x-x1,gb:e._gb};
  await wait(1300);
  return {hp0,hp:P.hp,got,mid,after:e._gb,atkCD:e.atkCD};});
console.log(JSON.stringify(r),'errs',JSON.stringify(errs));
const ok=r&&!r.err&&r.hp===r.hp0&&r.got.face===r.got.toward&&r.mid.face===r.mid.toward&&r.after===0;
console.log(ok?'PASS':'FAIL');await b.close();srv.close();});

// The boss falls into finisher range on the same frame the player falls to
// zero (Dec 16 playtest: SECOND WIND and TODOME stacked on screen). The
// finisher must win: player alive, no Second Wind banner, no death.
// Usage: node todome-clash.js <repo>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(0);
(async()=>{const b=await chromium.launch();const errs=[];const p=await b.newPage({viewport:{width:960,height:560}});p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_tut_done','1');`);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1500);
await p.evaluate(()=>{try{enterGame('tap');}catch(e){}goMenu();highestLvl=Math.max(highestLvl||1,10);startGame('normal',10);});
await p.waitForTimeout(500);await p.evaluate(()=>{try{dismissBoss();}catch(e){}});await p.waitForTimeout(2500);
const r=await p.evaluate(()=>{const e=enemies.find(x=>x.isBoss);if(!e)return {err:'no boss'};
 e._roarT=0;e.hp=e.maxHp*.04;P.hp=-3;update();
 const a={todome:!!_todome,banner:_banner&&_banner.text,g:gState,hp:P.hp,wind:_secondWindUsed};
 for(let i=0;i<5;i++)update();
 a.after={todome:!!_todome,banner:_banner&&_banner.text,g:gState,hp:P.hp};return a;});
const ok=!r.err&&r.todome&&!r.banner&&r.g==='playing'&&r.hp>0&&r.after.g==='playing'&&!r.after.banner;
console.log(JSON.stringify(r),'errs',JSON.stringify(errs));console.log(ok?'PASS':'FAIL');await b.close();srv.close();})();

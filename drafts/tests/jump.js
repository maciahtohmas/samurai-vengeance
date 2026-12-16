// Tap-or-hold jump: measures how high the player rises when the jump key is
// held, tapped (released after 2 frames), released after 12 frames, and when
// jumping with no key held (a buffered or scripted jump, always full).
// Usage: node jump.js <repo>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];const PORT=8700+Math.floor(Math.random()*90);
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200);r.end(d);});}).listen(PORT);
(async()=>{const b=await chromium.launch();const errs=[];const p=await b.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');localStorage.setItem('sv5_tut_done','1');`);
await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(1200);await p.evaluate(()=>{try{enterGame('tap');}catch(e){}});await p.waitForTimeout(300);
const r=await p.evaluate(()=>{goMenu();startGame('normal',2);window.loop=function(){};_devGodMode=true;enemies.forEach(e=>e.x=-9999);
 const g=(ledges.find(l=>l.isGround)||{y:_groundY});
 const run=(hold)=>{P.x=40;P.y=g.y-P.h;P.vy=0;P.vx=0;P.gnd=true;P.jumps=2;for(let i=0;i<5;i++)update();
   const y0=P.y;if(hold!==null)keys.ArrowUp=true;doJump();let top=y0;
   for(let f=0;f<80;f++){if(hold!==null&&f>=hold)keys.ArrowUp=false;update();top=Math.min(top,P.y);if(P.gnd&&f>3)break;}
   keys.ArrowUp=false;return Math.round(y0-top);};
 return {held:run(999),tap2:run(2),release12:run(12),noKey:run(null)};});
const ok=r.held>r.release12&&r.release12>r.tap2&&r.noKey===r.held&&r.tap2>=r.held*.55;
console.log(JSON.stringify(Object.assign({pass:ok},r)),'errs',errs);await b.close();process.exit(0);})();

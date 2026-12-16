const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];const ct=f=>({'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const PORT=8800+Math.floor(Math.random()*90);
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(PORT);
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:844,height:390}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','1');`);
await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(1500);await p.evaluate(()=>{try{enterGame('tap');}catch(e){}});await p.waitForTimeout(500);
const snap=()=>p.evaluate(()=>({g:gState,coins,slain:ST.bossesSlain,daily:_inDailyBossRun,dbBtn:getComputedStyle(document.getElementById('dailyBossBtn')).display,menu:document.getElementById('menu').classList.contains('active'),lvl,hi:highestLvl,bosshp:enemies[0]&&Math.round(enemies[0].hp)}));
await p.evaluate(()=>{highestLvl=12;checkDailyBoss();});const a=await snap();
await p.evaluate(()=>{startDailyBoss();_devGodMode=true;
 window._bot=setInterval(()=>{if(gState!=='playing')return;
  if(_todome){const T=_todome;if(T.ready<=0){const k=T.seq[T.idx];if(k==='atk')doAtk();else if(k==='parry')doParry();else doJump();}return;}
  if(_fin)return;const e=enemies.find(x=>x.hp>0);if(!e)return;const dx=e.x+e.w/2-(P.x+P.w/2);
  keys.ArrowLeft=keys.ArrowRight=false;if(Math.abs(dx)>60)keys[dx>0?'ArrowRight':'ArrowLeft']=true;else P.face=dx>0?1:-1;
  if(Math.abs(dx)<90)doAtk();},120);});
let t=0;for(;t<90;t++){await p.waitForTimeout(1000);const s=await snap();if(s.menu)break;}
await p.waitForTimeout(500);const bb=await snap();
const again=await p.evaluate(()=>{const c0=coins;_completeDailyBoss();return coins-c0;});console.log("second reward",again);
console.log(JSON.stringify({secs:t,before:a,after:bb,coinGain:bb.coins-a.coins,slainGain:bb.slain-a.slain}));console.log('errs',errs);await b.close();process.exit(0);})();

const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];
const ct=f=>({'.html':'text/html','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.mp4':'video/mp4','.webm':'video/webm','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'}[path.extname(f)]||'application/octet-stream');
const PORT=8900+Math.floor(Math.random()*90);
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(PORT);
(async()=>{const b=await chromium.launch();const errs=[];const out={};
async function page(init){const c=await b.newContext({viewport:{width:844,height:390}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');`+(init||''));
 await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(1500);await p.evaluate(()=>{try{enterGame('tap');}catch(e){}});await p.waitForTimeout(600);return [c,p];}
const snap=p=>p.evaluate(()=>({g:gState,paused,lvl,hi:highestLvl,coins,slain:ST.bossesSlain,daily:_inDailyBossRun,lastDaily:_lastRunDaily,dbBtn:getComputedStyle(document.getElementById('dailyBossBtn')).display,menu:document.getElementById('menu').classList.contains('active'),combo,ps:document.getElementById('pauseScreen').classList.contains('active'),go:document.getElementById('goScreen').classList.contains('active'),hp:P.hp}));
// S1 daily boss win
let [c,p]=await page(`localStorage.setItem('sv5_tut_done','1');`);
await p.evaluate(()=>{highestLvl=12;checkDailyBoss();});
const s1a=await snap(p);
await p.evaluate(()=>{startDailyBoss();});await p.waitForTimeout(300);
await p.evaluate(()=>{const e=enemies[0];e.hp=0;});
await p.waitForTimeout(3500);
await p.evaluate(()=>{if(_todome){for(const k of _todome.seq){_todome.ready=0;_todomeInput(k);}}});
await p.waitForTimeout(6000);
const s1b=await snap(p);
out.S1={before:s1a,after:s1b,coinGain:s1b.coins-s1a.coins,slainGain:s1b.slain-s1a.slain};
await c.close();
// S2 daily boss lose -> retry -> lose -> menu -> Continue
[c,p]=await page(`localStorage.setItem('sv5_tut_done','1');`);
await p.evaluate(()=>{highestLvl=12;lvl=12;checkDailyBoss();startDailyBoss();});await p.waitForTimeout(400);
await p.evaluate(()=>{P.hp=1;P.inv=0;P.hp=0;});await p.waitForTimeout(4000);
const s2a=await snap(p);
await p.evaluate(()=>retryGame());await p.waitForTimeout(500);
const s2b=await snap(p);
await p.evaluate(()=>{P.inv=0;P.hp=0;});await p.waitForTimeout(4000);
await p.evaluate(()=>goMenu());await p.waitForTimeout(300);
await p.evaluate(()=>continueGame());await p.waitForTimeout(800);
const s2c=await snap(p);
out.S2={afterDeath:s2a,afterRetry:s2b,afterContinue:s2c,boss:await p.evaluate(()=>enemies.map(e=>e.name||e.type))};
await c.close();
// S3 pause -> menu -> premium -> back -> continue
[c,p]=await page(`localStorage.setItem('sv5_tut_done','1');`);
await p.evaluate(()=>{highestLvl=5;startGame('normal',5);});await p.waitForTimeout(800);
await p.evaluate(()=>{combo=7;doPause();});const s3a=await snap(p);
await p.evaluate(()=>goMenu());await p.evaluate(()=>{try{openP('premP');}catch(e){}});await p.waitForTimeout(300);
await p.evaluate(()=>{try{closeP('premP');}catch(e){}});await p.evaluate(()=>continueGame());await p.waitForTimeout(800);
const s3b=await snap(p);
await p.keyboard.press('ArrowRight');const x0=await p.evaluate(()=>P.x);await p.keyboard.down('ArrowRight');await p.waitForTimeout(500);await p.keyboard.up('ArrowRight');const x1=await p.evaluate(()=>P.x);
out.S3={paused:s3a,afterContinue:s3b,moved:x1-x0};
// S4 gift double claim + offline coins
const g=await p.evaluate(()=>{localStorage.setItem('sv5_gift',JSON.stringify({first:'2000-1-1'}));const c0=coins;claimGift();const c1=coins;claimGift();return [c1-c0,coins-c1];});
out.S4={gift:g};
await c.close();
console.log(JSON.stringify(out,null,1));console.log('errs',errs);await b.close();process.exit(0);})();

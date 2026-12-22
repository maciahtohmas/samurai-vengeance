// Screenshots in Japanese and Korean, errors, and lines still in English.
// Usage: node lang.js <repo> <out folder>
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],out=process.argv[3];
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}const x=path.extname(f);r.writeHead(200,{'content-type':({'.html':'text/html; charset=utf-8','.txt':'text/plain; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.png':'image/png'})[x]||'application/octet-stream'});r.end(d);});}).listen(0);
const run=async(b,L)=>{const c=await b.newContext({...devices['iPhone 13']});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','1');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');`);
await p.goto(`http://localhost:${srv.address().port}/?lang=${L}`);await p.waitForTimeout(1500);
const shot=n=>p.screenshot({path:`${out}/${L}-${n}.jpg`,type:'jpeg',scale:'css'});
await shot('1splash');await p.evaluate(()=>{ST.gamesPlayed=5;enterGame('tap');highestLvl=12;goMenu();});await p.waitForTimeout(500);await shot('2menu');
for(const [n,id] of [['3set','settingsP'],['4how','tutP'],['5dojo','shopP'],['6ach','achP']]){await p.evaluate(id=>{document.querySelectorAll('.ov.active').forEach(o=>o.classList.remove('active'));if(id==='achP')try{openAchievements();}catch(e){}document.getElementById(id).classList.add('active');},id);await p.waitForTimeout(250);await shot(n);}
await p.evaluate(()=>{document.querySelectorAll('.ov.active').forEach(o=>o.classList.remove('active'));startGame('normal',10);});await p.waitForTimeout(600);await shot('7intro');
await p.evaluate(()=>{dismissBoss();const e=enemies[0];e._roared=1;_sigStart(e,DIFF.normal);});await p.waitForTimeout(250);await shot('8fight');
await p.evaluate(()=>{_secondWindUsed=true;_devGodMode=false;P.inv=0;P.hp=0;});await p.waitForTimeout(2600);await shot('9death');
const m=await p.evaluate(()=>[..._svMiss]);console.log(L,'errs',errs,'still English:',m.length);if(L==='ja')console.log(m.map(x=>x.slice(0,90)).join(' | '));await c.close();};
(async()=>{const b=await chromium.launch();await Promise.all(['ja','ko'].map(L=>run(b,L)));await b.close();srv.close();})();

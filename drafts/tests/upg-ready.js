// Usage: node upg-ready.js <repo> <out-dir>
// Upgrade reminders: pause menu Dojo button with count, stage clear button that opens the Dojo on top.
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],out=process.argv[3];fs.mkdirSync(out,{recursive:true});
const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4','.webm':'video/webm','.svg':'image/svg+xml'}[path.extname(f)]||'application/octet-stream');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(0);
(async()=>{const b=await chromium.launch();const out=[];
for(const [n,o] of [['land',{viewport:{width:844,height:390},isMobile:true,hasTouch:true}],['desk',{viewport:{width:1280,height:800}}]]){
 const c=await b.newContext({...o,deviceScaleFactor:1});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');localStorage.setItem('sv5_tut_done','1');`);
 await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1500);
 await p.evaluate(()=>{try{enterGame('tap');}catch(e){}});await p.waitForTimeout(800);
 await p.evaluate(()=>{document.querySelectorAll('.ov.active').forEach(o=>o.classList.remove('active'));coins=400;startGame('normal',3);});await p.waitForTimeout(1500);
 await p.evaluate(()=>doPause());await p.waitForTimeout(300);
 const pz=await p.evaluate(()=>document.getElementById('pauseDojo').textContent);
 await p.screenshot({path:process.argv[3]+'/upg-pause-'+n+'.png'});
 await p.evaluate(()=>{document.getElementById('pauseDojo').click();});await p.waitForTimeout(300);
 const shop=await p.evaluate(()=>({open:document.getElementById('shopP').classList.contains('active'),paused}));
 await p.evaluate(()=>{closeP('shopP');enemies.forEach(e=>e.hp=0);enemies=[];_finishHold=0;});await p.waitForTimeout(2200);
 await p.evaluate(()=>{const s=document.getElementById('storyP');if(s)s.classList.remove('active');});await p.waitForTimeout(300);
 const lc=await p.evaluate(()=>({g:gState,txt:document.getElementById('lcUpg').textContent,d:document.getElementById('lcUpg').style.display}));
 await p.screenshot({path:process.argv[3]+'/upg-lc-'+n+'.png'});
 if(!lc.txt){await c.close();continue;}await p.evaluate(()=>document.querySelector('#lcUpg button').click());await p.waitForTimeout(300);
 const z=await p.evaluate(()=>{const r=document.querySelector('#shopP .panel').getBoundingClientRect();const el=document.elementFromPoint(r.left+r.width/2,r.top+30);return {top:!!el.closest('#shopP')};});
 await p.evaluate(()=>{buyUpg('hp');closeP('shopP');});const lc2=await p.evaluate(()=>document.getElementById('lcUpg').textContent);
 out.push({n,pz,shop,lc,z,lc2,errs});await c.close();}
const pass=out.length===2&&out.every(o=>/ready/.test(o.pz)&&o.shop.open&&o.lc.g==='lvlcmp'&&/Dojo|Upgrade/.test(o.lc.txt)&&o.z.top&&!o.errs.length);console.log(JSON.stringify(out),pass?'PASS':'FAIL');await b.close();srv.close();})();

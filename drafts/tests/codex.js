// Boss scrolls: locked before the boss, opened after; the stage clear note
// appears once; screenshots of the list and a scroll at phone and desktop.
// Usage: node codex.js <repo> [outdir]
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(0);
(async()=>{const b=await chromium.launch();const out=process.argv[3]||'.';const res=[];const errs=[];
for(const [tag,vp] of [['desk',{width:1280,height:720}],['land',{width:844,height:390}],['port',{width:390,height:844}]]){
const p=await b.newPage({viewport:vp});p.on('pageerror',e=>errs.push(tag+': '+e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','1');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');`);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1500);
const a=await p.evaluate(()=>{try{enterGame('tap');}catch(e){}goMenu();highestLvl=1;localStorage.removeItem('sv5_grades');return {open0:_codexOpen(0)};});
// beat the stage 10 boss
await p.evaluate(()=>{highestLvl=10;startGame('normal',10);});await p.waitForTimeout(500);await p.evaluate(()=>{try{dismissBoss();}catch(e){}});await p.waitForTimeout(2000);
await p.evaluate(()=>{P.inv=1e9;_lowFx=true;const e=enemies.find(x=>x.isBoss);e._roarT=0;e.hp=e.maxHp*.04;_todomeStart(e);});await p.waitForTimeout(1300);await p.evaluate(()=>{_todome.seq.forEach(k=>_todomeInput(k));});await p.waitForFunction(()=>document.getElementById('lcScreen').classList.contains('active'),null,{timeout:15000}).catch(()=>{});
await p.waitForTimeout(600);
const c=await p.evaluate(()=>({lc:document.getElementById('lcScreen').classList.contains('active'),note:getComputedStyle(document.getElementById('lcCodex')).display,txt:document.getElementById('lcCodex').textContent,open0:_codexOpen(0),open1:_codexOpen(1)}));
await p.screenshot({path:out+'/codex-clear-'+tag+'.png'});
await p.evaluate(()=>{goMenu();openScroll();});await p.waitForTimeout(1500);
await p.screenshot({path:out+'/codex-list-'+tag+'.png'});
await p.evaluate(()=>{document.querySelector('.sc-row[data-b="0"]').click();});await p.waitForTimeout(1000);
await p.screenshot({path:out+'/codex-scroll-'+tag+'.png'});
const d=await p.evaluate(()=>({story:document.getElementById('storyP').classList.contains('active'),name:document.querySelector('#stLines .st-line').textContent,seen:localStorage.getItem('sv5_codex_seen')}));
res.push({tag,a,c,d});await p.close();}
console.log(JSON.stringify(res),'errs',JSON.stringify(errs));
const ok=res.every(r=>!r.a.open0&&r.c.lc&&r.c.note==='block'&&r.c.open0&&!r.c.open1&&r.d.story&&/Tetsuzan/.test(r.d.name)&&r.d.seen==='[0]')&&!errs.length;
console.log(ok?'PASS':'FAIL');await b.close();srv.close();})();

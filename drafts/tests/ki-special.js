// Ki special: the clock-driven effect plays through the time stop, cuts every enemy, then clears.
// Usage: node ki-special.js <repo> [outdir]
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(0);
(async()=>{const b=await chromium.launch();const out=process.argv[3]||'.';const res=[];const errs=[];
for(const [tag,vp] of [['land',{width:844,height:390}],['port',{width:390,height:844}],['desk',{width:1280,height:720}]]){
const p=await b.newPage({viewport:vp});p.on('pageerror',e=>errs.push(tag+': '+e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');`);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1500);
await p.evaluate(()=>{try{enterGame('tap');}catch(e){}goMenu();highestLvl=5;startGame('normal',5);});await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{P.inv=1e9;const n=enemies.length;P.focus=P.maxFocus;doSpc();return {n,targets:_kiFX&&_kiFX.tg.length,left:enemies.length,tStop};});
for(const ms of [150,420,700]){await p.waitForTimeout(ms===150?150:ms-(ms===420?150:420));await p.screenshot({path:out+'/ki-'+tag+'-'+ms+'.png'});}
await p.waitForTimeout(900);r.cleared=!(await p.evaluate(()=>_kiFX));
res.push({tag,r});await p.close();}
console.log(JSON.stringify(res),'errs',JSON.stringify(errs));
const ok=res.every(x=>x.r.n>0&&x.r.targets===x.r.n&&x.r.tStop>=70&&x.r.cleared)&&!errs.length;console.log(ok?'PASS':'FAIL');await b.close();srv.close();})();
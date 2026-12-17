// The finisher opens with Aizumi's portrait cut-in, and the three cuts still play after it.
// Usage: node cutin-fin.js <repo> [outdir]
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(0);
(async()=>{const b=await chromium.launch();const out=process.argv[3]||'.';const res=[];const errs=[];
for(const [tag,vp] of [['land',{width:844,height:390}],['port',{width:390,height:844}],['desk',{width:1280,height:720}]]){
const p=await b.newPage({viewport:vp});p.on('pageerror',e=>errs.push(tag+': '+e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','1');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');`);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1500);
await p.evaluate(()=>{try{enterGame('tap');}catch(e){}goMenu();highestLvl=10;startGame('normal',10);});await p.waitForTimeout(500);
await p.evaluate(()=>{try{dismissBoss();}catch(e){}});await p.waitForTimeout(2000);
await p.evaluate(()=>{P.inv=1e9;const e=enemies.find(x=>x.isBoss);e._roarT=0;e.hp=e.maxHp*.04;_todomeStart(e);});await p.waitForTimeout(1300);
const r=await p.evaluate(()=>{_todome.seq.forEach(k=>_todomeInput(k));return {fin:!!_fin,cut:_cutin&&_cutin.k,ft:_fin&&_fin.t};});
await p.waitForTimeout(300);await p.screenshot({path:out+'/cutfin-'+tag+'.png'});
r.mid=await p.evaluate(()=>({ft:_fin&&_fin.t,cut:!!_cutin}));
await p.waitForFunction(()=>document.getElementById('lcScreen').classList.contains('active'),null,{timeout:15000}).catch(()=>{});
r.lc=await p.evaluate(()=>document.getElementById('lcScreen').classList.contains('active'));
res.push({tag,r});await p.close();}
console.log(JSON.stringify(res),'errs',JSON.stringify(errs));
const ok=res.every(x=>x.r.fin&&x.r.cut==='aizumi'&&x.r.mid.cut&&x.r.mid.ft<=1&&x.r.lc)&&!errs.length;console.log(ok?'PASS':'FAIL');await b.close();srv.close();})();

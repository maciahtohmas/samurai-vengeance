// Iron Oni entrance: his portrait plays on the opening roar, once per stage visit (not on a retry).
// Usage: node cutin-boss.js <repo> [outdir]
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(0);
(async()=>{const b=await chromium.launch();const out=process.argv[3]||'.';const res=[];const errs=[];
for(const [tag,vp] of [['land',{width:844,height:390}],['port',{width:390,height:844}],['desk',{width:1280,height:720}]]){
const p=await b.newPage({viewport:vp});p.on('pageerror',e=>errs.push(tag+': '+e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','1');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');`);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1500);
const go=async()=>{await p.evaluate(()=>{try{enterGame('tap');}catch(e){}goMenu();highestLvl=10;startGame('normal',10);});await p.waitForTimeout(800);
 await p.evaluate(()=>{P.inv=1e9;try{dismissBoss();}catch(e){}});
 return await p.waitForFunction(()=>_cutin&&_cutin.k,null,{timeout:4000}).then(h=>h.jsonValue()).catch(()=>null);};
const r={first:await go()};
await p.waitForTimeout(250);await p.screenshot({path:out+'/cutboss-'+tag+'.png'});
await p.waitForTimeout(1200);r.second=await go();
res.push({tag,r});await p.close();}
console.log(JSON.stringify(res),'errs',JSON.stringify(errs));
const ok=res.every(x=>x.r.first==='boss0'&&!x.r.second)&&!errs.length;console.log(ok?'PASS':'FAIL');await b.close();srv.close();})();

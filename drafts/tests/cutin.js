// Perfect parry of a boss swing shows the crossed-blades cut-in once, then not again for 6 s.
// Usage: node cutin.js <repo> [outdir]
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(0);
(async()=>{const b=await chromium.launch();const out=process.argv[3]||'.';const res=[];const errs=[];
for(const [tag,vp] of [['land',{width:844,height:390}],['port',{width:390,height:844}],['desk',{width:1280,height:720}]]){
const p=await b.newPage({viewport:vp});p.on('pageerror',e=>errs.push(tag+': '+e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');`);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1500);
await p.evaluate(()=>{try{enterGame('tap');}catch(e){}goMenu();highestLvl=10;startGame('normal',10);});await p.waitForTimeout(500);
await p.evaluate(()=>{try{dismissBoss();}catch(e){}});await p.waitForTimeout(2000);
const r=await p.evaluate(()=>{P.inv=1e9;const loaded=!!_cutImgs.blades.ok;P.parryT=99;_clashWant=true;grantPunish(P.x,P.y);_clashWant=false;const a={loaded,on:!!_cutin,tStop};
 P.parryT=99;_clashWant=true;grantPunish(P.x,P.y);_clashWant=false;a.again=_cutin&&_cutin.t0;return a;});
await p.waitForTimeout(220);await p.screenshot({path:out+'/cutin-'+tag+'.png'});
await p.waitForTimeout(700);r.after=!!(await p.evaluate(()=>_cutin));
r.plain=await p.evaluate(()=>{P.parryT=0;_cutLast=-1e9;_clashWant=false;grantPunish(P.x,P.y);return !!_cutin;});
res.push({tag,r});await p.close();}
console.log(JSON.stringify(res),'errs',JSON.stringify(errs));
const ok=res.every(x=>x.r.loaded&&x.r.on&&x.r.tStop>=38&&!x.r.after&&!x.r.plain)&&!errs.length;console.log(ok?'PASS':'FAIL');await b.close();srv.close();})();

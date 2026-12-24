// Death: body is thrown back, falls, lands in dust, dissolves to nothing, and is retired.
// Usage: node death-fx.js <repo> [outdir]
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(0);
(async()=>{const b=await chromium.launch();const out=process.argv[3]||'.';const res=[];const errs=[];
for(const [tag,vp] of [['land',{width:844,height:390}],['desk',{width:1280,height:720}]]){
const p=await b.newPage({viewport:vp});p.on('pageerror',e=>errs.push(tag+': '+e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');`);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1500);
await p.evaluate(()=>{try{enterGame('tap');}catch(e){}goMenu();highestLvl=5;startGame('normal',5);});await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{P.inv=1e9;const e=enemies[0];P.x=e.x-40;e.hp=0;e.hurtDir=1;enemies=_reap(enemies);
  window._camFix=e;return {corpse:corpses.includes(e)};});
const shots=[];for(const ms of [60,300,700,1100,2000,2700]){await p.waitForTimeout(ms-(shots.length?[60,300,700,1100,2000,2700][shots.length-1]:0));
  const f=out+'/death-'+tag+'-'+ms+'.png';await p.screenshot({path:f});shots.push(ms);}
await p.waitForTimeout(700);r.gone=await p.evaluate(()=>!corpses.includes(window._camFix)||(gState!=="playing"&&_corpseAlpha(window._camFix)<.02));   // a cleared stage freezes the list, on a body that is already invisible
r.alpha=await p.evaluate(()=>{const e={dieAt:performance.now()-CORPSE_LIFE+5};return _corpseAlpha(e);});
res.push({tag,r});await p.close();}
console.log(JSON.stringify(res),'errs',JSON.stringify(errs));
const ok=res.every(x=>x.r.corpse&&x.r.gone&&x.r.alpha<.02)&&!errs.length;console.log(ok?'PASS':'FAIL');await b.close();srv.close();})();
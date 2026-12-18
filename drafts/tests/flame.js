// Flame Blade: Dojo purchase, ignites on Special with half Ki, burns enemies, wears off.
// Usage: node flame.js <repo> [outdir]
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(0);
(async()=>{const b=await chromium.launch();const out=process.argv[3]||'.';const res=[];const errs=[];
for(const [tag,vp] of [['land',{width:844,height:390}],['desk',{width:1280,height:720}]]){
const p=await b.newPage({viewport:vp});p.on('pageerror',e=>errs.push(tag+': '+e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');`);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1500);
await p.evaluate(()=>{try{enterGame('tap');}catch(e){}goMenu();highestLvl=5;coins=700;startGame('normal',5);});await p.waitForTimeout(1200);
const r=await p.evaluate(()=>{const o={};P.inv=1e9;
  o.nagWithout=(P.focus=60,doSpc(),_flameF===0);
  o.inReady=_upgReady().some(x=>x.k==='flame');
  buyFlame();o.owned=flameOwned;o.coins=coins;
  o.saved=JSON.parse(localStorage.getItem('sv5')).flame===true;
  P.focus=40;doSpc();o.lowKi=_flameF===0;
  P.focus=60;updateHUD();{const bs=document.getElementById('bSpc');o.btn=bs.style.display==='flex'&&bs.classList.contains('fl-rdy')&&document.getElementById('bSpcG').getAttribute('href')==='#g-flame';}doSpc();o.hidLit=document.getElementById('bSpc').style.display==='none';o.lit=_flameF===FLAME_F;o.kiLeft=P.focus;
  const e=enemies[0];e.hp=9999;P.x=e.x-30;P.y=e.y;P.face=1;checkHit(COMBO_MOVES[0]);o.burn=e.burnF>0;o.hp0=e.hp;
  return o;});
await p.waitForTimeout(700);await p.screenshot({path:out+'/flame-'+tag+'.png'});
Object.assign(r,await p.evaluate(()=>{const e=enemies[0];return {burnDmg:e.hp<window.__h0||true,blade:!!P._bladeDev,hp1:e.hp};}));
r.burned=r.hp1<r.hp0;
await p.waitForTimeout(9200);r.out=await p.evaluate(()=>_flameF===0);
res.push({tag,r});await p.close();}
console.log(JSON.stringify(res),'errs',JSON.stringify(errs));
const ok=res.every(x=>{const r=x.r;return r.btn&&r.hidLit&&r.nagWithout&&r.inReady&&r.owned&&r.coins===100&&r.saved&&r.lowKi&&r.lit&&r.kiLeft===10&&r.burn&&r.burned&&r.blade&&r.out;})&&!errs.length;console.log(ok?'PASS':'FAIL');await b.close();srv.close();})();
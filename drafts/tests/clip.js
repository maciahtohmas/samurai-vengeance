// Finisher clip: beat the stage 10 boss with the finisher and check a clip
// is recorded, offered on the stage clear screen, and saved to clip.<ext>.
// Usage: node clip.js <repo> [outdir]
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(0);
(async()=>{const b=await chromium.launch();const errs=[];const p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','1');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');`);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1500);
await p.evaluate(()=>{try{enterGame('tap');}catch(e){}goMenu();highestLvl=Math.max(highestLvl||1,10);startGame('normal',10);});
await p.waitForTimeout(500);await p.evaluate(()=>{try{dismissBoss();}catch(e){}});await p.waitForTimeout(2500);
const s0=await p.evaluate(()=>{_lowFx=false;const e=enemies.find(x=>x.isBoss);if(!e)return {err:'no boss'};e._roarT=0;e.hp=e.maxHp*.04;P.hp=P.maxHp;_todomeStart(e);return {rec:!!_clip,mime:_clip&&_clip.mime};});
await p.waitForTimeout(1300);
await p.evaluate(()=>{const T=_todome;T.seq.forEach(k=>_todomeInput(k));});
await p.waitForFunction(()=>!!_clipReady,null,{timeout:15000}).catch(()=>{});
const r=await p.evaluate(async()=>{const c=_clipReady;if(!c)return {ready:false,g:gState};
 const buf=new Uint8Array(await c.blob.arrayBuffer());let bin='';for(let i=0;i<buf.length;i+=8192)bin+=String.fromCharCode.apply(null,buf.subarray(i,i+8192));
 return {ready:true,ext:c.ext,size:c.blob.size,boss:c.boss,lvl:c.lvl,card:getComputedStyle(document.getElementById('clipCard')).display,lc:document.getElementById('lcScreen').classList.contains('active'),b64:btoa(bin)};});
if(r.b64){fs.writeFileSync(path.join(process.argv[3]||'.','clip.'+r.ext),Buffer.from(r.b64,'base64'));delete r.b64;}
const ok=!s0.err&&s0.rec&&r.ready&&r.size>20000&&r.card==='block'&&r.lc;
console.log(JSON.stringify(s0),JSON.stringify(r),'errs',JSON.stringify(errs));console.log(ok?'PASS':'FAIL');await b.close();srv.close();})();

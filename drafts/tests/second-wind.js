// Falling to a boss once shows the painted Second Wind picture, then play goes on at half health.
// Usage: node second-wind.js <repo> [outdir]
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const root=process.argv[2],out=process.argv[3];
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);fs.readFile(path.join(root,u==='/'?'index.html':u),(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':u==='/'?'text/html':/webp$/.test(u)?'image/webp':'application/octet-stream'});r.end(d);});}).listen(0,async()=>{
const b=await chromium.launch();let ok=true;
await Promise.all([['land',844,390,''],['port',390,844,''],['desk',1280,720,''],['ja',390,844,'ja']].map(async([n,width,height,lang])=>{const p=await b.newPage({viewport:{width,height}}),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
await p.addInitScript(l=>{for(const k of ['sv5_tut_done','sv5_todome_seen','sv5_news_2026_12','sv5_news_2026_12b'])localStorage.setItem(k,'1');localStorage.setItem('sv5_gdpr','declined');if(l)localStorage.setItem('sv5_lang',l);},lang);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1500);
await p.evaluate(()=>{enterGame('tap');highestLvl=10;startGame('normal',10);try{dismissBoss();}catch(e){}});await p.waitForTimeout(3000);
const a=await p.evaluate(()=>{P.hp=0;tStop=0;update();return {cut:_cutin&&_cutin.k,ban:!!_banner,hp:P.hp/P.maxHp,st:gState};});
await p.waitForTimeout(500);if(out)await p.screenshot({path:`${out}/sw_${n}.png`});await p.waitForTimeout(2200);
const z=await p.evaluate(()=>({cut:!!_cutin,st:gState,hp:P.hp}));
const g=a.cut==='wind'&&!a.ban&&a.st==='playing'&&Math.abs(a.hp-.5)<.02&&!z.cut&&!errs.length;ok=ok&&g;console.log(n,g?'PASS':'FAIL',JSON.stringify(a),JSON.stringify(z),errs);await p.close();}));
console.log(ok?'ALL PASS':'FAIL');await b.close();srv.close();});

// The painted hit words load, each one is seen, and PUNISH! waits for the word before it.
// Usage: node hit-words.js <repo> [outdir]
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const root=process.argv[2],out=process.argv[3];
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);fs.readFile(path.join(root,u==='/'?'index.html':u),(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':u==='/'?'text/html':/webp$/.test(u)?'image/webp':'application/octet-stream'});r.end(d);});}).listen(0,async()=>{
const b=await chromium.launch();let ok=true;
await Promise.all([['land',844,390,''],['port',390,844,''],['ja',844,390,'ja']].map(async([n,width,height,lang])=>{const p=await b.newPage({viewport:{width,height},deviceScaleFactor:2}),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
await p.addInitScript(l=>{for(const k of ['sv5_tut_done','sv5_todome_seen','sv5_news_2026_12','sv5_news_2026_12b'])localStorage.setItem(k,'1');localStorage.setItem('sv5_gdpr','declined');if(l)localStorage.setItem('sv5_lang',l);},lang);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(2500);
await p.evaluate(()=>{enterGame('tap');highestLvl=10;startGame('normal',10);try{dismissBoss();}catch(e){}});await p.waitForTimeout(3000);
const a=await p.evaluate(()=>{window.loop=()=>{};_cutin=null;_bossMsg=null;const seq=(first,perf)=>{floats=[];P.punishT=0;P.parryT=perf?7+pryLvl*3:1;addFloat(P.x,P.y,first,'#fff');grantPunish(P.x,P.y);const L=[];for(let i=0;i<60;i++){const w=floats.find(f=>f.word);if(w&&L[L.length-1]!==w.text)L.push(w.text);drawGame();}return L.join('>');};
 return {img:_pwd.ok,par:seq('PARRY!',0),stag:seq('STAGGERED!',0),perf:seq('PARRY!',1)};});
const g=a.img&&a.par==='PARRY!>PUNISH!'&&a.stag==='STAGGERED!>PUNISH!'&&a.perf==='PERFECT!>PUNISH!'&&!errs.length;ok=ok&&g;console.log(n,g?'PASS':'FAIL',JSON.stringify(a),errs);
if(out){await p.evaluate(()=>{_fxs=[];floats=[];const ws=Object.keys(HIT_WORDS),c=VW>VH?3:2;ws.forEach((t,i)=>floats.push({x:VW*(.3+(i%c)*(c>2?.2:.4)),y:_groundY-(VW>VH?70:120)-Math.floor(i/c)*60,text:lang_(t),color:'#fbbf24',life:50,maxLife:62,size:17,word:true,rank:5}));function lang_(t){return t;}drawBG();drawGame();drawFG();});await p.screenshot({path:`${out}/hw_${n}.png`});}
await p.close();}));console.log(ok?'ALL PASS':'FAIL');await b.close();srv.close();});

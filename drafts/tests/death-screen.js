// Death screen: new-best tile, boss bar on normal and boss stages, Enter retries.
// Usage: node death-screen.js <repo>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];const PORT=8600+Math.floor(Math.random()*90);
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.end(d);});}).listen(PORT);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:844,height:390}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');`);
await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(1500);
const read=()=>p.evaluate(()=>({g:gState,stage:goStage.textContent,best:goBest.textContent,bl:goBestL.textContent,nb:goBestT.classList.contains('nb'),L:goBossL.textContent,A:goBossA.textContent,segs:[...goSegs.children].map(i=>i.className).join(','),btn:goRetryBtn.textContent}));
// run starts at 17 (best 17), clears to 18, dies: new best
await p.evaluate(()=>{try{enterGame('tap');}catch(e){}try{goMenu();}catch(e){}highestLvl=17;startGame('normal',17);try{dismissBoss();}catch(e){}nextLevel();try{dismissBoss();}catch(e){}P.hp=0;});
await p.waitForTimeout(3200);const a=await read();
await p.keyboard.press('Enter');await p.waitForTimeout(300);const g1=await p.evaluate(()=>gState);
// die again on 18 after retry: not a new best
await p.evaluate(()=>{try{dismissBoss();}catch(e){}P.hp=0;});await p.waitForTimeout(3200);const b2=await read();
// boss stage
await p.evaluate(()=>{retryGame();highestLvl=20;startGame('normal',20);});await p.waitForTimeout(1500);await p.evaluate(()=>{try{dismissBoss();}catch(e){}_secondWindUsed=true;P.hp=0;});await p.waitForTimeout(3200);const c=await read();
const ok=a.nb&&a.bl==='New best!'&&a.L==='Next boss: stage 20'&&a.A==='2 stages away'&&g1==='playing'&&!b2.nb&&c.L==='Boss stage 20'&&/Retry boss/.test(c.btn);
console.log(JSON.stringify({a,g1,b2,c}),ok?'PASS':'FAIL','errs',errs);await b.close();process.exit(0);})();

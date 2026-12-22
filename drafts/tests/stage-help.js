// Losing an ordinary stage: nothing the first time, a tip that matches the
// killer from the second, the easier offer from the third, and the player's
// own difficulty back after the clear. node drafts/tests/stage-help.js <repo> <out.jpg>
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const [dir,out]=process.argv.slice(2);
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];fs.readFile(path.join(dir,u==='/'?'index.html':u),(e,x)=>{if(e||u.startsWith('/api')){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':u==='/'?'text/html':u.endsWith('.png')?'image/png':'application/octet-stream'});r.end(x);});});
srv.listen(0,async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await c.route(/gstatic|googleapis/,r=>r.abort());
await c.addInitScript(()=>{for(const [k,v] of [['sv5_gdpr','declined'],['sv5_tut','1'],['sv5_news_2026_12','1'],['sv5_news_2026_12b','1'],['sv5',JSON.stringify({highestLvl:12})]])localStorage.setItem(k,v);});
await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1500);
await p.evaluate(()=>{try{enterGame('tap');}catch(e){}startGame('normal',7);});let bad=0;
for(const [i,why] of [[1,'arrow'],[2,'arrow'],[3,'spike']]){await p.waitForTimeout(500);
 await p.evaluate(w=>{enemies.forEach(e=>{e.atkCD=e.shotCD=9999;});_hurtBy=w;P.hp=0;},why);await p.waitForTimeout(3300);
 const r=await p.evaluate(()=>({tip:document.getElementById('goTip').style.display!=='none'&&document.getElementById('goTip').textContent,easy:document.getElementById('goEasier').style.display!=='none'&&document.getElementById('goEasier').textContent}));
 const ok=i===1?!r.tip&&!r.easy:i===2?/Archers/.test(r.tip)&&!r.easy:/Spikes/.test(r.tip)&&/Peace/.test(r.easy);if(!ok)bad++;console.log(ok?'PASS':'FAIL',i,JSON.stringify(r));
 if(i===3&&out)await p.screenshot({path:out,type:'jpeg'});if(i<3)await p.evaluate(()=>retryGame());}
await p.evaluate(()=>retryEasier());await p.waitForTimeout(300);const d1=await p.evaluate(()=>diff);await p.evaluate(()=>{enemies.length=0;});await p.waitForTimeout(3000);const d2=await p.evaluate(()=>[diff,gState]);
if(d1!=='easy'||d2[0]!=='normal')bad++;console.log('during',d1,'after',d2,'errors',errs);console.log(bad||errs.length?'FAIL':'ALL PASS');await b.close();srv.close();});

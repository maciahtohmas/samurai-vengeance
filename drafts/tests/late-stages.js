// Past stage 100: health climbs slowly, the enemy mix hardens, bosses chain at
// most two signature moves. Stages 1 to 100 must match the old formula.
// node drafts/tests/late-stages.js <repo>
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const dir=process.argv[2];
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];fs.readFile(path.join(dir,u==='/'?'index.html':u),(e,x)=>{if(e||u.startsWith('/api')){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':u==='/'?'text/html':'application/octet-stream'});r.end(x);});});
srv.listen(0,async()=>{const b=await chromium.launch(),p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(/^https?:\/\/(?!127)/,r=>r.abort());
await p.addInitScript(()=>{localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_tut_done','1');});
await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1000);
const r=await p.evaluate(()=>{try{enterGame('tap');}catch(e){}requestAnimationFrame=()=>0;highestLvl=1000;const o={bad:[]};
 for(let n=1;n<=100;n++)if(hpStage(n)!==n)o.bad.push('hp'+n);
 o.hp=[100,101,250,500,1000].map(hpStage);
 for(const L of [99,502,999]){const c={};let e=0,t=0;for(let i=0;i<60;i++){startGame('normal',L);enemies.forEach(x=>{c[x.type]=(c[x.type]||0)+1;t++;if(x.isElite)e++;});}
  o['mix'+L]=Object.fromEntries(Object.entries(c).map(([k,v])=>[k,Math.round(v/t*100)]));o['mix'+L].elite=Math.round(e/t*100);}
 for(const L of [100,500]){startGame('normal',L);dismissBoss();const B=enemies.find(x=>x.isBoss);B.phase=2;let ch=0,run=0,max=0;
  for(let i=0;i<400;i++){_sigEnd(B);if(B._chained){ch++;run++;max=Math.max(max,run);}else run=0;}o['chain'+L]=[ch,max];}
 if(o.chain100[0]!==0||o.chain500[1]!==1)o.bad.push('chain');return o;});
console.log(JSON.stringify(r),errs);console.log(r.bad.length||errs.length?'FAIL':'ALL PASS');await b.close();srv.close();});

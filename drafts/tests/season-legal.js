// Season Pass consent and cancel, the legal copy, and the flashing lights warning.
// Usage: node season-legal.js <repo> <outdir>
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const [,,d,O]=process.argv;const T={html:'text/html',webp:'image/webp',png:'image/png',jpg:'image/jpeg',js:'text/javascript',txt:'text/plain'};
let posts=0;const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/api/create-checkout'){posts++;r.writeHead(200,{'content-type':'application/json'});return r.end('{}');}if(u==='/')u='/index.html';if(u==='/terms')u='/terms.html';fs.readFile(path.join(d,u),(e,x)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':T[u.split('.').pop()]||'application/octet-stream'});r.end(x);});}).listen(0,async()=>{
const b=await chromium.launch(),U='http://127.0.0.1:'+srv.address().port;let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n);};
await Promise.all([['port',390,844],['se',320,568],['land',844,390],['desk',1280,720]].map(async([n,w,h])=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:w<1000,isMobile:w<1000}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(/^https?:\/\/(?!127)/,r=>r.abort());
 await p.goto(U+'/');await p.waitForTimeout(1500);await p.screenshot({path:O+'/sl-splash-gdpr-'+n+'.png'});
 await p.evaluate(()=>localStorage.setItem('sv5_gdpr','declined'));await p.reload();await p.waitForTimeout(1500);await p.screenshot({path:O+'/sl-splash-'+n+'.png'});
 const fit=await p.evaluate(()=>{const a=document.getElementById('splashWarn').getBoundingClientRect(),t=document.getElementById('splashTitle').getBoundingClientRect();return a.height>0&&a.left>=0&&a.right<=innerWidth&&a.top>t.bottom&&a.bottom<innerHeight;});ok(n+' warning fits, clear of the title',fit);
 await p.evaluate(()=>{enterGame('tap');goMenu();openP('seasonP');_user={uid:'t',email:'t@example.com'};});await p.waitForTimeout(400);await p.screenshot({path:O+'/sl-season-'+n+'.png'});
 if(n==='port'){await p.evaluate(()=>buySeasonPass());await p.waitForTimeout(200);ok('no checkout without the tick',posts===0);
  await p.click('#seasonOk');await p.evaluate(()=>buySeasonPass());await p.waitForTimeout(300);ok('checkout after the tick',posts===1);
  const on=await p.evaluate(()=>{closeP('seasonP');_hasSeason=true;localStorage.setItem('sv5_season',JSON.stringify({expiry:Date.now()+9e8}));openP('seasonP');return [getComputedStyle(seasonAgree).display,seasonCancelBtn.offsetWidth>0,seasonBuyBtn.disabled].join();});ok('subscriber sees cancel, not buy ('+on+')',on==='none,true,true');
  const go=await p.evaluate(()=>{let u='';window.open=x=>{u=x;};seasonCancelBtn.click();return u;});ok('cancel opens Stripe '+go,go.startsWith('https://billing.stripe.com/p/login/'));
  const g=await p.evaluate(()=>termsP.querySelector('.legal-text').innerText.replace(/\s+/g,' '));await p.goto(U+'/terms');const w2=await p.evaluate(()=>document.querySelector('.wrap').innerText.replace(/\s+/g,' '));
  const parts=g.split(/ (?=\d+\. )/).slice(1).map(x=>x.replace(/^\d+\. [^:]+: /,''));ok('website and in-game terms match ('+parts.length+' sections)',parts.length===12&&parts.every(x=>w2.includes(x.trim())));await p.screenshot({path:O+'/sl-terms.png'});}
 ok(n+' no errors '+errs.join(';'),!errs.length);await c.close();}));
console.log(bad?'SOME FAILED':'ALL PASS');await b.close();srv.close();});

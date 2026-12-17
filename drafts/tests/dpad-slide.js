// Usage: node dpad-slide.js <repo> <out-dir>
// Thumb slides from Left onto Right without lifting: only Right should be held.
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],out=process.argv[3];fs.mkdirSync(out,{recursive:true});
const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4','.webm':'video/webm','.svg':'image/svg+xml'}[path.extname(f)]||'application/octet-stream');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(0);
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');localStorage.setItem('sv5_tut_done','1');`);
 await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1500);
 await p.evaluate(()=>{try{enterGame('tap');}catch(e){}});await p.waitForTimeout(800);
 await p.evaluate(()=>{document.querySelectorAll('.ov.active').forEach(o=>o.classList.remove('active'));startGame('normal',1);});await p.waitForTimeout(2000);
 const ctr=id=>p.evaluate(id=>{const r=document.getElementById(id).getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};},id);
 const L=await ctr('bLeft'),R=await ctr('bRight');const cdp=await c.newCDPSession(p);
 const tp=(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[{x:pt.x,y:pt.y,id:1}]:[]});
 const k=()=>p.evaluate(()=>({L:!!keys.ArrowLeft,R:!!keys.ArrowRight,D:!!keys.ArrowDown}));
 const out={};
 await tp('touchStart',L);await p.waitForTimeout(100);out.start=await k();
 for(let i=1;i<=6;i++){await tp('touchMove',{x:L.x+(R.x-L.x)*i/6,y:L.y});await p.waitForTimeout(30);}
 await p.waitForTimeout(100);out.slid=await k();
 const x0=await p.evaluate(()=>P.x);await p.waitForTimeout(400);out.movedRight=(await p.evaluate(()=>P.x))>x0;
 await tp('touchEnd');await p.waitForTimeout(100);out.lifted=await k();
 const pass=out.start.L&&!out.start.R&&out.slid.R&&!out.slid.L&&out.movedRight&&!out.lifted.L&&!out.lifted.R&&!errs.length;
 console.log(JSON.stringify(out),'errs',errs,pass?'PASS':'FAIL');await b.close();srv.close();})();

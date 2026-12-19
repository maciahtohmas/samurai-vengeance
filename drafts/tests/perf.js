// Frame-time probe on a throttled CPU (4x), stages 1 to 2. Logs long frames
// (>50 ms) with what loaded around them, so a hitch can be traced to a cause.
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];const ct=f=>({'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4','.webm':'video/webm'}[path.extname(f)]||'application/octet-stream');
const PORT=8800+Math.floor(Math.random()*90);
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':ct(f)});r.end(d);});}).listen(PORT);
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:+(process.env.DPR||2),hasTouch:true});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
const cdp=await c.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:+(process.env.RATE||4)});
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');localStorage.setItem('sv5_tut','1');
window._ft=[];window._loads=[];let _l=performance.now();(function f(t){_ft.push([t,t-_l]);_l=t;requestAnimationFrame(f);})(performance.now());
new PerformanceObserver(l=>l.getEntries().forEach(e=>_loads.push([Math.round(e.responseEnd),e.name.split('/').pop(),e.transferSize||e.encodedBodySize]))).observe({type:'resource',buffered:true});`);
await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(2500);
const t0=await p.evaluate(()=>{_ft.length=0;try{enterGame('tap');}catch(e){}return performance.now();});
await p.waitForTimeout(800);
await p.evaluate(()=>{try{if(gState!=='playing')startGame&&startGame();}catch(e){}_devGodMode=true;
 window._bot=setInterval(()=>{if(gState==='lvlcmp'){try{document.getElementById('lcNext')?.click();}catch(e){}}if(gState!=='playing')return;
  if(_todome||_fin)return;const e=enemies.find(x=>x.hp>0);if(!e){keys.ArrowRight=true;return;}const dx=e.x+e.w/2-(P.x+P.w/2);
  keys.ArrowLeft=keys.ArrowRight=false;if(Math.abs(dx)>60)keys[dx>0?'ArrowRight':'ArrowLeft']=true;else P.face=dx>0?1:-1;
  if(Math.abs(dx)<90)doAtk();},120);});
await p.waitForTimeout(+(process.env.SECS||20)*1000);console.log("DPR,lowFx,canvasW",JSON.stringify(await p.evaluate(()=>[DPR,_lowFx,gc.width])));
const r=await p.evaluate(t0=>{const f=_ft.filter(x=>x[0]>t0+300);const d=f.map(x=>x[1]).sort((a,b)=>a-b);const q=k=>Math.round(d[Math.floor(d.length*k)]);
 return {frames:f.length,p50:q(.5),p95:q(.95),p99:q(.99),max:Math.round(d[d.length-1]),long:f.filter(x=>x[1]>50).map(x=>[Math.round(x[0]-t0),Math.round(x[1])]).slice(0,25),loads:_loads.filter(x=>x[0]>t0-200).map(x=>[x[0]-Math.round(t0),x[1],x[2]]),stage:typeof lvl!=='undefined'?lvl:null,g:gState};},t0);
console.log(JSON.stringify(r));console.log('errs',errs);await b.close();process.exit(0);})();

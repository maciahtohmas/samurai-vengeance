const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib');
const root='/home/user/samurai-vengeance',out=process.argv[2];const T={'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4','.css':'text/css'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}const h={'content-type':T[path.extname(f)]||'application/octet-stream'};if(/html|js|css/.test(h['content-type'])){d=zlib.gzipSync(d);h['content-encoding']='gzip';}h['content-length']=d.length;r.writeHead(200,h);r.end(d);});}).listen(0,async()=>{
const url='http://localhost:'+srv.address().port+'/';const b=await chromium.launch();
await Promise.all([['port','iPhone 13'],['land','iPhone 13 landscape']].map(async([n,dev])=>{
 const c=await b.newContext({...devices[dev]});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const reqs=[];p.on('response',async r=>{const l=+(r.headers()['content-length']||0);reqs.push([Date.now(),l,r.url().replace(url,'/').slice(0,60),r.status()]);});
 await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 const cdp=await c.newCDPSession(p);await cdp.send('Network.enable');await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:90000});await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 const t0=Date.now();await p.goto(url,{waitUntil:'commit'});
 let vis=null,ready=null;for(let i=0;i<150;i++){const s=await p.evaluate(()=>({v:!!document.getElementById('splashPlay'),r:typeof enterGame==='function'&&document.readyState!=='loading'})).catch(()=>({}));if(s.v&&!vis){vis=Date.now()-t0;await p.screenshot({path:`${out}/${n}-0first.jpg`,type:'jpeg',scale:'css'});}if(s.r){ready=Date.now()-t0;break;}await p.waitForTimeout(100);}
 await p.waitForTimeout(3000);await p.screenshot({path:`${out}/${n}-1splash.jpg`,type:'jpeg',scale:'css'});
 console.log(n,'splash in DOM',vis,'ms; tappable',ready,'ms; bytes',reqs.reduce((a,x)=>a+x[1],0));console.log(reqs.sort((a,b)=>b[1]-a[1]).slice(0,10).map(x=>`${x[1]} +${x[0]-t0}ms ${x[2]} ${x[3]}`).join('\n'));
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
 const vp=p.viewportSize();await p.touchscreen.tap(vp.width/2,vp.height*.4);
 await p.evaluate(()=>{window._log=[];setInterval(()=>{if(gState!=="playing")return;const t=document.getElementById('hintPill');const on=t.classList.contains('on')?t.textContent:'';if(on!==(window._l||'')){window._l=on;_log.push([Math.round(_hintFirstStageT/60*10)/10,on,'hp'+Math.round(P.hp)]);}
 if(on==='Hold to move'&&window._mv===undefined){_mv=1;setTimeout(()=>{keys.ArrowRight=true;setTimeout(()=>keys.ArrowRight=false,300);},500);}
 if(on==='Tap to attack'){const e=enemies.find(e=>e.trainee);if(e)P.face=e.x>P.x?1:-1;doAtk();}},150);});
 for(let i=1;i<=12;i++){await p.waitForTimeout(1000);await p.screenshot({path:`${out}/${n}-p${String(i).padStart(2,'0')}.jpg`,type:'jpeg',scale:'css'});}
 console.log(JSON.stringify(await p.evaluate(()=>({g:gState,paused,lvl,hp:P.hp,en:enemies.map(e=>[e.type,Math.round(e.x),Math.round(e.y),e.hp]),VW,VH:typeof VH!=='undefined'?VH:0,log:_log,gdpr:document.getElementById('gdpr').style.display,px:P.x}))),errs);await c.close();}));
await b.close();srv.close();});

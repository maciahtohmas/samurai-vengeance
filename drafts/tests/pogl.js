// Plays the Pogl build. node drafts/tests/pogl.js <build folder> <screenshot folder>
// With Pogl's own preview files in <build>/.pogl it uses their frame, otherwise a small stand-in.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [dir,out]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const T={'.html':'text/html','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.json':'application/json'};
const miss=new Set();
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(dir,u==='/'?'index.html':u);
  fs.readFile(f,(e,b)=>{if(e){miss.add(u);r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(b);});});
srv.listen(0,async()=>{const base='http://127.0.0.1:'+srv.address().port;const b=await chromium.launch();
const real=fs.existsSync(dir+'/.pogl/preview.html');let bad=0;
await Promise.all([['port',390,844],['land',844,390],['small',360,640],['desk',1280,800]].map(async([n,w,h])=>{
  const c=await b.newContext({viewport:{width:w,height:h},hasTouch:n!=='desk',isMobile:n!=='desk'}),p=await c.newPage();
  const errs=[],outside=new Set();
  p.on('pageerror',e=>errs.push(e.message.slice(0,160)));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|api\/runtime/.test(m.text()))errs.push('console: '+m.text().slice(0,160));});
  c.on('request',q=>{if(!/^(http:\/\/127|data:|blob:|about:)/.test(q.url()))outside.add(q.url().slice(0,90));});
  if(!real)await c.addInitScript(()=>{window.pogl={save:async d=>sessionStorage.setItem('P',JSON.stringify(d)),load:async()=>JSON.parse(sessionStorage.getItem('P')||'null'),performance:{registerSurface(){},reportPlayable(){}}};});
  const url=base+(real?'/.pogl/preview.html?players=1':'/');
  await p.goto(url);await p.waitForTimeout(6000);
  const fr=()=>real?p.frames().filter(f=>f!==p.mainFrame()).pop():p.mainFrame();
  const st=async()=>{try{return await fr().evaluate(()=>({g:typeof gState==='undefined'?'?':gState,lvl:typeof lvl==='undefined'?0:lvl,hi:typeof highestLvl==='undefined'?0:highestLvl,shop:[...document.querySelectorAll('button,a')].filter(e=>e.offsetParent&&/\$|premium|season pass|sign in|bundle|discord|refer/i.test(e.textContent)).map(e=>e.textContent.trim().slice(0,40)),env:window.pogl&&pogl.env}));}catch(e){return{err:e.message.slice(0,120)};}};
  const a=await st();await p.screenshot({path:`${out}/${n}-1.png`});
  try{await fr().evaluate(()=>playNow());}catch(e){errs.push('play: '+e.message.slice(0,100));}
  await p.waitForTimeout(2500);const g=await st();await p.screenshot({path:`${out}/${n}-2.png`});
  let saved='-';
  if(n==='port'){try{await fr().evaluate(()=>{highestLvl=7;saveData();});await p.waitForTimeout(4500);await p.reload();await p.waitForTimeout(6000);saved=(await st()).hi;}catch(e){saved=e.message.slice(0,80);}if(saved!==7)bad++;}
  if(errs.length||g.g!=='playing')bad++;
  console.log(n,'boot',JSON.stringify(a),'play',g.g,'saved',saved,'errors',errs,'outside',[...outside]);await c.close();}));
for(const o of['/pogl.level.json','/pogl.scene.json','/.pogl/preview-player.json','/logic.js','/favicon.ico'])miss.delete(o);   // Pogl's own optional files
if(miss.size)bad++;console.log('missing files',[...miss]);console.log(bad?'FAIL':'ALL PASS');await b.close();srv.close();});

// Computer controls: mouse attacks and parries, phone buttons hidden, key row
// shows until used, touch brings the buttons back, phones unchanged.
// node pc-controls.js <repo> <outdir>
const {chromium,devices}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const [,,d,O]=process.argv;
const T={html:'text/html',webp:'image/webp',png:'image/png',jpg:'image/jpeg',js:'text/javascript',txt:'text/plain',css:'text/css',json:'application/json'};let bad=0;
const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,x===undefined?'':JSON.stringify(x));};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(d,u),(e,x)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':T[u.split('.').pop()]||'application/octet-stream'});r.end(x);});}).listen(0,async()=>{
const url='http://127.0.0.1:'+srv.address().port+'/',b=await chromium.launch();
const open=async(o,lang)=>{const c=await b.newContext(o),p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.route(/^https?:\/\/(?!127)/,r=>r.abort());
 await p.addInitScript(l=>{localStorage.setItem('sv5_gdpr','declined');if(l)localStorage.setItem('sv5_lang',l);},lang);await p.goto(url);await p.waitForTimeout(1500);return p;};
const row=p=>p.evaluate(()=>{const e=document.getElementById('pcKeys');return e.classList.contains('on')?[...e.children].filter(c=>!c.hidden).map(c=>c.dataset.k).join():'';});
const pads=p=>p.evaluate(()=>getComputedStyle(document.getElementById('bAtk')).visibility+' '+getComputedStyle(document.getElementById('tc')).display);
const clear=p=>p.evaluate(()=>{enemies.forEach(e=>{e.x=VW-60;e.patMin=VW-70;e.patMax=VW-50;e.shotCD=9999;});P.inv=9999;P.atk=false;P.parryCD=0;tStop=0;P.x=VW/2;});
await Promise.all([
(async()=>{const p=await open({viewport:{width:1366,height:680}});
 await p.click('#splashPlay');await p.waitForTimeout(900);
 ok('pc: buttons hidden, space kept',(await pads(p))==='hidden flex',await pads(p));
 ok('pc: row shows five',(await row(p))==='move,jump,atk,parry,dash',await row(p));
 await p.screenshot({path:O+'/pc-start.png'});
 await p.evaluate(()=>{window._a=0;window._q=0;const f=()=>{if(P.atk&&!window._wa)_a++;window._wa=P.atk;if(P.parry&&!window._wp)_q++;window._wp=P.parry;requestAnimationFrame(f);};f();window._cm=0;addEventListener('contextmenu',e=>{if(!e.defaultPrevented)_cm++;});});
 await clear(p);await p.mouse.click(1000,300);await p.waitForTimeout(60);ok('left click swings, faces right',await p.evaluate(()=>_a===1&&P.face===1),await p.evaluate(()=>[_a,P.face]));
 await p.waitForTimeout(900);await clear(p);await p.mouse.click(200,300);await p.waitForTimeout(60);ok('click behind turns him',await p.evaluate(()=>P.face===-1&&_a===2),await p.evaluate(()=>[_a,P.face]));
 ok('attack leaves the row after two',!(await row(p)).includes('atk')||(await p.waitForTimeout(200),!(await row(p)).includes('atk')),await row(p));
 await p.waitForTimeout(700);await clear(p);await p.mouse.click(700,300,{button:'right'});await p.waitForTimeout(80);ok('right click parries, no browser menu',await p.evaluate(()=>_q===1&&_cm===0),await p.evaluate(()=>[_q,_cm]));
 await p.waitForTimeout(300);await p.evaluate(()=>{P.focus=P.maxFocus;updateHUD();});await p.waitForTimeout(250);ok('Special key shows at full Ki',(await row(p)).includes('ki'),await row(p));
 await p.screenshot({path:O+'/pc-ki.png'});
 const a0=await p.evaluate(()=>_a);await p.evaluate(()=>doPause());await p.waitForTimeout(300);await p.mouse.click(60,340);await p.waitForTimeout(150);ok('paused: click does nothing, row hidden',(await p.evaluate(()=>_a))===a0&&!(await row(p)));
 await p.evaluate(()=>{if(paused)doPause();});await p.waitForTimeout(250);
 for(const k of ['KeyA','KeyD','KeyW','KeyW','ShiftLeft','ShiftLeft','KeyQ'])await p.keyboard.press(k);await p.evaluate(()=>{P.focus=0;});await p.waitForTimeout(300);
 ok('row gone once all are used',(await row(p))==='',await row(p));
 // The finishing blow, played with the mouse (and W for jump).
 await clear(p);await p.evaluate(()=>{const e=enemies[0];e.isBoss=true;e.bossSkin=e.bossSkin||0;_todomeStart(e);window._end=null;const o=_todomeEnd;_todomeEnd=function(w){_end=w;_todome=null;};_todome.ready=0;_todome.limit=9999;_todome.seq=['atk','parry','jump'];});
 await p.waitForTimeout(150);await p.screenshot({path:O+'/pc-todome.png'});await p.mouse.click(700,300);await p.mouse.click(700,300,{button:'right'});await p.keyboard.press('KeyW');await p.waitForTimeout(100);
 ok('finishing blow lands with clicks',await p.evaluate(()=>_end===true),await p.evaluate(()=>[_end,_todome&&_todome.idx,_todome&&_todome.bad]));
 await p.evaluate(()=>dispatchEvent(new Event('touchstart')));await p.waitForTimeout(200);ok('a touch brings the buttons back',(await pads(p))==='visible flex',await pads(p));
 await p.keyboard.press('KeyD');await p.waitForTimeout(200);ok('a key hides them again',(await pads(p))==='hidden flex');
 ok('no errors',!p.errs.length,p.errs);})(),
(async()=>{for(const n of ['iPhone 13','iPhone 13 landscape']){const p=await open(devices[n]);await p.locator('#splashPlay').tap();await p.waitForTimeout(900);
 ok(n+': buttons there, no row',(await pads(p))==='visible flex'&&!(await row(p)),[await pads(p),await row(p)]);await p.screenshot({path:O+'/'+n.replace(/ /g,'')+'.png',scale:'css'});ok(n+': no errors',!p.errs.length,p.errs);}})(),
(async()=>{let i=0;for(const [w,h,l] of [[1024,600],[1920,1000],[1366,680,'ja']]){const p=await open({viewport:{width:w,height:h}},l);await p.click('#splashPlay');await p.waitForTimeout(3600);
 const g=await p.evaluate(()=>{const r=document.getElementById('pcKeys').getBoundingClientRect(),h=document.getElementById('hintPill'),q=h.getBoundingClientRect();return {row:[r.left,r.top,r.right,r.bottom].map(Math.round),pill:h.classList.contains('on')?[q.top,q.bottom].map(Math.round):null,feet:Math.round((P.y+P.h)*WZ),t:document.getElementById('pcKeys').innerText.replace(/\s+/g,' ')};});
 ok(w+'x'+h+(l||'')+': row on screen, below his feet, hint clear of both',g.row[0]>=0&&g.row[2]<=w&&g.row[3]<=h&&g.row[1]>g.feet&&(!g.pill||(g.pill[0]>=g.feet&&g.pill[1]<=g.row[1])),g);
 await p.screenshot({path:O+'/pc'+(++i)+'.png'});}})()]);
console.log(bad?bad+' FAILED':'ALL PASS');await b.close();srv.close();});

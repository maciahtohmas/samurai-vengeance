// Painted lunge, Phase II burst, warning glint and the four boss shots: each must load and draw.
// Usage: node energy-art.js <repo> <out-dir>
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const [,,root,out]=process.argv;
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);fs.readFile(path.join(root,u==='/'?'index.html':u),(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':u==='/'?'text/html':/webp$/.test(u)?'image/webp':'application/octet-stream'});r.end(d);});}).listen(0,async()=>{
const b=await chromium.launch(),p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:2}),errs=[];let bad=0;p.on('pageerror',e=>errs.push(e.message));await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
await p.addInitScript(()=>{for(const k of ['sv5_tut_done','sv5_todome_seen','sv5_news_2026_12','sv5_news_2026_12b'])localStorage.setItem(k,'1');localStorage.setItem('sv5_gdpr','declined');});
await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForTimeout(3000);
await p.evaluate(()=>{window._seen={};const C=CanvasRenderingContext2D.prototype,o=C.drawImage;C.drawImage=function(im,...a){if(im===_pen.img)for(const k in EN_ART)if(EN_ART[k][0]===a[0]&&EN_ART[k][1]===a[1])_seen[k]=(_seen[k]||0)+1;return o.call(this,im,...a);};});
const shot=(n)=>p.screenshot({path:`${out}/en_${n}.png`});
const start=L=>p.evaluate(L=>{enterGame('tap');highestLvl=100;startGame('normal',L);try{dismissBoss()}catch(e){}},L);
for(const [n,L] of [['shadow',20],['blood',30],['storm',50],['void',60]]){await start(L);await p.waitForTimeout(1500);
 await p.evaluate(()=>{P.inv=1e9;const e=enemies.find(x=>x.isBoss);e._roarT=0;e.x=VW*.62;P.x=90;e.sig=null;e.sigT=400;e.sw=0;e.shotT=1;});await p.waitForTimeout(420);await shot(n);}
await p.evaluate(()=>{const e=enemies.find(x=>x.isBoss);e.hp=e.maxHp*.45;});await p.waitForTimeout(230);await shot('rage');
await p.evaluate(()=>{let a;for(let l=2;l<200&&!a;l++)for(let k=0;k<3&&!a;k++){startGame('normal',l);a=enemies.find(e=>e.type==='archer');}try{dismissBoss()}catch(e){}enemies=[a];P.inv=1e9;window._h=setInterval(()=>{a.x=P.x+150;a.y=P.y+P.h-a.h;a.vx=0;a.face=-1;a.shotCD=4;},4);});await p.waitForTimeout(500);await shot('glint');
await p.evaluate(()=>{clearInterval(_h);const e=enemies[0];P.dashT=0;P.face=1;projs=[];window._h=setInterval(()=>{e.x=VW-60;e.shotCD=90;projs=[];P.atk=true;P.maxAtk=24;P.atkT=window._at||20;},4);
 P.atk=true;P.maxAtk=24;P.atkT=24;P.curMove=Object.assign({},COMBO_MOVES[1],{name:'Lunge',slash:'thrust',arcX:40,arcR:100});});
for(let i=0;i<4;i++){await p.evaluate(v=>{window._at=v;},[18,14,12,8][i]);await p.waitForTimeout(120);await shot('lunge'+i);}
const s=await p.evaluate(()=>_seen);for(const k of ['shadow','blood','storm','void','rage','glint','lunge'])if(!s[k]){bad++;console.log('missing',k);}
if(errs.length)bad++;console.log(JSON.stringify(s),errs);console.log(bad?'FAIL':'ALL PASS');await b.close();srv.close();process.exit(bad?1:0);});

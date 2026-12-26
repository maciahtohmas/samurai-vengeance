// Boss finishers: plays each one to the end, checks Aizumi and the boss end up where they should, and saves frames.
// Also checks the deck: the first ever is issen, and none repeats until all eleven have been seen.
// Usage: node finishers.js <repo> <outdir> <stage> <id...>   (env VP=WxH, STEP=frames between pictures, 0 = no pictures)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const [,,d,O,L,...ids]=process.argv;fs.mkdirSync(O,{recursive:true});
const T={html:'text/html',webp:'image/webp',png:'image/png',jpg:'image/jpeg',js:'text/javascript'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(d,u),(e,x)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':T[u.split('.').pop()]||'application/octet-stream'});r.end(x);});}).listen(0,async()=>{
const b=await chromium.launch();const [W,H]=(process.env.VP||'640x400').split('x').map(Number);
{const p=await b.newPage();await p.route(/^https?:\/\/(?!127)/,r=>r.abort());await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1500);
const q=await p.evaluate(()=>{localStorage.removeItem('sv5_fins');const n=FINISHERS.length,a=[];for(let i=0;i<n*3;i++){const f=_finPick();a.push(f.id||f);}let rep=0;for(let i=1;i<a.length;i++)if(a[i]===a[i-1])rep++;return {n,first:a[0],full:new Set(a.slice(0,n)).size===n,rep,a:a.slice(0,n)};});
console.log(q.n===11&&q.first==='issen'&&q.full&&!q.rep?'PASS':'FAIL','deck',JSON.stringify(q));await p.close();}
await Promise.all(ids.map(async id=>{const p=await b.newPage({viewport:{width:W,height:H}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|404/.test(m.text()))errs.push(m.text());});
await p.route(/^https?:\/\/(?!127)/,r=>r.abort());await p.addInitScript(()=>{for(const [k,v] of [['sv5_gdpr','declined'],['sv5_tut_done','1'],['sv5_todome_seen','1'],['sv5_news_2026_12','1'],['sv5_news_2026_12b','1']])localStorage.setItem(k,v);});
await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(2200);
const ok=await p.evaluate(([id,L])=>{window._finForce=id;enterGame('tap');highestLvl=L;startGame('normal',L);try{dismissBoss();}catch(e){}window.loop=()=>{};_cutImgs.aizumi.ok=false;
 const e=enemies.find(x=>x.isBoss);e._roarT=0;e.x=VW*.56-e.w/2;P.x=e.x-70;P.y=_groundY-P.h;P.gnd=true;P.inv=1e9;enemies=[e];e.hp=1;e._todomeDone=false;_todomeStart(e);_todome.ready=0;_todomeEnd(true);window._e=e;window._ey=e.y;window._corp=corpses.length;return !!_fin&&_fin.def.id===id;},[id,+L]);
let i=0,dead=false;const step=+(process.env.STEP??8);
for(;i<240;i++){const s=await p.evaluate(()=>{update();return {f:!!_fin,t:_fin&&_fin.t};});if(!s.f){dead=true;break;}
 if(step&&s.t%step===0){await p.evaluate(()=>{drawBG();drawGame();drawFG();_drawFight();});await p.screenshot({path:`${O}/${id}-${String(s.t).padStart(3,'0')}.jpg`,type:'jpeg',quality:85});}}
const r=await p.evaluate(()=>({onG:Math.abs(P.y-(_groundY-P.h))<1,ey:Math.abs(_e.y-_ey)<1,hp:_e.hp,corpse:corpses.some(c=>c===_e),flame:_flameF,inX:P.x>-20&&P.x<VW}));
const pass=ok&&dead&&r.onG&&r.ey&&r.hp<=0&&r.corpse&&r.flame===0&&r.inX&&!errs.length;console.log(pass?'PASS':'FAIL',id,'frames',i,JSON.stringify(r),errs.slice(0,2));await p.close();}));
await b.close();srv.close();});

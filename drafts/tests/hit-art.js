// Painted hits, landing dust, dash streak and coins: pictures of each moment, and no errors.
// Usage: node hit-art.js <repo> <outdir>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const root=process.argv[2],out=process.argv[3];
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);fs.readFile(path.join(root,u==='/'?'index.html':u),(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':u==='/'?'text/html':/webp$/.test(u)?'image/webp':'application/octet-stream'});r.end(d);});}).listen(0,async()=>{
const b=await chromium.launch(),errs=[];const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:2});p.on('pageerror',e=>errs.push(e.message));await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
await p.addInitScript(()=>{for(const k of ['sv5_tut_done','sv5_todome_seen','sv5_news_2026_12','sv5_news_2026_12b'])localStorage.setItem(k,'1');localStorage.setItem('sv5_gdpr','declined');});
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(2500);
await p.evaluate(()=>{enterGame('tap');highestLvl=10;startGame('normal',10);try{dismissBoss();}catch(e){}});await p.waitForTimeout(2500);
const ok=await p.evaluate(()=>{window.loop=()=>{};let T=1e6;performance.now=()=>T;_devGodMode=true;
 window._e=enemies.find(x=>x.isBoss);window._st=(n)=>{for(let i=0;i<n;i++){T+=16.7;tStop=0;const u=_e;u.sig=null;u.sigT=999;u.shotT=99;u.sw=0;u._roarT=0;u._roared=1;u.vx=0;u.swCD=99;update();drawBG();drawGame();drawFG();}};
 window._set=()=>{_cutin=null;_bossMsg=null;_fxs=[];_embers=[];particles=[];floats=[];projs=[];_puffs=[];_e.x=VW/2;_e.hp=_e.maxHp;_e.face=-1;P.x=VW/2-48;P.y=_groundY-P.h;P.vx=P.vy=0;P.face=1;P.atk=false;P.dash=false;P.comboStep=0;P.comboWindow=0;P.gnd=true;};
 return _phx.ok;});
const clip={x:422-190,y:90,width:380,height:210};let i=0;const shot=async()=>p.screenshot({path:`${out}/ha${i++}.png`,clip});
for(const [str,ts] of [[.6,[1,4,8]],[.95,[1,5,10]]]){await p.evaluate(str=>{_set();_st(2);_set();_impactFX(_e.x+30,_e.y+48,{str,dir:-1,color:'#fde68a',dur:str>.8?300:240,ring:str>.8,slash:.4,star:true});_clashSparks(_e.x+30,_e.y+48,-1,6);},str);let l=0;for(const t of ts){await p.evaluate(n=>_st(n),t-l);l=t;await shot();}}
await p.evaluate(()=>{_set();P.gnd=false;P.y-=60;P.vy=0;_st(20);if(!_puffs.length)throw Error("no landing dust");});await shot();await p.evaluate(()=>_st(5));await shot();
await p.evaluate(()=>{_set();P.x-=110;P.dashCD=0;tStop=0;doDash();_st(4);});await shot();
await p.evaluate(()=>{_set();P.x-=150;coinEs=[0,1,2,3,4].map(k=>({x:_e.x-90+k*22,y:_groundY-40,vx:0,vy:-1}));_st(3);});await shot();
console.log(ok&&!errs.length?'PASS':'FAIL',ok,errs.slice(0,3));await b.close();srv.close();});

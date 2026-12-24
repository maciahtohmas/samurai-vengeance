// Every boss signature move: must end, must hurt a player who stands still,
// and must be parryable. Usage: node boss-sigs.js <repo> [screenshot folder]
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],out=process.argv[3];
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}const x=path.extname(f);r.writeHead(200,{'content-type':x==='.html'?'text/html':x==='.webp'?'image/webp':x==='.png'?'image/png':'application/octet-stream'});r.end(d);});}).listen(0);
const one=async(b,id)=>{const p=await b.newPage({viewport:{width:844,height:390}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/(frame|draw) error/.test(m.text()))errs.push(m.text());});
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','1');`+`localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');`);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1000);
await p.evaluate(id=>{try{enterGame('tap');}catch(e){}goMenu();highestLvl=100;startGame('normal',(id+1)*10);try{dismissBoss();}catch(e){}},id);await p.waitForTimeout(700);
const res=await p.evaluate(id=>{const go=(mode,ph)=>{const e=enemies.find(x=>x.isBoss);e._roared=1;e._roarT=0;e.phase=ph;e.hp=e.maxHp*(ph===2?.45:.9);e.stun=0;e.sw=0;e.sig=null;projs=[];_haz=[];e.x=VW/2+60;P.x=VW/2-170;P.y=_groundY-P.h;P.vx=P.vy=0;P.inv=0;P.parry=false;P.hp=P.maxHp=1e5;P.punishT=0;
  _sigStart(e,DIFF.normal);e.sig.id=id;let end=0,par=0;for(let i=0;i<420;i++){
   if(mode==='parry'&&i%2===0){P.parry=true;P.parryT=6;}
   tStop=0;const had=!!e.sig;e.swCD=999;e.shotT=Math.max(e.shotT,25);if(e.sig)e.sigT=999;else e.sigT=999;update();if(had&&!e.sig&&!end)end=i;if(P.punishT>0)par=1;if(mode==='idle'){P.vx=0;}}
  return {end,dmg:Math.round(1e5-P.hp),par};};
 return {name:SIGS[id].n,idle1:go('idle',1),idle2:go('idle',2),parry:go('parry',1)};},id);
if(out){for(const [k,fr] of [['a',.6],['b',1.35]]){await p.evaluate(([id,fr])=>{paused=false;const e=enemies.find(x=>x.isBoss);e.stun=0;e.sw=0;projs=[];_haz=[];floats=[];particles=[];e.phase=2;e.x=VW/2+60;P.x=VW/2-150;P.y=_groundY-P.h;P.vx=0;P.hp=P.maxHp;P.inv=999;document.querySelectorAll('.ov.active').forEach(o=>o.classList.remove('active'));_cutin=null;_sigTips[id]=0;_sigStart(e,DIFF.normal);e.sig.id=id;floats=[];addFloat(e.x+50,e.y-14,SIGS[id].n,SIGS[id].c);
  const N=Math.round(SIGS[id].tell*fr)+(fr>1&&[2,4,6].includes(id)?34:0);for(let i=0;i<N;i++){tStop=0;update();}window._u=update;update=()=>{};},[id,fr]);await p.waitForTimeout(150);await p.screenshot({path:`${out}/${id}${k}.jpg`,type:'jpeg'});await p.evaluate(()=>{update=_u;});}}
await p.close();return {...res,errs:[...new Set(errs)]};};
(async()=>{const b=await chromium.launch();const all=[];for(let i=0;i<9;i+=3)all.push(...await Promise.all([i,i+1,i+2].map(k=>one(b,k))));let ok=true;
for(const r of all){const g=r.idle1.end>0&&r.idle2.end>0&&r.idle1.dmg>0&&r.parry.par&&!r.errs.length;ok=ok&&g;console.log(g?'PASS':'FAIL',JSON.stringify(r));}
console.log(ok?'ALL PASS':'SOME FAILED');await b.close();srv.close();})();

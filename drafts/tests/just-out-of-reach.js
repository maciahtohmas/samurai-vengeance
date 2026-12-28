// Stand one pixel outside a boss swing: does the painted weapon or its slash trail
// still cross the player? OVER = pixels past the front of the body (tip, then trail).
// Usage: node just-out-of-reach.js <repo> [boss 0-9] [other index.html or ""] [picture prefix]
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f=process.argv[4]||f+'index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(0);
const one=async(b,bi)=>{const p=await b.newPage({viewport:{width:960,height:560}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','1');`);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1200);
await p.evaluate(l=>{try{enterGame('tap');}catch(e){}goMenu();highestLvl=100;startGame('normal',l);try{dismissBoss();}catch(e){}},(bi+1)*10);
await p.waitForFunction(()=>_bpartsReady&&_bpartsImg._rig&&enemies.some(x=>x.isBoss),null,{timeout:15000});await p.waitForTimeout(500);
const res=await p.evaluate(()=>{
 window._U=update;window.update=()=>{};try{update=()=>{};}catch(e){}
 const B=enemies.find(x=>x.isBoss),U=()=>{tStop=0;try{_pStop=0;}catch(e){}_U();};
 const reset=(ph,d,side)=>{const e=B;if(!enemies.includes(e))enemies=[e];e._roared=1;e._roarT=0;e.phase=ph;e.hp=e.maxHp*(ph===2?.45:.9);e.stun=0;e._kbV=0;e.sig=null;e.sigT=9999;e.shotT=60;e._lastShotT=60;e.atkCD=0;e.swCD=0;e.hurtT=0;e.sw=1;e.swT=0;e.vx=0;e._walk=0;e.x=VW/2-e.w/2;e.y=_groundY-e.h;e.face=side;
  projs=[];_haz=[];floats=[];P.x=VW/2+side*d-P.w/2;P.y=_groundY-P.h;P.vx=P.vy=0;P.gnd=true;P.inv=0;P.dash=false;P.atk=false;P.parry=false;P.parryT=0;P.parryCD=0;P.punishT=0;P.focus=0;P.hp=P.maxHp=1e6;};
 // plain swing: which frame hurts, out to what distance (contact switched off)
 const hitAt=(ph,d,side,press,quiet)=>{reset(ph,d,side);const WU=ph===2?26:36;let f=-1,st=0;for(let i=1;i<=WU+24;i++){if(!quiet)B.atkCD=99;P.x=VW/2+side*d-P.w/2;P.y=_groundY-P.h;P.gnd=true;P.vx=P.vy=0;
   if(press!==undefined&&i===WU+4-press)doParry();const h=P.hp;U();if(P.hp<h&&f<0)f=B.swT||i;if(B.stun>0){st=1;break;}}return {f,st};};
 const out={name:B.name};
 // weapon drawing: catch the club wherever a rig draws it
 const rig=_bpartsImg._rig,club=(rig?rig.parts:_bossParts(_bpartsImg)).club;let pts=[],M0=null;const oB=_blit;
 _blit=function(img,q,x,y,r,s,a){if(q===club&&M0){const m=gx.getTransform(),L=q[2]*s,Hh=q[3]*s;for(let i=0;i<=20;i++)for(const v of [0,.5,1]){const lx=L*(i/20-q[4]),ly=Hh*(v-q[5]),c=Math.cos(r||0),n=Math.sin(r||0);
   const X=x+lx*c-ly*n,Y=y+lx*n+ly*c;const w=M0.inverse().multiply(m).transformPoint(new DOMPoint(X,Y));pts.push([w.x,w.y,i/20]);}}return oB.apply(this,arguments);};
 let arc=0;const oC=_crescent;_crescent=function(cx,cy,R,a0,a1){if(M0){const m=M0.inverse().multiply(gx.getTransform());for(let i=0;i<=12;i++){const a=a0+(a1-a0)*i/12;arc=Math.max(arc,m.transformPoint(new DOMPoint(cx+Math.cos(a)*(R+6),cy+Math.sin(a)*R)).x-(B.x+B.w/2));}}return oC.apply(this,arguments);};
 const view=()=>{pts=[];M0=gx.getTransform();gx.save();drawBoss(B);gx.restore();M0=null;return pts;};
 for(const ph of [1,2]){const WU=ph===2?26:36;let m=0;for(let d=120;d<=175;d++)if(hitAt(ph,d,1).f>=0)m=d;
  reset(ph,300,1);let bl=0,bf=0,ar=0;for(let s=WU-12;s<=WU+26;s++){B.sw=1;B.swT=s;B.an+=1;arc=0;const v=view().filter(q=>q[1]>B.y+B.h-62&&q[1]<B.y+B.h+14);for(const q of v)if(q[0]-B.x-B.w/2>bl){bl=q[0]-B.x-B.w/2;bf=s-WU;}ar=Math.max(ar,arc);}
  out['p'+ph]={reachCentre:m,bodyEdgeWhenSafe:m+1-P.w/2,scytheTip:+bl.toFixed(1),tipFrame:bf,slashArc:+ar.toFixed(1)};}
 window.__pose=(ph,s,d)=>{reset(ph,d,1);P.face=-1;const WU=ph===2?26:36;for(let i=1;i<=WU+s;i++){B.atkCD=99;P.x=VW/2+d-P.w/2;P.vx=0;P.face=-1;U();}return P.hp===1e6;};
 return out;});
await p.evaluate(()=>{for(const e of document.querySelectorAll('body *'))if(e.tagName!=='CANVAS'&&!e.querySelector('canvas'))e.style.opacity=0;});
if(process.argv[5])for(const ph of [1,2])for(const s of [2,3,4,5,7,10]){const safe=await p.evaluate(([ph,s,d])=>window.__pose(ph,s,d),[ph,s,res['p'+ph].reachCentre+1]);await p.waitForTimeout(90);await p.screenshot({path:process.argv[5]+`_${ph}_${s}.png`});if(!safe)console.log('HIT',ph,s);}
await p.close();return {...res,errs:[...new Set(errs)]};};
let bad=0;
(async()=>{const b=await chromium.launch();const all=[];const want=process.argv[3]?[+process.argv[3]]:[0,1,2,3,4,5,6,7,8,9];for(let i=0;i<want.length;i+=4)all.push(...await Promise.all(want.slice(i,i+4).map(k=>one(b,k))));
for(const r of all){for(const k of ['p1','p2']){const o=r[k];console.log(r.name.padEnd(14),k,'edge',o.bodyEdgeWhenSafe,'tip',o.scytheTip,'f'+o.tipFrame,'trail',o.slashArc,'OVER',Math.max(0,o.scytheTip-o.bodyEdgeWhenSafe).toFixed(0),Math.max(0,o.slashArc-o.bodyEdgeWhenSafe).toFixed(0),r.errs.join());}};await b.close();srv.close();})();

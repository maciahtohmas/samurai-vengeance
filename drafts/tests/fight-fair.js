// Does what the player SEES match what the game DOES? For every boss, both phases:
// when the plain swing lands, how far it reaches, how far the painted weapon
// reaches, where a parry works, and whether the big moves land with the weapon.
// Usage: node fight-fair.js <repo>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(0);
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
 for(const ph of [1,2]){const WU=ph===2?26:36,o={};
  let reach=[0,0];[1,-1].forEach((sd,k)=>{for(let d=60;d<=220;d+=4)if(hitAt(ph,d,sd).f>=0)reach[k]=d;});o.reach=reach;o.hitFrame=hitAt(ph,100,1).f-WU;
  // parry pressed N frames before the hit, right at the weapon's edge and mid reach
  for(const [n,d] of [['near',90],['edge',Math.min(...reach)-2]]){const ok=[];for(let k=-2;k<=24;k++)if(hitAt(ph,d,1,k,true).st)ok.push(k);o['parry_'+n]=ok.length?ok[0]+'..'+ok[ok.length-1]+(ok.length!==ok[ok.length-1]-ok[0]+1?' GAPS':''):'none';}
  // weapon: furthest forward, in the player's height band, while the cut is live
  reset(ph,300,1);arc=0;let vis=0,atHit=0,best=0,top=0;for(let s=1;s<=WU+9;s++){B.sw=1;B.swT=s;B.an+=1;const v=view();const f=Math.max(...v.map(q=>q[1]>B.y+B.h-62&&q[1]<B.y+B.h+14?q[0]-(B.x+B.w/2):-99));
    if(s===WU)top=Math.round(B.y+B.h-Math.min(...v.map(q=>q[1])));if(s>WU){if(f>vis){vis=f;best=s-WU;}if(s===WU+4)atHit=f;}
    else if(s<WU-2&&f>(o.early||0))o.early=Math.round(f);}
  o.blade=Math.round(vis);o.arc=Math.round(arc);o.bladeAtHit=Math.round(atHit);o.bladeFrame=best;o.raised=top;out['p'+ph]=o;}
 // contact with the body
 reset(1,0,1);let c=0;for(let d=0;d<=120;d+=2){reset(1,d,1);B.sw=0;B.swCD=999;B.shotT=60;const h=P.hp;U();if(P.hp<h)c=d;}out.contact=c;
 _blit=oB;_crescent=oC;
 // big swing moves: how many frames between the weapon landing and the danger leaving
 out.sync={};for(const id of [0,7])for(const ph of [1,2]){reset(ph,250,1);B.sw=0;B.sig={id,t:0,n:0};B.sigT=999;let land=-1,go=-1;for(let i=1;i<140&&B.sig;i++){P.hp=1e6;U();const WU=ph===2?26:36;if(land<0&&B.sw&&B.swT>=WU+4)land=i;if(go<0&&(projs.length||_haz.some(h=>h.kind==='fire')))go=i;}out.sync[id+'p'+ph]=land-go;}
 // PERFECT: pressed near him with no attack coming, and at each frame before a real hit
 const oF=addFloat;let perf=0;addFloat=function(x,y,v){if(v==='PERFECT!')perf=1;return oF.apply(this,arguments);};
 reset(1,95,1);B.sw=0;B.swCD=999;B.shotT=60;doParry();U();out.perfectIdle=perf;out.perfect=[];for(let k=0;k<=20;k++){perf=0;hitAt(1,95,1,k,true);if(perf)out.perfect.push(k);}
 // the same for an orb flying in: k frames before it would touch him
 out.orb=[];for(let k=0;k<=24;k++){reset(1,300,1);B.sw=0;B.swCD=999;B.shotT=999;perf=0;const v=6;projs=[{x:P.x+P.w+8+v*(k+.5),y:P.y+P.h/2,vx:-v,vy:0,done:false,orb:true,sp0:0}];doParry();for(let i=0;i<4;i++)U();if(perf)out.orb.push(k);}addFloat=oF;
 return out;});
await p.close();return {...res,errs:[...new Set(errs)]};};
let bad=0;
(async()=>{const b=await chromium.launch();const all=[];const want=process.argv[3]?[+process.argv[3]]:[0,1,2,3,4,5,6,7,8,9];for(let i=0;i<want.length;i+=4)all.push(...await Promise.all(want.slice(i,i+4).map(k=>one(b,k))));
for(const r of all){for(const k of ['p1','p2']){const o=r[k],see=Math.max(o.blade,o.arc);if(o.hitFrame!==4||Math.min(...o.reach)!==Math.max(...o.reach)||o.bladeAtHit<o.blade*.7||see<o.reach[0]-15-8||/none|GAPS/.test(o.parry_near+o.parry_edge)){bad++;console.log('FAIL',r.name,k);}}
  for(const [n,f] of [['perfect',r.perfect],['orb',r.orb]])if(r.perfectIdle||f.length<4||f.length>8||Math.max(...f)>8){bad++;console.log('FAIL',r.name,n,'timing',f.join());}
  if(Object.values(r.sync).some(v=>Math.abs(v)>1)||r.errs.length){bad++;console.log('FAIL',r.name,'sync/errors');}
  console.log(r.name,'contact',r.contact,'sync',JSON.stringify(r.sync),'perfect idle',r.perfectIdle,'frames',r.perfect.join(),'orb',r.orb.join(),r.errs.join(';'));for(const k of ['p1','p2'])console.log('  ',k,JSON.stringify(r[k]));}
console.log(bad?'SOME FAILED':'ALL PASS');await b.close();srv.close();})();

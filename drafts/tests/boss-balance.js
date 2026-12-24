// A middling bot fights each boss N times. Prints wins, seconds and health left.
// The last number is signature moves seen per fight.
// Usage: node boss-balance.js <repo> <fights per boss> [stages/10, e.g. 20,50,100 (those run fully upgraded)] [code to run in the page first, to try a change]
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],N=+process.argv[3]||12;
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':/html$/.test(f)?'text/html':'application/octet-stream'});r.end(d);});}).listen(0);
const one=async(b,k)=>{const p=await b.newPage({viewport:{width:844,height:390}});await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','1');`);
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(800);
const r=await p.evaluate(([k,N,js])=>{if(js)(0,eval)(js);let sigs=0;const _ss=_sigStart;_sigStart=(...a)=>{sigs++;return _ss(...a);};try{enterGame('tap');}catch(e){}goMenu();requestAnimationFrame=()=>0;showAd=f=>f&&f();let win=0,sec=0,hp=0,fr=0;
 for(let n=0;n<N;n++){highestLvl=k*10;if(k>10)hpLvl=dmgLvl=sprLvl=dshLvl=pryLvl=5;goMenu();startGame('normal',k*10);try{dismissBoss();}catch(e){}_secondWindUsed=true;const e=enemies.find(x=>x.isBoss);P.hp=P.maxHp;let i=0,react=0;
  for(;i<60*150;i++){if(!(e.hp>e.maxHp*.055)||P.hp<=0||gState!=='playing')break;
   const px=P.x+P.w/2,ex=e.x+e.w/2,dx=ex-px;keys.ArrowLeft=keys.ArrowRight=false;
   // sees a threat, reacts 60% of the time with a parry
   const threat=projs.some(q=>!q.done&&Math.hypot(q.x-px,q.y-P.y-26)<75)||(e.sw&&e.swT>26&&Math.abs(dx)<150)||(typeof _haz!=='undefined'&&_haz.some(h=>h.t>h.tell-7&&h.t<h.tell+6&&Math.abs(h.x-px)<34));
   if(threat&&!react){react=24;if(Math.random()<.6)doParry();}if(react)react--;
   if(Math.abs(dx)>85)keys[dx>0?'ArrowRight':'ArrowLeft']=true;else{P.face=dx>0?1:-1;if(i%14===0)doAtk();}
   update();}
  if(e.hp<=e.maxHp*.055)win++;sec+=i/60;hp+=Math.max(0,P.hp)/P.maxHp;fr++;keys.ArrowLeft=keys.ArrowRight=false;_todome=null;}
 return [k*10,win+'/'+N,Math.round(sec/fr)+'s',Math.round(hp/fr*100)+'%',(sigs/fr).toFixed(1)];},[k,N,process.argv[5]||'']);await p.close();return r;};
(async()=>{const b=await chromium.launch();const o=[];for(const g of process.argv[4]?[process.argv[4].split(',').map(Number)]:[[1,2,3,4],[5,6,7],[8,9,10]])o.push(...await Promise.all(g.map(k=>one(b,k))));console.log(o.map(x=>x.join(' ')).join(' | '));await b.close();srv.close();})();

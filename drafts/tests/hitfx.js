// Hit sparks: lands a three-hit combo on a swordsman and saves close-ups of
// each hit just after contact. Usage: node hitfx.js <repo> <out.png>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],out=process.argv[3]||'hit.png';const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const PORT=8700+Math.floor(Math.random()*90);
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(PORT);
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:960,height:560},deviceScaleFactor:2});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','1');`);
await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(1500);await p.evaluate(()=>{try{enterGame('tap');}catch(e){}});await p.waitForTimeout(400);
await p.evaluate(()=>{goMenu();startGame('normal',2);_devGodMode=true;window.loop=function(){};const e=enemies.find(x=>x.type==='grunt')||enemies[0];
 enemies.forEach(x=>{if(x!==e)x.x=-9999;});e.hp=e.maxHp=99999;e.atkCD=9999;e.vx=0;e.patMin=e.patMax=e.x;P.x=e.x-46;P.y=e.y+e.h-P.h;P.face=1;window._E=e;});
const shots=[];let hits=0;
for(let f=0;f<130&&hits<3;f++){
 const st=await p.evaluate(()=>{const e=window._E;e.atkCD=9999;if(!P.atk&&gt%2===0)doAtk();const before=e.hurtT||0;update();try{drawBG();drawGame();drawFG();}catch(x){return{err:x.message};}
   const r=document.querySelector('canvas').getBoundingClientRect();window._seen=window._seen||new WeakSet();const lf=_fxs[_fxs.length-1];const nf=!!lf&&!window._seen.has(lf);if(nf)window._seen.add(lf);return {hit:nf,x:r.left+(e.x+e.w/2)*WZ,y:r.top+(e.y+e.h*.45)*WZ,s:WZ,step:P.comboStep};});
 if(st.err){errs.push(st.err);break;}
 if(st.hit){hits++;await p.evaluate(()=>{_fxs.forEach(f=>f.t-=40);update();drawBG();drawGame();drawFG();});const w=170*st.s,h=130*st.s;shots.push(await p.screenshot({clip:{x:st.x-w/2,y:st.y-h/2,width:w,height:h}}));}
}
shots.forEach((s,i)=>fs.writeFileSync(out.replace('.png',`_${i}.png`),s));
console.log('hits',hits,'errs',errs);await b.close();process.exit(0);})();

// Stage clear screen: a bot clears stage 3 and boss stage 10, then the screen
// is captured on a sideways and an upright phone after the numbers count up.
// Usage: node clear.js <repo> <out-dir>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],out=process.argv[3]||'.';const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const PORT=8700+Math.floor(Math.random()*90);
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(PORT);
(async()=>{const b=await chromium.launch();const errs=[],res=[];
for(const [tag,vp] of [['land',{width:844,height:390}],['port',{width:390,height:844}]]){
 const c=await b.newContext({viewport:vp,isMobile:true,hasTouch:true,deviceScaleFactor:2});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','1');`);
 await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(1200);await p.evaluate(()=>{try{enterGame('tap');}catch(e){}});await p.waitForTimeout(400);
 for(const L of (tag==='land'?[3,10]:[3])){
  const r=await p.evaluate(async(L)=>{goMenu();highestLvl=Math.max(highestLvl,L);startGame('normal',L);try{dismissBoss();}catch(e){}_devGodMode=true;
   clearInterval(window._bot);window._bot=setInterval(()=>{if(gState==='bossintro')dismissBoss();if(gState!=='playing')return;
    if(_todome){const T=_todome;if(T.ready<=0){const k=T.seq[T.idx];if(k==='atk')doAtk();else if(k==='parry')doParry();else doJump();}return;}
    if(_fin)return;const px=P.x+P.w/2;let t=null,bd=1e9;for(const e of enemies){if(e.hp<=0)continue;const d=Math.abs(e.x+e.w/2-px)+Math.abs(e.y-P.y);if(d<bd){bd=d;t=e;}}if(!t)return;
    const dx=t.x+t.w/2-px,dy=(t.y+t.h)-(P.y+P.h);keys.ArrowLeft=keys.ArrowRight=false;if(Math.abs(dx)>55)keys[dx>0?'ArrowRight':'ArrowLeft']=true;else P.face=dx>0?1:-1;
    if(dy<-60&&Math.random()<.2)doJump();if(Math.abs(dx)<90&&Math.abs(dy)<80)doAtk();},100);
   for(let i=0;i<90&&gState!=='lvlcmp';i++)await new Promise(r=>setTimeout(r,1000));clearInterval(window._bot);keys.ArrowLeft=keys.ArrowRight=false;
   await new Promise(r=>setTimeout(r,600));const sp=document.getElementById('storyP');if(sp)sp.classList.remove('active');const nt=document.getElementById('notif');if(nt)nt.style.display='none';await new Promise(r=>setTimeout(r,1600));
   return {L,g:gState,vals:[...document.querySelectorAll('#lcStats .lc-v')].map(x=>x.textContent),grade:document.getElementById('lcGrade').textContent,sub:(document.querySelector('.lc-sub')||{}).textContent};},L);
  res.push(Object.assign({tag},r));
  await p.screenshot({path:`${out}/clear_${tag}_${L}.png`});
 }
 await c.close();}
console.log(JSON.stringify(res));console.log('errs',errs);await b.close();process.exit(0);})();

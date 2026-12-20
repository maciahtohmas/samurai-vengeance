// usage: node rec.js <repo> <outdir> <stage> <frames>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const [root,out,STAGE,NF]=[process.argv[2],process.argv[3],+process.argv[4],+process.argv[5]];
fs.mkdirSync(out,{recursive:true});
const ct=f=>({'.html':'text/html','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.mp4':'video/mp4','.webm':'video/webm','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');
const CW=+(process.env.CW||200),CH=Math.round(CW*16/9),SC=1920/CH;
const PORT=8700+Math.floor(Math.random()*200);
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(PORT);
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:960,height:560},deviceScaleFactor:SC});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost|fonts\.googleapis\.com|fonts\.gstatic\.com)/,r=>r.abort());
await p.addInitScript(`window._mode='${process.env.MODE||'flame'}';localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_todome_seen','1');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');`);
await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(2500);
await p.evaluate((L)=>{try{enterGame('tap');}catch(e){}
  highestLvl=Math.max(highestLvl||1,L);try{_tutMarkDone();}catch(e){}
  startGame('normal',L);_hintsOn=false;_hintsSafe=false;
  try{dismissBoss();}catch(e){}
  _devGodMode=true;flameOwned=true;window.notif=()=>{};P.focus=Math.round(P.maxFocus*.6);
  {const b=performance.now();window._vt=b;performance.now=()=>window._vt;}
  DPR=window.devicePixelRatio;[[bgC,bx],[gc,gx],[fgC,fx]].forEach(([c,ctx])=>{c.width=Math.round(innerWidth*DPR);c.height=Math.round(innerHeight*DPR);ctx.setTransform(DPR*WZ,0,0,DPR*WZ,0,0);});
  try{closeP('newsP');}catch(e){}document.getElementById('newsP')&&document.getElementById('newsP').classList.remove('active');
  window.loop=function(){};   // stop the RAF loop; we step by hand
  for(const id of ['tc','pauseBtn','helpBtn','hintPill']){const el=document.getElementById(id);if(el)el.style.display='none';}
  document.querySelectorAll('.notif,#notif').forEach(n=>n.style.display='none');
},STAGE);
await p.waitForTimeout(400);
await p.addStyleTag({content:'#tc,#pauseBtn,#helpBtn,#hintPill,#notifs,.notif,#notif,#hud{display:none!important}'});
let camX=null,camY=null,endAt=0;
for(let i=0;i<NF;i++){
  const st=await p.evaluate((i)=>{
    const M=window._mode;
    if(M==='flame'&&i===10&&_flameF<=0)doSpc();
    if(M==='ki'&&!window._kiDone&&i>=24&&gState==='playing'&&!_todome){P.focus=P.maxFocus;doSpc();window._kiDone=i;}
    if(M==='flame'&&P.focus>P.maxFocus*.8)P.focus=P.maxFocus*.5;
    try{if(gState==='bossintro')dismissBoss();}catch(e){}
    const NS=(_kiFX&&window._mode==='ki')?1:2;for(let s=0;s<NS;s++){ // 30fps output, game runs 60 steps/s
      const live=enemies.filter(e=>e.hp>0);
      keys.ArrowLeft=keys.ArrowRight=false;
      if(_todome){const T=_todome;if(T.ready<=0&&T.a%14===0){const k=T.seq[T.idx];if(k==='atk')doAtk();else if(k==='parry')doParry();else doJump();}}
      else if(!_fin&&live.length&&gState==='playing'){
        const px=P.x+P.w/2;let t=live[0],bd=1e9;for(const e of live){const d=Math.abs(e.x+e.w/2-px)+Math.abs(e.y-P.y)*.5;if(d<bd){bd=d;t=e;}}
        const dx=t.x+t.w/2-px,dy=(t.y+t.h)-(P.y+P.h);
        if(Math.abs(dx)>58){keys[dx>0?'ArrowRight':'ArrowLeft']=true;}else P.face=dx>0?1:-1;
        if(dy<-60&&P.onG!==false&&Math.random()<.08)doJump();
        if(Math.abs(dx)<80&&Math.abs(dy)<70&&Math.random()<.35)doAtk();
        if(_threatNear()&&Math.random()<.06)doParry();
        if(Math.abs(dx)>260&&Math.random()<.02)doDash();
      }
      update();window._vt+=1000/60;
    }
    try{drawBG();drawGame();drawFG();_drawFight();if(_kiFX)_drawKiFX(fgC.getContext("2d"),VW,VH);if(_cutin)_drawCutin(fgC.getContext("2d"),VW,VH);}catch(e){}
    let fx=null,fy=null;if(_fin){const F=_fin,k=Math.min(1,(F.z-1)/.8);fx=(F.cx+(VW/2-F.cx)*k)*WZ;fy=(F.cy+(VH*.52-F.cy)*k)*WZ;}
    return {kf:!!_kiFX,ki:window._kiDone||0,fl:_flameF,fx,fy,x:(P.x+P.w/2)*WZ,y:(P.y+P.h*0.6)*WZ,g:gState,n:enemies.filter(e=>e.hp>0).length,td:!!_todome};
  },i);
  const W=CW,H=CH;const sx=st.fx!==null?st.fx:(st.kf?(st.x+480)/2:st.x),sy=st.fx!==null?st.fy+H*0.05:st.y-H*0.08;let tx=Math.max(W/2,Math.min(960-W/2,sx)),ty=Math.max(H/2,Math.min(560-H/2,sy));
  if(camX===null){camX=tx;camY=ty;}else{const kk=st.fx!==null?.3:.12;camX+=(tx-camX)*kk;camY+=(ty-camY)*kk;}
  await p.screenshot({path:`${out}/f${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:92,clip:{x:camX-W/2,y:camY-H/2,width:W,height:H}});
  if(st.g==='lvlcmp'){endAt=endAt||i+25;} if(endAt&&i>=endAt)break;
  if(i%60===0)console.log(i,JSON.stringify(st));
}
console.log('errs',errs.slice(0,3));await b.close();process.exit(0);})();

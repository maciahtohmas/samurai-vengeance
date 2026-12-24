// Input buffer: an attack pressed late in a swing, or a jump pressed just
// before landing, should fire instead of being dropped.
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream');
const PORT=8600+Math.floor(Math.random()*90);
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(PORT);
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({viewport:{width:844,height:390}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');localStorage.setItem('sv5_tut_done','1');`);
await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(1500);await p.evaluate(()=>{try{enterGame('tap');}catch(e){}});await p.waitForTimeout(400);
const r=await p.evaluate(()=>{highestLvl=Math.max(highestLvl,3);startGame('normal',3);_hintsOn=false;_hintsSafe=false;window.loop=function(){};
 const step=n=>{for(let i=0;i<n;i++)update();};step(5);
 // 1. attack, then press again 3 frames before the swing ends
 enemies.length=0;_finishHold=1e15;ledges=ledges.filter(l=>l.isGround);
 doAtk();const dbg={g:gState,atk:P.atk,atkT:P.atkT,paused,tStop};const s0=P.comboStep;const len=P.atkT;step(len-3);doAtk();const bufd=_atkBuf>0;step(6);
 const atk={first:s0,second:P.comboStep,swinging:P.atk,buffered:bufd};
 // 2. press attack far too early (first frame of swing): should still be one action, not two
 step(30);doAtk();doAtk();doAtk();step(1);
 // 3. jump buffer: use both jumps, then press jump while falling close to the ground
 step(40);const gy=P.y;doJump();step(8);doJump();let i=0;while(P.vy<=0&&i<60){step(1);i++;}
 let k=0;while(P.y<gy-18&&k<120){step(1);k++;}doJump();const jb=_jmpBuf>0;let landed=false,jumped=false;
 const tr=[];for(let t=0;t<14;t++){step(1);tr.push([Math.round(P.y),+P.gnd,P.jumps,_jmpBuf,Math.round(P.vy)]);if(P.gnd)landed=true;if(P.vy<0&&landed)jumped=true;}
 return {pass:atk.buffered&&atk.second===atk.first+1&&jb&&tr.some(x=>x[4]<0&&Math.abs(x[0]-gy)<16),atk,jump:{buffered:jb,jumpedFromGround:tr.some(x=>x[4]<0&&Math.abs(x[0]-gy)<16)},hitStop:HIT_STOP};});
console.log(JSON.stringify(r));console.log('errs',errs);await b.close();process.exit(0);})();

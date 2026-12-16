// Usage: node phone-fit.js <repo> <out-dir>
// Phone-fit audit: real flows at 4 sizes, flags text cut off or off-screen.
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],out=process.argv[3];fs.mkdirSync(out,{recursive:true});
const ct=f=>({'.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4','.webm':'video/webm','.svg':'image/svg+xml'}[path.extname(f)]||'application/octet-stream');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(0);
const VP=[['port',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}],['se',{viewport:{width:375,height:667},isMobile:true,hasTouch:true}],['land',{viewport:{width:844,height:390},isMobile:true,hasTouch:true}],['desk',{viewport:{width:1280,height:720}}]];
const DETECT=()=>{const W=innerWidth,H=innerHeight,bad=[];
 const vis=el=>{const s=getComputedStyle(el);if(s.display==='none'||s.visibility==='hidden'||+s.opacity===0)return false;let p=el;while(p){const ps=getComputedStyle(p);if(ps.display==='none'||ps.visibility==='hidden')return false;p=p.parentElement;}return true;};
 document.querySelectorAll('.ov.active *, #hud *, #notif, #hintPill, #floats *').forEach(el=>{
  if(!el.childNodes.length)return;const txt=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(' ').trim();if(!txt)return;
  if(!vis(el))return;const r=el.getBoundingClientRect();if(!r.width||!r.height)return;
  const s=getComputedStyle(el);
  // off the screen sideways
  if(r.left<-1||r.right>W+1)bad.push({why:'off-screen',txt:txt.slice(0,50),l:Math.round(r.left),r:Math.round(r.right),W});
  // clipped by its own box
  else if((s.overflowX==='hidden'||s.textOverflow==='ellipsis'||s.whiteSpace==='nowrap')&&el.scrollWidth>el.clientWidth+2)bad.push({why:'clipped',txt:txt.slice(0,50),sw:el.scrollWidth,cw:el.clientWidth});
  // clipped by a scroll-less parent
  else{let p=el.parentElement;while(p&&p!==document.body){const ps=getComputedStyle(p);if(ps.overflowX==='hidden'&&ps.overflowY!=='auto'&&ps.overflowY!=='scroll'){const pr=p.getBoundingClientRect();if(r.right>pr.right+2||r.left<pr.left-2){bad.push({why:'cut by parent',txt:txt.slice(0,50)});}break;}p=p.parentElement;}}
 });return bad;};
(async()=>{const b=await chromium.launch();const res={};
for(const [n,o] of VP){
 const c=await b.newContext({...o,deviceScaleFactor:1});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
 await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');`);
 await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForTimeout(1500);
 const shot=async(k)=>{await p.waitForTimeout(500);const bad=await p.evaluate(DETECT);const hp=await p.evaluate(()=>({g:gState,on:document.getElementById('hintPill').className}));if(hp.g!=='playing'&&hp.on.includes('on'))bad.push({why:'hint pill over '+hp.g});res[n+' '+k]=bad;await p.screenshot({path:`${out}/${n}_${k}.png`});};
 // new player: stage 1 with tutorial hints
 await p.evaluate(()=>{try{enterGame('tap');}catch(e){}});await p.waitForTimeout(2500);await shot('tutorial');
 // stage clear on stage 1 (story scene opens on top)
 await p.evaluate(()=>{enemies.forEach(e=>e.hp=0);enemies=[];_finishHold=0;try{_tutMarkDone();_hintsSafe=false;}catch(e){}});await p.waitForTimeout(1800);await shot('clear1');
 await p.evaluate(()=>{const s=document.getElementById('storyP');if(s)s.classList.remove('active');});await shot('clear1b');
 // boss stage intro
 await p.evaluate(()=>{highestLvl=Math.max(highestLvl,20);document.querySelectorAll('.ov.active').forEach(o=>o.classList.remove('active'));goMenu();startGame('normal',10);});await p.waitForTimeout(2500);await shot('bossintro');
 await p.evaluate(()=>{document.querySelectorAll('.ov.active').forEach(o=>o.classList.remove('active'));gState='playing';});
 // floats and notif
 await p.evaluate(()=>{addFloat(P.x+P.w/2,P.y,'TODOME! +150','#fbbf24');addFloat(P.x+P.w/2,P.y-30,'PERFECT PARRY!','#60a5fa');notif('Stage 10 is named for AVeryLongChampionName, a weekly champion 👑');});await p.waitForTimeout(200);await shot('floats');
 // boss clear
 await p.evaluate(()=>{enemies.forEach(e=>e.hp=0);enemies=[];_finishHold=0;});await p.waitForTimeout(1800);
 await p.evaluate(()=>{const s=document.getElementById('storyP');if(s)s.classList.remove('active');});await shot('bossclear');
 // game over
 await p.evaluate(()=>{document.querySelectorAll('.ov.active').forEach(o=>o.classList.remove('active'));goMenu();startGame('normal',3);});await p.waitForTimeout(1500);
 await p.evaluate(()=>{P.hp=0;P.inv=0;});await p.waitForTimeout(3500);await shot('gameover');
 // pause
 await p.evaluate(()=>{document.querySelectorAll('.ov.active').forEach(o=>o.classList.remove('active'));goMenu();startGame('normal',3);});await p.waitForTimeout(1200);await p.evaluate(()=>doPause());await shot('pause');
 // daily boss
 await p.evaluate(()=>{document.querySelectorAll('.ov.active').forEach(o=>o.classList.remove('active'));goMenu();try{startDailyBoss();}catch(e){}});await p.waitForTimeout(2500);await shot('dailyboss');
 // story scene by itself
 await p.evaluate(()=>{document.querySelectorAll('.ov.active').forEach(o=>o.classList.remove('active'));try{_storyMaybe(2);}catch(e){} });await p.waitForTimeout(1200);await shot('story');
 res[n+' errs']=errs;await c.close();}
for(const [k,v] of Object.entries(res))console.log(k,JSON.stringify(v));await b.close();srv.close();})();

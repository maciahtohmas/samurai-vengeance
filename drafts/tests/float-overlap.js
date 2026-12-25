// Pop-up words and numbers must never sit on each other, on the boss warning, or leave the screen.
// They must also never cover the fighters or the gap between them.
// A bot fights with the Flame Blade lit; every drawn frame is measured. A settling frame or two is allowed.
// Usage: node float-overlap.js <repo> [out-dir]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const root=process.argv[2],out=process.argv[3];
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);fs.readFile(path.join(root,u==='/'?'index.html':u),(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':u==='/'?'text/html':/webp$/.test(u)?'image/webp':/js$/.test(u)?'text/javascript':'application/octet-stream'});r.end(d);});}).listen(0,async()=>{
const b=await chromium.launch();let bad=0;
await Promise.all([['land',844,390,5],['boss',844,390,10],['top',844,390,5,null,1],['port',390,844,20],['ja',844,390,5,'ja']].map(async([n,width,height,L,lang,top])=>{
const p=await b.newPage({viewport:{width,height},deviceScaleFactor:n==='ja'?1:2}),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
await p.addInitScript(l=>{for(const k of ['sv5_tut_done','sv5_todome_seen','sv5_news_2026_12','sv5_news_2026_12b'])localStorage.setItem(k,'1');localStorage.setItem('sv5_gdpr','declined');if(l)localStorage.setItem('sv5_lang',l);},lang);
await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForTimeout(3000);
await p.evaluate(([L,top])=>{enterGame('tap');highestLvl=100;startGame('normal',L);try{dismissBoss()}catch(e){}flameOwned=true;
 window._r={frames:0,multi:0,hit:0,off:0,cover:0,hidden:0,shown:0,worst:''};const lay=_layFloats;
 _layFloats=()=>{lay();const all=floats.filter(f=>f.life>8),F=all.filter(f=>f._ok),M=_bossMsg&&_bossMsg._ok&&_bossMsg._x!==undefined?_bossMsg:null,m=M&&{x:M._x,w:150,top:M._y-(M.tip?34:23),bot:M._y+(M.tip?34:23)};_r.hidden+=all.length-F.length;_r.shown+=F.length;_r.frames++;if(F.length>1)_r.multi++;let h=0;
  const ov=(ax,ay,aw,ah,bx,by,bw,bh)=>{const w=Math.min(ax+aw/2,bx+bw/2)-Math.max(ax-aw/2,bx-bw/2),v=Math.min(ay+ah/2,by+bh/2)-Math.max(ay-ah/2,by-bh/2);return w>5&&v>Math.min(ah,bh)*.3;};
  F.forEach((f,i)=>{if(f._y-f._h/2<0)_r.off++;for(let j=i+1;j<F.length;j++){const g=F[j];if(ov(f._x,f._y,f._w,f._h,g._x,g._y,g._w,g._h)){h=1;_r.worst=f.text+' on '+g.text;}}
   if(m&&ov(f._x,f._y,f._w,f._h,m.x,(m.top+m.bot)/2,m.w,m.bot-m.top)){h=1;_r.worst=f.text+' on warning';}});_r.hit+=h;let c=0;const ch=[P,...enemies.filter(e=>e.hp>0)];F.concat(m?[{_x:m.x,_y:(m.top+m.bot)/2,_w:m.w,_h:m.bot-m.top,text:'warning'}]:[]).forEach(f=>ch.forEach(q=>{if(ov(f._x,f._y,f._w,f._h,q.x+q.w/2,q.y+q.h/2,q.w,q.h)){c=1;_r.on=f.text+' over '+(q===P?'hero':'enemy');}}));_r.cover+=c;};
 setInterval(()=>{if(gState!=='playing')return;P.inv=99;P.hp=P.maxHp;_flameF=600;enemies.forEach(e=>{e.maxHp=1e6;if(e.hp<9e5)e.hp=1e6;});const e=top?enemies.slice().sort((a,b)=>a.y-b.y)[0]:enemies[0];if(!e)return;if(top)e.y=Math.min(e.y,30);P.face=P.x<e.x?1:-1;P.x=e.x+(P.face>0?-40:e.w+8);P.y=e.y+e.h-P.h;P.vy=0;doAtk();},140);},[L,top]);
for(let i=0;i<4;i++){await p.waitForTimeout(3500);if(out)await p.screenshot({path:`${out}/fo_${n}_${i}.png`});}
const r=await p.evaluate(()=>_r),rate=r.hit/Math.max(1,r.multi),ok=!errs.length&&r.multi>60&&rate<.06&&!r.off&&r.cover/r.frames<.06&&r.hidden<r.shown*.25;if(!ok)bad++;
console.log(n,ok?'PASS':'FAIL','overlap '+(rate*100).toFixed(1)+'% of '+r.multi+' busy frames, over a fighter '+(r.cover/r.frames*100).toFixed(1)+'%',JSON.stringify(r),errs);}));
console.log(bad?'FAIL':'ALL PASS');await b.close();srv.close();process.exit(bad?1:0);});

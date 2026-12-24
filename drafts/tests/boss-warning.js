// Boss move names and tips must stay on screen while the player keeps attacking.
// Usage: node boss-warning.js <repo>
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const root=process.argv[2];
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);let f=path.join(root,u==='/'?'index.html':u);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':/html$/.test(f)?'text/html':'application/octet-stream'});r.end(d);});}).listen(0,async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:844,height:390}});await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_todome_seen','1');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');`);
await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForTimeout(1200);
const r=await p.evaluate(()=>{enterGame('tap');window.loop=()=>{};_devGodMode=true;const R=[];
 for(let L=10;L<=100;L+=10){highestLvl=100;goMenu();startGame('normal',L);try{dismissBoss()}catch(e){}_sigTips={};
  let was=null,seen=null;for(let i=0;i<1500;i++){const e=enemies.find(x=>x.isBoss);if(!e)break;enemies.forEach(x=>{if(!x.isBoss)x.hp=0;});e.hp=e.maxHp*.7;P.hp=P.maxHp;
   const d=e.x+e.w/2-P.x-P.w/2;P.face=d>0?1:-1;if(Math.abs(d)>70)P.x+=Math.sign(d)*3;if(i%14===0)doAtk();
   update();drawGame();
   if(e.sig&&e.sig!==was){if(i>1390)break;was=e.sig;seen={L,n:SIGS[e.sig.id].n,tip:SIGS[e.sig.id].tip,first:_sigTips[e.sig.id]<=2,name:0,tips:0};R.push(seen);}
   if(seen){if(_bossMsg&&_bossMsg.n===seen.n){seen.name++;if(_bossMsg.tip===seen.tip)seen.tips++;}}}}
 return R;});
const f=r.filter(x=>x.first),l=r.filter(x=>!x.first),av=(a,k)=>(a.reduce((s,x)=>s+x[k],0)/a.length).toFixed(1);
console.log('first two times: n',f.length,'name frames',av(f,'name'),'never named',f.filter(x=>x.name<18).length,'tip frames',av(f,'tips'),'tip never',f.filter(x=>x.tips<18).length);
const ok=r.length>20&&f.every(x=>x.name>=50&&x.tips>=50);if(l.length)console.log('later: n',l.length,'name frames',av(l,'name'),'under 18 frames',l.filter(x=>x.name<18).length);
console.log(ok?'ALL PASS':'FAIL '+JSON.stringify(f.filter(x=>x.name<50||x.tips<50)));await b.close();srv.close();});

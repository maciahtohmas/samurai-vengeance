// Runs many stages headlessly at speed with a simple bot and reports page errors,
// broken numbers and lists that keep growing. node drafts/tests/soak.js <repo> <first stage> <last stage> <step>
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const [dir,a,z,st]=process.argv.slice(2);
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];fs.readFile(path.join(dir,u==='/'?'index.html':u),(e,x)=>{if(e||u.startsWith('/api')){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':u==='/'?'text/html':u.endsWith('.js')?'text/javascript':u.endsWith('.png')?'image/png':'application/octet-stream'});r.end(x);});});
srv.listen(0,async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true}),p=await c.newPage();const errs=new Set();
p.on('pageerror',e=>errs.add(e.message.slice(0,200)));await c.route(/gstatic|googleapis/,r=>r.abort());
await c.addInitScript(()=>{localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_tut','1');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');});
await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1500);
const r=await p.evaluate(async([a,z,st])=>{const raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;
 startGame('normal');const bad=[],big={};let n=0,bosses={};const t0=performance.now();
 for(let l=+a;l<=+z;l+=+st){if(performance.now()-t0>50000){bad.push('time up at stage '+l);break;}
  lvl=l;initLevel();gState='playing';P.maxHp=P.hp=1e6;
  for(let f=0;f<900&&gState==='playing';f++){const e=enemies.find(e=>e.hp>0);
   if(e){P.face=e.x>P.x?1:-1;keys.ArrowRight=e.x>P.x+60;keys.ArrowLeft=e.x<P.x-60;if(f%25===0&&typeof doAtk==='function')doAtk();if(f%70===0&&typeof doPry==='function')doPry();}
   try{update();if(f%6===0)drawBG(),drawGame(),drawFG(),_drawFight();}catch(x){bad.push('stage '+l+' '+x.message+' '+String(x.stack).split('\n')[1]);break;}
   if(!isFinite(P.x+P.y+P.hp)||enemies.some(e=>!isFinite(e.x+e.y+e.hp))||projs.some(q=>!isFinite(q.x+q.y))){bad.push('stage '+l+' not a number, frame '+f);break;}
   for(const [k,v] of [['projs',projs],['haz',_haz],['parts',typeof particles==='undefined'?[]:particles]])big[k]=Math.max(big[k]||0,v.length);
   const B=enemies.find(e=>e.isBoss);if(B&&B.sig)bosses[B.name]=1;}
  n++;if(n%10===0)await new Promise(r=>setTimeout(r));}
 return{stages:n,bad:[...new Set(bad)].slice(0,8),big,bossesUsingMoves:Object.keys(bosses).length,sec:Math.round((performance.now()-t0)/1000)};},[a,z,st]);
console.log(JSON.stringify(r),'page errors',[...errs]);console.log(r.bad.length||errs.size?'FAIL':'ALL PASS');await b.close();srv.close();});

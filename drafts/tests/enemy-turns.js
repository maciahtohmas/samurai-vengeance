// How ordinary enemies take turns: archers shooting backwards, arrows loosed
// almost together, tengu diving together, and the mix on each stage.
// node enemy-turns.js <repo>
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const d=process.argv[2];
const T={html:'text/html',webp:'image/webp',png:'image/png',jpg:'image/jpeg',js:'text/javascript',txt:'text/plain'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(d,u),(e,x)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':T[u.split('.').pop()]||'application/octet-stream'});r.end(x);});}).listen(0,async()=>{
const b=await chromium.launch();let bad=0;
// Small shares are allowed: the bow is matched to its archer by distance, and a
// player can run into range of a second archer mid-reload.
const run=async([w,h,st])=>{const c=await b.newContext({viewport:{width:w,height:h}}),p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(/^https?:\/\/(?!127)/,r=>r.abort());
 await p.addInitScript(()=>localStorage.setItem('sv5_gdpr','declined'));await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(1200);await p.click('#splashPlay');await p.waitForTimeout(700);
 const o=await p.evaluate(st=>{const raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;_hintsOn=false;
  const R=[];for(const L of st){const r={L,shots:0,back:0,close:0,dives:0,dclose:0,mix:{},n:0,shotsPerMin:0};let fr=0;
   for(let k=0;k<6;k++){lvl=L;initLevel();gState='playing';paused=false;try{document.querySelectorAll('.ov.active').forEach(e=>e.classList.remove('active'));}catch(e){}
    r.n+=enemies.length;enemies.forEach(e=>r.mix[e.type]=(r.mix[e.type]||0)+1);let last=-999,ld=-999,seen=new Set();
    for(let i=0;i<1500;i++){P.hp=P.maxHp;P.inv=99;P.parry=false;tStop=_pStop=_hStop=0;
     if(i%150===0){const g=ledges[Math.floor(Math.random()*ledges.length)];P.x=g.isGround?VW*Math.random():g.x+g.w/2;P.y=g.y-P.h-2;P.vy=0;}
     const was=enemies.map(e=>[e,e.shotCD,e.diving>0]);const before=new Set(projs);if(gState!=='playing')break;update();fr++;
     for(const q of projs)if(q.arrow&&!before.has(q)){r.shots++;if(i-last<20)r.close++;last=i;
       const e=enemies.filter(e=>e.type==='archer').sort((a,b)=>Math.hypot(a.x+a.w/2-q.x,a.y+a.h/3-q.y)-Math.hypot(b.x+b.w/2-q.x,b.y+b.h/3-q.y))[0];if(e&&i%150>1&&Math.abs(q.vx)>.6&&Math.sign(q.vx)!==e.face)r.back++;}
     for(const [e,,dv] of was)if(!dv&&e.diving>0){r.dives++;if(enemies.some(o=>o!==e&&o.type==="tengu"&&o.diving>0))r.dclose++;}
    }}
   r.shotsPerMin=Math.round(r.shots/(fr/3600));r.n=+(r.n/6).toFixed(1);R.push(r);}
  return R;},st);
 console.log(w+'x'+h);o.forEach(r=>{console.log('  stage',r.L,'enemies',r.n,JSON.stringify(r.mix),'| arrows',r.shots,'per min',r.shotsPerMin,'backwards',r.back,'within 0.33s of another',r.close,'| dives',r.dives,'overlapping',r.dclose);if(r.back>r.shots*.05||r.close>r.shots*.06||r.dclose)bad++;});if(errs.length){bad++;console.log(errs.slice(0,3));}};
await Promise.all([run([844,390,[5,12,25,55]]),run([390,844,[5,12,25,55]]),run([1366,680,[105,305,655,985]])]);
console.log(bad?'FAIL '+bad+' stages':'ALL PASS');await b.close();srv.close();});

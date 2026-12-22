// Opens each screen of the Pogl build and lists any purchase, sign-in or dead link left on it.
// node drafts/tests/pogl-screens.js <build folder> <screenshot folder>
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const [dir,out]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];fs.readFile(path.join(dir,u==='/'?'index.html':u),(e,b)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':u==='/'?'text/html':u.endsWith('.js')?'text/javascript':u.endsWith('.png')?'image/png':'application/octet-stream'});r.end(b);});});
srv.listen(0,async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));let bad=0;
await c.addInitScript(()=>{window.pogl={save:async()=>{},load:async()=>({version:1,data:{sv5:JSON.stringify({highestLvl:12,coins:900}),sv5_tut:'1',sv5_stats:JSON.stringify({kills:50,gamesPlayed:9,deathsByStage:{}})}}),performance:{registerSurface(){},reportPlayable(){}}};});
await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(3000);
const go={menu:()=>{},settings:()=>openP('settingsP'),dojo:()=>openP('shopP'),looks:()=>openCust(),daily:()=>openDaily(),ach:()=>openAchievements(),stages:()=>openStageSelect(),pause:()=>{startGame('normal');doPause();},dead:()=>{startGame('normal');lvl=3;initLevel();setTimeout(()=>{P.hp=0;},600);}};
for(const k in go){if(process.argv[4]&&k!==process.argv[4]&&k!=='pause')continue;await p.evaluate(()=>document.querySelectorAll('.ov.active,.panel.active,.modal.active').forEach(e=>{if(e.id!=='menu')e.classList.remove('active');}));
 let e='';try{await p.evaluate('('+go[k]+')()');}catch(x){e=x.message.slice(0,90);}await p.waitForTimeout(k==='dead'?4200:700);await p.screenshot({path:`${out}/${k}.jpg`,type:'jpeg',quality:70});
 const L=await p.evaluate(()=>[...document.querySelectorAll('button,a,div,p,span')].filter(e=>!e.children.length&&e.offsetParent&&(r=>r.width&&r.bottom>0)(e.getBoundingClientRect())&&/\$\d|premium|season|sign (in|out)|google|apple|refer|notification|export|delete account|leaderboard|discord|tiktok|instagram|ad to revive/i.test(e.textContent)).map(e=>e.textContent.trim().slice(0,60)));
 if(L.length)bad++;console.log(k,e,L);}
console.log('errors',errs,bad?'LEFTOVERS FOUND':'CLEAN');await b.close();srv.close();});

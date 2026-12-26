// Dojo paths: buying ranks, choosing one, Ki cost, what each move does, saving, and a boss brought down by each.
// Usage: node techniques.js <repo> [outdir]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const d=process.argv[2],out=process.argv[3]||'.';
const T={html:'text/html',webp:'image/webp',png:'image/png',jpg:'image/jpeg',js:'text/javascript'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';fs.readFile(path.join(d,u),(e,x)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':T[u.split('.').pop()]||'application/octet-stream'});r.end(x);});}).listen(0,async()=>{
const b=await chromium.launch(),errs=[],bad=[];
const open=async(vp)=>{const c=await b.newContext({viewport:vp,hasTouch:true}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.route(/^https?:\/\/(?!127)/,r=>r.abort());
 await p.addInitScript(()=>{for(const [k,v] of [['sv5_gdpr','declined'],['sv5_tut_done','1'],['sv5_todome_seen','1'],['sv5_news_2026_12','1'],['sv5_news_2026_12b','1']])localStorage.setItem(k,v);});
 await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(2000);return p;};
const p=await open({width:844,height:390});
const r=await p.evaluate(()=>{const o={},$=i=>document.getElementById(i);enterGame('tap');highestLvl=33;startGame('normal',33);window.loop=()=>{};coins=10000;P.inv=1e9;
 const run=n=>{for(let i=0;i<n;i++)update();},proto={...enemies[0]};
 const crowd=xs=>{hideAll();enemies=xs.map((x,i)=>({...proto,type:'grunt',x,y:_groundY-proto.h,hp:9999,maxHp:9999,patMin:x,patMax:x+1,vx:0,atkCD:9999,shotCD:9999}));projs=[];P.x=300;P.y=_groundY-P.h;P.vx=P.vy=0;P.gnd=true;P.face=1;ledges=ledges.filter(l=>l.isGround);combo=0;tStop=0;};
 const hideAll=()=>{_techReset();_flameF=0;};
 // nothing learned: half a meter does nothing
 crowd([360]);P.focus=60;updateHUD();o.noneHidden=$('bSpc').style.display==='none';doSpc();o.noneKi=P.focus===60;
 // buy and carry
 const c0=coins;buyTech('wind');o.buy=techLv.wind===1&&coins===c0-500&&techOn==='wind';buyTech('shadow');o.on=techOn==='shadow';useTech('wind');o.use=techOn==='wind';useTech('flame');o.notOwned=techOn==='wind';
 // wind goes through everyone in front, not behind
 crowd([200,380,480,620]);P.focus=60;updateHUD();o.btn=$('bSpc').classList.contains('wd-rdy');enemies[1].type='shield';enemies[1].face=-1;doSpc();o.windKi=P.focus===20;run(120);
 o.wind=enemies.map(e=>9999-e.hp);o.windOk=o.wind[0]===0&&o.wind.slice(1).every(v=>v>0);o.windGone=_winds.length===0;
 buyTech('wind');buyTech('wind');o.r3=techLv.wind===3;crowd([200,380]);P.focus=60;tStop=0;doSpc();run(70);o.wind3=enemies.every(e=>e.hp<9999);
 // full meter is still the Ki release
 crowd([360]);P.focus=100;doSpc();o.full=!!_kiFX&&_winds.length===0;tStop=0;_kiFX=null;
 // shadow: 3 nearest, back to where he stood, unhurt, no input during it
 useTech('shadow');crowd([100,240,380,480,760]);const x0=P.x,y0=P.y;P.focus=60;doSpc();o.sh=!!_shadow&&P.focus===10;const at=P.atkT;doJump();run(60);
 o.shHit=enemies.filter(e=>e.hp<9999).length===3;o.shBack=Math.abs(P.x-x0)<3&&Math.abs(P.y-y0)<3&&!_shadow;
 crowd([]);const L=enemies;enemies=[];P.focus=60;_shadowCast();o.shEmpty=P.focus===60&&!_shadow;
 crowd([360,420]);enemies.forEach(e=>e.hp=1);buyTech('shadow');buyTech('shadow');P.focus=60;const k0=ST.kills||0;enemies.push({...proto,x:700,y:_groundY-proto.h,hp:9999,maxHp:9999,patMin:700,patMax:701});doSpc();run(60);o.shKills=(ST.kills||0)-k0===2;o.shRefund=P.focus>=30;
 saveData();const sv=JSON.parse(localStorage.getItem('sv5'));o.saved=sv.tech.wind===3&&sv.tech.shadow===3&&sv.techOn==='shadow';
 techLv={flame:0,wind:0,shadow:0};loadData();o.loaded=techLv.wind===3&&techOn==='shadow';
 localStorage.setItem('sv5',JSON.stringify({...sv,tech:undefined,techOn:undefined,flame:true}));loadData();o.oldSave=techLv.flame===1&&techLv.wind===0&&techOn==='flame'&&flameOwned===true;return o;});
Object.entries(r).forEach(([k,v])=>{if(v===false)bad.push(k);});console.log(JSON.stringify(r));
// each one can finish a boss, and leaves him on the ground facing him
for(const k of ['wind','shadow']){const q=await p.evaluate(k=>{highestLvl=40;startGame('normal',40);try{dismissBoss();}catch(e){}techLv[k]=3;techOn=k;tStop=0;const e=enemies.find(x=>x.isBoss);enemies=[e];e._roarT=0;e.hp=5;P.x=e.x-120;P.y=_groundY-P.h;P.face=1;P.inv=1e9;P.focus=60;doSpc();let i=0;for(;i<80&&!_todome;i++)update();const o={td:!!_todome,noTech:!_shadow&&!_winds.length,gnd:Math.abs(P.y-(_groundY-P.h))<2};_todome.ready=0;_todomeEnd(true);_cutin=null;tStop=0;for(i=0;i<300&&_fin;i++)update();o.fin=!_fin;return o;},k);
 console.log(k,JSON.stringify(q));if(Object.values(q).some(v=>!v))bad.push('boss-'+k);}
await p.close();
// pictures: the Dojo on a phone, both ways up
for(const [n,vp] of [['port',{width:390,height:844}],['land',{width:844,height:390}]]){const q=await open(vp);await q.evaluate(()=>{enterGame('tap');goMenu();coins=5000;techLv={flame:1,wind:2,shadow:0};techOn='wind';openP('shopP');const e=document.getElementById('tRow_flame');e.scrollIntoView({block:'center'});});await q.waitForTimeout(500);await q.screenshot({path:out+'/dojo-'+n+'.png'});
 const o=await q.evaluate(()=>['flame','wind','shadow'].every(k=>{const r=document.getElementById('tRow_'+k).getBoundingClientRect();return r.left>=0&&r.right<=innerWidth;}));if(!o)bad.push('fit-'+n);await q.close();}
console.log(bad.length||errs.length?'FAIL '+bad+' '+errs.slice(0,3):'PASS');await b.close();srv.close();});

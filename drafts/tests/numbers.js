// Painted damage numbers and combo counter: real hits, sideways, upright and Japanese,
// and the typed fallback when the picture is missing.
// Usage: node numbers.js <repo> [out-dir]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const root=process.argv[2],out=process.argv[3];
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);fs.readFile(path.join(root,u==='/'?'index.html':u),(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':u==='/'?'text/html':/webp$/.test(u)?'image/webp':/js$/.test(u)?'text/javascript':'application/octet-stream'});r.end(d);});}).listen(0,async()=>{
const b=await chromium.launch();let bad=0;
await Promise.all([['land',844,390],['port',390,844],['ja',844,390,'ja'],['none',844,390]].map(async([n,width,height,lang])=>{
const p=await b.newPage({viewport:{width,height}}),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
if(n==='none')await p.route(/numbers\.webp/,r=>r.abort());
await p.addInitScript(l=>{for(const k of ['sv5_tut_done','sv5_todome_seen','sv5_news_2026_12','sv5_news_2026_12b'])localStorage.setItem(k,'1');localStorage.setItem('sv5_gdpr','declined');if(l)localStorage.setItem('sv5_lang',l);},lang);
await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForTimeout(3000);
await p.evaluate(()=>{enterGame('tap');highestLvl=100;startGame('normal',10);try{dismissBoss()}catch(e){}window._n={};const o=_drawNum;_drawNum=(g,s,...a)=>{if(g)_n[s]=a[3];return o(g,s,...a);};});await p.waitForTimeout(1800);
const r=await p.evaluate(async()=>{const e=enemies.find(x=>x.isBoss),W=ms=>new Promise(r=>setTimeout(r,ms));e.hp=e.maxHp=1e6;P.inv=0;
 for(let i=0;i<14;i++){e.sw=0;e.sig=null;e.sigT=99;e._roarT=0;P.x=e.x-34;P.face=1;doAtk();await W(170);}
 addFloat(P.x,P.y,-14,'#ff0000');addFloat(P.x+90,P.y-60,'-250','#fff0c4');await W(230);
 const c=document.getElementById('comboC'),x=document.getElementById('comboX');return{combo,seen:_n,c:c&&[c.offsetWidth,c.offsetHeight,Math.round(c.getBoundingClientRect().right)],op:getComputedStyle(x).opacity,txt:x.textContent,tints:_numTints.size};});
if(out)await p.screenshot({path:out+'/num_'+n+'.png'});
const ok=!errs.length&&r.combo>=3&&(n==='none'?!r.c&&r.op==='1'&&!Object.keys(r.seen).length:r.c&&r.c[1]>30&&r.c[1]<70&&r.c[0]<200&&r.c[2]<=width&&r.op==='0'&&r.seen['-14']&&Object.keys(r.seen).some(k=>/^x\d+$/.test(k)&&'×'+k.slice(1)===r.txt)&&r.tints<12);
if(!ok)bad++;console.log(n,ok?'PASS':'FAIL',JSON.stringify(r),errs);}));
console.log(bad?'FAIL':'ALL PASS');await b.close();srv.close();process.exit(bad?1:0);});

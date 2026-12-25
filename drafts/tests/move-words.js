// Every painted move name: drawn from its picture, on screen, typed in Japanese.
// Usage: node move-words.js <repo> [out-dir]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const root=process.argv[2],out=process.argv[3];
const L=['Side Cut!','RISING SLASH!','LUNGE!','FLAME BLADE','KI PARRY','SAVED','BLOCKED 1/3','KI NOT READY'];
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);fs.readFile(path.join(root,u==='/'?'index.html':u),(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':u==='/'?'text/html':/webp$/.test(u)?'image/webp':/js$/.test(u)?'text/javascript':'application/octet-stream'});r.end(d);});}).listen(0,async()=>{
const b=await chromium.launch();let bad=0;
await Promise.all([['land',844,390],['port',390,844],['ja',844,390,'ja']].map(async([n,width,height,lang])=>{
const p=await b.newPage({viewport:{width,height}}),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
await p.addInitScript(l=>{for(const k of ['sv5_tut_done','sv5_todome_seen','sv5_news_2026_12','sv5_news_2026_12b'])localStorage.setItem(k,'1');localStorage.setItem('sv5_gdpr','declined');if(l)localStorage.setItem('sv5_lang',l);},lang);
await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForTimeout(3000);
await p.evaluate(()=>{enterGame('tap');highestLvl=100;startGame('normal',10);try{dismissBoss()}catch(e){}window._d=0;const o=gx.drawImage;gx.drawImage=function(im,...a){if(im===_pmv.img)_d++;return o.call(this,im,...a);};});await p.waitForTimeout(1800);
const miss=[];for(const [i,t] of L.entries()){const d=await p.evaluate(async t=>{const e=enemies.find(x=>x.isBoss);e.sw=0;e.sig=null;e.sigT=99;P.inv=99;P.x=VW*.35;e.x=VW*.7;floats=[];_d=0;combo=12;comboT=99;updateHUD();addFloat(P.x+P.w/2,P.y-24,t,'#cbd5e1');await new Promise(r=>setTimeout(r,280));return _d;},t);
 if(lang?d:!d)miss.push(t);if(out&&!lang)await p.screenshot({path:`${out}/mw_${n}_${i}.png`});}
if(out&&lang)await p.screenshot({path:out+'/mw_ja.png'});
const lab=await p.evaluate(()=>{const r=document.querySelector('.combo-label').getBoundingClientRect();return[r.width,r.height,r.right].map(Math.round).concat(document.querySelector('.combo-label').classList.contains('art'));});
const ok=!errs.length&&!miss.length&&lab[2]<=width&&lab[1]<40&&lab[3]===!lang;if(!ok)bad++;console.log(n,ok?'PASS':'FAIL',miss,lab,errs);}));
console.log(bad?'FAIL':'ALL PASS');await b.close();srv.close();process.exit(bad?1:0);});

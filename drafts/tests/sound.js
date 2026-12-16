// Sound check: plays each combat sound (incl. hurt, kill, land, boss step, parry ring), and reports level and how long each took to start.
// Usage: node sound.js <repo>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];const PORT=8700+Math.floor(Math.random()*90);
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200);r.end(d);});}).listen(PORT);
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];const p=await b.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(`localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');`);
await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(1200);
const r=await p.evaluate(async()=>{const c=getAC();await c.resume();const an=c.createAnalyser();an.fftSize=2048;SFXG.connect(an);const d=new Float32Array(2048);
 const out={};for(const [k,arg] of [['slash'],['hit'],['parry'],['proj'],['parryRing',1],['hurt'],['kill','shield'],['kill','tengu'],['land',1],['step']]){const t0=performance.now();sfx[k](arg);const gen=Math.round(performance.now()-t0);let pk=0;for(let i=0;i<6;i++){await new Promise(r=>setTimeout(r,25));an.getFloatTimeDomainData(d);for(const x of d)pk=Math.max(pk,Math.abs(x));}
 const t1=performance.now();sfx[k](arg);out[k+(arg!==undefined?':'+arg:'')]={firstMs:gen,againMs:Math.round(performance.now()-t1),peak:+pk.toFixed(2)};await new Promise(r=>setTimeout(r,400));}
 return {state:c.state,cache:Object.keys(_zzCache),out};});
console.log(JSON.stringify(r),'errs',errs);await b.close();process.exit(0);})();

// The first finisher's painted 一閃: same moment and place as the plain type, clear of both fighters and the bars,
// the plain type if the picture is missing, no extra frames, and what it costs to draw.
// Usage: node issen.js <repo> <outdir>
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const [,,R,O]=process.argv;
const T={'.html':'text/html','.webp':'image/webp','.jpg':'image/jpeg','.js':'text/javascript'};let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log(c?'PASS':'FAIL',n,x===undefined?'':JSON.stringify(x));};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);fs.readFile(path.join(R,u==='/'?'index.html':u),(e,d)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(u)]||'text/html'});r.end(d||'');});}).listen(0,async()=>{
const b=await chromium.launch(),U='http://localhost:'+srv.address().port;
const one=async(n,vp,o={})=>{const c=await b.newContext({viewport:vp,deviceScaleFactor:o.dpr||1,hasTouch:!!o.touch,isMobile:!!o.touch}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(u=>u.hostname!=='localhost'||(o.missing&&/words-issen/.test(u.href)),r=>r.abort());
 await p.addInitScript(l=>{for(const [k,v] of [['sv5_gdpr','declined'],['sv5_tut_done','1'],['sv5_todome_seen','1'],['sv5_news_2026_12','1'],['sv5_news_2026_12b','1']])localStorage.setItem(k,v);if(l)localStorage.setItem('sv5_lang',l);},o.lang);
 await p.goto(U+'/');await p.waitForTimeout(2600);
 await p.evaluate(()=>{window._finForce='issen';window._rs=7;Math.random=()=>{_rs=_rs*16807%2147483647;return _rs/2147483647;};enterGame('tap');highestLvl=10;startGame('normal',10);try{dismissBoss();}catch(e){}window.loop=()=>{};_cutImgs.aizumi.ok=false;const e=enemies.find(x=>x.isBoss);e._roarT=0;e.x=VW*.56-e.w/2;P.x=e.x-70;P.y=_groundY-P.h;P.gnd=true;P.inv=1e9;enemies=[e];e.hp=1;particles.length=0;_rs=7;frame=1000;_todomeStart(e);_todome.ready=0;_todomeEnd(true);window._e=e;
  const old=CanvasRenderingContext2D.prototype.drawImage,ft=CanvasRenderingContext2D.prototype.fillText;window._hit=null;window._typ=false;CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(im===_pis.img){const m=this.getTransform();window._hit={x:a[0],y:a[1],w:a[2],h:a[3],a:this.globalAlpha,W:this.canvas.width/m.a,H:this.canvas.height/m.d};}return old.call(this,im,...a);};CanvasRenderingContext2D.prototype.fillText=function(t,...a){if(t==='一閃')window._typ=true;return ft.call(this,t,...a);};});
 const seen=[];let frames=0,ticks=[],box=null,over=0,ms=[];for(;frames<260;frames++){const s=await p.evaluate(()=>{update();if(!_fin)return null;_hit=null;_typ=false;const a=performance.now();drawBG();drawGame();drawFG();_drawFight();const f=_fin.t,d=performance.now()-a;return{t:f,hit:_hit,typ:_typ,d,bar:_hit?_hit.H*.09:0,s0:FIN.c3,s1:FIN.hold};});if(!s)break;if(s.t>=10)ticks.push(s.t);   // the game's own loop can slip in a tick or two before this takes over
  if(s.hit||s.typ){seen.push(s.t);if(s.hit){box=s.hit;if(s.hit.y<s.bar*.9&&s.t>s.s0+4)over++;}if(o.shot&&s.t===s.s0+Math.round((s.s1-s.s0)*.6))await p.screenshot({path:O+'/issen-'+n+'.jpg',type:'jpeg',quality:92});ms.push(s.d);}
  if(!frames||s.t===1)one.win=[s.s0+1,s.s1];}
 await c.close();return{seen,ticks,box,over,ms:ms.sort((a,b)=>a-b)[ms.length>>1],errs,win:one.win};};
const base={};for(const [n,vp,o] of [['phone',{width:390,height:844},{touch:1,dpr:2}],['small-phone',{width:320,height:568},{touch:1}],['sideways',{width:844,height:390},{touch:1,dpr:2}],['short-sideways',{width:667,height:331},{touch:1}],['computer',{width:1366,height:768},{}]]){
 const [r,m]=[await one(n,vp,{...o,shot:1}),await one(n+'-missing',vp,{...o,missing:1,shot:n==='phone'})];
 ok(n+': shows in the slow part only, start to end',r.seen[0]===r.win[0]&&r.seen.at(-1)===r.win[1]&&r.box&&r.box.a===1,[r.seen[0],r.seen.at(-1),r.win]);
 ok(n+': same frames as the plain type, no longer finisher',m.seen.join()===r.seen.join()&&m.ticks.join()===r.ticks.join()&&!m.box,[r.ticks.length,m.ticks.length,r.ticks.at(-1),m.ticks.at(-1)]);
 ok(n+': centred, inside the screen, below the top bar',r.box&&Math.abs(r.box.x+r.box.w/2-r.box.W/2)<2&&r.box.x>=0&&!r.over,r.box);
 ok(n+': no errors',!r.errs.length&&!m.errs.length,[...r.errs,...m.errs]);console.log('   draw ms, middle frame: painted',r.ms.toFixed(1),'plain',m.ms.toFixed(1));}
for(const l of ['ja','ko']){const r=await one(l,{width:390,height:844},{touch:1,lang:l,shot:1});ok(l+': painted too',!!r.box&&!r.errs.length);}
await b.close();srv.close();console.log(bad?'issen FAIL '+bad:'issen ALL PASS');process.exit(bad?1:0);});

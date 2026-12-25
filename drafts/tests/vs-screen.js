// Painted VS screen and button plates: art is on, everything fits on screen, button text fits its plate.
// Usage: node vs-screen.js <repo> <out-dir>
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const [,,root,out]=process.argv;
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);fs.readFile(path.join(root,u==='/'?'index.html':u),(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':u==='/'?'text/html':/webp$/.test(u)?'image/webp':/js$/.test(u)?'text/javascript':'application/octet-stream'});r.end(d);});}).listen(0,async()=>{const b=await chromium.launch();let bad=0;
await Promise.all([['land',844,390],['small',667,375],['port',390,844],['tiny',320,568],['desk',1280,800],['ja',390,844,'ja'],['ko',667,375,'ko']].map(async([n,w,h,lang])=>{const errs=[],p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1.5});p.on('pageerror',e=>errs.push(e.message));await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
await p.addInitScript(l=>{for(const k of ['sv5_tut_done','sv5_todome_seen','sv5_news_2026_12','sv5_news_2026_12b'])localStorage.setItem(k,'1');localStorage.setItem('sv5_gdpr','declined');if(l)localStorage.setItem('sv5_lang',l);},lang);
await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForTimeout(3500);
const check=id=>p.evaluate(id=>{const o=document.getElementById(id),B=[...o.querySelectorAll('.rbtn,.vs-pic,.vs-x,.bi-name')].filter(e=>e.offsetParent),bad=[];
 for(const e of B){const r=e.getBoundingClientRect(),c=o.querySelector('.ov-content')?.getBoundingClientRect();if(c&&(r.left<c.left-1||r.right>c.right+1))bad.push('cut off at the side: '+(e.textContent.trim().slice(0,20)||e.className));if(r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight)bad.push('off screen: '+(e.textContent.trim().slice(0,20)||e.className)+' '+[r.left,r.top,r.right,r.bottom].map(Math.round));
  if(e.classList.contains('rbtn')){const g=document.createRange();g.selectNodeContents(e);const t=g.getBoundingClientRect();if(t.width>r.width-34)bad.push('text too wide: '+e.textContent.trim()+' '+Math.round(t.width)+'/'+Math.round(r.width));}}
 return {on:document.documentElement.classList.contains('uiart'),n:B.length,bad};},id);
const say=(k,r)=>{const ok=r.on&&r.n&&!r.bad.length&&!errs.length;if(!ok)bad++;console.log(n,k,ok?'PASS':'FAIL',r.n,r.bad.join(' | '),errs.join());};
await p.evaluate(()=>{enterGame('tap');highestLvl=100;startGame('normal',40);});await p.waitForTimeout(1300);await p.screenshot({path:`${out}/vs_${n}.png`});const c=await check('bossIntro');
if(!lang)for(const L of [10,20,30,40,50,60,70,80,90,100]){const v=await p.evaluate(L=>{goMenu();startGame('normal',L);const e=document.querySelector('#biName canvas');return {L,n:document.getElementById('biName').dataset.n,w:e&&e.offsetWidth,h:e&&e.offsetHeight};},L);if(!v.w||v.w>w||v.h<24||v.h>120)c.bad.push('name '+JSON.stringify(v));if(L===70){await p.waitForTimeout(1200);await p.screenshot({path:`${out}/vs7_${n}.png`});}}
else if(await p.evaluate(()=>!!document.querySelector('#biName canvas')))c.bad.push('English art in '+lang);
say('vs',c);
await p.evaluate(()=>{dismissBoss();});await p.waitForTimeout(500);await p.evaluate(()=>doPause());await p.waitForTimeout(500);await p.screenshot({path:`${out}/pz_${n}.png`});say('pause',await check('pauseScreen'));
await p.close();}));console.log(bad?'FAIL':'ALL PASS');await b.close();srv.close();process.exit(bad?1:0);});

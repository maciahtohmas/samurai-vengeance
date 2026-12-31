// Survival mode: the waves, the limit on screen, the combo between waves, a boss
// in the middle of a run, coins paid once, the player's own save untouched by a
// fall, a quit and an account loading, nothing sent to any board, turning the
// phone, three languages, and the game without survival.js.
//   node drafts/tests/survival.js <repo> [screenshot folder]
// Also prints how long a frame takes with a full field against stage 23.
const pw=require('playwright'),{chromium}=pw,STAND=!!pw.isStandIn,http=require('http'),fs=require('fs'),path=require('path');const [dir,out]=process.argv.slice(2);
let gone=false;   // true: the server pretends survival.js is not there
const CT={'.html':'text/html; charset=utf-8','.txt':'text/plain; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(dir,u),(e,x)=>{if(e||u.startsWith('/api')||(gone&&u==='/survival.js')){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':CT[path.extname(u)]||'application/octet-stream'});r.end(x);});});
let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x).slice(0,900));};
const SAVE={sv5_tut:'1',sv5_news_2026_12:'1',sv5_news_2026_12b:'1',sv5_todome_seen:'1',sv5_shield_hint:'1',sv5:JSON.stringify({highestLvl:37,coins:4321,hpLvl:4,dmgLvl:3,sprLvl:4,dshLvl:2,pryLvl:3,flame:true,isPrem:false,diff:'hard',styleKey:'red'}),sv5_stats:JSON.stringify({kills:900,bestCombo:7,bossesSlain:30,parries:55})};
srv.listen(0,'127.0.0.1',async()=>{const b=await chromium.launch(),errs=[],url='http://127.0.0.1:'+srv.address().port;
const open=async(vp,save,q='')=>{const c=await b.newContext({viewport:vp,hasTouch:true,isMobile:true}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/\[loop\]/.test(m.text()))errs.push(m.text());});
 await c.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());
 await c.addInitScript(s=>{localStorage.setItem('sv5_gdpr','declined');for(const k in s)if(localStorage.getItem(k)===null)localStorage.setItem(k,s[k]);},save);await p.goto(url+'/'+q);await p.waitForTimeout(1300);
 await p.evaluate(()=>{enterGame('tap');if(gState==='playing')goMenu();for(const o of [...document.querySelectorAll('.ov.active')])if(o.id!=='menu')o.classList.remove('active');});await p.waitForTimeout(300);
 // Run the game by hand, so a slow computer gets the same fight as a fast one.
 await p.evaluate(()=>{window.__go=n=>{for(let i=0;i<n;i++)update();};
  window.__clear=()=>{let n=0;while(n++<4000&&(_sv().q.length||enemies.length)){P.inv=1e4;__go(1);if(enemies.length){enemies.forEach(e=>{e.hp=0;dropCoins(e);});enemies=_reap(enemies.filter(e=>!e.isBoss));}}__go(1);P.inv=0;};
  window.__next=()=>{const w=_sv().w;let n=0;while(_sv().w===w&&n++<400){P.inv=5;__go(1);}P.inv=0;};});
 return p;};
const shot=(p,n)=>out?p.screenshot({path:out+'/'+n+'.jpg',type:'jpeg',quality:82}):0;
const on=(p,id)=>p.evaluate(i=>document.getElementById(i).classList.contains('active'),id);
const snapF=()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!['sv5_survival','sv5_fins','sv5_last_seen'].includes(k))o[k]=localStorage.getItem(k);}
 const st=Object.assign({},ST);delete st.playtimeMin;if(o.sv5_stats){const x=JSON.parse(o.sv5_stats);delete x.playtimeMin;o.sv5_stats=JSON.stringify(x);}
 const s=JSON.parse(o.sv5);const c=s.coins;delete s.coins;o.sv5=JSON.stringify(s);
 return {all:JSON.stringify([o,lvl,highestLvl,hpLvl,dmgLvl,sprLvl,dshLvl,pryLvl,techLv,techOn,isPrem,_hasSeason,diff,maxCombo,st,_achData,_daily,Object.keys(DIFF),_ctg.on,JSON.stringify(_bossCutSeen)]),coins,saved:c};};
let p=await open({width:390,height:760},SAVE);const snap=()=>p.evaluate(snapF);

// 1. the way in
ok('a Survival button in the menu',await p.evaluate(()=>getComputedStyle(svBtn).display!=='none'&&/Survival/.test(svBtn.textContent)));await shot(p,'1-menu');
await p.evaluate(()=>svBtn.click());ok('it opens the panel, with no record yet',await on(p,'svP')&&await p.evaluate(()=>svBest.textContent===''&&svFight.textContent==='Fight'));await shot(p,'2-panel');
await p.evaluate(()=>{saveData();window.__sent=[];navigator.sendBeacon=(u,d)=>{__sent.push(String(d));return true;};});
const before=await snap();

// 2. a run: own gear, own waves
await p.evaluate(()=>document.getElementById('svFight').click());
let g=await p.evaluate(()=>({g:[hpLvl,dmgLvl,sprLvl,dshLvl,pryLvl,techLv.flame],hp:[P.hp,P.maxHp],s:gState,w:_sv().w,n:_sv().q.length,dojo:getComputedStyle(pauseDojo).display,line:getComputedStyle(svStage).display}));
ok('own gear, full health, wave 1 has two',JSON.stringify(g.g)==='[4,3,4,2,3,1]'&&g.hp[0]===160&&g.hp[1]===160&&g.s==='playing'&&g.w===1&&g.n===2&&g.dojo==='none'&&g.line!=='none',g);
await p.waitForTimeout(900);await shot(p,'3-wave1');
g=await p.evaluate(()=>{const n=[_sv().q.length+enemies.length+_stageKills];for(let w=2;w<=12;w++){__clear();__next();n.push(_sv().q.length+enemies.length);if(w===10)window.__b=[_sv().q[0]||enemies[0].type,lvl];}return{n,b:__b,w:_sv().w};});
ok('2, 4, 8, 16, then a few more each wave, and one boss on wave 10',JSON.stringify(g.n)===JSON.stringify([2,4,8,16,18,20,22,24,26,1,30,32])&&g.b[0]==='boss'&&g.b[1]===10,g);
ok('HUD shows the wave and how many are left',await p.evaluate(()=>{__go(1);return svW.textContent==='12'&&svN.textContent===String(_sv().q.length+enemies.length);}));

// 3. the limit, and everybody gets into the field and comes for the player
g=await p.evaluate(()=>{let mx=0,out=0;for(let i=0;i<900;i++){P.inv=1e4;__go(1);mx=Math.max(mx,enemies.length);}for(const e of enemies)if(e.x<0||e.x>VW-e.w)out++;return{mx,out,near:enemies.filter(e=>e.type==='grunt').every(e=>Math.abs(e.x-P.x)<220),types:enemies.map(e=>e.type+(e.x|0)),room:SV_RULES.room.tall};});
ok('never more on screen than the limit',g.mx===g.room,g);ok('nobody stays outside, swordsmen close in',g.out===0&&g.near,g);await shot(p,'4-wave12');
g=await p.evaluate(()=>{P.x=ledges[3].x+ledges[3].w/2-15;P.y=ledges[3].y-P.h;P.vy=0;P.inv=0;let hurt=0;for(let i=0;i<1500;i++){const h=P.hp;__go(1);if(P.hp<h)hurt++;P.hp=P.maxHp;}return{hurt,y:P.y};});
ok('standing on the top ledge is no hiding place',g.hurt>=2,g);
g=await p.evaluate(()=>{P.hp=P.maxHp;P.inv=5;__go(1);P.inv=0;const h=P.hp;enemies.forEach(e=>{if(e.type==='grunt'||e.type==='shield'){e.x=P.x;e.hop=null;e.y=P.y+P.h-e.h;e.atkCD=0;e._in=false;}});__go(3);const lost=h-P.hp;const one=R=>R;return{lost,dmg:DIFF.sv.dmg,inv:P.inv,n:enemies.length};});
ok('a hit buys a moment where nothing else lands',g.inv>30||g.lost===0,g);

// 4. combo between waves
g=await p.evaluate(()=>{combo=25;comboT=130;__clear();const a=combo;const w=_sv().w;let n=0;while(_sv().w===w&&n++<400)__go(1);__go(20);return[a,combo,_sv().w-w];});ok('the combo waits for the next wave',g[0]===25&&g[1]===25&&g[2]===1,g);

g=await p.evaluate(()=>{P.hp=50;__clear();const r={hp:P.hp,seen:[],w:_sv().w},el=document.getElementById('svCount');let n=0;while(_sv().w===r.w&&n++<400){__go(1);const t=el.style.display==='none'?'':svcN.textContent;if(t!==r.seen[r.seen.length-1])r.seen.push(t);}r.n=n;r.word=[svcW.textContent,svcH.textContent];return r;});
ok('a 5 second count between waves, with the health you got back',g.seen.filter(Boolean).join()==='5,4,3,2,1'&&g.seen[g.seen.length-1]===''&&g.n>=295&&g.n<=305&&g.word[0]==='WAVE '+(g.w+1)&&g.hp===50+160*.12&&g.word[1]==='+19 health',g);

// 5. pause and shop
g=await p.evaluate(()=>{doPause();const a=JSON.stringify([enemies.map(e=>e.x),_sv().wait]);__go(60);const c=[coins,hpLvl,P.hp];P.hp=50;buyUpg('hp');buyTech('wind');buyPotion();const d=[coins,hpLvl,P.hp];doPause();return{still:a===JSON.stringify([enemies.map(e=>e.x),_sv().wait]),c,d};});
ok('pause stops it, and nothing can be bought in a run',g.still&&g.c[0]===g.d[0]&&g.c[1]===g.d[1]&&g.d[2]===50,g);

// 6. fall
await p.evaluate(()=>{P.inv=0;P.hp=0;});await p.waitForTimeout(1700);
g=await p.evaluate(()=>({t:svRes.textContent,n:svNew.textContent,c:svCoins.textContent,go:document.getElementById('svFight').textContent,best:JSON.parse(localStorage.getItem('sv5_survival')),gs:gState,on:document.documentElement.classList.contains('sv-on')}));
ok('the result: 13 waves, a new best, coins for them, Try again',await on(p,'svP')&&/^13Waves survived\d+Kills×25Best combo$/.test(g.t)&&g.n==='New best!'&&g.c==='+130 coins for new waves'&&g.go==='Try again'&&g.best.w===13&&g.best.paid===13&&g.gs==='menu'&&!g.on,g);await shot(p,'5-result');
let a=await snap();ok('own save untouched by it, but for the coins',a.all===before.all,[before.all,a.all]);ok('coins went up by 10 a wave, and were saved',a.coins===before.coins+130&&a.saved===a.coins,a.coins);
ok('nothing counted as a stage, a death or a fight',!/s_won|"death"|todome|s_start/.test(await p.evaluate(()=>{_ctFlush();return __sent.join();})));

// 7. the same waves again pay nothing; quitting keeps the record
await p.evaluate(()=>{document.getElementById('svFight').click();for(let i=0;i<3;i++){__clear();__next();}P.inv=0;P.hp=0;});await p.waitForTimeout(1700);
a=await snap();ok('the same waves again pay nothing',a.coins===before.coins+130&&await p.evaluate(()=>svNew.style.display==='none'&&svCoins.style.display==='none'),a.coins);
await p.evaluate(()=>{const b=JSON.parse(localStorage.getItem('sv5_survival'));b.w=b.paid=1;localStorage.setItem('sv5_survival',JSON.stringify(b));document.getElementById('svFight').click();for(let i=0;i<3;i++){__clear();__next();}doPause();goMenu();});
a=await snap();g=await p.evaluate(()=>JSON.parse(localStorage.getItem('sv5_survival')));ok('quitting keeps the waves you beat and the save',a.all===before.all&&g.w===3&&g.paid===3&&a.coins===before.coins+150,[g,a.coins]);

// 8. a boss, beaten with the finisher, and the run goes on
await p.evaluate(()=>{closeP('svP');svStart(10);for(let i=0;i<240;i++){P.inv=1e4;__go(1);}});await shot(p,'6-boss');
g=await p.evaluate(()=>{const e=enemies[0],name=e.name,stand=Math.abs(e.y+e.h-_groundY)<2;P.hp=60;e.hp=1;_todomeStart(e);_todome.ready=0;for(const k of _todome.seq.slice())_todomeInput(k);let n=0;while(_sv().w===10&&n++<2000){if(tStop)tStop=0;if(_pStop)_pStop=0;__go(1);}__go(5);return{name,stand,w:_sv().w,inv:P.inv,hp:P.hp,coins:lvlCoins,bar:bossHpRow.style.display,fin:!!_fin,gs:gState};});
ok('the boss lands, falls to the finisher and wave 11 comes',g.name==='Iron Oni'&&g.stand&&g.w===11&&g.gs==='playing'&&!g.fin&&g.bar==='none',g);ok('no lasting shield from the finisher, and half the health back',g.inv<100&&g.hp>=60+79,g);
await p.evaluate(()=>{P.inv=0;P.hp=0;});await p.waitForTimeout(1700);
g=await p.evaluate(()=>[svNew.textContent,JSON.parse(localStorage.getItem('sv5_survival')).w]);ok('a run started further on (testing) is not a record',/does not count/.test(g[0])&&g[1]===3,g);

// 8b. later on: a boss inside a crowd, and two on a boss wave, never both at once
const fell=()=>{const e=enemies.find(e=>e.isBoss);e.hp=1;_todomeStart(e);_todome.ready=0;for(const k of _todome.seq.slice())_todomeInput(k);let n=0;while(enemies.includes(e)&&n++<900){tStop=_pStop=0;P.hp=P.maxHp;__go(1);}return n<900;};
const late=async w=>{await p.evaluate(()=>closeP('svP'));return p.evaluate(({w,f})=>{const fell=eval('('+f+')');svStart(w);const q=_sv().q.slice(),r={q:q.length,bosses:q.filter(x=>x==='boss').length,names:[],most:0,crowd:0};let n=0;
  while(_sv().w===w&&n++<9000){tStop=_pStop=0;P.inv=Math.max(P.inv,5);P.hp=P.maxHp;__go(1);const b=enemies.filter(e=>e.isBoss);r.most=Math.max(r.most,b.length);
   if(b.length&&!b[0]._svDrop&&b[0].y+b[0].h>=_groundY-2){r.names.push(b[0].name);r.crowd=Math.max(r.crowd,enemies.length-1);for(let i=0;i<200;i++){P.inv=1e4;__go(1);r.crowd=Math.max(r.crowd,enemies.length-1);}r.ok=fell();P.inv=0;}
   else if(!b.length&&enemies.length){enemies.forEach(e=>{e.hp=0;dropCoins(e);});enemies=_reap(enemies);}}
  __go(5);r.w=_sv()&&_sv().w;r.gs=gState;r.inv=P.inv;goMenu();return r;},{w,f:fell.toString()});};
g=await late(25);ok('wave 25: half a crowd with one boss in it',g.q===30&&g.bosses===1&&g.names.length===1&&g.crowd>=2&&g.most===1&&g.w===26&&g.gs==='playing'&&g.inv<100,g);
g=await late(20);ok('wave 20: two bosses, one after the other',g.q===2&&g.names.join()==='Iron Oni,Shadow Twin'&&g.most===1&&g.w===21&&g.gs==='playing',g);
g=await late(110);ok('wave 110: the roster goes round',g.names.join()==='Death Itself,Iron Oni'&&g.w===111,g);

// 9. an account that finishes loading mid-run
g=await p.evaluate(async()=>{const D={},W=[];_fbReady=_fbDbReady=true;_db={};_user={uid:'me',displayName:'Me',metadata:{}};_guest=false;
 _fb={getDoc:async q=>q[0]==='p'?{exists:()=>true,data:()=>({highestLvl:500,coins:10,hpLvl:5,dmgLvl:5,sprLvl:5,dshLvl:5,pryLvl:5})}:{exists:()=>false,data:()=>({})},setDoc:async(q,d)=>{W.push([q,d]);},query:async()=>({empty:true,docs:[]})};
 closeP('svP');svStart();__clear();__next();saveData();await 0;const during=W.length;await _onSignedIn(_user);return{during,on:_ctg.on,s:_sv()===null,h:highestLvl,hp:hpLvl,gs:gState,diff,sv:'sv' in DIFF,w:JSON.stringify(W).includes('survival')};});
ok('nothing is sent during a run, and an account loading keeps the real save',g.during===0&&!g.on&&g.s&&g.h===500&&g.hp===5&&g.gs==='menu'&&!g.sv&&!g.w,g);
g=await p.evaluate(()=>{closeP('svP');startGame('normal',5);const a=[lvl,diff,enemies.length>0,gState];const c=coins;buyUpg('hp');goMenu();coins=777;saveData();return{a,saved:JSON.parse(localStorage.sv5).coins,line:getComputedStyle(svStage).display};});
ok('ordinary stages play and save as before',g.a[0]===5&&g.a[1]==='normal'&&g.a[2]&&g.a[3]==='playing'&&g.saved===777&&g.line==='none',g);await p.close();

// 10. turning the phone
p=await open({width:390,height:760},SAVE);await p.evaluate(()=>{svStart(8);for(let i=0;i<500;i++){P.inv=1e4;__go(1);}});
const seat=()=>p.evaluate(()=>{const bad=enemies.filter(e=>e.type!=='tengu'&&!e.hop&&!ledges.some(l=>Math.abs(e.y+e.h-l.y)<3&&e.x+e.w>l.x&&e.x<l.x+l.w)||e.x<-5&&!e._in||e.x>VW&&!e._in);return{bad:bad.map(e=>[e.type,e.x|0,e.y|0]),n:enemies.length,w:_sv()&&_sv().w,left:_sv().q.length,py:Math.abs(P.y+P.h-_groundY),in:P.x>=0&&P.x<=VW-P.w,wide:VW>VH};});
let s0=await seat();await p.setViewportSize({width:844,height:340});await p.waitForTimeout(400);let s1=await seat();ok('turned sideways: same wave, everyone on a floor',s1.w===8&&s1.wide&&!s1.bad.length&&s1.in&&s1.n>=s0.n-1,[s0,s1]);await shot(p,'7-turned');
await p.setViewportSize({width:390,height:760});await p.waitForTimeout(400);s1=await seat();ok('and back',s1.w===8&&!s1.wide&&!s1.bad.length&&s1.in,s1);
await p.evaluate(()=>{goMenu();svStart(10);for(let i=0;i<200;i++){P.inv=1e4;__go(1);}});await p.setViewportSize({width:844,height:340});await p.waitForTimeout(400);
g=await p.evaluate(()=>[gState,_sv().w,enemies.length,enemies[0].isBoss,Math.abs(enemies[0].y+110-_groundY)<2,document.getElementById('bossIntro').classList.contains('active')]);ok('turned in a boss fight: he is still there, no intro',g[0]==='playing'&&g[1]===10&&g[2]===1&&g[3]&&g[4]&&!g[5],g);await p.close();

// 11. somebody brand new sees the buttons first
p=await open({width:390,height:664},{sv5_news_2026_12:'1',sv5_news_2026_12b:'1'});await p.evaluate(()=>{ST.gamesPlayed=0;highestLvl=1;localStorage.removeItem('sv5_tut');svBtn.click();document.getElementById('svFight').click();});
g=[await on(p,'ctgHowP'),await p.evaluate(()=>gState)];await shot(p,'8-new-player');await p.evaluate(()=>ctgHowGo.click());ok('a new player sees How to Play, then the fight starts',g[0]&&g[1]==='menu'&&await p.evaluate(()=>gState==='playing'&&_sv().w===1),g);await p.close();

// 12. languages and room on the screen
for(const L of ['en','ja','ko'])for(const vp of [{width:390,height:664},{width:375,height:553},{width:667,height:331},{width:1280,height:720}]){
 p=await open(vp,Object.assign({},SAVE,{sv5_lang:L,sv5_crew:'ctg',sv5_survival:'{"w":9,"k":143,"c":61,"paid":9}'}),'?lang='+L);await p.waitForTimeout(400);const N=L+' '+vp.width+'x'+vp.height;
 g=await p.evaluate(()=>{for(const i of ['dailyBossBtn','signInBtn','starterBtn'])document.getElementById(i).style.display='';return new Promise(r=>setTimeout(()=>{const m=document.querySelector('#menu .ov-content'),q=x=>x.getBoundingClientRect(),h=q(m);r({top:h.top,bottom:h.bottom,H:innerHeight,small:[...document.querySelectorAll('#menu .mbtn')].filter(b=>b.offsetParent&&q(b).height<43).map(b=>b.textContent),spill:[...document.querySelectorAll('#menu .mbtn')].filter(b=>b.offsetParent&&b.scrollWidth>b.clientWidth+2).map(b=>b.textContent)});},150));});
 if(!STAND)ok('menu fits with every button showing, '+N,g.top>=-1&&g.bottom<=g.H+1&&!g.small.length&&!g.spill.length,g);if(out)await shot(p,'9-menu-'+L+'-'+vp.width);
 g=await p.evaluate(()=>{openSurvival({done:12,k:236,c:75,best:true,coins:30});return new Promise(r=>setTimeout(()=>{const x=document.querySelector('#svP .panel'),h=x.getBoundingClientRect();r({over:x.scrollHeight-x.clientHeight,top:h.top,bottom:h.bottom,H:innerHeight,txt:x.innerText});},150));});
 if(!STAND)ok('result fits, '+N,g.over<=1&&g.top>=0&&g.bottom<=g.H,g);if(L!=='en')ok('result is translated, '+N,!/Survival|Waves|Kills|combo|Try|coins|How/i.test(g.txt),g.txt);if(out)await shot(p,'9-result-'+L+'-'+vp.width);await p.close();}

// 13. how heavy a full field is, next to an ordinary stage
p=await open({width:844,height:390},SAVE);
const cost=()=>p.evaluate(()=>{const t=[];for(let i=0;i<240;i++){P.inv=1e4;P.hp=P.maxHp;const a=performance.now();update();drawBG();drawGame();drawFG();_drawFight();t.push(performance.now()-a);if(i%40===39){P.face=1;doAtk();}}t.sort((a,b)=>a-b);return{mid:+t[120].toFixed(1),slow:+t[228].toFixed(1),n:enemies.length};});
if(!STAND){await p.evaluate(()=>startGame('normal',23));await p.waitForTimeout(1500);const c1=await cost();await p.evaluate(()=>{goMenu();svStart(18);});await p.waitForTimeout(1500);const c2=await cost();console.log('ms a frame, stage 23:',c1,' survival wave 18:',c2);ok('a full field costs no more than a third above stage 23',c2.mid<=c1.mid*1.34+1,[c1,c2]);}
await p.close();

// 14. left out
if(!STAND){gone=true;p=await open({width:390,height:760},SAVE);ok('without survival.js the game is as it was',await p.evaluate(()=>!document.getElementById('svBtn')&&typeof svStart==='undefined'&&(startGame('normal',3),gState==='playing'&&enemies.length>0)));await p.close();}
console.log('errors:',errs);console.log(bad||errs.length?'FAIL':'ALL PASS');await b.close();srv.close();});

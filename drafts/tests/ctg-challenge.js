// CTG weekly challenge: joining, same gear for everyone, the player's own save
// untouched by a win, a loss and a quit, and what gets sent to the board.
// Firebase is replaced by a pretend one in memory. node ctg-challenge.js <repo> [screenshot folder]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const [dir,out]=process.argv.slice(2);
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];fs.readFile(path.join(dir,u==='/'?'index.html':u),(e,x)=>{if(e||u.startsWith('/api')){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':u==='/'||/html$/.test(u)?'text/html':'application/octet-stream'});r.end(x);});});
let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'PASS':'FAIL',n,c?'':JSON.stringify(x));};
srv.listen(0,async()=>{const b=await chromium.launch(),errs=[],url='http://127.0.0.1:'+srv.address().port;
const open=async(vp,save,q)=>{const c=await b.newContext({viewport:vp,hasTouch:true,isMobile:true}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/\[loop\]/.test(m.text()))errs.push(m.text());});
 await c.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());
 await c.addInitScript(s=>{localStorage.setItem('sv5_gdpr','declined');for(const k in s)localStorage.setItem(k,s[k]);},save);await p.goto(url+'/'+q);await p.waitForTimeout(1300);await p.evaluate(()=>enterGame('tap'));await p.waitForTimeout(300);return p;};
const shot=(p,n)=>out?p.screenshot({path:out+'/'+n+'.jpg',type:'jpeg',quality:80}):0;
const on=(p,id)=>p.evaluate(i=>document.getElementById(i).classList.contains('active'),id);
// 1. brand-new player on the link
let p=await open({width:390,height:844},{},'?crew=ctg');
ok('new player is asked to join, not dropped into stage 1',await on(p,'ctgJoinP')&&await p.evaluate(()=>gState==='menu'));await shot(p,'1-join');
await p.evaluate(()=>ctgSkip());ok('No thanks starts the game and joins nothing',await p.evaluate(()=>gState==='playing'&&!localStorage.getItem('sv5_crew')));await p.close();
// 2. nobody else sees it
const SAVE={sv5_tut:'1',sv5_news_2026_12:'1',sv5_news_2026_12b:'1',sv5:JSON.stringify({highestLvl:337,coins:4321,hpLvl:5,dmgLvl:5,sprLvl:4,dshLvl:2,pryLvl:5,flame:true,isPrem:true,diff:'hard',styleKey:'red'}),sv5_stats:JSON.stringify({kills:900,bestCombo:7,bossesSlain:30,parries:55})};
p=await open({width:844,height:390},SAVE,'');ok('hidden from players who did not join',await p.evaluate(()=>getComputedStyle(ctgBtn).display==='none'&&lbCtg.style.display==='none'));await p.close();
// 3. a strong player: win, lose, quit
p=await open({width:844,height:390},SAVE,'?crew=CTG');await p.evaluate(()=>ctgJoin());await p.waitForTimeout(200);await shot(p,'2-panel');
const snap=()=>p.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k!=='sv5_ctg'&&k!=='sv5_fins')o[k]=localStorage.getItem(k);}
 const st=Object.assign({},ST);delete st.playtimeMin;if(o.sv5_stats){const x=JSON.parse(o.sv5_stats);delete x.playtimeMin;o.sv5_stats=JSON.stringify(x);}
 return JSON.stringify([o,lvl,highestLvl,coins,hpLvl,dmgLvl,sprLvl,dshLvl,pryLvl,flameOwned,techLv,techOn,isPrem,_hasSeason,diff,maxCombo,st,_achData,_daily]);});
await p.evaluate(()=>{saveData();window.__sent=[];const c=_count;navigator.sendBeacon=(u,d)=>{__sent.push(String(d));return true;};});
const before=await snap();
await p.evaluate(()=>startCtg());await p.waitForTimeout(700);
const g=await p.evaluate(()=>({g:[hpLvl,dmgLvl,sprLvl,dshLvl,pryLvl,flameOwned,isPrem,diff,P.maxHp,P.hp,P.focus],s:gState,hp:enemies[0].maxHp,b:enemies[0].name,want:BOSSES[_ctgBoss()][0]}));
ok('fixed gear, full health, empty Ki, right boss',JSON.stringify(g.g)===JSON.stringify([3,3,3,3,3,false,false,'normal',140,140,0])&&g.s==='playing'&&g.b===g.want&&g.hp===8000,g);
const pz=await p.evaluate(async()=>{doPause();const a=_ctg.n;await new Promise(r=>setTimeout(r,500));const z=_ctg.n;const c=hpLvl;buyUpg('hp');doPause();await new Promise(r=>setTimeout(r,500));return[a===z,_ctg.n>z,hpLvl===c];});ok('clock stops on pause, no upgrades mid-run',pz.every(Boolean),pz);
// Potions: refused in the challenge with a message, playing or paused, and normal everywhere else.
const po=await p.evaluate(()=>{const el=document.getElementById('notif'),r=[];P.hp=40;const c=coins;for(const pause of [false,true]){if(pause)doPause();el.textContent='';el.style.display='none';buyPotion();r.push(P.hp===40&&coins===c&&el.style.display==='block'&&el.textContent);if(pause)doPause();}P.hp=P.maxHp;return r;});
ok('no potions in the challenge, and it says so',po.every(x=>x==='No potions in the challenge.'),po);
await p.evaluate(()=>{P.inv=1e9;});await p.waitForTimeout(900);await shot(p,'3-fight');
const win=async n=>{await p.evaluate(n=>{_ctg.n=n;const e=enemies[0];onParry();ST.kills+=50;coins+=99;combo=80;_tickStats();_todomeStart(e);_todome.ready=0;for(const k of _todome.seq.slice())_todomeInput(k);},n);
 for(let i=0;i<40&&!await on(p,'ctgP');i++)await p.waitForTimeout(250);};
await win(2400);ok('win shows the time',/^0:4[01]\.\d\d/.test(await p.evaluate(()=>ctgRes.textContent)),await p.evaluate(()=>ctgRes.textContent));await shot(p,'4-win');
let a=await snap();ok('own save untouched after a win',a===before,[before,a]);
await p.evaluate(()=>startCtg());await p.waitForTimeout(400);await p.evaluate(()=>{P.inv=0;P.hp=0;});await p.waitForTimeout(1600);
ok('loss returns to the challenge with no second wind',await on(p,'ctgP')&&/% health left/.test(await p.evaluate(()=>ctgRes.textContent)));a=await snap();ok('own save untouched after a loss',a===before,[before,a]);
await p.evaluate(()=>startCtg());await p.waitForTimeout(400);await p.evaluate(()=>{doPause();goMenu();});a=await snap();ok('own save untouched after quitting',a===before&&await p.evaluate(()=>ctgClock.style.display==='none'),a);
ok('challenge runs are not counted as stages',!/s_won|"death"|todome/.test((await p.evaluate(()=>{_ctFlush();return __sent.join();}))));
// 4. the board, with a pretend database
const db=await p.evaluate(async()=>{const k=_ctgKey()+'_ms',D={me:{name:'Me',stage:337,[k]:30000},x:{name:'<img src=x onerror=alert(1)>',[k]:45000},cheat:{name:'Cheat',[k]:12},junk:{name:'Junk',[k]:'fast'},y:{name:'Yuki',[k]:52340}};window.__D=D;window.__w=0;
 _fbReady=_fbDbReady=true;_db={};_user={uid:'me',displayName:'Me',metadata:{}};
 _fb={getDoc:async q=>{const d=D[q.split('/')[1]];return{exists:()=>!!d,data:()=>d};},setDoc:async(q,d)=>{const RULE=r=>typeof r.name==='string'&&r.name.length>=1&&r.name.length<=24&&[['stage',1,1000],['combo',0,1e5],['kills',0,1e7]].every(([k,a,b])=>typeof r[k]==='number'&&r[k]>=a&&r[k]<=b);const [c,i]=q.split('/'),z=Object.assign({},D[i],d);if(c==='leaderboard'&&(i!=='me'||!RULE(z)))throw Object.assign(new Error('refused'),{code:'permission-denied'});__w++;D[i]=z;},query:async(c,f)=>{const r=Object.keys(D).filter(i=>D[i][f]!=null).sort((a,b)=>D[a][f]-D[b][f]);return{empty:!r.length,docs:r.map(i=>({id:i,data:()=>D[i]}))};}};
 await _ctgSync();const slower=D.me[k],w0=__w;delete D.me[k];localStorage.setItem('sv5_ctg',JSON.stringify({k:_ctgKey(),best:{guest:41000}}));await _ctgSync();const first=D.me[k];await _ctgSync();const w1=__w;
 D.me[k]=60000;localStorage.setItem('sv5_ctg',JSON.stringify({k:_ctgKey(),best:{me:38000}}));await _ctgSync();const faster=D.me[k];
 localStorage.setItem('sv5_ctg',JSON.stringify({k:'ctg1999w01',best:{me:9000}}));const old=_ctgMine();localStorage.setItem('sv5_ctg',JSON.stringify({k:_ctgKey(),best:{me:38000}}));
 openCtg('');await new Promise(r=>setTimeout(r,300));return{slower,w0,first,w1,faster,old,stage:D.me.stage,txt:ctgList.innerText,img:!!ctgList.querySelector('img')};});
ok('a faster posted time is never overwritten',db.slower===30000&&db.w0===0,db);ok('a guest time posts after sign-in, once',db.first===41000&&db.w1===1,db);ok('a faster time replaces a slower one',db.faster===38000&&db.stage===337,db);
ok('last week does not carry over',db.old===0,db);ok('faked and junk times and HTML names are filtered',!/Cheat|Junk/.test(db.txt)&&!db.img&&/Yuki/.test(db.txt),db);await shot(p,'5-board');
const wk=await p.evaluate(()=>{const r=[];for(let i=0;i<11;i++)r.push(_ctgBoss(Date.UTC(2026,11,21)+i*6048e5));return{r,same:_ctgBoss(Date.UTC(2026,11,21))===_ctgBoss(Date.UTC(2026,11,28)-1),turn:_ctgBoss(Date.UTC(2026,11,28)-1)!==_ctgBoss(Date.UTC(2026,11,28)),name:BOSSES[_ctgBoss()][0]};});
ok('boss changes with the board on Monday 00:00 UTC, ten weeks to repeat',new Set(wk.r).size===10&&wk.same&&wk.turn,wk);
// 5. account data landing mid-run
const mid=await p.evaluate(async()=>{closeP('ctgP');startCtg();const f=_fb.getDoc;_fb.getDoc=async q=>q[0]==='p'?{exists:()=>true,data:()=>({highestLvl:500,coins:10,hpLvl:5,dmgLvl:5,sprLvl:5,dshLvl:5,pryLvl:5})}:f(q);await _onSignedIn(_user);return[_ctg.on,highestLvl,hpLvl,gState,__D.me.stage];});
ok('account loading mid-run keeps the real save',!mid[0]&&mid[1]===500&&mid[2]===5&&mid[3]==='menu'&&mid[4]!==10,mid);
ok('normal play still saves',await p.evaluate(()=>{coins=777;saveData();return JSON.parse(localStorage.sv5).coins===777;}));
await p.evaluate(()=>{startDailyBoss();});await p.waitForTimeout(300);ok('Daily Boss still starts',await p.evaluate(()=>_inDailyBossRun&&hpLvl===5));
const pn=await p.evaluate(()=>{coins=500;P.hp=P.maxHp*.2;const h=P.hp;buyPotion();return[P.hp-h,P.maxHp*.5,coins,JSON.parse(localStorage.sv5).coins];});ok('potions still work outside the challenge',Math.abs(pn[0]-pn[1])<1&&pn[2]===420&&pn[3]===420,pn);
console.log('this week:',wk.name,'errors:',errs);console.log(bad||errs.length?'FAIL':'ALL PASS');await b.close();srv.close();});

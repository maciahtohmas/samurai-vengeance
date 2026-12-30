// CTG weekly challenge, the long check before a release. A pretend Firebase is
// served in place of the real one, so nothing here can reach live data.
//   node ctg-full.js <repo> <part> [picture folder]
// Parts: bosses0 bosses1 week join howto board input lang plain  (run a few at once)
const {chromium,devices}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [,,dir,part,out]=process.argv,OLD=process.env.OLD;
let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log(c?'PASS':'FAIL',n,c||x===undefined?'':JSON.stringify(x).slice(0,900));};
const T={html:'text/html; charset=utf-8',webp:'image/webp',png:'image/png',jpg:'image/jpeg',js:'text/javascript; charset=utf-8',txt:'text/plain; charset=utf-8',svg:'image/svg+xml'};
const serve=d=>new Promise(k=>{const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';if(u.startsWith('/api')){r.writeHead(204);return r.end();}fs.readFile(path.join(d,u),(e,x)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':T[u.split('.').pop()]||'application/octet-stream'});r.end(x);});}).listen(0,()=>k(s));});
// The pretend Firebase: same calls as the compat SDK, data in window.__D.
const SDK=()=>{
  const D=window.__D=window.__D||{},M=window.__mode={read:'ok',write:'ok',wait:0};window.__w=[];let cb=null;
  // The live rules for leaderboard/{uid}, read Dec 28: own record only, these fields, these limits.
  const RULE=r=>typeof r.name==='string'&&r.name.length>=1&&r.name.length<=24&&[['stage',1,1000],['combo',0,1e5],['kills',0,1e7]].every(([k,a,b])=>typeof r[k]==='number'&&r[k]>=a&&r[k]<=b);
  window.__uid=()=>typeof _user!=='undefined'&&_user?_user.uid:null;const clone=o=>JSON.parse(JSON.stringify(o));
  const gate=async m=>{if(M.wait)await new Promise(r=>setTimeout(r,M.wait));if(m==='refused'){const e=new Error('Missing or insufficient permissions.');e.code='permission-denied';throw e;}if(m==='hang')await new Promise(()=>{});if(m==='offline'){const e=new Error('Failed to get document because the client is offline.');e.code='unavailable';throw e;}};
  const doc=p=>({collection:n=>col(p+'/'+n),
    get:async()=>{await gate(M.read==='cache'?'offline':M.read);return{exists:!!D[p],data:()=>D[p]&&clone(D[p])};},
    set:async(d,o)=>{await gate(M.write);const z=o&&o.merge?Object.assign({},D[p],clone(d)):clone(d);if(p.startsWith('leaderboard/')&&(p!=='leaderboard/'+__uid()||!RULE(z))){(window.__refused=window.__refused||[]).push([p,clone(d)]);await gate('refused');}window.__w.push([p,clone(d)]);D[p]=z;},
    delete:async()=>{await gate(M.write);delete D[p];}});
  const col=n=>({doc:i=>doc(n+'/'+i),orderBy:(f,dirn)=>{const q={n:1e9,s:undefined,startAt(v){q.s=v;return q;},limit(v){q.n=v;return q;},get:async()=>{
    if(M.read==='cache')return{empty:true,docs:[],metadata:{fromCache:true}};await gate(M.read);
    const ty=v=>typeof v==='number'?1:typeof v==='string'?2:3,cmp=(a,b)=>ty(a)-ty(b)||(a<b?-1:a>b?1:0);
    let r=Object.keys(D).filter(k=>k.startsWith(n+'/')&&D[k][f]!==undefined).sort((a,b)=>(dirn==='desc'?-1:1)*(cmp(D[a][f],D[b][f])||(a<b?-1:1)));
    if(q.s!==undefined)r=r.filter(k=>cmp(D[k][f],q.s)>=0);r=r.slice(0,q.n);
    return{empty:!r.length,docs:r.map(k=>({id:k.slice(n.length+1),data:()=>clone(D[k])})),metadata:{fromCache:false}};}};return q;}});
  window.__login=u=>cb&&cb(u);
  const auth={setPersistence:async()=>{},onAuthStateChanged:c=>{cb=c;setTimeout(()=>c(window.__U||null),window.__ulag||60);},signOut:async()=>{cb(null);}};
  window.firebase={apps:[],initializeApp:()=>({}),auth:Object.assign(()=>auth,{Auth:{Persistence:{LOCAL:'l'}}}),firestore:()=>({collection:col})};
};
const NEWS={sv5_news_2026_12:'1',sv5_news_2026_12b:'1',sv5_gift:JSON.stringify({last:'x',day:1})};
const RET=Object.assign({sv5_tut_done:'1',sv5:JSON.stringify({highestLvl:337,coins:4321,hpLvl:5,dmgLvl:5,sprLvl:5,dshLvl:5,pryLvl:5,flame:true,tech:{flame:3,wind:3,shadow:3},techOn:'shadow',isPrem:true,diff:'hard',styleKey:'red'}),sv5_stats:JSON.stringify({kills:900,bestCombo:7,bossesSlain:30,parries:55,gamesPlayed:40})},NEWS);
let b,errs=[];
async function open(o={}){
  const {save={},q='',user=null,gdpr='accepted',at=null,data={},seed=false,ctx={viewport:{width:844,height:390},hasTouch:true,isMobile:true},base,enter=true,ulag}=o;
  const c=await b.newContext(ctx),p=await c.newPage();
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/\[loop\]/.test(m.text()))errs.push(m.text());});
  await c.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>/firebase-app-compat/.test(r.request().url())?r.fulfill({contentType:'text/javascript',body:'('+SDK+')()'}):/gstatic/.test(r.request().url())?r.fulfill({contentType:'text/javascript',body:''}):r.abort());
  await c.addInitScript(([save,user,gdpr,at,data,ulag,seed])=>{if(seed){let s=7;Math.random=()=>(s=s*16807%2147483647)/2147483647;}
    if(!sessionStorage.__s){sessionStorage.__s=1;for(const k in save)localStorage.setItem(k,save[k]);if(gdpr)localStorage.setItem('sv5_gdpr',gdpr);}
    window.__U=user&&Object.assign({metadata:{},email:'t@example.com'},user);window.__D=data;window.__ulag=ulag;
    const R=Date;window.__off=at?at-R.now():0;window.Date=class extends R{constructor(...a){a.length?super(...a):super(R.now()+window.__off);}static now(){return R.now()+window.__off;}};
    window.__beacon=[];navigator.sendBeacon=(u,d)=>{__beacon.push(String(d));return true;};
  },[save,user,gdpr,at&&+at,data,ulag,seed]);
  await p.goto((base||url)+'/'+q);await p.waitForTimeout(900);
  if(enter){await p.evaluate(()=>{if(!_entered)enterGame('tap');});await p.waitForTimeout(250);}
  return p;
}
const on=(p,id)=>p.evaluate(i=>document.getElementById(i).classList.contains('active'),id);
const until=async(p,f,ms=9000,a)=>{for(const t=Date.now();Date.now()-t<ms;){if(await p.evaluate(f,a))return true;await p.waitForTimeout(80);}return false;};
const shot=(p,n)=>out?p.screenshot({path:out+'/ctg-'+n+'.jpg',type:'jpeg',quality:82}):0;
const snap=p=>p.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!/^sv5_(ctg|ctg_how|fins|crew|pckeys|last_seen)$/.test(k))o[k]=localStorage.getItem(k);}
  const st=JSON.parse(JSON.stringify(ST));delete st.playtimeMin;if(o.sv5_stats){const x=JSON.parse(o.sv5_stats);delete x.playtimeMin;o.sv5_stats=x;}
  return JSON.stringify([Object.keys(o).sort().map(k=>[k,o[k]]),lvl,highestLvl,coins,hpLvl,dmgLvl,sprLvl,dshLvl,pryLvl,techLv,techOn,isPrem,_hasSeason,diff,styleKey,maxCombo,st,_achData,_daily]);});
const diff=(a,z)=>{const o=[],f=(x,y,k)=>{if(JSON.stringify(x)===JSON.stringify(y))return;if(x&&y&&typeof x==='object'&&typeof y==='object')for(const i of new Set([...Object.keys(x),...Object.keys(y)]))f(x[i],y[i],k+'.'+i);else o.push([k,x,y]);};f(JSON.parse(a),JSON.parse(z),'');return o;};
// Plays the fight itself, faster than real time. safe: nothing can hurt him.
const bot=(p,safe)=>p.evaluate(async safe=>{
  const real=[];let t0=performance.now();
  for(let i=0;i<60*400&&_ctg.on&&gState==='playing';i++){
    if(safe)P.inv=1e9;
    if(_todome){const T=_todome;if(T.ready<=0&&i%8===0)_todomeInput(T.seq[T.idx]);}
    else if(!_fin&&safe&&i%5===0){const e=enemies.find(e=>e.hp>0);if(e){const dx=e.x+e.w/2-(P.x+P.w/2),dy=e.y+e.h-(P.y+P.h);keys.ArrowLeft=dx<-55;keys.ArrowRight=dx>55;if(Math.abs(dx)<=55)P.face=dx>0?1:-1;if(dy<-70&&i%25===0)doJump();if(Math.abs(dx)<100)doAtk();}}
    update();if(i%400===0)await new Promise(r=>setTimeout(r,0));
  }
  _releaseKeys();return{s:gState,n:_ctg.n,on:_ctg.on,sec:(performance.now()-t0)/1000};
},safe);
const fakeWin=(p,n)=>p.evaluate(async n=>{_ctg.n=n;const e=enemies.find(x=>x.isBoss);_todomeStart(e);_todome.ready=0;for(const k of _todome.seq.slice())_todomeInput(k);for(let i=0;i<1500&&gState==='playing';i++)update();},n);
const ME={uid:'me',displayName:'Kenji'},MON=Date.UTC(2026,11,28,12);
const parts={
async bosses(half){
  const run=async i=>{const at=MON+i*6048e5;
    const p=await open({save:Object.assign({sv5_crew:'ctg'},RET),at}),f=await open({save:Object.assign({sv5_crew:'ctg',sv5_tut_done:'1'},NEWS),at,ctx:{viewport:{width:844,height:390},hasTouch:true,isMobile:true}});
    const want=await p.evaluate(()=>{saveData();return BOSSES[_ctgBoss()][0];}),A=await snap(p);
    const gear=()=>{startCtg();const e=enemies[0];return JSON.stringify([hpLvl,dmgLvl,sprLvl,dshLvl,pryLvl,techLv,isPrem,_hasSeason,diff,lvl,P.hp,P.maxHp,P.focus,P.maxFocus,enemies.length,e.name,e.hp,e.maxHp,e.phase,ledges.length,levelMod,_hintsSafe]);};
    const g1=await p.evaluate(gear),g2=await f.evaluate(gear),shown=await p.evaluate(()=>enemies[0].name);
    ok(want+': right boss',shown===want,shown);ok(want+': same gear for a maxed and a new player',g1===g2,[g1,g2]);
    const w=await bot(p,true);await until(p,()=>document.getElementById('ctgP').classList.contains('active'));
    const res=await p.evaluate(()=>[ctgRes.textContent,_ctgMine()]);
    ok(want+': fought and won, '+(w.n/60).toFixed(1)+' s',w.s==='lvlcmp'&&res[1]===Math.round(w.n*1000/60)&&/first time/.test(res[0]),[w,res]);
    const Z=await snap(p);ok(want+': own save untouched after the win',Z===A,diff(A,Z));
    await f.evaluate(()=>{P.inv=0;});const l=await bot(f,false);await until(f,()=>document.getElementById('ctgP').classList.contains('active'));
    const r2=await f.evaluate(()=>[ctgRes.textContent,_ctgMine(),highestLvl,coins,hpLvl,_isFirstTimer()]);
    ok(want+': stood still and lost after '+(l.n/60).toFixed(1)+' s, nothing kept',l.s==='gameover'&&r2[0].startsWith(want+' had ')&&/100% health/.test(r2[0])&&r2[1]===0&&r2[2]===1&&r2[3]===0&&r2[4]===1,[l,r2]);
    await p.context().close();await f.context().close();};
  const L=[0,1,2,3,4].map(x=>x+half*5);await Promise.all([(async()=>{for(const i of L.slice(0,3))await run(i);})(),(async()=>{for(const i of L.slice(3))await run(i);})()]);
},
bosses0(){return parts.bosses(0);},bosses1(){return parts.bosses(1);},
async week(){
  const p=await open({save:Object.assign({sv5_crew:'ctg'},RET),at:Date.UTC(2026,11,31,23,59,0),user:ME});
  const w=await p.evaluate(()=>{const bad=[];let t=Date.UTC(2026,11,21),seen=new Set();for(let i=0;i<600;i++,t+=6048e5){const k=_wkKey(new Date(t));if(seen.has(k))bad.push(['week twice',k]);seen.add(k);
      if(_wkKey(new Date(t+6048e5-1))!==k||_ctgBoss(t)!==_ctgBoss(t+6048e5-1))bad.push(['changes mid-week',k]);if(_ctgBoss(t+6048e5)!==(_ctgBoss(t)+1)%10)bad.push(['boss order',k]);}
    return{bad,k:[_wkKey(new Date(Date.UTC(2026,11,31))),_wkKey(new Date(Date.UTC(2027,0,1))),_wkKey(new Date(Date.UTC(2027,0,3,23,59))),_wkKey(new Date(Date.UTC(2027,0,4)))]};});
  ok('600 weeks: board and boss change together, only on Monday 00:00 UTC',!w.bad.length,w.bad.slice(0,4));
  ok('New Year week stays one week',w.k.join()==='wk2026w53,wk2026w53,wk2026w53,wk2027w01',w.k);
  await p.evaluate(()=>{startCtg();__off+=5*60e3;});await fakeWin(p,2400);await until(p,()=>ctgP.classList.contains('active'));await p.waitForTimeout(400);
  let r=await p.evaluate(()=>[ctgRes.textContent,_ctgMine(),__D['leaderboard/me']]);
  ok('fight across New Year counts and posts',/first time/.test(r[0])&&r[1]===40000&&r[2]&&r[2].ctg2026w53_ms===40000,r);
  const b1=await p.evaluate(()=>{__off+=Date.UTC(2027,0,3,23,59,30)-Date.now();goMenu();openCtg();const n=ctgBoss.textContent;closeP('ctgP');startCtg();__off+=60e3;return n;});
  await fakeWin(p,1800);await until(p,()=>ctgP.classList.contains('active'));await p.waitForTimeout(400);
  r=await p.evaluate(()=>[ctgRes.textContent,_ctgMine(),__D['leaderboard/me'],ctgBoss.textContent,ctgList.textContent]);
  ok('week ends during the fight: told so, not kept, not posted',/week ended/.test(r[0])&&r[1]===0&&r[2].ctg2026w53_ms===40000&&!r[2].ctg2027w01_ms,r);
  ok('new week shows a new boss and an empty board',r[3]!==b1&&/No times yet/.test(r[4]),[b1,r]);
  await p.evaluate(()=>startCtg());ok('fight again meets the new boss',await p.evaluate(()=>'This week: '+enemies[0].name)===r[3]);
  await p.evaluate(()=>{goMenu();closeP('ctgP');_ctgStore({k:'ctg2026w53',best:{me:9000}});openCtg();});await p.waitForTimeout(300);
  ok('an unsent time from last week never lands on this week',!(await p.evaluate(()=>__D['leaderboard/me'].ctg2027w01_ms)));
  for(const z of ['Pacific/Kiritimati','America/Los_Angeles','Asia/Kolkata']){const q=await open({at:Date.UTC(2027,0,3,23,59,0),ctx:{timezoneId:z,viewport:{width:844,height:390}}});
    const v=await q.evaluate(()=>{const a=[_ctgKey(),_ctgBoss()];__off+=60e3;return a.concat(_ctgKey(),_ctgBoss());});ok('same switch in '+z,v[0]==='ctg2026w53'&&v[2]==='ctg2027w01'&&v[3]===(v[1]+1)%10,v);await q.context().close();}
},
async join(){
  const cases=[];for(const who of ['new','returning'])for(const user of [null,ME])for(const gdpr of ['accepted','declined',null])if(!(user&&gdpr!=='accepted'))cases.push([who,user,gdpr]);
  for(const [who,user,gdpr] of cases){
    const n=who+(user?', signed in':', not signed in')+(gdpr?', cookies '+gdpr:', cookie bar still up'),save=who==='new'?{}:RET;
    let p=await open({save,user,gdpr,q:'?crew=ctg'});
    ok(n+': link asks',await on(p,'ctgJoinP')&&await p.evaluate(()=>gState==='menu'&&!/crew/.test(location.href)));
    await p.click('#ctgJoinP .rbtn.sec');await p.waitForTimeout(200);
    ok(n+': No thanks',await p.evaluate(w=>!localStorage.sv5_crew&&getComputedStyle(ctgBtn).display==='none'&&(w==='new'?gState==='playing'&&lvl===1:gState==='menu'),who),await p.evaluate(()=>[gState,lvl]));await p.context().close();
    p=await open({save,user,gdpr,q:'?crew=ctg'});await p.click('#ctgJoinP .rbtn.pri');await p.waitForTimeout(250);
    ok(n+': Join opens the challenge',await on(p,'ctgP')&&await p.evaluate(()=>localStorage.sv5_crew==='ctg'));
    await p.click('#ctgGo');await p.waitForTimeout(200);ok(n+': first Fight shows how to play, nothing running',await on(p,'ctgHowP')&&await p.evaluate(()=>!_ctg.on&&gState==='menu'));await p.click('#ctgHowGo');await p.waitForTimeout(200);ok(n+': Fight starts',await p.evaluate(()=>_ctg.on&&gState==='playing'));
    await fakeWin(p,2400);await until(p,()=>ctgP.classList.contains('active'));await p.waitForTimeout(300);
    const r=await p.evaluate(()=>[_ctgMine(),(__D['leaderboard/me']||{})[_ctgKey()+'_ms'],ctgSign.style.display,highestLvl,ctgList.textContent]);
    ok(n+': time kept'+(user?' and posted':', offered a sign-in'),r[0]===40000&&(user?r[1]===40000&&r[2]==='none'&&/Kenji/.test(r[4]):!r[1]&&r[2]===''),r);
    if(who==='returning'&&gdpr==='accepted'){
      await p.goto(url+'/');await p.waitForTimeout(900);await p.evaluate(()=>{if(!_entered)enterGame('tap');});ok(n+': still a member next visit, not asked again',await p.evaluate(()=>getComputedStyle(ctgBtn).display!=='none'&&!ctgJoinP.classList.contains('active')));
      await p.goto(url+'/?crew=ctg');await p.waitForTimeout(900);await p.evaluate(()=>{if(!_entered)enterGame('tap');});await p.waitForTimeout(200);ok(n+': link again goes straight to the challenge',await on(p,'ctgP')&&!await on(p,'ctgJoinP'));
      await p.click('.ctg-leave');await p.waitForTimeout(200);ok(n+': Leave hides it',await p.evaluate(()=>!localStorage.sv5_crew&&getComputedStyle(ctgBtn).display==='none'&&lbCtg.style.display==='none'&&!ctgP.classList.contains('active')));
    }
    await p.context().close();}
  // guest wins, then signs in; two people sharing one phone
  let p=await open({save:Object.assign({sv5_crew:'ctg'},RET)});await p.evaluate(()=>startCtg());await fakeWin(p,2400);await until(p,()=>ctgP.classList.contains('active'));
  await p.evaluate(()=>{closeP('ctgP');__login({uid:'me',displayName:'Kenji',email:'',metadata:{}});});await p.waitForTimeout(500);
  ok('guest time posts after signing in',await p.evaluate(()=>__D['leaderboard/me'][_ctgKey()+'_ms']===40000));
  await p.evaluate(async()=>{await doSignOut();__login({uid:'two',displayName:'Aiko',email:'',metadata:{}});});await p.waitForTimeout(500);
  ok('it is not posted again for a second person',await p.evaluate(()=>!(__D['leaderboard/two']||{})[_ctgKey()+'_ms']&&_ctgMine()===0),await p.evaluate(()=>[__D['leaderboard/two'],localStorage.sv5_ctg]));await p.context().close();
  // tutorial running first, then the challenge from the menu
  p=await open({save:{sv5_crew:'ctg'}});await p.waitForTimeout(500);await p.evaluate(()=>{goMenu();openCtg();startCtg();});await fakeWin(p,2400);
  ok('a win counts even with the tutorial unfinished',await until(p,()=>ctgP.classList.contains('active'))&&await p.evaluate(()=>_ctgMine()===40000));await p.context().close();
  // slow account loading during a fight
  // Signing in is held back until the fight is really running, so the order never depends on how busy the machine is.
  p=await open({save:Object.assign({sv5_crew:'ctg'},RET),data:{'players/me':{highestLvl:500,coins:10,hpLvl:5,dmgLvl:4,sprLvl:5,dshLvl:5,pryLvl:5}}});
  const mid=await p.evaluate(()=>{startCtg();const a=[_ctg.on,gState];__mode.wait=300;__login({uid:'me',displayName:'Kenji',email:'',metadata:{}});return a;});
  await p.waitForTimeout(150);const still=await p.evaluate(()=>_ctg.on);await until(p,()=>!_ctg.on&&highestLvl===500);await p.evaluate(()=>{__mode.wait=0;});await p.waitForTimeout(700);
  const z=await p.evaluate(()=>[highestLvl,dmgLvl,_ctg.on,coins,__D['players/me'].highestLvl,gState]);ok('account arriving mid-fight: real save wins',mid.join()==='true,playing'&&still&&z.join()==='500,4,false,10,500,menu',[mid,still,z]);
await p.context().close();
},
async howto(){
  const wrd=p=>p.evaluate(()=>[...ctgMoves.children].map(d=>d.querySelector('b').textContent+':'+[...d.querySelectorAll('kbd')].map(k=>k.textContent).join('+')).join(' '));
  for(const [who,save] of [['new',{}],['returning',RET]])for(const end of ['#ctgHowSkip','#ctgHowGo']){
    const n=who+' player, '+(end==='#ctgHowSkip'?'Skip':'Fight'),p=await open({save:Object.assign({sv5_crew:'ctg'},save),enter:who==='returning'});if(who==='new')await p.evaluate(()=>{enterGame('tap');goMenu();});
    await p.evaluate(()=>openCtg());await p.click('#ctgGo');await p.waitForTimeout(700);
    ok(n+': opens first, fight and clock wait',await on(p,'ctgHowP')&&await p.evaluate(()=>!_ctg.on&&gState==='menu'&&_ctg.n===0&&getComputedStyle(ctgClock).display==='none'&&!localStorage.sv5_ctg_how));
    ok(n+': tells them the fastest win tops the board',/fastest win tops the board/i.test(await p.evaluate(()=>ctgHowP.innerText)));
    await p.click(end);await p.waitForTimeout(120);ok(n+': fight starts from zero after it closes',!await on(p,'ctgHowP')&&await p.evaluate(()=>_ctg.on&&gState==='playing'&&_ctg.n<60&&P.hp===P.maxHp));
    await p.evaluate(()=>goMenu());await p.evaluate(()=>openCtg());await p.click('#ctgGo');await p.waitForTimeout(150);ok(n+': second Fight goes straight in',!await on(p,'ctgHowP')&&await p.evaluate(()=>_ctg.on));
    await p.goto(url+'/');await p.waitForTimeout(900);await p.evaluate(()=>{if(!_entered)enterGame('tap');goMenu();openCtg();});await p.click('#ctgGo');await p.waitForTimeout(150);ok(n+': still remembered next visit',!await on(p,'ctgHowP')&&await p.evaluate(()=>_ctg.on));
    await p.evaluate(()=>{goMenu();openCtg();});await p.click('#ctgHowBtn');await p.waitForTimeout(150);ok(n+': How to Play button opens it again, no Skip needed',await on(p,'ctgHowP')&&await p.evaluate(()=>getComputedStyle(ctgHowSkip).display==='none'));
    await p.click('#ctgHowGo');await p.waitForTimeout(150);ok(n+': closing it goes back, no fight',!await on(p,'ctgHowP')&&await on(p,'ctgP')&&await p.evaluate(()=>!_ctg.on&&gState==='menu'));await p.context().close();}
  // left without answering: it is still owed
  let p=await open({save:Object.assign({sv5_crew:'ctg'},RET)});await p.evaluate(()=>openCtg());await p.click('#ctgGo');await p.goto(url+'/');await p.waitForTimeout(900);await p.evaluate(()=>{if(!_entered)enterGame('tap');openCtg();});await p.click('#ctgGo');await p.waitForTimeout(150);ok('closing the page in the middle: shown again next time',await on(p,'ctgHowP'));
  await p.evaluate(()=>{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k){if(/ctg_how/.test(k))throw new Error('full');return o.apply(this,arguments);};});await p.click('#ctgHowSkip');await p.waitForTimeout(100);const st=await p.evaluate(()=>_ctg.on);await p.evaluate(()=>{goMenu();openCtg();});await p.click('#ctgGo');await p.waitForTimeout(150);ok('a browser that will not remember it: not shown twice in one visit',st&&!await on(p,'ctgHowP')&&await p.evaluate(()=>_ctg.on));await p.context().close();
  // what they are holding, and changing it while the screen is open
  p=await open({save:Object.assign({sv5_crew:'ctg'},RET),ctx:{viewport:{width:1366,height:680}}});await p.evaluate(()=>openCtg());await p.click('#ctgGo');await p.waitForTimeout(200);let w=await wrd(p);ok('computer: keys and mouse',w==='Move:A+D Jump:W Attack:Click Dash:Shift Parry:Right click Ki Special:X',w);
  await p.evaluate(()=>{window.__g={connected:true,axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[__g];dispatchEvent(new Event('gamepadconnected'));});await p.waitForTimeout(150);w=await wrd(p);ok('controller plugged in while open: its buttons',w==='Move:Left stick Jump:A Attack:X Dash:B Parry:LB+RB+LT+RT Ki Special:Y',w);await shot(p,'how-controller');
  await p.click('#ctgHowGo');await p.waitForTimeout(400);const does=[];for(const [i,f] of [[0,()=>!P.gnd],[2,()=>P.atk],[1,()=>!!P.dash],[5,()=>P.parry],[3,()=>P.focus<50]]){await p.evaluate(i=>{P.inv=1e9;P.focus=P.maxFocus;P.atk=false;P.parryCD=0;P.parry=false;enemies[0].x=VW-140;__g.buttons[i]={pressed:true,value:1};},i);await p.waitForTimeout(90);does.push(await p.evaluate(f));await p.evaluate(i=>{__g.buttons[i]={pressed:false,value:0};},i);await p.waitForTimeout(700);}
  ok('and those buttons do what the screen says',does.every(Boolean),does);
  await p.evaluate(()=>{goMenu();openCtg();openCtgHow();__g.connected=false;});await p.waitForTimeout(200);ok('unplugged: back to keys',/Click/.test(await wrd(p)));await p.context().close();
  // a first visit, cookie bar still up: it must not cover a button on any of the three screens
  for(const [n,v] of [['phone',{width:390,height:664}],['small phone',{width:320,height:568}],['sideways',{width:844,height:390}],['short sideways',{width:667,height:331}],['computer',{width:1366,height:680}]]){
    p=await open({save:{},gdpr:null,q:'?crew=ctg',ctx:{viewport:v,hasTouch:n!=='computer',isMobile:n!=='computer'}});
    const free=(id,sel)=>p.evaluate(([id,sel])=>{const bar=gdpr.getBoundingClientRect(),q=document.getElementById(id).querySelector('.panel');const bad=[...q.querySelectorAll(sel)].filter(e=>e.getClientRects().length).filter(e=>{e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.bottom>bar.top||r.top<0||!(h&&(h===e||e.contains(h)));}).map(e=>e.textContent);const r=q.getBoundingClientRect();q.scrollTop=0;return{bar:bar.height>20,bad,above:r.bottom<=bar.top+1&&r.top>=0,scrolls:q.scrollHeight-q.clientHeight};},[id,sel]);
    const good=r=>r.bar&&!r.bad.length&&r.above;
    let r=await free('ctgJoinP','button');ok('cookie bar up, '+n+': Join screen clear of it',good(r),r);await p.click('#ctgJoinP .rbtn.pri');await p.waitForTimeout(200);
    r=await free('ctgP','button');ok('cookie bar up, '+n+': challenge screen clear of it',good(r),r);await p.click('#ctgGo');await p.waitForTimeout(200);
    r=await free('ctgHowP','button');ok('cookie bar up, '+n+': how to play clear of it (scrolls '+r.scrolls+'px)',good(r),r);await shot(p,'how-bar-'+n);ok('cookie bar up, '+n+': Fight and Skip show without scrolling',await p.evaluate(()=>{const b=Math.min(gdpr.getBoundingClientRect().top,ctgHowP.querySelector('.panel').getBoundingClientRect().bottom);return ctgHowP.querySelector('.panel').scrollTop===0&&[ctgHowGo,ctgHowSkip].every(e=>e.getBoundingClientRect().bottom<=b);}));await p.click('#ctgHowSkip');await p.waitForTimeout(150);ok('cookie bar up, '+n+': Skip starts the fight',await p.evaluate(()=>_ctg.on));await p.context().close();}
  // never used the link
  p=await open({save:RET});await p.evaluate(()=>{startGame('normal',10);});ok('never on the link: not shown, nothing stored',!await on(p,'ctgHowP')&&await p.evaluate(()=>!Object.keys(localStorage).some(k=>/ctg/.test(k))));await p.context().close();
},
async board(){
  const p=await open({save:Object.assign({sv5_crew:'ctg'},RET),user:ME});
  const show=async(rows,mode={},mine)=>{await p.evaluate(([rows,mode,mine])=>{for(const k in __D)delete __D[k];const f=_ctgKey()+'_ms';for(const i in rows)__D['leaderboard/'+i]={name:rows[i][0],[f]:rows[i][1],stage:12,combo:3,kills:40};
      Object.assign(__mode,{read:'ok',write:'ok',wait:0},mode);_ctgStore({k:_ctgKey(),best:mine?{me:mine}:{}});__w.length=0;openCtg();},[rows,mode,mine]);};
  const rows=()=>p.evaluate(()=>[...ctgList.querySelectorAll('.lb-row')].map(r=>[...r.children].map(c=>c.textContent).join('/')));
  const txt=()=>p.evaluate(()=>[ctgList.textContent,ctgPost.style.display===''?ctgPost.innerText:'']);
  await show({});await p.waitForTimeout(200);ok('empty board',/No times yet/.test((await txt())[0]));
  await show({a:['Aiko',30000],b:['Ben',30000],c:['Cy',30001],d:['Di',45000]});await p.waitForTimeout(200);let r=await rows();ok('ties share a place, next place skips',r.join()==='1/Aiko/0:30.00,1/Ben/0:30.00,1/Cy/0:30.00,4/Di/0:45.00',r);
  const many={};for(let i=0;i<60;i++)many['f'+i]=['Bot'+i,i%2?-5:100+i];many.z=['Zed',61000];await show(many);await p.waitForTimeout(200);r=await rows();ok('60 impossible times cannot crowd out a real one',r.join()==='1/Zed/1:01.00',r);
  await show({a:['Text','31000'],b:['Inf',1e99],c:['Hour',3600000],d:['Zero',0],e:['Fine',5000],f:['Under',4999],g:['Obj',{x:1}]});await p.waitForTimeout(200);r=await rows();ok('impossible and broken times are left out',r.join()==='1/Fine/0:05.00',r);
  await show({a:['<img src=x onerror="window.__x=1">',20000],b:['',21000],c:['   ',22000],d:['W'.repeat(300),23000],e:['\u202Eevil',24000],f:['日本語の名前',25000],g:[null,26000],h:[{a:1},27000],i:['🗡️😀',28000],j:['Fight',29000]});await p.waitForTimeout(250);r=await rows();
  ok('odd names show safely',r.length===10&&!(await p.evaluate(()=>window.__x||ctgList.querySelector('img')))&&r[1]==='2/Warrior/0:21.00'&&r[2]==='3/Warrior/0:22.00'&&r[6]==='7/Warrior/0:26.00'&&r[7]==='8/Warrior/0:27.00',r);
  ok('a very long name does not push the time off',await p.evaluate(()=>[...ctgList.querySelectorAll('.lb-row')].every(x=>{const a=x.getBoundingClientRect(),c=x.lastChild.getBoundingClientRect();return c.right<=a.right+1&&c.width>20;})&&ctgP.querySelector('.panel').scrollWidth<=ctgP.querySelector('.panel').clientWidth+1));await shot(p,'names');
  const lots={};for(let i=0;i<30;i++)lots['p'+i]=['P'+i,20000+i*500];await show(lots,{},90000);await p.waitForTimeout(250);r=await rows();ok('top 20 only, own best still shown',r.length===20&&/1:30\.00/.test(await p.evaluate(()=>ctgMine.textContent)),r.length);
  await show({},{write:'refused'},30000);await p.waitForTimeout(250);let t=await txt();ok('refused write: told it did not reach the board',/did not reach the board/.test(t[1])&&/No times yet/.test(t[0]),t);await shot(p,'refused');
  ok('refused write is not marked as sent',await p.evaluate(()=>!(_ctgLoad().sent||{}).me));
  await p.evaluate(()=>{__mode.write='ok';});await p.click('#ctgPost button');await p.waitForTimeout(250);t=await txt();ok('Try again posts it and clears the message',t[1]===''&&/Kenji/.test(t[0])&&await p.evaluate(()=>__D['leaderboard/me'][_ctgKey()+'_ms']===30000),t);
  await show({a:['A',20000]},{read:'refused'},30000);await p.waitForTimeout(250);t=await txt();ok('refused read: says so',/did not load/.test(t[0])&&t[1]!=='',t);
  await show({a:['A',20000]},{read:'cache'},30000);await p.waitForTimeout(250);t=await txt();ok('offline: never says the board is empty',/did not load/.test(t[0])&&t[1]!=='',t);
  await show({a:['A',20000]},{wait:1500},30000);ok('slow connection shows Loading',/Loading/.test((await txt())[0]));ok('and then the board',await until(p,()=>ctgList.querySelectorAll('.lb-row').length===2,9000));
  await p.evaluate(()=>{__mode.wait=900;openCtg();__mode.wait=0;openCtg();});await p.waitForTimeout(2500);ok('opening it twice does not double the list',(await rows()).length===2);
  await show({a:['A',20000]},{read:'hang'},30000);ok('a dead connection gives up within 26 s',await until(p,()=>/did not load/.test(ctgList.textContent)&&ctgPost.style.display==='',27000),await txt());
  await show({me:['Kenji',25000]},{},30000);await p.waitForTimeout(250);ok('slower time never replaces a faster one, no false warning',await p.evaluate(()=>__D['leaderboard/me'][_ctgKey()+'_ms']===25000&&!__w.length&&ctgPost.style.display==='none'));
  await show({me:['Kenji',12]},{},30000);await p.waitForTimeout(250);ok('an impossible old time does not block a real one',await p.evaluate(()=>__D['leaderboard/me'][_ctgKey()+'_ms']===30000));
  await show({me:['Kenji',40000]},{},30000);await p.waitForTimeout(250);ok('posting touches only the name and this week',await p.evaluate(()=>__w.length===1&&Object.keys(__w[0][1]).sort().join()===['name',_ctgKey()+'_ms'].sort().join()&&__D['leaderboard/me'].stage===12),await p.evaluate(()=>__w));
  for(const [n,u,want] of [['no name','','Warrior'],['only spaces','   ','Warrior'],['24 letters','A'.repeat(24),'A'.repeat(24)],['a long Google name','Maximilian Alexander Featherstone','Maximilian Alexander Fea'],['emoji at the cut','A'.repeat(23)+'😀😀','A'.repeat(23)],['family emoji at the cut','A'.repeat(18)+'👨‍👩‍👧 x','A'.repeat(18)],['Japanese','山'.repeat(30),'山'.repeat(24)]]){
    await p.evaluate(u=>{_user.displayName=u;},u);await show({},{},30000);await p.waitForTimeout(250);
    ok('first record, '+n+': posts',await p.evaluate(w=>{const r=__D['leaderboard/me'];return r&&r[_ctgKey()+'_ms']===30000&&r.name===w&&r.stage===337&&r.kills===900&&r.combo===7&&ctgPost.style.display==='none';},want),await p.evaluate(()=>[__D['leaderboard/me'],window.__refused]));
    await p.evaluate(()=>_cloudSave());ok('and a normal save after it is accepted and keeps the time',await p.evaluate(w=>{const r=__D['leaderboard/me'];return r[_ctgKey()+'_ms']===30000&&r.name===w&&r[_wkKey()+'_stage']>0&&!!r.updatedAt&&!(window.__refused||[]).length;},want),await p.evaluate(()=>[__D['leaderboard/me'],window.__refused]));}
  await p.evaluate(async()=>{_user.displayName='Kenji';window.__h=[highestLvl,ST.kills,ST.bestCombo];highestLvl=1001;ST.kills=2e7;ST.bestCombo=NaN;maxCombo=0;delete __D['leaderboard/me'];await _cloudSave();});
  ok('scores past the limits are held at the limit',await p.evaluate(()=>{const r=__D['leaderboard/me'];[highestLvl,ST.kills,ST.bestCombo]=__h;return r&&r.stage===1000&&r.kills===1e7&&r.combo===0;}),await p.evaluate(()=>__D['leaderboard/me']));
  ok('a run under 5 seconds does not count',await p.evaluate(()=>{_ctgStore({k:_ctgKey(),best:{}});closeP('ctgP');startCtg();return true;})&&(await fakeWin(p,200),await until(p,()=>ctgP.classList.contains('active')))&&await p.evaluate(()=>/does not count/.test(ctgRes.textContent)&&!_ctgMine()));
},
async input(){
  const D={'phone upright':devices['iPhone 13'],'phone sideways':devices['iPhone 13 landscape'],'small phone':{viewport:{width:320,height:568},hasTouch:true,isMobile:true},'tablet':devices['iPad (gen 7)'],'tablet sideways':devices['iPad (gen 7) landscape'],'computer':{viewport:{width:1366,height:680}},'big screen':{viewport:{width:1920,height:1080}}};
  await Promise.all(Object.entries(D).map(async([n,d])=>{const ctx=Object.assign({},d);delete ctx.defaultBrowserType;const touch=!!ctx.hasTouch,p=await open({ctx,save:Object.assign({},RET),q:'?crew=ctg',data:{'leaderboard/a':{name:'Aiko',ctg0:1}}});
    const tap=s=>touch?p.tap(s):p.click(s);const s=n.replace(/ /g,'-');
    const fits=id=>p.evaluate(id=>{const W=innerWidth,r=document.getElementById(id).querySelector('.panel').getBoundingClientRect();return r.left>=0&&r.right<=W+1&&document.documentElement.scrollWidth<=W+1;},id);
    ok(n+': join card fits',await fits('ctgJoinP'));await shot(p,s+'-1join');await tap('#ctgJoinP .rbtn.pri');await p.waitForTimeout(300);ok(n+': panel fits',await fits('ctgP'));await shot(p,s+'-2panel');
    await tap('#ctgP .pclose');await p.waitForTimeout(200);await shot(p,s+'-3menu');await tap('#ctgBtn');await p.waitForTimeout(200);await tap('#ctgGo');await p.waitForTimeout(250);const hw=await p.evaluate(()=>{const q=ctgHowP.querySelector('.panel'),r=q.getBoundingClientRect(),want=touchEl=>ctgMoves.querySelectorAll(touchEl).length;return{fit:q.scrollHeight<=q.clientHeight+1&&q.scrollWidth<=q.clientWidth+1&&r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth,spill:[...q.querySelectorAll('b,small,kbd,.k')].filter(e=>e.scrollWidth>e.clientWidth+1&&e.clientWidth||e.getBoundingClientRect().right>e.closest('#ctgMoves>div').getBoundingClientRect().right+1).map(e=>e.textContent),kb:want('.kb'),kbd:want('kbd'),n:ctgMoves.children.length};});
    ok(n+': how to play fits without scrolling, '+(touch?'button pictures':'keys and mouse'),hw.fit&&!hw.spill.length&&hw.n===6&&(touch?hw.kb===7&&!hw.kbd:!hw.kb&&hw.kbd===7),hw);await shot(p,s+'-2how');await tap('#ctgHowSkip');await p.waitForTimeout(700);
    const o=await p.evaluate(()=>{const R=e=>e&&e.getBoundingClientRect(),c=R(ctgClock),hit=[];for(const e of document.querySelectorAll('#hud *,#pauseBtn,.tb')){if(e.children.length||!e.offsetParent)continue;const r=R(e);if(r.width&&r.height&&getComputedStyle(e).visibility!=='hidden'&&r.left<c.right&&r.right>c.left&&r.top<c.bottom&&r.bottom>c.top&&(e.textContent.trim()||/^(IMG|CANVAS|svg)$/.test(e.tagName)))hit.push(e.id||e.className);}return{hit,in:c.top>=0&&c.bottom<innerHeight&&c.left>=0&&c.right<=innerWidth};});
    ok(n+': clock on screen, nothing on top of it',o.in&&!o.hit.length,o);ok(n+': no message over the clock',await p.evaluate(()=>{const c=ctgClock.getBoundingClientRect(),q=document.getElementById('notif'),r=q.getBoundingClientRect();return +getComputedStyle(q).opacity<.1||!(r.top<c.bottom&&r.bottom>c.top&&r.left<c.right&&r.right>c.left);}),await p.evaluate(()=>notif.textContent||document.getElementById('notif').textContent));await shot(p,s+'-4fight');
    await p.evaluate(()=>{const e=enemies[0];e.x=VW-140;e.shotT=1e6;P.inv=1e9;P.x=VW/3;window.__a=0;const f=()=>{if(P.atk&&!window.__wa)__a++;window.__wa=P.atk;if(P.parry)window.__p=1;requestAnimationFrame(f);};f();});
    if(touch){await p.dispatchEvent('#bAtk','touchstart');await p.waitForTimeout(120);await p.dispatchEvent('#bAtk','touchend');await p.waitForTimeout(700);await p.dispatchEvent('#bParry','touchstart');await p.waitForTimeout(80);await p.dispatchEvent('#bParry','touchend');}
    else if(n==='computer'){await p.mouse.click(700,300);await p.waitForTimeout(700);await p.mouse.click(700,300,{button:'right'});}else{await p.keyboard.press('Space');await p.waitForTimeout(700);await p.keyboard.press('KeyQ');}
    await p.waitForTimeout(150);ok(n+': attack and parry work',await p.evaluate(()=>__a>0&&!!window.__p),await p.evaluate(()=>[__a,window.__p]));
    if(!touch){const x=await p.evaluate(async()=>{const id=_ctg;return id.on;});await p.keyboard.press('Escape');await p.waitForTimeout(150);const z=await p.evaluate(()=>[paused,_ctg.n]);await p.waitForTimeout(400);ok(n+': Escape pauses and stops the clock',z[0]&&await p.evaluate(n=>_ctg.n===n,z[1])&&x);await p.keyboard.press('Escape');}
    await fakeWin(p,2400);await until(p,()=>ctgP.classList.contains('active'));
    if(!touch){for(let i=0;i<4;i++)await p.keyboard.press('Space');await p.waitForTimeout(200);ok(n+': mashing attack does not skip the result',await p.evaluate(()=>!_ctg.on&&ctgP.classList.contains('active')));}
    await shot(p,s+'-5win');await tap('#ctgGo');await p.waitForTimeout(300);ok(n+': Fight again',await p.evaluate(()=>_ctg.on&&_ctg.n<60));
    await tap('#pauseBtn');await p.waitForTimeout(200);await tap('#pauseDojo');await p.waitForTimeout(200);const g=await p.evaluate(()=>{const a=[hpLvl,coins];buyUpg('hp');buyTech('flame');useTech('wind');return a.join()===[hpLvl,coins].join()&&paused;});ok(n+': the Dojo sells nothing mid-run',g);await p.evaluate(()=>closeP('shopP'));
    await tap('#pauseBtn');await p.waitForTimeout(200);await tap('#pauseScreen button[onclick="goMenu()"]');await p.waitForTimeout(200);ok(n+': quitting gives the save back',await p.evaluate(()=>!_ctg.on&&highestLvl===337&&hpLvl===5&&isPrem&&diff==='hard'&&ctgClock.style.display==='none'));
    await p.context().close();}));
  const p=await open({save:Object.assign({sv5_crew:'ctg'},RET),ctx:{viewport:{width:1366,height:680}}});
  await p.evaluate(()=>{window.__g={connected:true,axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[__g];startCtg();dispatchEvent(new Event('gamepadconnected'));enemies[0].x=VW-140;enemies[0].shotT=1e6;P.x=VW/3;P.inv=1e9;});await p.waitForTimeout(500);
  const press=async i=>{await p.evaluate(i=>{__g.buttons[i]={pressed:true,value:1};},i);await p.waitForTimeout(90);const r=await p.evaluate(()=>[P.atk,P.parry,P.gnd,paused]);await p.evaluate(i=>{__g.buttons[i]={pressed:false,value:0};},i);await p.waitForTimeout(500);return r;};
  ok('controller: attack, parry, jump',(await press(2))[0]&&(await press(5))[1]&&!(await press(0))[2]);const x0=await p.evaluate(()=>{__g.axes[0]=1;return P.x;});await p.waitForTimeout(250);ok('controller: stick moves him',await p.evaluate(x=>{__g.axes[0]=0;return P.x>x+20;},x0));ok('controller: Start pauses',(await press(9))[3]);await p.evaluate(()=>doPause());
},
async lang(){
  await Promise.all(['ja','ko'].map(async L=>{const own=L==='ja'?/[\u3040-\u30ff\u4e00-\u9fff]/:/[\uac00-\ud7af]/;
    const p=await open({ctx:Object.assign({},devices['iPhone 13'],{defaultBrowserType:undefined}),save:RET,user:ME,q:'?crew=ctg&lang='+L});await p.waitForTimeout(600);
    const seen=[];const look=async(n,sel)=>{await p.waitForTimeout(150);const v=await p.evaluate(sel=>{const o=[];for(const r of document.querySelectorAll(sel)){const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let x;while(x=w.nextNode()){const e=x.parentElement;if(x.nodeValue.trim()&&e.getClientRects().length&&!e.closest('.ctg-nm'))o.push(x.nodeValue.trim());}}return o;},sel);
      const en=v.filter(t=>/[A-Za-z]{2}/.test(t.replace(/CTG|^Shift$|^[LR][BT]$/g,'')));ok(L+' '+n+': nothing left in English',v.length>0&&!en.length&&v.some(t=>own.test(t)),en.length?en:v);await shot(p,L+'-'+n);};
    await look('join card','#ctgJoinP .panel');await p.evaluate(()=>{const f=_ctgKey()+'_ms';__D['leaderboard/a']={name:'Fight',[f]:30000};__D['leaderboard/b']={name:'Stage 5',[f]:31000};__D['leaderboard/c']={name:'Iron Oni',[f]:32000};ctgJoin();});await p.waitForTimeout(300);
    await look('panel','#ctgP .panel');ok(L+': names stay as typed',await p.evaluate(()=>[...document.querySelectorAll('.ctg-nm')].map(x=>x.textContent).join())==='Fight,Stage 5,Iron Oni');
    await p.evaluate(()=>openCtgHow(true));await look('how to play','#ctgHowP .panel');
    const hf=()=>p.evaluate(()=>{const q=ctgHowP.querySelector('.panel');return q.scrollHeight<=q.clientHeight+1&&q.scrollWidth<=q.clientWidth+1&&[...q.querySelectorAll('b,small,kbd,.rbtn')].every(e=>e.scrollWidth<=e.clientWidth+1||!e.clientWidth);});
    for(const [n,v] of [['phone',{width:390,height:664}],['small phone',{width:320,height:568}],['sideways',{width:667,height:331}]]){await p.setViewportSize(v);await p.waitForTimeout(150);ok(L+': how to play fits, '+n,await hf());await shot(p,L+'-how-'+n);}await p.setViewportSize({width:390,height:664});
    await p.evaluate(()=>{_pad.on=true;_ctgHowDraw();});await look('how to play, controller','#ctgHowP .panel');await p.evaluate(()=>{_pad.on=false;_pc=true;_ctgHowDraw();});await look('how to play, computer','#ctgHowP .panel');await p.evaluate(()=>{_pc=false;closeP('ctgHowP');openCtgHow();});await look('how to play again','#ctgHowP .panel');
    await p.evaluate(()=>{closeP('ctgHowP');closeP('ctgP');goMenu();});ok(L+': menu button',own.test(await p.evaluate(()=>ctgBtn.textContent)));
    await p.evaluate(()=>startCtg());const nt=()=>p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>/notif|toast/i.test(e.id+e.className)&&e.textContent.trim()).map(e=>e.textContent.trim()).join('|'));let t;await p.evaluate(()=>buyUpg('hp'));await p.waitForTimeout(100);t=await nt();ok(L+': gear line',own.test(t)&&!/Everyone uses/.test(t),t);
    await p.evaluate(()=>{P.inv=0;P.hp=0;});await until(p,()=>ctgP.classList.contains('active'));await look('loss','#ctgP .panel');
    for(const [n,k] of [[2400,'first win'],[2100,'better win'],[2300,'slower win'],[100,'too fast']]){await p.evaluate(()=>startCtg());await fakeWin(p,n);await until(p,()=>ctgP.classList.contains('active'));await look(k,'#ctgP .panel');}
    ok(L+': own row marked',own.test(await p.evaluate(()=>document.querySelector('#ctgList .me .lb-name').textContent.replace('Kenji',''))));
    await p.evaluate(()=>{__mode.write='refused';_ctgStore({k:_ctgKey(),best:{me:20000}});openCtg();});await p.waitForTimeout(200);await look('not posted','#ctgP .panel');
    await p.evaluate(()=>{__mode.write='ok';__mode.read='refused';openCtg();});await p.waitForTimeout(200);await look('board down','#ctgP .panel');
    await p.evaluate(()=>{__mode.read='ok';for(const k in __D)delete __D[k];_ctgStore({k:_ctgKey(),best:{}});openCtg();});await p.waitForTimeout(200);await look('empty','#ctgP .panel');
    await p.evaluate(()=>{__off+=6048e5-((Date.now()-4*864e5)%6048e5)-5*36e5;openCtg();});await look('last hours','#ctgP .panel');
    await p.evaluate(()=>startCtg());await p.evaluate(()=>{__off+=6*36e5;});await fakeWin(p,2400);await until(p,()=>ctgP.classList.contains('active'));await look('week ended','#ctgP .panel');
    await p.evaluate(()=>{closeP('ctgP');startCtg();_ctgOut(true);});await p.waitForTimeout(100);t=await nt();ok(L+': account line',own.test(t)&&!/finished loading/.test(t),t);
    const bs=await p.evaluate(()=>BOSSES.map(b=>_svT('This week: '+b[0])+' '+_svT(b[0]+' had 40% health left. Try again as often as you like.')));ok(L+': all ten boss names',bs.every(x=>!/[A-Za-z]{2}/.test(x)),bs);
    await p.evaluate(()=>ctgLeave());await p.waitForTimeout(100);t=await nt();ok(L+': goodbye line',own.test(t)&&!/You left/.test(t),t);
    const g=await open({save:Object.assign({sv5_crew:'ctg'},RET),gdpr:'declined',q:'?lang='+L});await g.waitForTimeout(500);await g.evaluate(()=>{_ctgStore({k:_ctgKey(),best:{guest:30000}});openCtg();});await g.waitForTimeout(150);
    const gt=await g.evaluate(()=>ctgP.querySelector('.panel').innerText.split('\n').filter(t=>/[A-Za-z]{2}/.test(t.replace(/CTG/g,''))));ok(L+' guest: nothing left in English',!gt.length,gt);
    await p.context().close();await g.context().close();}));
},
// Players who never use the link: the same play on this copy and on the copy
// without the challenge (OLD=<folder>) must save and send exactly the same.
async plain(){
  const old=await serve(OLD),ob='http://127.0.0.1:'+old.address().port;
  const play=async base=>{const p=await open({base,seed:true,save:RET,user:ME,at:MON,data:{'players/me':{highestLvl:340,coins:9000,hpLvl:5,dmgLvl:5,sprLvl:4,dshLvl:5,pryLvl:5,stats:{kills:950}},'leaderboard/a':{name:'Aiko',stage:400,combo:20,kills:999,wk2026w53_stage:400}}});
    const log=[];const step=async(n,f)=>{log.push([n,await p.evaluate(f)]);};
    await p.evaluate(()=>{Math.random=(()=>{let s=7;return()=>(s=s*16807%2147483647)/2147483647;})();});
    log.push(['menu',await p.evaluate(()=>[...document.querySelectorAll('#menu button')].filter(b=>b.offsetParent).map(b=>b.textContent.trim()).join('|'))]);
    await step('stage 340 boss',()=>{startGame('normal',340);try{dismissBoss();}catch(e){}return[gState,lvl,P.maxHp,enemies.map(e=>[e.name,Math.round(e.maxHp)])];});
    await p.waitForTimeout(200);await step('death and second wind',async()=>{P.inv=0;P.hp=0;update();const a=[gState,_secondWindUsed,P.hp];P.inv=0;P.hp=0;for(let i=0;i<80&&gState==='playing';i++){P.hp=0;P.inv=0;update();}return[a,gState];});
    await step('stage clear',async()=>{goMenu();startGame('normal',338);enemies.forEach(e=>e.hp=0);enemies=[];_finishHold=0;for(let i=0;i<300&&gState==='playing';i++)update();return[gState,lvl,highestLvl];});
    await step('shop',()=>{goMenu();const c=coins;coins=99999;sprLvl=3;buyUpg('spr');const r=[sprLvl,99999-coins];coins=c;return r;});
    await step('daily boss',async()=>{startDailyBoss();const r=[_inDailyBossRun,Math.round(enemies[0].maxHp)];enemies[0].hp=0;enemies=[];_finishHold=0;for(let i=0;i<300&&gState==='playing';i++)update();await new Promise(r=>setTimeout(r,2500));return[r,gState,ST.bossesSlain];});
    await step('daily',()=>{goMenu();openDaily();const t=document.getElementById('dailyP').innerText.replace(/\d+h.*|\d+:\d+.*/g,'');closeP('dailyP');return t;});
    await p.evaluate(async()=>{openLBWeekly();});await p.waitForTimeout(300);await step('weekly board',()=>lbP.innerText.toLowerCase());await p.evaluate(()=>openLBAll());await p.waitForTimeout(300);await step('all-time board',()=>lbP.innerText.toLowerCase());await p.evaluate(()=>closeP('lbP'));
    await step('saves',()=>{saveData();const o={};for(const k of Object.keys(localStorage).sort())o[k]=localStorage[k];return JSON.stringify(o).replace(/playtimeMin\\*":\d+/g,'').replace(/\d{13}/g,'T');});await p.waitForTimeout(300);
    await step('cloud writes',()=>JSON.stringify(__w).replace(/"\d{4}-\d\d-\d\dT[^"]*"/g,'T').replace(/playtimeMin":\d+/g,''));
    await step('counts sent',()=>{_ctFlush();return __beacon.join().replace(/"t":\d+|"d":\d+/g,'').match(/"e":"[a-z_0-9]+"/g);});await step('nothing of the challenge stored',()=>Object.keys(localStorage).filter(k=>/ctg|crew/.test(k)).length+(JSON.stringify(__D).match(/ctg\d/g)||[]).length);
    await p.context().close();return log;};
  const A=await play(url),B=await play(ob);old.close();
  A.forEach(([n,v],i)=>{const w=B[i][1];ok('same as without the challenge: '+n,JSON.stringify(v)===JSON.stringify(w),[v,w]);});ok('and that is really nothing',A[A.length-1][1]===0);console.log('sample',JSON.stringify(A.slice(0,6)).slice(0,700));
}};
let url;(async()=>{const s=await serve(dir);url='http://127.0.0.1:'+s.address().port;b=await chromium.launch();try{await parts[part]();}catch(e){ok('test ran to the end',false,e.stack.slice(0,700));}
ok('no script errors',!errs.length,errs.slice(0,5));console.log(part,bad?'FAIL '+bad:'ALL PASS');await b.close();s.close();process.exit(bad?1:0);})();

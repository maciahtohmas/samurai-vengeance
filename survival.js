// ════════════════════════════════════════════════════
// SURVIVAL: waves without end. How long can you last?
// ════════════════════════════════════════════════════
// The whole mode is in this file. To leave it out of a release, delete the
// one <script src="/survival.js"> line at the end of index.html.
//
// It borrows the machinery of the CTG weekly challenge. While a run is on,
// _ctg.on is true, so every save, stat, achievement, daily and board function
// already stands still, and the player's own progress sits in _ctgHold until
// the run is over. _ctg.sv marks the run as ours. The four places the game
// calls out to a challenge (_ctgTick, _ctgWin, _ctgLose, _ctgOut) are wrapped
// below and passed on unchanged for a real CTG fight.
//
// The rules, all in one place:
const SV_RULES={
  double:4,                                    // waves 1 to 4 double: 2, 4, 8, 16
  more:2,                                      // then this many more each wave
  most:60,                                     // never more than this in one wave
  bossEvery:10,                                // wave 10: one boss on his own
  pairFrom:20,pairHp:.7,                       // from here a boss wave has two, each with this share of a boss's health:
                                               // the one from last time first, the new one when he falls
  joinFrom:25,joinHp:.6,joinCrowd:.5,          // from here waves 25, 35, 45 ... have a boss inside half a crowd
  rest:3,                                      // seconds counted down between waves
  // How many may be on screen at once. The rest run in as others fall. Kept
  // low because phones are where people play: a normal stage has up to 12.
  room:{tall:6,wide:8},
  hp:w=>Math.round(20+5*w+.22*w*w),            // an enemy's health
  dmg:w=>7+.55*w,                              // what a touch costs (an arrow is .55 of it)
  speed:w=>Math.min(2.5,.95+.035*w),
  arrow:w=>Math.min(6.5,3+.06*w),
  bossHp:w=>2200+130*w,
  elite:w=>w<12?0:Math.min(.25,(w-10)*.015),   // red ones: twice the health, a third faster
  heal:.12,bossHeal:.5,                        // share of full health given back after a wave
  mercy:42,                                    // frames nothing can hurt you after a hit, so a crowd cannot empty the bar in one go
  coins:10                                     // paid once for each wave you reach for the first time ever
};
(function(){
  const R=SV_RULES,KEY='sv5_survival',$=id=>document.getElementById(id);
  let S=null;                                  // the run in progress
  let lastPay=0,_goAfterHow=false,_mem=null;

  // ── The player's best, on this device ──
  // w waves survived, k most kills, c best combo, paid the wave paid up to.
  function best(){
    let b=_mem;try{b=JSON.parse(localStorage.getItem(KEY)||'null')||_mem;}catch(e){}
    const n=v=>Math.max(0,Math.min(1e6,Math.floor(Number(v))||0));b=b||{};
    return {w:n(b.w),k:n(b.k),c:n(b.c),paid:n(b.paid)};
  }
  function keep(b){_mem=b;try{localStorage.setItem(KEY,JSON.stringify(b));}catch(e){}}
  function record(s){
    if(!s||s.test)return;
    const b=best();b.w=Math.max(b.w,s.done);b.k=Math.max(b.k,s.k);b.c=Math.max(b.c,s.c);keep(b);
  }
  // Only with the player's own save back in place. A wave pays once, ever, so
  // playing the easy ones again earns nothing.
  function pay(){
    if(_ctg.on)return 0;
    const b=best(),n=Math.max(0,b.w-b.paid)*R.coins;
    if(n){b.paid=b.w;keep(b);coins+=n;saveData();updateHUD();}
    return n;
  }

  // ── Waves ──
  const isBoss=w=>w%R.bossEvery===0;
  const joins=w=>w>=R.joinFrom&&w%R.bossEvery===R.bossEvery/2;
  // Who comes, as places in the roster. A boss who joins a crowd is the one from the boss wave before.
  function bosses(w){
    const at=n=>((Math.floor(n/R.bossEvery)-1)%BOSSES.length+BOSSES.length)%BOSSES.length;
    return isBoss(w)?(w>=R.pairFrom?[at(w-R.bossEvery),at(w)]:[at(w)]):joins(w)?[at(w)]:[];
  }
  const count=w=>w<=R.double?2**w:Math.round(Math.min(R.most,2**R.double+(w-R.double)*R.more)*(joins(w)?R.joinCrowd:1));
  function kinds(w){
    if(isBoss(w))return bosses(w).map(()=>'boss');
    const out=[],n=count(w);
    for(let i=0;i<n;i++){
      const r=Math.random(),tengu=w<7?0:Math.min(.16,.08+.004*w),archer=w<3?0:Math.min(.28,.14+.006*w),shield=w<5?0:Math.min(.3,.12+.007*w);
      out.push(r<tengu?'tengu':r<tengu+archer?'archer':r<tengu+archer+shield?'shield':'grunt');
    }
    out[0]='grunt';
    if(joins(w))out.splice(Math.floor(n/4),0,'boss');
    return out;
  }
  const bossUp=()=>enemies.some(e=>e.isBoss);
  // A boss takes the room of three.
  function room(){return Math.max(4,(VW<700?R.room.tall:R.room.wide)-(_lowFx?2:0))-(bossUp()?2:0);}

  // One open field and three ledges, worked out from the screen alone, so a
  // turned phone gets the same field laid out for its new shape.
  function field(){
    const GY=VH-groundInset()-botBandW(),span=GY-topBandW()-34,out=[{x:-2000,y:GY,w:VW+4000,h:100,spikes:0,isGround:true}];
    const step=Math.max(72,Math.min(135,span/2.3)),wide=VW>=700,w=wide?Math.min(220,VW*.17):Math.min(150,VW*.31);
    const add=(cx,k)=>out.push({x:Math.max(8,Math.min(VW-w-8,cx-w/2)),y:GY-step*k,w,h:16,spikes:0,isGround:false});
    // With a top ledge the side ones stand close enough to jump across from, so
    // nobody can sit up there out of everyone's reach.
    const top=span>=step*2,at=!wide?0:top?.29:.22;
    if(span>=100){add(VW*at,1);add(VW*(1-at),1);}
    if(top)add(VW/2,2);
    _groundY=GY;ledges=out;
  }
  function refield(){
    const old=ledges,oldW=VW_was||VW;field();VW_was=VW;const GY=_groundY,k=VW/oldW;
    enemies.forEach(e=>{
      const feet=e.y+e.h,i=old.findIndex(l=>!l.isGround&&Math.abs((e.hop?e.hop.ty+e.h:feet)-l.y)<8&&(e.hop?e.hop.tx:e.x)+e.w>l.x&&(e.hop?e.hop.tx:e.x)<l.x+l.w);
      e.hop=null;
      if(e.isBoss){e._svDrop=0;e.y=GY-e.h;e.patMin=Math.min(80,VW*.1);e.patMax=Math.max(120,VW-180);e.x=Math.max(e.patMin,Math.min(e.patMax,e.x*k));return;}
      if(e.type==='tengu'){e.diving=0;e.hoverY=hover();e.y=e.hoverY;e.patMin=20;e.patMax=Math.max(80,VW-54);e.x=Math.max(e.patMin,Math.min(e.patMax,e.x*k));return;}
      const l=i>0&&ledges[i];
      if(l){e.patMin=l.x+2;e.patMax=l.x+l.w-34;e.y=l.y-e.h;}else{e.patMin=4;e.patMax=VW-e.w-4;e.y=GY-e.h;}
      e._in=false;e.x=Math.max(e.patMin,Math.min(e.patMax,e.x*k));
    });
    P.x=Math.max(0,Math.min(VW-P.w,P.x*k));P.y=GY-P.h;P.vy=0;P.gnd=true;P.jumps=2;
    projs=[];_haz=[];
  }
  let VW_was=0;
  const hover=()=>Math.max(topBandW()+24,_groundY-235);

  function spawn(type){
    const w=S.w,GY=_groundY,sp=R.speed(w)*(.85+Math.random()*.3),hp=R.hp(w);
    if(type==='boss'){
      const bi=S.bs[S.bn++],bn=BOSSES[bi],bh=Math.round(R.bossHp(w)*(joins(w)?R.joinHp:S.bs.length>1?R.pairHp:1)),x=P.x+P.w/2<VW/2?Math.max(120,VW-180):Math.min(80,VW*.1);
      enemies.push({x,y:-160,w:100,h:110,vx:2+Math.min(1,w/100),hp:bh,maxHp:bh,patMin:Math.min(80,VW*.1),patMax:Math.max(120,VW-180),face:1,
        isBoss:true,an:0,phase:1,shotT:65,name:bn[0],type:'boss',_svDrop:DROP});
      try{useBossAtlas(bi);}catch(e){}
      if(S.bn>1)_banner={text:'WAVE '+w,sub:bn[0],t:0,sv:1};     // in a crowd it would hide the fight
      if(S.bn>1||joins(w))try{sfx.roar();}catch(e){}
      return;
    }
    // From whichever side has fewer, and never right on top of the player.
    let left=enemies.filter(e=>e.x+16<VW/2).length*2<=enemies.length;
    if(Math.random()<.3)left=!left;
    if(P.x<110)left=false;else if(P.x>VW-140)left=true;
    const e={x:left?-46:VW+14,y:GY-58,w:32,h:58,vx:sp,hp,maxHp:hp,patMin:-70,patMax:VW+40,face:left?1:-1,atkCD:0,an:Math.random()*100,
      type,shotCD:type==='archer'?80:9999,isBoss:false,chaser:true,_in:true,_v:sp,_slow:14+Math.floor(Math.random()*20)};
    if(type==='shield')e._v=e.vx=sp*.8;
    if(type==='tengu'){
      e.w=34;e.h=40;e.hp=e.maxHp=Math.round(hp*.62);e.hoverY=hover();e.y=-50;e.x=left?VW*.12:VW*.88-34;e._in=false;
      e.patMin=20;e.patMax=Math.max(80,VW-54);e._v=e.vx=Math.max(1.3,sp*.85);e.diveT=80+Math.floor(Math.random()*80);e.diving=0;e.dvx=0;e.dvy=0;
    }
    if(Math.random()<R.elite(w)){_makeElite(e);e._v=e.vx;}
    // An archer leaps in and takes a free ledge as his perch.
    if(type==='archer'){
      const free=ledges.filter(l=>!l.isGround&&!enemies.some(o=>o.type==='archer'&&o._perch===l.y+l.x));
      if(free.length){
        const l=free[Math.floor(Math.random()*free.length)],tx=l.x+Math.max(2,(l.w-34)*(.2+Math.random()*.6)),ty=l.y-e.h;
        e.x=tx+16<VW/2?-46:VW+14;e.face=e.x<0?1:-1;e._perch=l.y+l.x;e._in=false;e.shotCD=110;
        const T=Math.round(34+Math.min(26,Math.abs(tx-e.x)/14));
        e.hop={w:0,t:0,T,vx:(tx-e.x)/T,vy:(ty-e.y-HOP_G*T*(T-1)/2)/T,tx,ty,lo:l.x+2,hi:l.x+l.w-34};
      }
    }
    enemies.push(e);
  }
  const DROP=26;

  // Sceneries, seasons and shields follow the stage number, so the wave number
  // stands in for it: a new painting every five waves, and boss wave 10 is the
  // Iron Oni's own stage. Never below 4, where the game still holds a new
  // player's hand.
  function begin(w){
    S.w=w;S.bs=bosses(w);S.bn=0;tell(null);
    const season=_season();lvl=Math.max(4,(w-1)%100+1);if(_season()!==season)initSakura();
    DIFF.sv={spd:R.speed(w),ss:0,eHp:R.hp(w),eHs:0,dmg:R.dmg(w),pSpd:R.arrow(w)};diff='sv';
    S.q=kinds(w);S.wait=isBoss(w)?50:28;S.gap=0;
    // Their pictures, a little ahead of time: the last one asked for is the first to come.
    for(let n=w+3;n>=w;n--)for(const bi of bosses(n).reverse())try{useBossAtlas(bi);_cutWant('blades');_cutWant('aizumi');_cutWant('boss'+bi);}catch(e){}
    _banner={text:'WAVE '+w,sub:S.bs.length?BOSSES[S.bs[0]][0]:w===1?'Stay alive.':S.was&&w===S.was+1?'Past this is a new best.':'',t:0,sv:1};
    if(isBoss(w))try{sfx.roar();}catch(e){}
    hud();
  }
  function cleared(){
    S.done=S.w;record(S);
    const boss=S.bs.length>0,h=Math.min(P.maxHp-P.hp,P.maxHp*(boss?R.bossHeal:R.heal));
    if(h>=1){P.hp+=h;addFloat(P.x+P.w/2,P.y-14,'+'+Math.round(h),'#4ade80');spawnP(P.x+P.w/2,P.y+P.h/2,'#4ade80',8);}
    if(boss)_updateBossBar(null);
    S.hp=P.hp;S.gap=60*R.rest;S.got=Math.round(h);try{sfx.lvl();}catch(e){}
    updateHUD();
  }
  // The count between waves: which one is next, the seconds, and the health you got back.
  function tell(sec){
    const el=$('svCount');if(!el)return;
    if(sec===null){el.style.display='none';el._s=null;return;}
    if(el._s===sec)return;
    el._s=sec;const bs=bosses(S.w+1);
    $('svcW').textContent='WAVE '+(S.w+1);$('svcB').textContent=bs.length?BOSSES[bs[0]][0]:'';
    $('svcN').textContent=sec;$('svcH').textContent=S.got>=1?'+'+S.got+' health':'';el.style.display='block';
    if(sec<=3)try{sfx.step();}catch(e){}
  }

  // ── Every game step ──
  // Game steps, not wall time: pausing, hit pauses and finishers stop it too.
  function tick(){
    if(_devGodMode)S.test=true;
    // A hit buys a moment's breath. In a stage enemies stand apart; here six
    // could land on the same instant.
    if(P.hp<S.hp-.01)P.inv=Math.max(P.inv,R.mercy);
    S.hp=P.hp;S.k=_stageKills;S.c=Math.max(S.c,combo);
    if(_banner&&_banner.sv&&_banner.t>=48&&_banner.t<75)_banner.t=75;       // shorter than the big story banners
    floats.forEach(f=>{if(/^TODOME! \+/.test(f.text))f.text='TODOME!';});   // no coins in here
    // Many fall in a short time: the oldest lying down turn to ash early.
    if(corpses.length>4){const now=performance.now();for(let i=0;i<corpses.length-4;i++){const c=corpses[i];if(!c.isBoss&&now-c.dieAt>CORPSE_MS)c.dieAt=Math.min(c.dieAt,now-CORPSE_MS-CORPSE_HOLD);}}

    let seen=false;const px=P.x+P.w/2;
    enemies.forEach(e=>{
      if(e.x+e.w>0&&e.x<VW)seen=true;
      if(e.isBoss){
        if(e._svDrop>0){const k=--e._svDrop/DROP;e.y=_groundY-e.h-(_groundY+40)*k*k;
          if(!e._svDrop){e.y=_groundY-e.h;shake(18);_slamFX(e.x+e.w/2);try{sfx.land(1);sfx.step();}catch(x){}}}
        return;
      }
      // A tengu keeps above you, on the top ledge too: from below he could never dive.
      if(e.type==='tengu'){if(P.gnd)e.hoverY=Math.max(30,Math.min(hover(),P.y-125));return;}
      if(e.hop||e.hp<=0)return;
      if(e._in){                                    // running in from the edge
        if(e.x>=4&&e.x<=VW-e.w-4){e._in=false;e.vx=e._v;}
        else{e.vx=Math.max(3,e._v*1.6);e.face=e.x<VW/2?1:-1;return;}
      }
      if(Math.abs(e.y+e.h-_groundY)<8){e.patMin=4;e.patMax=VW-e.w-4;}
      if(e._gb>0)return;
      if(e.vx!==e._v)e.vx=e._v;                     // a parried enemy walks again once he recovers
      if(e.reactT>45)e.reactT=20+Math.floor(Math.random()*25);
      // Swordsmen come for you. They need a moment to turn, so stepping past one works.
      if(e.type==='grunt'){
        const want=px>e.x+e.w/2?1:-1;
        if(want!==e.face&&Math.abs(px-e.x-e.w/2)>24){if((e._turn=(e._turn||0)+1)>=e._slow){e.face=want;e._turn=0;}}else e._turn=0;
      }
    });
    if(!seen&&comboT>0)comboT=Math.max(comboT,90);  // the chain waits while there is nobody to hit

    if(S.gap>0){if(--S.gap===0)begin(S.w+1);else tell(Math.ceil(S.gap/60));}
    else if(S.q.length){
      if(S.q[0]==='boss'&&bossUp())S.wait=70;                 // one at a time
      else if(--S.wait<=0&&enemies.length<room()){spawn(S.q.shift());S.wait=S.w<3?26:Math.max(9,20-S.w*.4);}
    }else if(!enemies.length)cleared();
    hud();
  }

  // ── On screen while fighting ──
  function hud(){
    const a=$('svW'),b=$('svN'),w=String(S.w),n=String(S.q.length+enemies.length);
    if(a&&a.textContent!==w)a.textContent=w;
    if(b&&b.textContent!==n)b.textContent=n;
  }

  // ── Start, fall, leave ──
  function start(from){
    if(gState==='playing'||_ctg.on)return;
    closeP('svP');lastPay=0;
    _ctg={on:true,n:0,k:'',bi:0,god:false,sv:1};
    _ctgSwap();
    // The challenge hands everyone the same gear. Survival is fought with your own.
    ({hpLvl,dmgLvl,sprLvl,dshLvl,pryLvl,techLv,techOn,isPrem,_hasSeason}=_ctgHold);
    S={w:0,done:0,k:0,c:0,q:[],gap:0,wait:0,bs:[],bn:0,got:0,hp:0,was:best().w,test:from>1,cut:Object.assign({},_bossCutSeen)};
    _resetRunUI();
    // As for the Daily Boss: no tutorial help inside a scored fight.
    _hintsSafe=false;_hintsOn=false;_hintCur=null;_hintTrainee=null;_hintFlashT=0;_slowT=0;_tutPending=false;
    try{_hintHide();}catch(e){}
    document.documentElement.classList.add('sv-on');
    $('menu').classList.remove('active');
    $('hud').style.display='block';$('pauseBtn').style.display='block';$('helpBtn').style.display='none';
    $('tc').style.display='flex';layoutTouchControls();
    _acquireWakeLock();
    // The same clean slate initLevel() gives a stage.
    enemies=[];particles=[];coinEs=[];projs=[];floats=[];_embers=[];
    slashes=[];blasts=[];bloodSplats=[];_hitBlood=[];splashes=[];corpses=[];_haz=[];_arrowFX=[];
    combo=0;comboT=0;maxCombo=0;_cutin=null;_kiFX=null;_flameF=0;_techReset();lvlCoins=0;_prevLvlCoins=0;lvlStartT=gt;_fightDmg=0;_stageCombo=0;_stageKills=0;
    _lastTodome=null;_todome=null;_fin=null;_inkFX=null;_atkBuf=0;_jmpBuf=0;_deathAt=0;_parry=0;levelMod=null;_inDailyBossRun=false;_lastRunDaily=false;
    tStop=0;_pStop=0;_hStop=0;_finishHold=0;
    rainDrops=[];rainIntensity=0;_updateBossBar(null);
    lvl=4;initSakura();field();VW_was=VW;
    P.maxHp=100+(hpLvl-1)*20;P.hp=P.maxHp;P.focus=isPrem?P.maxFocus*.3:0;
    P.x=VW/2-P.w/2;P.y=_groundY-P.h;P.vx=0;P.vy=0;P.jumps=2;P.gnd=true;P.face=1;P.dash=false;P.dashCD=0;
    P.parry=false;P.parryT=0;P.parryCD=0;P.punishT=0;P.inv=30;P.trail=[];P.comboStep=0;P.comboWindow=0;P.atk=false;P.atkT=0;
    S.hp=P.hp;gState='playing';
    begin(from>1?Math.floor(from):1);
    updateHUD();
  }
  function fell(){
    const r=_ctg;S.k=_stageKills;record(S);tell(null);
    P.hp=0;gState='gameover';sfx.die();_buzz(220);P.comboStep=0;P.comboWindow=0;P.punishT=0;P.atk=false;P.parry=false;_banner=null;
    _deathAt=performance.now();updateHUD();
    const s=S;
    setTimeout(()=>{
      if(_ctg!==r||!r.on)return;
      goMenu();_deathAt=0;                        // goMenu puts the save back and pays
      openSurvival({done:s.done,k:s.k,c:s.c,best:!s.test&&s.done>s.was,test:s.test,coins:lastPay});lastPay=0;
    },DEATH_MS+140);
  }
  function leave(gone){
    const s=S;tell(null);S=null;record(s);
    ctgOut(false);
    delete DIFF.sv;for(const k in _bossCutSeen)delete _bossCutSeen[k];Object.assign(_bossCutSeen,s.cut);
    _banner=null;_inkFX=null;P.inv=0;_updateBossBar(null);
    document.documentElement.classList.remove('sv-on');updateHUD();
    // Account data that lands in the middle of a run replaces the save next,
    // so the coins wait for the next visit instead of being overwritten.
    if(gone){goMenu();notif('Your account finished loading, so that run was stopped. Fight again when ready.');return;}
    lastPay=pay();
    if(lastPay&&gState!=='gameover')notif('+'+lastPay+' coins for new waves');
  }

  // ── The four calls the game makes to a challenge, and what else must know ──
  const ctgTick=_ctgTick,ctgWin=_ctgWin,ctgLose=_ctgLose,ctgOut=_ctgOut;
  _ctgTick=function(){if(S)tick();else ctgTick();};
  _ctgWin=function(){if(!S)return ctgWin();if(P.hp<=0)fell();};   // the field is empty: between waves
  _ctgLose=function(){if(S)fell();else ctgLose();};
  _ctgOut=function(gone){if(S)leave(gone);else ctgOut(gone);};
  const drop=dropCoins;
  dropCoins=function(e){if(!S)return drop(e);_stageKills++;if(!e.isBoss){try{sfx.kill(e.type);}catch(x){}_buzz(18);}};
  const clip=_clipStart;_clipStart=function(){if(!S)clip();};     // recording the finisher costs frames, and there is no share button here
  const flow=reflowToViewport,build=rebuildForViewport;
  reflowToViewport=function(){if(S)refield();else flow();};
  rebuildForViewport=function(){if(S)refield();else build();};
  // The Dojo is shut during a run, whichever way it is opened.
  const no=()=>{notif('The Dojo is closed during a survival run.');};
  const bu=buyUpg,bt=buyTech,bp=buyPotion;
  buyUpg=window.buyUpg=t=>S?no():bu(t);buyTech=window.buyTech=k=>S?no():bt(k);buyPotion=window.buyPotion=()=>S?no():bp();

  // ── The panel ──
  function openSurvival(res){
    const paid=pay()+((res&&res.coins)||0),b=best(),q=$('svRes');
    q.style.display=res?'':'none';
    if(res){
      q.innerHTML=[[res.done,'Waves survived'],[res.k,'Kills'],['×'+res.c,'Best combo']].map(x=>'<div class="lc-tile"><div class="lc-v">'+x[0]+'</div><div class="lc-l">'+x[1]+'</div></div>').join('');
    }
    const n=$('svNew');n.textContent=res&&res.test?'This one does not count.':res&&res.best?'New best!':'';n.style.display=n.textContent?'':'none';
    const c=$('svCoins');c.textContent=paid?'+'+paid+' coins for new waves':'';c.style.display=paid?'':'none';
    $('svInfo').style.display=res?'none':'';
    $('svFight').textContent=res?'Try again':'Fight';
    $('svBest').textContent=b.w||b.k?'Your best: '+b.w+(b.w===1?' wave':' waves')+' · '+b.k+' kills · ×'+b.c+' combo':'';
    openP('svP');
  }
  function go(){
    // Somebody brand new sees the buttons first; the fight starts when they close them.
    let seen=true;try{seen=_ctgHowSeen()||_ctgHowMem||!_isFirstTimer();}catch(e){}
    if(seen)start();else{how();_goAfterHow=true;}
  }
  function how(){openHow();$('ctgHowP').classList.add('sv');}
  const openHow=openCtgHow,howDone=ctgHowDone;
  openCtgHow=window.openCtgHow=run=>{$('ctgHowP').classList.remove('sv');openHow(run);};
  ctgHowDone=window.ctgHowDone=()=>{const g=_goAfterHow;_goAfterHow=false;howDone();if(g)start();};
  window.openSurvival=openSurvival;window.svGo=go;window.svHow=how;window.svStart=start;
  window._sv=()=>S;                               // for the tests

  const css=document.createElement('style');
  css.textContent=`#svStage{display:none}.sv-on #svStage{display:block}.sv-on .stage-line:not(#svStage),.sv-on #pauseDojo{display:none!important}
#svStage{color:#f0dcae;font-size:13px;letter-spacing:.12em;text-shadow:0 1px 3px #000,0 0 2px #000;white-space:nowrap}#svStage b{font:700 17px/1 Cinzel,Georgia,serif;letter-spacing:0;color:#ffd257;font-variant-numeric:tabular-nums}
#svCount{display:none;position:absolute;left:0;right:0;top:26vh;text-align:center;pointer-events:none;color:#f0dcae;font:700 19px/1.25 Cinzel,Georgia,serif;text-shadow:0 2px 5px #000,0 0 3px #000}
#svcB{display:block;color:#ff9a86}#svcB:empty{display:none}#svcN{display:block;font-size:64px;line-height:1.05;color:#ffd257;font-variant-numeric:tabular-nums}#svcH{color:#6ee79a;font-size:22px}
#menu .menu-btns #svBtn .mi{background-image:url(bg/menu-icons2.webp)}
#svRes{display:flex;gap:6px;margin:0 0 10px}#svRes .lc-tile{flex:1 1 0;min-width:0}
#svNew{margin:0 0 8px;font:700 20px/1.2 Cinzel,Georgia,serif;color:#ffd257;text-align:center}
#svCoins,#svBest{font-size:14px;line-height:1.4;color:#ffd777;text-align:center;margin:0 0 10px}#svBest{margin:2px 0 6px;color:#e6d6b4}#svBest:empty{display:none}
#svP .panel{text-align:center}#ctgHowP.sv .panel>p{display:none}
.uiart #menu.sv-tight .menu-btns #signInBtn{grid-column:span 1;flex-direction:column;gap:0;padding:1px!important;font-size:12px!important;line-height:1.03;white-space:normal!important;overflow-wrap:anywhere}.uiart #menu.sv-tight .menu-btns #signInBtn .mi{width:17px;height:17px}
@media (orientation:landscape) and (max-height:520px){#svP .panel{max-width:min(560px,calc(100vw - 20px))}#svP .sv-two{display:flex;gap:8px}#svP .sv-two .rbtn{flex:1 1 0}#svCount{top:19vh}#svcN{font-size:52px}}`;
  document.head.append(css);

  const line=document.createElement('div');line.className='stage-line';line.id='svStage';
  line.innerHTML='<span>WAVE</span> <b id="svW">1</b> &nbsp;·&nbsp; <span>FOES</span> <b id="svN">0</b>';
  document.querySelector('#hud .stage-line').after(line);

  const cnt=document.createElement('div');cnt.id='svCount';
  cnt.innerHTML='<span id="svcW"></span><span id="svcB"></span><span id="svcN"></span><span id="svcH"></span>';
  $('hud').append(cnt);

  const btn=document.createElement('button');btn.className='mbtn';btn.id='svBtn';btn.style.pointerEvents='auto';
  btn.innerHTML='<span class="mi" style="--i:2;--r:0"></span>Survival';btn.onclick=()=>openSurvival();
  $('ctgBtn').before(btn);

  // One more button must not cost the menu a row. When the last one would stand
  // alone, Sign In gives up its double width.
  const box=btn.closest('.menu-btns'),M=$('menu');
  const fit=()=>{
    const on=[...box.querySelectorAll('.mbtn')].filter(b=>b.style.display!=='none'&&!(M.classList.contains('newbie')&&b.closest('.mbtn-later')));
    const si=on.includes($('signInBtn')),t=si&&(on.length+1)%3===1;
    if(M.classList.contains('sv-tight')!==t)M.classList.toggle('sv-tight',t);
  };
  new MutationObserver(fit).observe(box,{subtree:true,attributes:true,attributeFilter:['style']});
  new MutationObserver(fit).observe(M,{attributes:true,attributeFilter:['class']});fit();

  const ov=document.createElement('div');ov.className='ov';ov.id='svP';
  ov.innerHTML=`<div class="ov-bg"></div><div class="panel ctg">
    <button class="pclose" onclick="closeP('svP')" aria-label="Close">×</button>
    <h2>Survival</h2>
    <div id="svNew" role="status" style="display:none"></div>
    <div id="svRes" class="lc-tiles" style="display:none"></div>
    <div id="svCoins" style="display:none"></div>
    <p id="svInfo">Two enemies. Then four, then eight. They never stop coming. How many waves can you last?</p>
    <div class="sv-two"><button class="rbtn pri" id="svFight" onclick="svGo()">Fight</button>
    <button class="rbtn sec" onclick="svHow()">How to Play</button></div>
    <div id="svBest"></div>
  </div>`;
  $('ctgHowP').before(ov);
  // goMenu() closes the panels it knows by name; ours is added to that here.
  const menu=goMenu;goMenu=window.goMenu=function(){$('svP').classList.remove('active');return menu();};
})();

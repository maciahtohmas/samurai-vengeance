// usage: node rec.js <repo> <outdir> <stage> <frames>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const [root,out,STAGE,NF]=[process.argv[2],process.argv[3],+process.argv[4],+process.argv[5]];
fs.mkdirSync(out,{recursive:true});
const ct=f=>({'.html':'text/html','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.mp4':'video/mp4','.webm':'video/webm','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream');
// TALL=1 films the whole upright phone screen (405x720) instead of a moving crop, so big titles fit. SEED fixes the randomness.
const TALL=!!process.env.TALL,VW0=TALL?405:960,VH0=TALL?720:560;
const CW=TALL?405:+(process.env.CW||200),CH=Math.round(CW*16/9),SC=1920/CH*(+(process.env.SHARP||1));
const PORT=8700+Math.floor(Math.random()*200);
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith('/api/')){r.writeHead(204);r.end();return;}let f=path.join(root,u);if(u==='/')f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':ct(f)});r.end(d);});}).listen(PORT);
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:VW0,height:VH0},deviceScaleFactor:SC});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:\/\/(?!localhost|fonts\.googleapis\.com|fonts\.gstatic\.com)/,r=>r.abort());
// With AUDIO, keep the game silent until the recorder swaps in its own
// audio context; otherwise the title-screen music grabs a real one first.
// OLD: an older build lacks some names the recorder reads; give them defaults.
if(process.env.OLD)await p.addInitScript(`window._kiFX=null;window._cutin=null;window._flameF=0;`);
if(process.env.AUDIO)await p.addInitScript(`localStorage.setItem('sv5_cfg',JSON.stringify({music:false,sfx:false}));`);
await p.addInitScript(`window._seed=${+(process.env.SEED||0)};window._bossAt='${process.env.BOSSAT||110}';window._mode='${process.env.MODE||'flame'}';localStorage.setItem('sv5_gdpr','declined');localStorage.setItem('sv5_todome_seen','1');localStorage.setItem('sv5_tut_done','1');localStorage.setItem('sv5_news_2026_12','1');localStorage.setItem('sv5_news_2026_12b','1');`);
await p.goto(`http://localhost:${PORT}/`);await p.waitForTimeout(2500);
if(process.env.AUDIO)await p.evaluate((DUR)=>{
  const SR=44100,oc=new OfflineAudioContext(2,Math.ceil(SR*DUR),SR);window._at=0;
  Object.defineProperty(oc,'currentTime',{get:()=>window._at});
  Object.defineProperty(oc,'state',{get:()=>'running'});oc.resume=()=>Promise.resolve();oc.suspend=()=>Promise.resolve();
  // A source started "now" must start at the virtual now, not at 0.
  const os=AudioScheduledSourceNode.prototype.start;
  AudioScheduledSourceNode.prototype.start=function(w,...r){return os.call(this,Math.max(w||0,window._at),...r);};
  window._oc=oc;CFG.sfx=true;CFG.music=true;CFG.vol=Math.max(CFG.vol||70,70);
  AC=oc;SFXG=oc.createGain();SFXG.gain.value=CFG.vol/100;SFXG.connect(oc.destination);
  try{Object.keys(ZZ).forEach(k=>{try{_zzBuild(oc,k);}catch(e){}});}catch(e){}
},(NF/30)+3);
await p.evaluate((L)=>{try{enterGame('tap');}catch(e){}
  highestLvl=Math.max(highestLvl||1,L);try{_tutMarkDone();}catch(e){}
  startGame('normal',L);_hintsOn=false;_hintsSafe=false;
  if(window._mode!=='boss')try{dismissBoss();}catch(e){}
  _devGodMode=true;flameOwned=true;window.notif=()=>{};P.focus=Math.round(P.maxFocus*.6);
  {const b=performance.now();window._vt=b;performance.now=()=>window._vt;}
  DPR=window.devicePixelRatio;[[bgC,bx],[gc,gx],[fgC,fx]].forEach(([c,ctx])=>{c.width=Math.round(innerWidth*DPR);c.height=Math.round(innerHeight*DPR);ctx.setTransform(DPR*WZ,0,0,DPR*WZ,0,0);});
  try{closeP('newsP');}catch(e){}document.getElementById('newsP')&&document.getElementById('newsP').classList.remove('active');
  if(window._seed){let r=window._seed;Math.random=()=>(r=r*16807%2147483647)/2147483647;}
  window.loop=function(){};   // stop the RAF loop; we step by hand
  for(const id of ['tc','pauseBtn','helpBtn','hintPill']){const el=document.getElementById(id);if(el)el.style.display='none';}
  document.querySelectorAll('.notif,#notif').forEach(n=>n.style.display='none');
},STAGE);
await p.waitForTimeout(400);
await p.addStyleTag({content:'#tc,#pauseBtn,#helpBtn,#hintPill,#notifs,.notif,#notif,#hud{display:none!important}'});
let camX=null,camY=null,endAt=0;
for(let i=0;i<NF;i++){
  const st=await p.evaluate((i)=>{
    const M=window._mode;
    if(M==='flame'&&i===10&&_flameF<=0)doSpc();
    if(M==='ki'&&!window._kiDone&&i>=24&&gState==='playing'&&!_todome){P.focus=P.maxFocus;doSpc();window._kiDone=i;}
    if(M==='flame'&&P.focus>P.maxFocus*.8)P.focus=P.maxFocus*.5;
    try{if(gState==='bossintro'&&(M!=='boss'||i>48))dismissBoss();}catch(e){}
    // boss: a short real fight, then drop it near the finisher threshold
    if(M==='boss'&&!window._bossSet&&i>=(+window._bossAt||110)){const bb=enemies.find(e=>e.isBoss&&e.hp>0);if(bb){bb.hp=Math.max(1,Math.floor(bb.maxHp*.07));window._bossSet=1;}}
    // boss: clear the minions out of shot so the duel reads
    if(M==='boss'&&i===49)enemies.forEach(e=>{if(!e.isBoss)e.hp=0;});
    const NS=(window._mode==='slow'||(_kiFX&&window._mode==='ki'))?1:2;for(let s=0;s<NS;s++){window._at=(i+s/NS)/30; // 30fps output, game runs 60 steps/s
      const live=enemies.filter(e=>e.hp>0);
      keys.ArrowLeft=keys.ArrowRight=false;
      // duel: a boss swings, the parry lands on the blade, then the punish
      if(M==='duel'){const e=enemies.find(q=>q.isBoss);if(e&&gState==='playing'){
        if(!window._duel){window._duel=1;enemies=[e];projs=[];e._roared=1;e._roarT=0;e.sw=0;e.swCD=16;e.maxHp=e.hp=1e5;e.vx=e._walk=0;e.x=VW*.60-e.w/2+30;e.face=-1;P.x=e.x+e.w/2-128-P.w/2;P.y=_groundY-P.h;P.vx=P.vy=0;P.face=1;P.gnd=true;P.punishT=0;}
        e.sigT=9999;if(!(e.shotT>40))e.shotT=60;
        if(e.sw&&!e.stun&&!window._parried&&e.swT===(e.phase===2?26:36)+1){doParry();window._parried=i;}
        else if(window._parried&&i-window._parried>10){const dx=e.x+e.w/2-P.x-P.w/2;if(dx>74)keys.ArrowRight=true;else doAtk();}}}
      else if(_todome){const T=_todome;if(T.ready<=0&&T.a%14===0){const k=T.seq[T.idx];if(k==='atk')doAtk();else if(k==='parry')doParry();else doJump();}}
      else if(!_fin&&live.length&&gState==='playing'){
        const px=P.x+P.w/2;let t=live[0],bd=1e9;for(const e of live){const d=Math.abs(e.x+e.w/2-px)+Math.abs(e.y-P.y)*.5;if(d<bd){bd=d;t=e;}}
        const dx=t.x+t.w/2-px,dy=(t.y+t.h)-(P.y+P.h);
        if(Math.abs(dx)>58){keys[dx>0?'ArrowRight':'ArrowLeft']=true;}else P.face=dx>0?1:-1;
        if(dy<-60&&P.onG!==false&&Math.random()<.08)doJump();
        const PR=M==='parry'?.0:.35;
        if(M==='parry'&&_threatNear()&&Math.random()<.2)doParry();
        if(Math.abs(dx)<80&&Math.abs(dy)<70&&Math.random()<(M==='parry'?.12:PR))doAtk();
        if(_threatNear()&&Math.random()<.06)doParry();
        if(Math.abs(dx)>260&&Math.random()<.02)doDash();
      }
      update();window._vt+=1000/60;
    }
    window._at=(i+1)/30;try{_musicTick();}catch(e){}
    try{drawBG();drawGame();drawFG();try{_drawFight();}catch(e){}if(_kiFX)_drawKiFX(fgC.getContext("2d"),VW,VH);if(_cutin)_drawCutin(fgC.getContext("2d"),VW,VH);}catch(e){}
    let fx=null,fy=null;if(_fin&&_fin.e){const E=_fin.e;fx=((E.x+E.w/2+P.x+P.w/2)/2)*WZ;fy=(E.y+E.h*.5)*WZ;}else if(_todome&&_todome.e){const E=_todome.e;fx=((E.x+E.w/2+P.x+P.w/2)/2)*WZ;fy=(E.y+E.h*.5)*WZ;}
    return {kf:!!_kiFX,ki:window._kiDone||0,fl:_flameF,fx,fy,x:(P.x+P.w/2)*WZ,y:(P.y+P.h*0.6)*WZ,g:gState,n:enemies.filter(e=>e.hp>0).length,td:!!_todome};
  },i);
  const W=CW,H=CH;const sx=st.fx!==null?st.fx:(st.kf?(st.x+480)/2:st.x),sy=st.fx!==null?st.fy+H*0.05:st.y-H*0.08;let [sx2,sy2]=[sx,sy];if(!isFinite(sx2)||!isFinite(sy2)){sx2=st.x;sy2=st.y-H*0.08;}if(!isFinite(sx2)){sx2=480;sy2=280;}
  let tx=Math.max(W/2,Math.min(VW0-W/2,sx2)),ty=Math.max(H/2,Math.min(VH0-H/2,sy2));
  if(camX===null){camX=tx;camY=ty;}else{const kk=st.fx!==null?.3:.12;camX+=(tx-camX)*kk;camY+=(ty-camY)*kk;}
  await p.screenshot({path:`${out}/f${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:92,clip:{x:camX-W/2,y:camY-H/2,width:W,height:H}});
  if(st.g==='lvlcmp'){endAt=endAt||i+25;} if(endAt&&i>=endAt)break;
  if(i%60===0)console.log(i,JSON.stringify(st));
}
if(process.env.AUDIO){
  const tail=+(process.env.TAIL||2.5);
  for(let k=0;k<tail*30;k++){await p.evaluate(()=>{window._at+=1/30;try{_musicTick();}catch(e){}});await p.waitForTimeout(30);}
  const b64=await p.evaluate(async()=>{const buf=await window._oc.startRendering();const n=Math.floor(window._at*buf.sampleRate),ch=[buf.getChannelData(0),buf.getChannelData(1)];
    const dv=new DataView(new ArrayBuffer(44+n*4));const w=(o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i));};
    w(0,'RIFF');dv.setUint32(4,36+n*4,true);w(8,'WAVEfmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,2,true);dv.setUint32(24,buf.sampleRate,true);dv.setUint32(28,buf.sampleRate*4,true);dv.setUint16(32,4,true);dv.setUint16(34,16,true);w(36,'data');dv.setUint32(40,n*4,true);
    for(let i=0;i<n;i++)for(let c=0;c<2;c++)dv.setInt16(44+i*4+c*2,Math.max(-1,Math.min(1,ch[c][i]))*32767,true);
    let s='';const u=new Uint8Array(dv.buffer);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);});
  fs.writeFileSync(out+'/audio.wav',Buffer.from(b64,'base64'));console.log('audio',(b64.length*3/4/176400).toFixed(2),'s');
}
console.log('errs',errs.slice(0,3));await b.close();process.exit(0);})();

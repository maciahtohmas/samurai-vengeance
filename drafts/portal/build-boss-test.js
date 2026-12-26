// A private playtest page that opens on a list of the ten bosses. Built from the
// Pogl build, so it has no sign-in, payments or stats. Upgrades are set to what
// a player would normally own by that stage.
//   node drafts/portal/build-boss-test.js <output folder>
const fs=require('fs'),path=require('path'),cp=require('child_process');
const out=path.resolve(process.argv[2]);cp.execFileSync('node',[__dirname+'/build-pogl.js',out],{stdio:'inherit'});
let s=fs.readFileSync(out+'/index.html','utf8');
s=s.replace(/<title>[\s\S]*?<\/title>/,'<title>Boss fight test</title><meta name="claude:search" content="A playable test of a side-view samurai action game that opens on a list of ten bosses. Pick a special move and a boss, fight with touch or keyboard controls, and switch at any time. Every win ends with a different finisher. Dark, red and gold.">');
s=s.replace('</head>',`<script>window.pogl={save:async()=>{},load:async()=>({version:1,data:{sv5:JSON.stringify({highestLvl:100,coins:0}),sv5_tut:'1',sv5_stats:JSON.stringify({kills:50,gamesPlayed:9,deathsByStage:{}})}}),performance:{registerSurface(){},reportPlayable(){}},shell:{invite(){}}};</script>
<style>#bt{position:fixed;inset:0;z-index:100000;background:#0d0708;color:#f6e7c3;overflow:auto;padding:18px max(16px,env(safe-area-inset-right)) 18px max(16px,env(safe-area-inset-left));font:16px/1.4 Georgia,serif}
#bt[hidden]{display:none}#bt h1{font:700 26px Cinzel,Georgia,serif;margin:0 0 4px}#bt p{margin:0 0 14px;color:#d8c39a}
#bt .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
#bt .g button{min-height:58px;text-align:left;padding:8px 12px;background:#2a0f10;color:#f6e7c3;border:1px solid #7f1d1d;border-radius:6px;font:700 15px Georgia,serif;cursor:pointer}
#bt .g small{display:block;font-weight:400;font-size:13px;color:#fbbf24}
#bt label{display:flex;gap:10px;align-items:center;min-height:44px;margin-top:10px}#bt input{width:22px;height:22px}
#btB{position:fixed;right:14px;top:56px;z-index:99999;min-height:36px;padding:0 14px;background:rgba(0,0,0,.7);color:#fbbf24;border:1px solid #7f1d1d;border-radius:6px;font:14px Georgia,serif}</style></head>`);
s=s.replace("try{enterGame('tap');}catch(e){console.warn(e);}",`try{enterGame('tap');}catch(e){console.warn(e);}
  {const box=document.createElement('div');box.id='bt';
  box.innerHTML='<h1>Pick a boss</h1><p>Each one has a new move with a warning before it.</p><div class="g"></div><label><input type="checkbox" id="btG"> I cannot die (just let me watch the moves)</label><label><input type="checkbox" id="btW"> Weak bosses (get to the finisher fast)</label><p id="btTl" style="margin:12px 0 6px">Special move (all at rank 3)</p><div class="g" id="btT"></div>';
  const g=box.querySelector('.g'),back=document.createElement('button');back.id='btB';back.textContent='Bosses';back.hidden=true;
  back.onclick=()=>{try{goMenu();}catch(e){}back.hidden=true;box.hidden=false;};
  box.querySelector('p').textContent='The finisher changes every time you beat one.';
  const tw=box.querySelector('#btT'),pick=k=>{techLv={flame:3,wind:3,shadow:3};techOn=k;[...tw.children].forEach(x=>{const on=x.dataset.k===k;x.setAttribute('aria-pressed',on);x.style.background=on?'#7f1d1d':'';x.style.borderColor=on?'#fbbf24':'';});};
  TECH_IDS.forEach(k=>{const x=document.createElement('button');x.dataset.k=k;x.textContent=TECH[k].name;const t=document.createElement('small');t.textContent=TECH[k].ki+' Ki';x.append(t);x.onclick=()=>pick(k);tw.append(x);});pick('wind');
  g.before(box.querySelector('#btTl'),tw);const h=document.createElement('p');h.textContent='Boss';h.style.margin='14px 0 6px';g.before(h);
  BOSSES.forEach((b,i)=>{const n=(i+1)*10,x=document.createElement('button');x.textContent=b[0];const t=document.createElement('small');
    t.textContent='Stage '+n+' · '+(SIGS[i]?SIGS[i].n.toLowerCase().replace(/\\b\\w/g,c=>c.toUpperCase()):'All nine moves');x.append(t);
    x.onclick=()=>{hpLvl=dmgLvl=Math.min(UPG_MAX,1+Math.floor(n/14));sprLvl=dshLvl=pryLvl=Math.min(UPG_MAX,1+Math.floor(n/25));highestLvl=100;_devGodMode=document.getElementById('btG').checked;
      box.hidden=true;back.hidden=false;startGame('normal',n);setTimeout(()=>{try{dismissBoss();}catch(e){}P.focus=60;if(document.getElementById('btW').checked)enemies.filter(e=>e.isBoss).forEach(e=>{e.hp=Math.ceil(e.maxHp*.12);});updateHUD();},300);};
    g.append(x);});
  document.body.append(box,back);}`);
fs.writeFileSync(out+'/index.html',s);

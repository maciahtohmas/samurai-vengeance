// A private page to try the CTG weekly challenge. Built from the Pogl build, so
// it has no sign-in, payments or stats and cannot reach the live leaderboard.
//   node drafts/portal/build-ctg-test.js <output folder>
const fs=require('fs'),path=require('path'),cp=require('child_process');
const out=path.resolve(process.argv[2]);cp.execFileSync('node',[__dirname+'/build-pogl.js',out],{stdio:'inherit'});
let s=fs.readFileSync(out+'/index.html','utf8');
const rep=(a,b)=>{if(!s.includes(a))throw new Error('not found: '+a);s=s.replace(a,()=>b);};
s=s.replace(/<title>[\s\S]*?<\/title>/,'<title>Weekly challenge test</title><meta name="claude:search" content="A playable test of a weekly boss challenge in a side-view samurai action game. Everyone fights the same boss with the same gear and tries to win in the fastest time. Dark, red and gold.">');
rep('</head>',`<script>window.pogl={save:async d=>{try{localStorage.setItem('ctgtest',JSON.stringify(d));}catch(e){}},load:async()=>{let d=null;try{d=JSON.parse(localStorage.getItem('ctgtest'));}catch(e){}
  d=d||{version:1,data:{sv5:JSON.stringify({highestLvl:12,coins:150}),sv5_tut:'1'}};d.data.sv5_crew='ctg';return d;},performance:{registerSurface(){},reportPlayable(){}},shell:{invite(){}}};</script></head>`);
rep("try{enterGame('tap');}catch(e){console.warn(e);}","try{enterGame('tap');openCtg('');}catch(e){console.warn(e);}");
rep('The CTG board shows here when you are signed in.','Test page: the shared board is off here. Your own best time is kept on this device.');
fs.writeFileSync(out+'/index.html',s);

// Turns index.html into a build for Pogl: no sign-in, no purchases, no ads, no
// calls to other sites, no screen recording, and progress kept by pogl.save.
// It never touches the live site's files.
//   node drafts/portal/build-pogl.js <output folder>
const fs=require('fs'),path=require('path');
const repo=path.resolve(__dirname,'../..'),out=path.resolve(process.argv[2]||'');
if(!process.argv[2]||out.startsWith(repo)){console.error('Give an output folder outside the repo.');process.exit(1);}
let s=fs.readFileSync(repo+'/index.html','utf8');
const cut=(re,label,min=1)=>{const n=(s.match(re)||[]).length;if(n<min)throw new Error('build: "'+label+'" not found, the page changed');s=s.replace(re,'');};
const rep=(a,b)=>{if(!s.includes(a))throw new Error('build: not found: '+a.slice(0,70));s=s.split(a).join(b);};

// Head: nothing from other sites, nothing about samuraivengeance.com's own SEO or ads.
cut(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g,'structured data');
cut(/<script src="https:\/\/www\.gstatic\.com[^>]*><\/script>\s*/g,'firebase');
cut(/<link[^>]*(fonts\.g|rel="canonical"|rel="manifest"|rel="icon"|apple-touch-icon)[^>]*>\s*/g,'links');
cut(/<meta[^>]*(google-adsense|og:|twitter:|google-site)[^>]*>\s*/g,'meta',0);
s=s.replace(/t\.src='https:\/\/pagead2[^']*';/,'return;');
s=s.replace(/<html([^>]*)>/,'<html$1 data-pogl-room="auto">');
const face=(f,w,file)=>`@font-face{font-family:'${f}';font-weight:${w};font-display:swap;src:url(fonts/${file}.woff2) format('woff2')}`;
const fonts=[['Cinzel',400,'cinzel-latin-400-normal'],['Cinzel',700,'cinzel-latin-700-normal'],['Cinzel',900,'cinzel-latin-900-normal'],['Cinzel Decorative','700 900','cinzel-decorative-latin-700-normal'],['Kaushan Script',400,'kaushan-script-latin-400-normal']];

// Survival is one extra script, not part of this build yet.
cut(/<!-- Survival mode\.[\s\S]*?<script src="\/survival\.js"><\/script>\s*/g,'survival',0);

// Screen recording (the "share your finisher" clip) is refused by Pogl.
s=s.replace(/function _clipMime\(\)\{[\s\S]*?\n\}/,"function _clipMime(){return '';}");
s=s.replace(/function _clipStart\(\)\{[\s\S]*?\n\}/,'function _clipStart(){}');
s=s.replace(/\bconsole\.error\b/g,'console.warn');
s=s.replace(/MediaRecorder|captureStream/g,'_none');

// Sign-in and cloud save: the setup function becomes a plain "no", keys removed.
const fb=/async function initFB\(\)\{[\s\S]*?\n\}/;if(!fb.test(s))throw new Error('build: initFB not found');
s=s.replace(fb,'async function initFB(){return false;}');
s=s.replace(/(FIREBASE_CONFIG\s*=\s*)\{[\s\S]*?\}/,'$1{}');

rep('  loadData();loadST();loadCFG();loadDaily();','  loadData();loadST();loadCFG();loadDaily();setTimeout(()=>{window.__saveRead=1;},0);');

// Links to pages that are not in this build.
s=s.replace(/<a [^>]*href="\/[a-z-]*"[^>]*>([\s\S]*?)<\/a>/g,'');
s=s.replace(/(["'(])\/(bg|comic-art|lang)\//g,'$1$2/');
s=s.replace('or get Premium','');
s=s.replace(/(["'])\/?bg\/attract[\w-]*\.(?:webm|mp4|jpg)(?:#[^"']*)?\1/g,'$1$1');   // splash and menu videos

// Saves. The game's storage calls go to a private store that is filled from
// pogl.load() before the game starts. The browser's own localStorage is left
// alone, because Pogl's code uses it.
s=s.replace(/(window\.)?\blocalStorage\b/g,'__store');
const boot=`<script>
const CRAZYGAMES_BUILD=true,POGL_BUILD=true;   // the first switches on every existing portal guard
(function(){
  const mem=Object.create(null);let ready=false,t=0;
  const push=()=>{if(!ready)return;clearTimeout(t);t=setTimeout(flush,800);};
  const flush=()=>{try{const p=window.pogl&&pogl.save&&pogl.save({version:1,data:Object.assign({},mem)});if(p&&p.catch)p.catch(()=>{});}catch(e){}};
  const store={getItem:k=>k in mem?mem[k]:null,setItem(k,v){v=String(v);if(mem[k]===v)return;mem[k]=v;push();},removeItem(k){delete mem[k];push();},clear(){for(const k in mem)delete mem[k];push();},key:i=>Object.keys(mem)[i]||null,get length(){return Object.keys(mem).length;}};
  window.__store=store;
  addEventListener('pagehide',()=>{if(ready)flush();});
  const f=window.fetch;window.fetch=function(u,o){return /^\\/api\\//.test(String(u))?Promise.resolve(new Response('null',{status:404})):f.call(this,u,o);};
  try{navigator.sendBeacon=()=>true;}catch(e){}
  window.__poglBoot=async function(){
    // If the saved data cannot be read, play on but never save: a fresh start
    // must not overwrite somebody's real progress.
    let d=null,canSave=false;
    try{
      for(let i=0;i<50&&!(window.pogl&&pogl.load);i++)await new Promise(r=>setTimeout(r,100));
      d=await Promise.race([pogl.load(),new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),10000))]);canSave=true;
    }catch(e){console.warn('Pogl save not available, playing without it:',e&&e.message);}
    if(d&&d.data)Object.assign(mem,d.data);
    mem.sv5_gdpr='declined';mem.sv5_news_2026_12='1';mem.sv5_news_2026_12b='1';
    ready=canSave;
    const late=[],real=window.addEventListener;
    const loaded=document.readyState==='complete';
    if(loaded)window.addEventListener=function(n,fn,o){if(n==='load'){late.push(fn);return;}return real.call(window,n,fn,o);};
    document.querySelectorAll('script[type="game/js"]').forEach(x=>{const e=document.createElement('script');e.textContent=x.textContent;document.body.appendChild(e);});
    window.addEventListener=real;late.forEach(fn=>{try{fn(new Event('load'));}catch(e){}});
  };
})();
</script>
`;
const tail=`<script type="game/js">
// Pogl: straight into play, no splash. Shop, sign-in and share controls go.
(function(){
  const HIDE=/openSignIn|premP|seasonP|openStarter|copyRef|buyPrem|buySeason|buyStarter|exportData|otif|feedbackP|openComics|openProfile|lbP|openLB|a2hs|shareClip|showLegal|doSignOut|deleteAcc/;
  document.querySelectorAll('[onclick]').forEach(e=>{if(!HIDE.test(e.getAttribute('onclick')))return;
    const row=e.closest('.srow,.set-row,.setting');(row||e).style.setProperty('display','none','important');});
  document.querySelectorAll('.mbtn-later,.mg-util').forEach(e=>{if(!/settingsP/.test(e.innerHTML))e.style.display='none';});
  document.querySelectorAll('.set-row').forEach(r=>{if(/Daily Notifications|Feedback/.test(r.textContent))r.style.display='none';});
  document.querySelectorAll('#settingsP div').forEach(d=>{if(/^\\s*Data stored securely/.test(d.textContent))d.style.display='none';});
  const c=document.getElementById('gc')||document.querySelector('canvas');
  try{pogl.performance.registerSurface(c,{kind:'2d',primary:true});}catch(e){}
  window.shareScore=()=>{try{pogl.shell.invite();}catch(e){}};
  // Wait for the game to read its save first, or a returning player looks new.
  let n=0;(function go(){if(!window.__saveRead&&n++<200)return setTimeout(go,25);
    try{enterGame('tap');}catch(e){console.warn(e);}
  requestAnimationFrame(()=>requestAnimationFrame(()=>{try{pogl.performance.reportPlayable();}catch(e){}}));
  })();
})();
</script>
<script>__poglBoot();</script>
`;
s=s.replace(/<script>(?=\s*\n)/g,'<script type="game/js">');
s=s.replace('</head>',`<style>${fonts.map(f=>face(...f)).join('')}#splashScreen,#gdpr,#authCard,#goAd,ins.adsbygoogle{display:none!important}</style>\n${boot}</head>`);
s=s.slice(0,s.lastIndexOf('</body>'))+tail+s.slice(s.lastIndexOf('</body>'));

// Files: only what the page names.
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out+'/fonts',{recursive:true});
const names=new Set();for(const m of s.matchAll(/["'(]((?:[\w-]+\/)*[\w-]+\.(?:png|webp|jpg|webm|mp4))["')]/g))names.add(m[1]);
let copied=0;for(const n of names){const f=path.join(repo,n);if(!fs.existsSync(f)||/splash-keyart|attract|og-image|^icon/.test(n))continue;fs.mkdirSync(path.dirname(path.join(out,n)),{recursive:true});fs.copyFileSync(f,path.join(out,n));copied++;}
for(const f of fonts)fs.copyFileSync(__dirname+'/fonts/'+f[2]+'.woff2',out+'/fonts/'+f[2]+'.woff2');
fs.mkdirSync(out+'/lang');fs.copyFileSync(repo+'/lang/strings.txt',out+'/lang/strings.txt');
fs.writeFileSync(out+'/lang/lang.js',fs.readFileSync(repo+'/lang/lang.js','utf8').replace(/\blocalStorage\b/g,'__store').replace(/(['"`])\/lang\//g,'$1lang/'));
fs.writeFileSync(out+'/index.html',s);
fs.writeFileSync(out+'/pogl.json',JSON.stringify({runtimeContractVersion:1,title:'Samurai Vengeance',summary:'Parry-first samurai action. 1,000 stages, a boss every 10th. More at samuraivengeance.com',genre:'action',players:1,minPlayers:1,matchmaking:'backfill'},null,2));

fs.writeFileSync(out+'/pogl.manifest.json',JSON.stringify({version:1,assets:[],palette:[],tune:[],objects:[]},null,2));

// Refuse to finish if anything that must not ship is still inside.
const bad=[[/gstatic|googleapis|googlesyndication/,'outside script'],[/MediaRecorder|captureStream|getUserMedia/,'recording code'],[/ca-pub-/,'ad account'],[/AIza[\w-]{20}/,'Firebase key'],[/<script[^>]*src="https?:/,'remote script']].filter(([re])=>re.test(s)).map(x=>x[1]);
if(bad.length){console.error('BUILD REFUSED, still contains:',bad.join(', '));process.exit(1);}
console.log('Built',out,'files:',copied+fonts.length+4,'page KB:',Math.round(s.length/1024));

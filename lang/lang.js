// Japanese and Korean text. English players never download this file.
// It swaps text on screen after the game writes it, so the game code itself
// stays in English and a missing line simply shows in English.
// Turn it on for a test with ?lang=ja or ?lang=ko, off with ?lang=en.
(function(){
  const L=window._svLang;if(L!=='ja'&&L!=='ko')return;
  const D=new Map(),P=[];
  const j=(ja,ko)=>L==='ja'?ja:ko;
  // Lines with numbers or names in them. Captures are looked up in turn.
  [
    [/^Stage (\d+)$/,j('ステージ$1','스테이지 $1')],
    [/^· (Peace|Warrior|Demon)$/,'· $1'],
    [/^Boss stage (\d+)$/,j('ボスステージ$1','보스 스테이지 $1')],
    [/^Next boss: stage (\d+)$/,j('次のボス：ステージ$1','다음 보스: 스테이지 $1')],
    [/^(\d+) stages away$/,j('あと$1ステージ','$1스테이지 남음')],
    [/^Step (\d+) of (\d+)$/,j('ステップ $1／$2','$1/$2 단계')],
    [/^✓ Checkpoint saved — Stage (\d+)$/,j('✓ セーブしました — ステージ$1','✓ 저장 완료 — 스테이지 $1')],
    [/^Continuing from Stage (\d+) ⚔️$/,j('ステージ$1から再開 ⚔️','스테이지 $1부터 이어서 ⚔️')],
    [/^(?:⚔ )?Stage (\d+) — Boss$/,j('ステージ$1 — ボス','스테이지 $1 — 보스')],
    [/^(?:⚔ )?Stage (\d+)$/,j('ステージ$1','스테이지 $1')],
    [/^(?:⚔ )?(.+) — (.+)$/,'$1 — $2'],
    [/^(?:🏆 )?Achievement: (.+) \+(\d+) coins$/,j('実績：$1 +$2コイン','업적: $1 +$2코인')],
    [/^Challenge done! \+(\d+) 🪙$/,j('チャレンジ達成！+$1 🪙','도전 완료! +$1 🪙')],
    [/^Not enough coins — need 🪙 ?(\d+)$/,j('コインが足りません — 🪙$1必要','코인이 부족합니다 — 🪙$1 필요')],
    [/^(?:☠ )?Daily Boss defeated! \+(\d+) coins 🎉$/,j('デイリーボス撃破！+$1コイン ','일일 보스 처치! +$1코인 ')],
    [/^⏰ Welcome back! Earned (\d+) coins while away$/,j('⏰ おかえりなさい！留守中に$1コイン獲得','⏰ 돌아왔군요! 자리를 비운 동안 $1코인 획득')],
    [/^(?:🔥 )?Day (\d+) streak! Keep it up$/,j('$1日連続！その調子','$1일 연속! 계속 가자')],
    [/^Day (\d+) in a row$/,j('$1日連続','$1일 연속')],
    [/^\+(\d+) coins for coming back today\.$/,j('今日の来訪ボーナス +$1コイン。','오늘의 방문 보너스 +$1코인.')],
    [/^Come back tomorrow for \+(\d+)\.$/,j('明日また来ると+$1コイン。','내일 다시 오면 +$1코인.')],
    [/^Day (\d+) streak$/,j('連続記録$1日目','연속 기록 $1일째')],
    [/^BLOCKED (\d+)\/(\d+)$/,j('防御 $1/$2','막힘 $1/$2')],
    [/^TODOME! \+(\d+)$/,j('とどめ！+$1','마무리! +$1')],
    [/^×([\d.]+) COIN$/,j('コイン×$1','코인 ×$1')],
    [/^Try this stage on (.+)$/,j('「$1」でこのステージに挑む','이 스테이지를 "$1"(으)로 도전')],
    [/^Tip: (.+)$/s,j('ヒント：$1','팁: $1')],
    [/^(.+) — PHASE II$/,j('$1 — 第二形態','$1 — 2단계')],
    [/^(.+)\. Round (\d+)\.$/,j('$1　第$2戦','$1 — $2번째 대결')],
    [/^(\d+) of (\d+) unlocked\. Clear stages to unlock the rest\.$/,j('$2話中$1話を解放。ステージをクリアして続きを解放しよう。','$2개 중 $1개 해금. 스테이지를 클리어해 나머지를 해금하자.')],
    [/^(.+) — Reward: (\d+) coins$/,j('$1 — 報酬：$2コイン','$1 — 보상: $2코인')],
    [/^(?:🏆 )?Achievements \((\d+)\/(\d+)\)$/,j('実績 ($1/$2)','업적 ($1/$2)')],
    [/^Stage (\d+) · Best Combo ×(\d+)$/,j('ステージ$1・最大コンボ×$2','스테이지 $1 · 최고 콤보 ×$2')],
    [/^Best: Stage (\d+) · All-time Combo ×(\d+)$/,j('最高：ステージ$1・通算最大コンボ×$2','최고: 스테이지 $1 · 역대 최고 콤보 ×$2')],
    [/^(?:🎁 )?Come back tomorrow for \+(\d+) coins and a new Daily Boss\.$/,j('明日また来ると+$1コインと新しいデイリーボス。','내일 다시 오면 +$1코인과 새로운 일일 보스가 기다립니다.')],
    [/^• (.+)$/,'• $1'],
    // CTG weekly challenge
    [/^This week: (.+)$/,j('今週：$1','이번 주: $1')],
    [/^Same gear for everyone\. Fastest win tops the board\. Resets in (\d+) days\.$/,j('全員同じ装備。最速で倒した人が1位。あと$1日でリセット。','모두 같은 장비. 가장 빨리 이긴 사람이 1위. $1일 후 초기화.')],
    [/^Same gear for everyone\. Fastest win tops the board\. Resets in (\d+) hours\.$/,j('全員同じ装備。最速で倒した人が1位。あと$1時間でリセット。','모두 같은 장비. 가장 빨리 이긴 사람이 1위. $1시간 후 초기화.')],
    [/^Your best this week: ([\d:.]+)$/,j('今週の自己ベスト：$1','이번 주 최고 기록: $1')],
    [/^New best\. Your old best was ([\d:.]+)\.$/,j('自己ベスト更新！これまでの記録は$1。','최고 기록 경신! 이전 기록은 $1.')],
    [/^Your best is ([\d:.]+)\.$/,j('自己ベストは$1。','최고 기록은 $1.')],
    // Survival
    [/^WAVE (\d+)$/,j('ウェーブ$1','웨이브 $1')],
    [/^\+(\d+) health$/,j('体力 +$1','체력 +$1')],
    [/^\+(\d+) coins for new waves$/,j('新しいウェーブ達成 +$1コイン','새 웨이브 달성 +$1코인')],
    [/^Your best: (\d+) waves? · (\d+) kills · ×(\d+) combo$/,j('自己ベスト：ウェーブ$1・撃破$2・コンボ×$3','최고 기록: 웨이브 $1 · 처치 $2 · 콤보 ×$3')],
    [/^(.+) had (\d+)% health left\. Try again as often as you like\.$/,j('$1の残り体力は$2%。何度でも挑戦できる。','$1의 남은 체력은 $2%. 몇 번이든 다시 도전할 수 있다.')]
  ].forEach(x=>P.push(x));
  const norm=s=>s.replace(/\s+/g,' ').replace(/[\u2018\u2019]/g,"'").trim();
  const miss=new Set();
  function T(s){
    const k=norm(s);if(!k)return null;
    const hit=D.get(k);if(hit)return hit;
    if(miss.has(k)||!/[A-Za-z]{2}|^\u2022|^\u00d7/.test(k))return null;
    for(const [re,out] of P){const m=k.match(re);if(m){
      const r=out.replace(/\$(\d)/g,(_,i)=>D.get(norm(m[i]))||m[i]);
      if(r!==k)return r;}}
    if(miss.size<4000)miss.add(k);
    return null;
  }
  const SKIP='script,style,textarea,input,#lbList,#devP,#deathCurveP,.ctg-nm';
  function node(n){
    const v=n.nodeValue;if(!v||n.parentElement&&n.parentElement.closest(SKIP))return;
    const t=T(v);if(t===null||t===v)return;
    n.nodeValue=(/^\s/.test(v)?' ':'')+t+(/\s$/.test(v)?' ':'');
  }
  function walk(r){
    if(r.nodeType===3){node(r);return;}
    if(r.nodeType!==1)return;
    const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let n;const all=[];while(n=w.nextNode())all.push(n);all.forEach(node);
  }
  // Text the game paints on the canvas.
  const proto=CanvasRenderingContext2D.prototype;
  for(const m of ['fillText','strokeText','measureText']){const f=proto[m];proto[m]=function(s,...a){if(typeof s==='string'){const t=T(s);if(t!==null)s=t;}return f.call(this,s,...a);};}
  window._svT=T;window._svMiss=miss;
  fetch('/lang/strings.txt').then(r=>r.ok?r.text():Promise.reject()).then(txt=>{
    const col=L==='ja'?1:2;
    txt.split('\n').forEach(l=>{if(!l||l[0]==='#')return;const c=l.split('|');if(c.length===3&&c[col])D.set(norm(c[0]),c[col]);});
    // The game swaps emojis for painted icons, which leaves the words on their own.
    const bare=s=>norm(s.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\u2B50\uFE0F]/gu,''));
    [...D].forEach(([k,v])=>{const b=bare(k);if(b&&b!==k&&!D.has(b))D.set(b,bare(v));});
    miss.clear();
    document.documentElement.lang=L;
    walk(document.body);
    new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')node(m.target);else m.addedNodes.forEach(walk);}})
      .observe(document.body,{childList:true,subtree:true,characterData:true});
  }).catch(()=>{});
})();

// ===== Minecraft 字母大冒险 =====
const MC_LETTERS = [
  // Level 1: 简单 (3 letters)
  { word:'CAT', parts:['C','A','T'], sounds:[{a:'科~',b:'Cat'},{a:'啊~',b:'Apple'},{a:'特~',b:'Tree'}], hint:'🐱 喵星人' },
  { word:'DOG', parts:['D','O','G'], sounds:[{a:'得~',b:'Dog'},{a:'哦~',b:'Orange'},{a:'哥~',b:'Girl'}], hint:'🐶 汪汪队' },
  { word:'SUN', parts:['S','U','N'], sounds:[{a:'丝~',b:'Sun'},{a:'啊~',b:'Umbrella'},{a:'嗯~',b:'Nest'}], hint:'☀️ 太阳公公' },
  // Level 2
  { word:'BED', parts:['B','E','D'], sounds:[{a:'波~',b:'Ball'},{a:'哎~',b:'Egg'},{a:'得~',b:'Dog'}], hint:'🛏️ 睡觉' },
  { word:'FUN', parts:['F','U','N'], sounds:[{a:'夫~',b:'Fish'},{a:'啊~',b:'Umbrella'},{a:'嗯~',b:'Nest'}], hint:'🎉 好玩' },
  { word:'HAT', parts:['H','A','T'], sounds:[{a:'呵~',b:'Hat'},{a:'啊~',b:'Apple'},{a:'特~',b:'Tree'}], hint:'🎩 帽子' },
  // Level 3
  { word:'PIG', parts:['P','I','G'], sounds:[{a:'泼~',b:'Pig'},{a:'衣~',b:'Ice'},{a:'哥~',b:'Girl'}], hint:'🐷 粉红猪' },
  { word:'CUP', parts:['C','U','P'], sounds:[{a:'科~',b:'Cat'},{a:'啊~',b:'Umbrella'},{a:'泼~',b:'Pig'}], hint:'🥤 杯子' },
  { word:'BOX', parts:['B','O','X'], sounds:[{a:'波~',b:'Ball'},{a:'哦~',b:'Orange'},{a:'科斯',b:'X-ray'}], hint:'📦 箱子' },
  // Level 4
  { word:'FISH', parts:['F','I','SH'], sounds:[{a:'夫~',b:'Fish'},{a:'衣~',b:'Ice'},{a:'嘘~',b:'Ship-的SH'}], hint:'🐟 小鱼' },
  { word:'MOON', parts:['M','OO','N'], sounds:[{a:'呣~',b:'Moon'},{a:'呜~',b:'Food-的OO'},{a:'嗯~',b:'Nest'}], hint:'🌙 月亮' },
  { word:'TREE', parts:['TR','EE',null], sounds:[{a:'戳~',b:'Tree'},{a:'一~',b:'See-的EE'},null], hint:'🌳 大树' },
  // Boss level
  { word:'APPLE', parts:['A','PP','LE'], sounds:[{a:'啊~',b:'Apple'},{a:'泼泼~',b:'Apple的PP'},{a:'了~',b:'Apple的LE'}], hint:'🍎 红苹果', boss:true }
];

let mcState = { idx:0, hp:5, maxHp:5, animating:false, stage:null };

function addMcStyles() {
  const s = document.createElement('style');
  s.textContent = `
    .mc-container { max-width:550px; margin:0 auto; user-select:none; }
    
    /* Minecraft 世界 */
    .mc-world {
      background: linear-gradient(180deg, #87CEEB 0%, #B0E0E6 50%, #90EE90 65%, #228B22 80%);
      border-radius: 16px; height:360px; position:relative; overflow:hidden;
      border: 3px solid #8B4513;
    }
    
    /* 地面 */
    .mc-ground {
      position:absolute; bottom:0; left:0; right:0; height:80px;
      background: repeating-linear-gradient(90deg, #5D8A3C 0px, #5D8A3C 40px, #6B9E4A 40px, #6B9E4A 80px);
      border-top: 4px solid #8B4513;
    }
    .mc-ground-top {
      position:absolute; bottom:76px; left:0; right:0; height:8px;
      background: repeating-linear-gradient(90deg, #7CB342 0px, #7CB342 40px, #8BC34A 40px, #8BC34A 80px);
    }
    
    /* 下界岩装饰 */
    .mc-dirt {
      position:absolute; bottom:0; left:0; right:0; height:30px;
      background: repeating-linear-gradient(90deg, #8B6914 0px, #8B6914 40px, #A0782C 40px, #A0782C 80px);
    }
    
    /* Steve */
    .steve {
      position:absolute; bottom:80px; width:40px; height:56px; z-index:10;
      transition: left 0.8s cubic-bezier(0.34,1.56,0.64,1), bottom 0.3s;
      image-rendering:pixelated;
    }
    .steve .head {
      width:32px; height:32px; background:#D2A679; margin:0 auto;
      border:2px solid #8B6914; border-radius:4px; position:relative;
    }
    .steve .head .eye-l { position:absolute; width:6px; height:8px; background:#2c3e50; left:6px; top:10px; border-radius:2px; }
    .steve .head .eye-r { position:absolute; width:6px; height:8px; background:#2c3e50; right:6px; top:10px; border-radius:2px; }
    .steve .head .mouth { position:absolute; width:12px; height:4px; background:#8B6914; left:10px; bottom:4px; border-radius:2px; }
    .steve .body { width:28px; height:20px; background:#4A90D9; margin:0 auto; border-radius:2px; border: 1px solid #357ABD; }
    .steve .legs { display:flex; gap:2px; justify-content:center; }
    .steve .leg { width:10px; height:12px; background:#3D5A80; border-radius:2px; }
    .steve .arm { position:absolute; width:6px; height:18px; background:#D2A679; border-radius:2px; top:32px; }
    .steve .arm-l { left:-5px; }
    .steve .arm-r { right:-5px; }
    .steve .sword { position:absolute; font-size:16px; right:-12px; top:-2px; transform:rotate(-45deg); }
    
    .steve.walk .arm-l { animation: armSwing 0.4s infinite alternate; }
    .steve.walk .arm-r { animation: armSwing 0.4s infinite alternate-reverse; }
    .steve.walk .legs { animation: legWalk 0.4s infinite alternate; }
    @keyframes armSwing { from { transform:rotate(-10deg); } to { transform:rotate(20deg); } }
    @keyframes legWalk { from { transform:translateY(0); } to { transform:translateY(-3px); } }
    
    .steve.jump { animation: mcJump 0.5s ease-out; }
    @keyframes mcJump { 0%{transform:translateY(0)} 40%{transform:translateY(-20px)} 100%{transform:translateY(0)} }
    
    .steve.attack .arm-r { animation: swordSlash 0.3s ease-out; }
    @keyframes swordSlash { 0%{transform:rotate(-45deg)} 50%{transform:rotate(30deg)} 100%{transform:rotate(-45deg)} }
    
    .steve.hurt { animation: hurtFlash 0.5s; }
    @keyframes hurtFlash { 0%,100%{opacity:1} 25%,75%{opacity:0} 50%{opacity:1} }
    
    /* Creeper */
    .creeper {
      position:absolute; bottom:80px; width:40px; height:56px; z-index:5;
      transition: left 2s linear, opacity 0.5s;
    }
    .creeper .c-face {
      width:36px; height:36px; background:#4CAF50; margin:0 auto; border-radius:4px;
      border:2px solid #388E3C; position:relative;
    }
    .creeper .c-eye-l { position:absolute; width:8px; height:8px; background:#1B5E20; left:6px; top:10px; border-radius:2px; }
    .creeper .c-eye-r { position:absolute; width:8px; height:8px; background:#1B5E20; right:6px; top:10px; border-radius:2px; }
    .creeper .c-mouth { position:absolute; left:6px; top:22px; }
    .creeper .c-mouth div { width:8px; height:4px; background:#1B5E20; margin:1px 0; }
    .creeper .c-body { width:28px; height:16px; background:#4CAF50; margin:0 auto; border:1px solid #388E3C; }
    .creeper .c-legs { display:flex; gap:2px; justify-content:center; }
    .creeper .c-leg { width:10px; height:10px; background:#4CAF50; border:1px solid #388E3C; }
    
    .creeper.explode { animation: creeperExplode 0.6s ease-out forwards; }
    @keyframes creeperExplode {
      0% { transform:scale(1); opacity:1; }
      30% { transform:scale(1.5); opacity:1; background:red; }
      100% { transform:scale(3); opacity:0; }
    }
    
    /* 对话/任务栏 */
    .mc-quest {
      background: rgba(0,0,0,0.85); border: 3px solid #555; border-radius: 8px;
      padding: 12px 16px; color:#e2e8f0; margin:10px 0;
      font-family: 'Courier New', monospace; position:relative;
      image-rendering:pixelated;
    }
    .mc-quest .title { color:#FFD700; font-weight:700; font-size:14px; margin-bottom:5px; }
    .mc-quest .hint { color:#AAA; font-size:12px; }
    .mc-quest .word { font-size:28px; font-weight:800; color:#fff; text-align:center; margin:8px 0; letter-spacing:8px; }
    .mc-quest .word .known { color:#4FC3F7; }
    .mc-quest .word .unknown { color:#FFD700; text-decoration:underline; text-decoration-style:wavy; }
    
    /* 音标选项（宝剑） */
    .mc-options {
      display:grid; grid-template-columns:1fr 1fr; gap:8px; margin:10px 0;
    }
    .mc-opt {
      background: linear-gradient(135deg, #5D4037, #3E2723); border: 2px solid #8D6E63;
      border-radius: 8px; padding:12px; text-align:center; cursor:pointer;
      transition:all 0.3s; color:#e2e8f0;
      font-family: 'Courier New', monospace;
    }
    .mc-opt:hover { border-color:#FFD700; transform:scale(1.03); }
    .mc-opt .sword-icon { font-size:20px; margin-right:6px; }
    .mc-opt .sound-label { font-size:22px; font-weight:700; color:#FFF; }
    .mc-opt .word-label { font-size:12px; color:#AAA; margin-top:4px; }
    .mc-opt.correct { border-color:#4CAF50; background:linear-gradient(135deg,#2E7D32,#1B5E20); }
    .mc-opt.wrong { border-color:#f44336; background:linear-gradient(135deg,#C62828,#B71C1C); animation:shake 0.4s; }
    
    /* HP 血条 */
    .mc-hp {
      display:flex; gap:4px; justify-content:center; margin:8px 0;
    }
    .mc-heart { font-size:20px; transition:all 0.3s; }
    .mc-heart.lost { filter:grayscale(1); opacity:0.3; transform:scale(0.8); }
    
    /* 宝箱 */
    .mc-chest {
      position:absolute; font-size:36px; z-index:5; cursor:pointer;
      animation: chestFloat 1s ease-in-out infinite;
    }
    @keyframes chestFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
    
    /* 进度条 - 冒险地图 */
    .mc-map {
      display:flex; gap:0; align-items:center; margin:10px 0; padding:5px;
      background:#2c2c2c; border-radius:8px; border:2px solid #555;
    }
    .mc-map-node {
      flex:1; text-align:center; font-size:12px; position:relative; color:#666;
      transition:all 0.3s;
    }
    .mc-map-node.done { color:#4CAF50; }
    .mc-map-node.current { color:#FFD700; font-weight:700; }
    .mc-map-node .dot { width:12px; height:12px; border-radius:50%; background:#555; margin:0 auto 3px; }
    .mc-map-node.done .dot { background:#4CAF50; }
    .mc-map-node.current .dot { background:#FFD700; box-shadow:0 0 8px #FFD700; }
    .mc-map-line { flex:0 0 20px; height:2px; background:#555; }
    .mc-map-line.done { background:#4CAF50; }
    
    .mc-boss-tag {
      background:#f44336; color:white; padding:2px 10px; border-radius:10px;
      font-size:11px; font-weight:700; display:inline-block; margin-left:8px;
    }
    
    @media (max-width:500px) {
      .mc-world { height:280px; }
      .steve { transform:scale(0.8); transform-origin:bottom left; }
      .creeper { transform:scale(0.8); transform-origin:bottom right; }
    }
  `;
  document.head.appendChild(s);
}

addMcStyles();

function startMcAdventure() {
  mcState = { idx:0, hp:5, maxHp:5, animating:false };
  
  document.getElementById('wordGamePanel').classList.remove('active');
  document.getElementById('levelSelect').style.display = 'none';
  
  // 创建冒险面板
  const panel = document.getElementById('mcPanel') || (() => {
    const p = document.createElement('div');
    p.id = 'mcPanel';
    p.className = 'main-panel';
    document.querySelector('.container').appendChild(p);
    return p;
  })();
  
  panel.classList.add('active');
  panel.innerHTML = `
    <button class="back-btn" onclick="closeMcAdventure()">← 返回</button>
    <h2 style="text-align:center;margin:5px 0">⛏️ 字母大冒险</h2>
    <div id="mcContent"></div>
  `;
  
  showMcQuestion();
}

function closeMcAdventure() {
  document.getElementById('mcPanel').classList.remove('active');
  document.getElementById('levelSelect').style.display = 'block';
}

function showMcQuestion() {
  const gs = mcState;
  if (gs.idx >= MC_LETTERS.length) {
    // 通关！
    document.getElementById('mcContent').innerHTML = `
      <div class="mc-container" style="text-align:center;padding:30px">
        <div style="font-size:80px">🏆</div>
        <h2 style="color:#FFD700;margin:15px 0">🎉 你打败了末影龙！</h2>
        <p style="color:#AAA;margin-bottom:20px">所有字母发音都学会了，你是真正的 Minecraft 勇士！</p>
        <div class="steve" style="position:relative;bottom:auto;margin:0 auto;display:inline-block">
          <div class="head"><div class="eye-l"></div><div class="eye-r"></div><div class="mouth"></div></div>
          <div class="body"></div>
          <div class="legs"><div class="leg"></div><div class="leg"></div></div>
        </div>
        <button class="sound-btn" style="margin-top:20px;display:block;width:100%" onclick="closeMcAdventure()">
          🎮 继续玩其他模式
        </button>
      </div>
    `;
    playSound('win');
    showBigConfetti();
    return;
  }
  
  const letter = MC_LETTERS[gs.idx];
  const parts = letter.parts.filter(p => p !== null);
  const blankIdx = Math.floor(Math.random() * parts.length);
  const correctSound = letter.sounds[blankIdx];
  
  // 生成错误选项（从其他字母借）
  let wrongOptions = [];
  MC_LETTERS.forEach(l => {
    l.sounds.forEach(s => {
      if (s && s.a !== correctSound.a && s.b !== correctSound.b) {
        wrongOptions.push(s);
      }
    });
  });
  // 随机选2个
  const shuffled = shuffle([...wrongOptions]);
  const wrongs = [shuffled[0], shuffled[1]];
  
  // 选项 = 1正确 + 2错误，打乱
  const options = shuffle([
    { ...correctSound, correct:true },
    { ...wrongs[0], correct:false },
    { ...wrongs[1], correct:false }
  ]);
  
  // 显示单词
  const wordParts = letter.parts.map((p, i) => {
    if (p === null) return '';
    if (i === blankIdx) return `<span class="unknown">___</span>`;
    return `<span class="known">${p}</span>`;
  }).join('');
  
  // 地图进度
  const mapNodes = MC_LETTERS.map((_, i) => {
    if (i < gs.idx) return `<div class="mc-map-node done"><div class="dot"></div>✓</div>`;
    if (i === gs.idx) return `<div class="mc-map-node current"><div class="dot"></div>⚔️</div>`;
    return `<div class="mc-map-node"><div class="dot"></div>?</div>`;
  }).join('<div class="mc-map-line' + (gs.idx > 0 ? ' done' : '') + '"></div>');
  
  const isBoss = letter.boss;
  
  document.getElementById('mcContent').innerHTML = `
    <div class="mc-container">
      <!-- 地图进度 -->
      <div class="mc-map">${mapNodes}</div>
      
      <!-- HP 血条 -->
      <div class="mc-hp" id="mcHp">
        ${Array.from({length:gs.maxHp}, (_,i) => 
          `<span class="mc-heart ${i >= gs.hp ? 'lost' : ''}">❤️</span>`
        ).join('')}
      </div>
      
      <!-- Minecraft 世界 -->
      <div class="mc-world" id="mcWorld">
        <div class="mc-ground-top"></div>
        <div class="mc-ground"></div>
        
        <!-- Steve -->
        <div class="steve" id="mcSteve" style="left:30px">
          <div class="arm arm-l"></div>
          <div class="arm arm-r"><span class="sword">⚔️</span></div>
          <div class="head"><div class="eye-l"></div><div class="eye-r"></div><div class="mouth"></div></div>
          <div class="body"></div>
          <div class="legs"><div class="leg"></div><div class="leg"></div></div>
        </div>
        
        <!-- Creeper -->
        <div class="creeper" id="mcCreeper" style="right:30px">
          <div class="c-face">
            <div class="c-eye-l"></div><div class="c-eye-r"></div>
            <div class="c-mouth"><div></div><div></div><div></div></div>
          </div>
          <div class="c-body"></div>
          <div class="c-legs"><div class="c-leg"></div><div class="c-leg"></div></div>
        </div>
        
        <!-- 宝箱（完成所有字母后出现） -->
        ${gs.idx === MC_LETTERS.length - 1 ? '<div class="mc-chest" style="right:100px;bottom:85px">🎁</div>' : ''}
      </div>
      
      <!-- 任务 -->
      <div class="mc-quest" id="mcQuest">
        <div class="title">
          ${isBoss ? '👑 BOSS 战！' : '⚔️ 消灭苦力怕！'}
          ${isBoss ? '<span class="mc-boss-tag">末影龙</span>' : ''}
        </div>
        <div class="hint">${letter.hint} · 读对发音 Steve 才能攻击！</div>
        <div class="word">${wordParts}</div>
        <div style="text-align:center;color:#AAA;font-size:13px">
          缺少的部分怎么读？选一把宝剑刺向怪物！
        </div>
      </div>
      
      <!-- 选项（宝剑） -->
      <div class="mc-options" id="mcOptions">
        ${options.map((opt, i) => `
          <div class="mc-opt" data-idx="${i}" data-correct="${opt.correct}" onclick="mcChoose(this)">
            <div><span class="sword-icon">⚔️</span> <span class="sound-label">${opt.a}</span></div>
            <div class="word-label">像 ${opt.b} 里的发音</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function mcChoose(el) {
  if (mcState.animating) return;
  mcState.animating = true;
  
  const isCorrect = el.dataset.correct === 'true';
  const allOpts = document.querySelectorAll('.mc-opt');
  allOpts.forEach(o => o.style.pointerEvents = 'none');
  
  const steve = document.getElementById('mcSteve');
  const creeper = document.getElementById('mcCreeper');
  
  if (isCorrect) {
    // 正确！Steve 攻击苦力怕
    el.classList.add('correct');
    playSound('correct');
    
    // Steve 挥剑动画
    steve.classList.add('attack');
    
    setTimeout(() => {
      // 苦力怕爆炸
      creeper.classList.add('explode');
      playSound('explosion');
      
      setTimeout(() => {
        // Steve 前进
        steve.style.left = '210px';
        steve.classList.add('walk');
        
        setTimeout(() => {
          steve.classList.remove('walk','attack');
          // 下一题
          mcState.idx++;
          mcState.animating = false;
          showMcQuestion();
        }, 800);
      }, 600);
    }, 400);
    
  } else {
    // 错误！Steve 受伤
    el.classList.add('wrong');
    playSound('wrong');
    
    // 苦力怕前进
    creeper.style.left = '150px';
    
    // Steve 受伤
    steve.classList.add('hurt');
    
    // 掉血
    mcState.hp--;
    const hpEl = document.getElementById('mcHp');
    if (hpEl) {
      const hearts = hpEl.querySelectorAll('.mc-heart');
      if (hearts[mcState.hp]) hearts[mcState.hp].classList.add('lost');
    }
    
    setTimeout(() => {
      steve.classList.remove('hurt');
      
      if (mcState.hp <= 0) {
        // Game over
        document.getElementById('mcContent').innerHTML = `
          <div class="mc-container" style="text-align:center;padding:30px">
            <div style="font-size:80px">💀</div>
            <h2 style="color:#f44336;margin:15px 0">游戏结束！</h2>
            <p style="color:#AAA;margin-bottom:20px">苦力怕打败了你... 再试一次吧！</p>
            <button class="sound-btn" style="width:100%" onclick="startMcAdventure()">
              🔄 重新开始
            </button>
          </div>
        `;
        playSound('wrong');
      } else {
        // 继续，苦力怕退回原位
        creeper.style.left = '30px';
        setTimeout(() => {
          mcState.animating = false;
          allOpts.forEach(o => o.style.pointerEvents = 'auto');
        }, 500);
      }
    }, 800);
  }
}

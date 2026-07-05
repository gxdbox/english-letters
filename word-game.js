// ===== 单词游戏数据（三年级水平） =====
const WORD_GAME = {
  level1: [
    { word:'CAT', parts:['CA','T'], wrongs:['D','P'], hint:'🐱 喵~' },
    { word:'DOG', parts:['DO','G'], wrongs:['B','D'], hint:'🐶 汪！' },
    { word:'SUN', parts:['SU','N'], wrongs:['M','L'], hint:'☀️ 太阳' },
    { word:'BED', parts:['BE','D'], wrongs:['B','P'], hint:'🛏️ 床' },
    { word:'BIG', parts:['BI','G'], wrongs:['D','P'], hint:'🦕 大的' },
    { word:'HOT', parts:['HO','T'], wrongs:['D','N'], hint:'🔥 热的' }
  ],
  level2: [
    { word:'FISH', parts:['FI','SH'], wrongs:['CH','TH'], hint:'🐟 鱼' },
    { word:'BALL', parts:['BA','LL'], wrongs:['LE','LO'], hint:'⚽ 球' },
    { word:'BIRD', parts:['BI','RD'], wrongs:['RT','ND'], hint:'🐦 鸟' },
    { word:'BOOK', parts:['BO','OK'], wrongs:['AK','CK'], hint:'📖 书' },
    { word:'TREE', parts:['TR','EE'], wrongs:['EA','OO'], hint:'🌳 树' },
    { word:'MOON', parts:['MO','ON'], wrongs:['UN','AN'], hint:'🌙 月亮' }
  ],
  level3: [
    { word:'APPLE', parts:['APP','LE'], wrongs:['LL','EL'], hint:'🍎 苹果' },
    { word:'HAPPY', parts:['HAP','PY'], wrongs:['BY','PE'], hint:'😊 快乐' },
    { word:'MONEY', parts:['MON','EY'], wrongs:['AY','NY'], hint:'💰 钱' },
    { word:'SNAKE', parts:['SNA','KE'], wrongs:['CK','CA'], hint:'🐍 蛇' },
    { word:'CLOUD', parts:['CLO','UD'], wrongs:['AD','OU'], hint:'☁️ 云' },
    { word:'WOMAN', parts:['WOM','AN'], wrongs:['EN','ON'], hint:'👩 女人' }
  ]
};

let wordGameState = { level:null, words:[], idx:0, score:0, total:0, animating:false };

function addWordGameStyles() {
  const style = document.createElement('style');
  style.textContent = `
    .game-container { max-width:500px; margin:0 auto; position:relative; }
    
    /* 天空背景 */
    .sky {
      background: linear-gradient(180deg, #4FC3F7 0%, #81D4FA 30%, #B3E5FC 55%, #FFF9C4 85%, #FFE0B2 100%);
      border-radius: 20px; height:400px; position:relative; overflow:hidden;
      border: 2px solid rgba(255,255,255,0.5); box-shadow: inset 0 0 30px rgba(255,255,255,0.3);
    }
    
    /* 星星 */
    .star { position:absolute; width:3px; height:3px; background:white; border-radius:50%; animation:twinkle 2s infinite; }
    @keyframes twinkle { 0%,100%{opacity:0.3} 50%{opacity:1} }
    
    /* 跑道 */
    .runway {
      position:absolute; bottom:0; left:0; right:0; height:80px;
      background: linear-gradient(90deg, #2d2d4a, #1a1a2e);
      border-top: 2px solid rgba(255,255,255,0.1);
    }
    
    /* 飞机 */
    .plane {
      position:absolute; font-size:36px; transition: all 0.05s linear;
      z-index:10; filter: drop-shadow(0 0 10px rgba(255,200,50,0.5));
    }
    
    /* 两扇门 */
    .doors { position:absolute; right:30px; display:flex; gap:0; bottom:10px; }
    .door {
      width:110px; height:75px; position:relative; cursor:pointer;
      border-radius: 0 0 12px 12px; transition: all 0.3s;
      display:flex; align-items:flex-end; justify-content:center; padding-bottom:8px;
      font-size:24px; font-weight:800; color:white;
    }
    .door-left {
      background: linear-gradient(135deg, #6366f1, #4f46e5);
      border: 2px solid #818cf8;
      margin-right:20px;
    }
    .door-right {
      background: linear-gradient(135deg, #ec4899, #db2777);
      border: 2px solid #f472b6;
    }
    .door:hover { transform: scale(1.05); filter: brightness(1.2); }
    .door .label { font-size:13px; font-weight:400; color:rgba(255,255,255,0.7); }
    
    /* 门爆炸 */
    .explosion {
      position:absolute; font-size:60px; z-index:20;
      animation: explode 0.8s ease-out forwards;
    }
    @keyframes explode {
      0% { transform:scale(0); opacity:1; }
      50% { transform:scale(2); opacity:1; }
      100% { transform:scale(3); opacity:0; }
    }
    
    .success-burst {
      position:absolute; font-size:40px; z-index:20;
      animation: burst 0.8s ease-out forwards;
    }
    @keyframes burst {
      0% { transform:scale(0) rotate(0deg); opacity:1; }
      100% { transform:scale(2) rotate(180deg); opacity:0; }
    }
    
    /* 进度 */
    .word-progress { text-align:center; margin:10px 0; color:#94a3b8; font-size:14px; }
    .word-progress span { color:#22c55e; font-weight:700; font-size:18px; }
    
    /* 线索 */
    .word-hint { text-align:center; font-size:20px; margin:8px 0; }
    
    /* 单词显示区 */
    .word-display {
      text-align:center; padding:15px 0; font-size:42px; font-weight:800;
      letter-spacing:6px; color:#e2e8f0; min-height:60px;
    }
    .word-display .known { color:#667eea; }
    .word-display .unknown { color:#f59e0b; text-decoration:underline; text-decoration-style:wavy; }
    
    /* 关卡选择 */
    .wg-levels { display:grid; grid-template-columns:1fr 1fr 1fr; gap:10px; margin:15px 0; }
    .wg-level-card {
      background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1);
      border-radius:14px; padding:15px; text-align:center; cursor:pointer; transition:all 0.3s;
    }
    .wg-level-card:hover { transform:translateY(-3px); border-color:#6366f1; }
    .wg-level-card .emoji { font-size:30px; }
    .wg-level-card .name { font-size:14px; color:#e2e8f0; margin-top:5px; font-weight:600; }
    .wg-level-card .desc { font-size:12px; color:#64748b; margin-top:3px; }
    
    /* 结果 */
    .word-result {
      text-align:center; padding:20px; display:none;
    }
    .word-result.show { display:block; }
    .word-result h2 { font-size:24px; margin-bottom:8px; }
    .word-result p { color:#94a3b8; font-size:14px; }
    
    @media (max-width:500px) {
      .sky { height:320px; }
      .door { width:90px; height:65px; font-size:20px; }
      .word-display { font-size:32px; }
    }
  `;
  document.head.appendChild(style);
}

// ===== 音效系统 =====
let audioCtx = null;
function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

function playSound(type) {
  try {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    if (type === 'correct') {
      // 上行音阶 - 成功
      osc.frequency.setValueAtTime(523, ctx.currentTime);      // C5
      osc.frequency.setValueAtTime(659, ctx.currentTime + 0.1); // E5
      osc.frequency.setValueAtTime(784, ctx.currentTime + 0.2); // G5
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.5);
    } else if (type === 'wrong') {
      // 低沉噪音 - 错误
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(80, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.4);
    } else if (type === 'explosion') {
      // 爆炸白噪音
      const bufferSize = ctx.sampleRate * 0.3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.3, ctx.currentTime);
      ng.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      noise.connect(ng);
      ng.connect(ctx.destination);
      noise.start();
    } else if (type === 'click') {
      // 点击声
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.08);
    } else if (type === 'win') {
      // 胜利音效
      const notes = [523, 587, 659, 784, 880, 1047];
      notes.forEach((freq, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g);
        g.connect(ctx.destination);
        o.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.12);
        g.gain.setValueAtTime(0.25, ctx.currentTime + i * 0.12);
        g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.12 + 0.3);
        o.start(ctx.currentTime + i * 0.12);
        o.stop(ctx.currentTime + i * 0.12 + 0.3);
      });
    }
  } catch(e) { /* 无声兼容 */ }
}

// ===== 在相关位置添加音效 =====
addWordGameStyles();

// ===== 开始单词游戏 =====
function startWordGame(level) {
  wordGameState.level = level;
  wordGameState.words = shuffle([...WORD_GAME[level]]);
  wordGameState.idx = 0;
  wordGameState.score = 0;
  wordGameState.total = wordGameState.words.length;
  wordGameState.animating = false;
  
  // 隐藏关卡选择，显示游戏
  document.getElementById('wordLevelSelect').style.display = 'none';
  document.getElementById('wordGameArea').style.display = 'block';
  
  showWord();
}

function showWord() {
  const gs = wordGameState;
  if (gs.idx >= gs.total) {
    // 全部完成
    document.getElementById('wordGameContent').innerHTML = `
      <div class="word-result show">
        <h2>🎉 全部完成！</h2>
        <p>答对 ${gs.score} / ${gs.total} 个单词，真棒！</p>
        <button class="sound-btn" style="margin-top:15px" onclick="backToWordLevels()">📚 继续学习</button>
      </div>
    `;
    return;
  }
  
  const w = gs.words[gs.idx];
  const correctPart = w.parts[1];
  const wrongPart = w.wrongs[Math.floor(Math.random() * w.wrongs.length)];
  // 随机左右
  const left = Math.random() > 0.5 ? correctPart : wrongPart;
  const right = left === correctPart ? wrongPart : correctPart;
  
  document.getElementById('wordGameContent').innerHTML = `
    <div class="word-progress">第 <span>${gs.idx+1}</span> / ${gs.total} 题 · 得分: <span>${gs.score}</span></div>
    <div class="word-hint">${w.hint} 选对的门完成单词</div>
    <div class="word-display">
      <span class="known">${w.parts[0]}</span>
      <span class="unknown">___</span>
    </div>
    <div class="sky" id="wordSky">
      <!-- 星星 -->
      <div class="star" style="top:10%;left:15%;animation-delay:0s"></div>
      <div class="star" style="top:5%;left:40%;animation-delay:0.5s"></div>
      <div class="star" style="top:15%;left:70%;animation-delay:1s"></div>
      <div class="star" style="top:25%;left:85%;animation-delay:1.5s"></div>
      <div class="star" style="top:8%;left:55%;animation-delay:0.3s"></div>
      
      <!-- 飞机 -->
      <div class="plane" id="planeObj" style="left:20px;bottom:25px">✈️</div>
      
      <!-- 跑道 -->
      <div class="runway"></div>
      
      <!-- 门 -->
      <div class="doors" id="doorContainer">
        <div class="door door-left" id="doorLeft" onclick="chooseDoor('left','${left}','${correctPart}','${right}')">
          ${left}
        </div>
        <div class="door door-right" id="doorRight" onclick="chooseDoor('right','${right}','${correctPart}','${left}')">
          ${right}
        </div>
      </div>
    </div>
  `;
}

function chooseDoor(side, chosen, correct, other) {
  if (wordGameState.animating) return;
  wordGameState.animating = true;
  
  const plane = document.getElementById('planeObj');
  const sky = document.getElementById('wordSky');
  const doorLeft = document.getElementById('doorLeft');
  const doorRight = document.getElementById('doorRight');
  
  // 禁用点击
  doorLeft.style.pointerEvents = 'none';
  doorRight.style.pointerEvents = 'none';
  
  // 点击音效
  playSound('click');
  
  const isCorrect = chosen === correct;
  const skyWidth = sky.offsetWidth || 460;
  const targetX = skyWidth - 110; // 门的位置
  
  // 飞机飞过去
  if (isCorrect) {
    // 正确 - 飞机穿过门
    const targetDoor = side === 'left' ? doorLeft : doorRight;
    const doorTop = targetDoor.offsetTop || 210;
    
    // 动画：飞机飞向门
    plane.style.transition = 'all 0.6s ease-in';
    plane.style.left = (targetX + (side === 'left' ? 20 : 130)) + 'px';
    plane.style.bottom = (doorTop + 15) + 'px';
    plane.style.transform = 'scale(1.2)';
    
    setTimeout(() => {
      // 穿过门 - 飞机飞出画面
      playSound('correct');
      plane.style.transition = 'all 0.4s ease-out';
      plane.style.left = (targetX + 200) + 'px';
      plane.style.bottom = (doorTop + 60) + 'px';
      plane.style.opacity = '0';
      
      // 成功特效
      const burst = document.createElement('div');
      burst.className = 'success-burst';
      burst.textContent = '✨';
      burst.style.left = (targetX + 40) + 'px';
      burst.style.top = (doorTop - 10) + 'px';
      sky.appendChild(burst);
      
      setTimeout(() => {
        // 完全正确标记+星星
        const starEffect = document.createElement('div');
        starEffect.textContent = '⭐';
        starEffect.style.cssText = 'position:absolute;font-size:50px;z-index:20;left:'+(targetX+20)+'px;top:'+(doorTop-30)+'px;animation:burst 1s ease-out forwards;';
        sky.appendChild(starEffect);
      }, 400);
      
      setTimeout(() => {
        wordGameState.score++;
        wordGameState.idx++;
        wordGameState.animating = false;
        showWord();
      }, 1200);
    }, 600);
    
  } else {
    // 错误 - 飞机撞门
    const crashDoor = side === 'left' ? doorLeft : doorRight;
    const doorTop = crashDoor.offsetTop || 210;
    
    plane.style.transition = 'all 0.5s ease-in';
    plane.style.left = (targetX + (side === 'left' ? 30 : 140)) + 'px';
    plane.style.bottom = (doorTop + 10) + 'px';
    plane.style.transform = 'rotate(30deg)';
    
    setTimeout(() => {
      // 爆炸效果
      playSound('explosion');
      const exp = document.createElement('div');
      exp.className = 'explosion';
      exp.textContent = '💥';
      exp.style.left = (targetX + (side === 'left' ? 30 : 130)) + 'px';
      exp.style.top = (doorTop - 10) + 'px';
      sky.appendChild(exp);
      
      // 飞机消失
      plane.style.opacity = '0';
      
      // 显示正确答案
      setTimeout(() => {
        const answer = document.createElement('div');
        answer.style.cssText = 'position:absolute;z-index:20;left:'+(targetX-30)+'px;top:20px;font-size:18px;color:#22c55e;background:rgba(0,0,0,0.8);padding:8px 16px;border-radius:10px;text-align:center;';
        answer.innerHTML = `✅ 正确答案是 <b>${wordGameState.words[wordGameState.idx].parts[1]}</b><br>完整单词: <b>${wordGameState.words[wordGameState.idx].word}</b>`;
        sky.appendChild(answer);
        
        setTimeout(() => {
          wordGameState.idx++;
          wordGameState.animating = false;
          showWord();
        }, 2000);
      }, 800);
    }, 500);
  }
}

function backToWordLevels() {
  document.getElementById('wordGameArea').style.display = 'none';
  document.getElementById('wordLevelSelect').style.display = 'block';
}

// ===== 修改原标签栏，加一个单词按钮 =====

// 在页面加载完成后添加单词游戏标签
document.addEventListener('DOMContentLoaded', () => {
  // 添加单词游戏标签
  const tabsContainer = document.querySelector('.tabs') || document.querySelector('.level-grid')?.parentElement;
  // Actually, we need to find a good place. Let me add it to the level select page.
  
  // 在总复习按钮后面加单词游戏入口
  const levelSelect = document.getElementById('levelSelect');
  const reviewBtn = levelSelect.querySelector('div[style*="text-align:center"]');
  if (reviewBtn) {
    const wordEntry = document.createElement('div');
    wordEntry.style.cssText = 'text-align:center;margin-top:15px;padding-top:15px;border-top:1px solid rgba(255,255,255,0.08)';
    wordEntry.innerHTML = `
      <button class="challenge-btn" onclick="showWordGame()" style="font-size:14px;padding:10px 24px">
        ✈️ 单词飞行棋
      </button>
      <p style="color:#64748b;font-size:12px;margin-top:5px">看单词选对的门，飞机穿过就过关！</p>
    `;
    levelSelect.appendChild(wordEntry);
  }
  
  // 创建单词游戏面板
  const gamePanel = document.createElement('div');
  gamePanel.id = 'wordGamePanel';
  gamePanel.className = 'main-panel';
  gamePanel.innerHTML = `
    <button class="back-btn" onclick="backToWordLevels()">← 返回</button>
    <h2 style="text-align:center;margin:10px 0">✈️ 单词飞行棋</h2>
    
    <div id="wordLevelSelect">
      <p style="text-align:center;color:#94a3b8;font-size:14px;margin-bottom:15px">选一个难度开始挑战！</p>
      <div style="text-align:center;margin-bottom:15px">
        <button class="challenge-btn" onclick="startMcAdventure()" style="font-size:14px;padding:10px 24px;background:linear-gradient(135deg,#4CAF50,#2E7D32)">
          ⛏️ 字母大冒险（Minecraft）
        </button>
        <p style="color:#85929E;font-size:12px;margin-top:5px">用发音消灭苦力怕！读对了 Steve 才能攻击</p>
        <a href="3d-adventure.html" target="_blank" style="display:inline-block;margin-top:8px;background:linear-gradient(135deg,#6366f1,#4f46e5);color:white;padding:10px 24px;border-radius:25px;text-decoration:none;font-size:14px;font-weight:600;box-shadow:0 4px 15px rgba(99,102,241,0.3)">
          🎮 3D 语音版（新的！）
        </a>
        <a href="babylon-adventure.html" target="_blank" style="display:inline-block;margin-top:8px;background:linear-gradient(135deg,#10b981,#059669);color:white;padding:10px 24px;border-radius:25px;text-decoration:none;font-size:14px;font-weight:600;box-shadow:0 4px 15px rgba(16,185,129,0.3)">
          🎮✨ Babylon 3D（专业版）
        </a>
      </div>
      <div class="wg-levels">
        <div class="wg-level-card" onclick="startWordGame('level1')">
          <div class="emoji">🌱</div>
          <div class="name">初级</div>
          <div class="desc">3字母单词</div>
        </div>
        <div class="wg-level-card" onclick="startWordGame('level2')">
          <div class="emoji">🌿</div>
          <div class="name">中级</div>
          <div class="desc">4字母单词</div>
        </div>
        <div class="wg-level-card" onclick="startWordGame('level3')">
          <div class="emoji">🌳</div>
          <div class="name">高级</div>
          <div class="desc">5字母单词</div>
        </div>
      </div>
    </div>
    
    <div id="wordGameArea" style="display:none">
      <div id="wordGameContent"></div>
    </div>
  `;
  
  document.querySelector('.container').appendChild(gamePanel);
});

function showWordGame() {
  document.getElementById('levelSelect').style.display = 'none';
  document.getElementById('wordGamePanel').classList.add('active');
}

function backToWordLevels() {
  document.getElementById('wordGamePanel').classList.remove('active');
  document.getElementById('wordGameArea').style.display = 'none';
  document.getElementById('wordLevelSelect').style.display = 'block';
  document.getElementById('levelSelect').style.display = 'block';
}

const GOAL_TAPS = 60; // 10 taps per slice * 6 slices = 60 taps

let p1Score = 0;
let p2Score = 0;
let gameOver = false;

const p1Zone = document.getElementById('player1');
const p2Zone = document.getElementById('player2');
const p1Progress = document.getElementById('p1-progress');
const p2Progress = document.getElementById('p2-progress');
const p1TapsDisplay = document.getElementById('p1-taps');
const p2TapsDisplay = document.getElementById('p2-taps');
const p1Car = document.getElementById('p1-cake');
const p2Car = document.getElementById('p2-cake');
const p1Damage = document.getElementById('p1-damage');
const p2Damage = document.getElementById('p2-damage');
const p1CarVisual = document.getElementById('p1-wrapper');
const p2CarVisual = document.getElementById('p2-wrapper');

const resultScreen = document.getElementById('result-screen');
const winnerText = document.getElementById('winner-text');
const restartBtn = document.getElementById('restart-btn');
const p1Instruction = document.getElementById('p1-instruction');
const p2Instruction = document.getElementById('p2-instruction');
const winnerImage = document.getElementById('winner-image');

let p1Penalty = false;
let p2Penalty = false;
let p1Blue = false;
let p2Blue = false;
let p1BlueTimer = null;
let p2BlueTimer = null;
let p1PenaltyTimer = null;
let p2PenaltyTimer = null;

// 破壊フェーズ（絵文字の表現等を変えたい場合用）
const damagePhases = [
  { threshold: 0, damage: '' },
  { threshold: 10, damage: '' },
  { threshold: 20, damage: '' },
  { threshold: 30, damage: '' },
  { threshold: 40, damage: '' },
  { threshold: 50, damage: '' },
  { threshold: 60, damage: '🎉' },
];

function getPhase(score) {
  let currentPhase = damagePhases[0];
  for (let phase of damagePhases) {
    if (score >= phase.threshold) {
      currentPhase = phase;
    }
  }
  return currentPhase;
}

function updateCarVisuals(player, score) {
  const phase = getPhase(score);
  const damage = player === 1 ? p1Damage : p2Damage;

  // 10タップごとに1切れ消えるロジック (0...6切れ)
  const slicesEaten = Math.min(6, Math.floor(score / 10));

  for (let i = 1; i <= 6; i++) {
    const slice = document.querySelector(`#p${player}-cake .slice${i}`);
    if (slice) {
      if (i <= slicesEaten) {
        slice.classList.add('hidden-slice');
      } else {
        slice.classList.remove('hidden-slice');
      }
    }
  }

  if (phase.damage) {
    damage.textContent = phase.damage;
    damage.style.opacity = 1;
    // ちょっとランダムにオフセットをつける
    const offsetX = (Math.random() - 0.5) * 40;
    const offsetY = (Math.random() - 0.5) * 40;
    damage.style.transform = `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px)) scale(${1 + (score / 50)})`;
  } else {
    damage.style.opacity = 0;
  }
}

function spawnSparkle(playerZone, x, y) {
  const sparkle = document.createElement('div');
  sparkle.textContent = '✨';
  sparkle.classList.add('sparkle');

  // Adjusted for the screen coordinates relative to the player zone.
  // x/y are clientX/Y, let's just make it relative to the zone
  const rect = playerZone.getBoundingClientRect();
  const relX = x - rect.left;
  const relY = y - rect.top;

  sparkle.style.left = `${relX - 16}px`; // center the 2rem text roughly
  sparkle.style.top = `${relY - 16}px`;

  const dx = (Math.random() - 0.5) * 100;
  const dy = -100 - Math.random() * 50;

  sparkle.animate([
    { transform: 'translate(0, 0) scale(0)', opacity: 0 },
    { transform: 'translate(0, 0) scale(1)', opacity: 1, offset: 0.2 },
    { transform: `translate(${dx}px, ${dy}px) scale(0.5)`, opacity: 0 }
  ], {
    duration: 800,
    easing: 'ease-out'
  }).onfinish = () => sparkle.remove();

  playerZone.appendChild(sparkle);
}

function setBlueState(player, isBlue) {
  if (player === 1) {
    p1Blue = isBlue;
    if (isBlue) {
      p1Zone.classList.add('blue-warning');
      p1Zone.classList.remove('player1-theme');
    } else {
      p1Zone.classList.remove('blue-warning');
      p1Zone.classList.add('player1-theme');
    }
  } else {
    p2Blue = isBlue;
    if (isBlue) {
      p2Zone.classList.add('blue-warning');
      p2Zone.classList.remove('player2-theme');
    } else {
      p2Zone.classList.remove('blue-warning');
      p2Zone.classList.add('player2-theme');
    }
  }
}

function triggerPenalty(player) {
  if (player === 1) {
    p1Penalty = true;
    p1Zone.classList.add('penalty-mode');
    p1Instruction.textContent = '❌ 5秒 お手つき ❌';
    clearTimeout(p1PenaltyTimer);
    p1PenaltyTimer = setTimeout(() => {
      p1Penalty = false;
      p1Zone.classList.remove('penalty-mode');
      p1Instruction.textContent = 'TAP TO EAT!';
    }, 5000);
  } else {
    p2Penalty = true;
    p2Zone.classList.add('penalty-mode');
    p2Instruction.textContent = '❌ 5秒 お手つき ❌';
    clearTimeout(p2PenaltyTimer);
    p2PenaltyTimer = setTimeout(() => {
      p2Penalty = false;
      p2Zone.classList.remove('penalty-mode');
      p2Instruction.textContent = 'TAP TO EAT!';
    }, 5000);
  }
}

function scheduleBlueState(player) {
  if (gameOver) return;

  const delay = Math.random() * 5000 + 4000; // 4 to 9 seconds initially

  const timer = setTimeout(() => {
    if (gameOver) return;
    setBlueState(player, true);

    // stay blue for 0.8s ~ 1.5s
    const dur = Math.random() * 700 + 800;
    setTimeout(() => {
      if (player === 1 && p1Blue) {
        setBlueState(1, false);
      }
      if (player === 2 && p2Blue) {
        setBlueState(2, false);
      }
      if (!gameOver) scheduleBlueState(player);
    }, dur);

  }, delay);

  if (player === 1) p1BlueTimer = timer;
  else p2BlueTimer = timer;
}

function handleTap(player, x, y) {
  if (gameOver) return;

  if (player === 1 && p1Penalty) return;
  if (player === 2 && p2Penalty) return;

  if (player === 1 && p1Blue) {
    setBlueState(1, false);
    triggerPenalty(1);
    return;
  }
  if (player === 2 && p2Blue) {
    setBlueState(2, false);
    triggerPenalty(2);
    return;
  }

  if (player === 1) {
    p1Score++;
    if (x !== undefined && y !== undefined) spawnSparkle(p1Zone, x, y);

    // プログレスバー更新
    p1Progress.style.width = `${(p1Score / GOAL_TAPS) * 100}%`;
    p1TapsDisplay.textContent = p1Score;

    // シェイクアニメーション
    p1CarVisual.classList.remove('shake-p1');
    void p1CarVisual.offsetWidth; // reflow
    p1CarVisual.classList.add('shake-p1');

    updateCarVisuals(1, p1Score);

    // 勝利判定
    if (p1Score >= GOAL_TAPS) {
      declareWinner(1);
    }
  } else {
    p2Score++;
    if (x !== undefined && y !== undefined) spawnSparkle(p2Zone, x, y);

    // プログレスバー更新
    p2Progress.style.width = `${(p2Score / GOAL_TAPS) * 100}%`;
    p2TapsDisplay.textContent = p2Score;

    // シェイクアニメーション
    p2CarVisual.classList.remove('shake-p2');
    void p2CarVisual.offsetWidth; // reflow
    p2CarVisual.classList.add('shake-p2');

    updateCarVisuals(2, p2Score);

    // 勝利判定
    if (p2Score >= GOAL_TAPS) {
      declareWinner(2);
    }
  }
}

function declareWinner(player) {
  gameOver = true;
  winnerText.textContent = `PLAYER ${player} WINS!!`;
  winnerText.style.color = player === 1 ? 'var(--p1-color)' : 'var(--p2-color)';
  winnerText.style.textShadow = `0 0 10px rgba(0, 0, 0, 0.2)`;

  winnerImage.classList.add('show');
  resultScreen.classList.remove('hidden');
}

function resetGame() {
  p1Score = 0;
  p2Score = 0;
  gameOver = false;
  p1Penalty = false;
  p2Penalty = false;
  p1Blue = false;
  p2Blue = false;
  clearTimeout(p1PenaltyTimer);
  clearTimeout(p2PenaltyTimer);
  clearTimeout(p1BlueTimer);
  clearTimeout(p2BlueTimer);

  setBlueState(1, false);
  setBlueState(2, false);
  p1Zone.classList.remove('penalty-mode');
  p2Zone.classList.remove('penalty-mode');
  p1Instruction.textContent = 'TAP TO EAT!';
  p2Instruction.textContent = 'TAP TO EAT!';

  p1Progress.style.width = '0%';
  p2Progress.style.width = '0%';
  p1TapsDisplay.textContent = '0';
  p2TapsDisplay.textContent = '0';

  updateCarVisuals(1, 0);
  updateCarVisuals(2, 0);

  winnerImage.classList.remove('show');
  resultScreen.classList.add('hidden');

  scheduleBlueState(1);
  scheduleBlueState(2);
}

// iPhone用のマルチタッチ対応イベント（touchstartを使用）
p1Zone.addEventListener('touchstart', (e) => {
  e.preventDefault(); // デフォルトの動作（スクロール等）を防止
  for (let i = 0; i < e.changedTouches.length; i++) {
    const t = e.changedTouches[i];
    handleTap(1, t.clientX, t.clientY);
  }
}, { passive: false });

p2Zone.addEventListener('touchstart', (e) => {
  e.preventDefault();
  for (let i = 0; i < e.changedTouches.length; i++) {
    const t = e.changedTouches[i];
    handleTap(2, t.clientX, t.clientY);
  }
}, { passive: false });

// PCでのテスト用にmousedownも追加
p1Zone.addEventListener('mousedown', (e) => handleTap(1, e.clientX, e.clientY));
p2Zone.addEventListener('mousedown', (e) => handleTap(2, e.clientX, e.clientY));

// リスタートボタン
restartBtn.addEventListener('click', resetGame);
restartBtn.addEventListener('touchstart', (e) => {
  e.preventDefault();
  resetGame();
}, { passive: false });

// 初期の見た目をセット
updateCarVisuals(1, 0);
updateCarVisuals(2, 0);

// ゲーム開始
scheduleBlueState(1);
scheduleBlueState(2);

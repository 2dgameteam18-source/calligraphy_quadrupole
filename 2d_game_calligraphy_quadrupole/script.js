const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const parchmentCanvas = document.createElement('canvas');
parchmentCanvas.width = canvas.width;
parchmentCanvas.height = canvas.height;
const pCtx = parchmentCanvas.getContext('2d');

// UI Elements
const mainMenu = document.getElementById('main-menu');
const howToPlayPanel = document.getElementById('how-to-play-panel');
const levelSelectPanel = document.getElementById('level-select-panel');
const pauseOverlay = document.getElementById('pause-overlay');
const gameHud = document.getElementById('game-hud');

const hudLevelLabel = document.getElementById('hud-level-label');
const hudProgressFill = document.getElementById('hud-progress-fill');
const hudProgressText = document.getElementById('hud-progress-text');
const hudAttempts = document.getElementById('hud-attempts');
const hudField = document.getElementById('hud-field');

const btnPlay = document.getElementById('btn-play');
const btnHowToPlay = document.getElementById('btn-how-to-play');
const btnLevelSelect = document.getElementById('btn-level-select');
const btnSound = document.getElementById('btn-sound');
const btnHowBack = document.getElementById('btn-how-back');
const btnLevelStart = document.getElementById('btn-level-start');
const btnLevelBack = document.getElementById('btn-level-back');

const btnPause = document.getElementById('btn-pause');
const btnRestart = document.getElementById('btn-restart');
const btnHudMenu = document.getElementById('btn-hud-menu');
const btnResume = document.getElementById('btn-resume');
const btnPauseRestart = document.getElementById('btn-pause-restart');
const btnPauseMenu = document.getElementById('btn-pause-menu');
const levelButtons = document.querySelectorAll('.level-btn');

const LEVELS = {
  1: 'Level I: Novice Brush',
  2: 'Level II: Balanced Poles',
  3: 'Level III: Master Scroll'
};

let gameState = 'menu'; // 'menu' | 'playing' | 'paused'
let selectedLevel = 1;
let soundEnabled = true;
let audioCtx = null;

let attempts = 1;
let progress = 0;

const inkTrail = [];
const inkRipples = [];
let isPointerDown = false;

function init() {
  buildParchmentBackground();
  bindCanvasEvents();
  bindMenuEvents();
  bindKeyboardShortcuts();
  requestAnimationFrame(gameLoop);
}

function playTone(freq, duration = 0.08, type = 'sine', gainValue = 0.08) {
  if (!soundEnabled) return;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

  gain.gain.setValueAtTime(gainValue, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

function bindMenuEvents() {
  btnPlay.addEventListener('click', () => {
    playTone(520, 0.1, 'triangle');
    attempts = 1;
    startGame();
  });

  btnHowToPlay.addEventListener('click', () => {
    playTone(440, 0.07);
    mainMenu.classList.add('hidden');
    howToPlayPanel.classList.remove('hidden');
  });

  btnHowBack.addEventListener('click', () => {
    playTone(360, 0.07);
    howToPlayPanel.classList.add('hidden');
    mainMenu.classList.remove('hidden');
  });

  btnLevelSelect.addEventListener('click', () => {
    playTone(440, 0.07);
    mainMenu.classList.add('hidden');
    levelSelectPanel.classList.remove('hidden');
  });

  btnLevelBack.addEventListener('click', () => {
    playTone(360, 0.07);
    levelSelectPanel.classList.add('hidden');
    mainMenu.classList.remove('hidden');
  });

  levelButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedLevel = Number(btn.dataset.level);
      levelButtons.forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      playTone(480 + selectedLevel * 40, 0.07);
    });
  });

  btnLevelStart.addEventListener('click', () => {
    playTone(560, 0.1, 'triangle');
    levelSelectPanel.classList.add('hidden');
    attempts = 1;
    startGame();
  });

  btnSound.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    btnSound.textContent = soundEnabled ? 'Sound: On' : 'Sound: Off';
    btnSound.setAttribute('aria-pressed', String(soundEnabled));
    if (soundEnabled) {
      playTone(587.33, 0.1, 'sine');
    }
  });

  btnPause.addEventListener('click', togglePause);
  btnResume.addEventListener('click', togglePause);

  btnRestart.addEventListener('click', restartLevel);
  btnPauseRestart.addEventListener('click', restartLevel);

  btnHudMenu.addEventListener('click', returnToMenu);
  btnPauseMenu.addEventListener('click', returnToMenu);
}

function bindKeyboardShortcuts() {
  window.addEventListener('keydown', (e) => {
    if (gameState === 'menu') return;
    if (e.code === 'Space') {
      e.preventDefault();
      togglePause();
    } else if (e.key === 'r' || e.key === 'R') {
      restartLevel();
    }
  });
}

function startGame() {
  gameState = 'playing';
  progress = 0;
  inkTrail.length = 0;
  inkRipples.length = 0;
  mainMenu.classList.add('hidden');
  howToPlayPanel.classList.add('hidden');
  levelSelectPanel.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  gameHud.classList.remove('hidden');
  updateHud();
}

function togglePause() {
  if (gameState === 'playing') {
    gameState = 'paused';
    btnPause.textContent = 'Resume';
    pauseOverlay.classList.remove('hidden');
    playTone(330, 0.08);
  } else if (gameState === 'paused') {
    gameState = 'playing';
    btnPause.textContent = 'Pause';
    pauseOverlay.classList.add('hidden');
    playTone(490, 0.08);
  }
}

function restartLevel() {
  attempts += 1;
  progress = 0;
  inkTrail.length = 0;
  inkRipples.length = 0;
  gameState = 'playing';
  btnPause.textContent = 'Pause';
  pauseOverlay.classList.add('hidden');
  updateHud();
  playTone(420, 0.09, 'triangle');
}

function returnToMenu() {
  playTone(360, 0.08);
  gameState = 'menu';
  btnPause.textContent = 'Pause';
  pauseOverlay.classList.add('hidden');
  gameHud.classList.add('hidden');
  mainMenu.classList.remove('hidden');
}

function updateHud(fieldLabel = 'Balanced') {
  hudLevelLabel.textContent = LEVELS[selectedLevel] || LEVELS[1];
  const clamped = Math.min(100, Math.max(0, Math.round(progress)));
  hudProgressFill.style.width = `${clamped}%`;
  hudProgressText.textContent = `${clamped}%`;
  hudAttempts.textContent = `Attempts: ${attempts}`;
  hudField.textContent = `Field: ${fieldLabel}`;
}

function buildParchmentBackground() {
  const w = parchmentCanvas.width;
  const h = parchmentCanvas.height;

  const baseGrad = pCtx.createRadialGradient(w * 0.5, h * 0.45, 80, w * 0.5, h * 0.5, w * 0.72);
  baseGrad.addColorStop(0, '#f6ebd4');
  baseGrad.addColorStop(0.65, '#ebd8b3');
  baseGrad.addColorStop(1, '#d4b686');
  pCtx.fillStyle = baseGrad;
  pCtx.fillRect(0, 0, w, h);

  for (let i = 0; i < 2600; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const alpha = Math.random() * 0.045;
    pCtx.fillStyle = i % 2 === 0 ? `rgba(92, 62, 30, ${alpha})` : `rgba(255, 248, 232, ${alpha})`;
    pCtx.fillRect(x, y, Math.random() * 3 + 1, Math.random() * 2 + 1);
  }

  pCtx.strokeStyle = 'rgba(110, 75, 38, 0.35)';
  pCtx.lineWidth = 2;
  pCtx.strokeRect(22, 22, w - 44, h - 44);
  pCtx.strokeStyle = 'rgba(181, 56, 42, 0.25)';
  pCtx.lineWidth = 1;
  pCtx.strokeRect(28, 28, w - 56, h - 56);

  pCtx.strokeStyle = 'rgba(130, 96, 56, 0.1)';
  pCtx.lineWidth = 1;
  for (let x = 120; x < w - 80; x += 120) {
    pCtx.beginPath();
    pCtx.moveTo(x, 40);
    pCtx.lineTo(x, h - 40);
    pCtx.stroke();
  }

  drawBrushFlourish(pCtx, 48, 52);
  drawSealStamp(pCtx, w - 76, h - 76, '墨');
}

function drawBrushFlourish(targetCtx, x, y) {
  targetCtx.save();
  targetCtx.strokeStyle = 'rgba(30, 25, 21, 0.22)';
  targetCtx.lineCap = 'round';

  targetCtx.lineWidth = 4;
  targetCtx.beginPath();
  targetCtx.moveTo(x, y + 70);
  targetCtx.quadraticCurveTo(x + 14, y + 28, x + 46, y);
  targetCtx.stroke();

  targetCtx.lineWidth = 2.5;
  targetCtx.beginPath();
  targetCtx.moveTo(x + 18, y + 36);
  targetCtx.quadraticCurveTo(x + 42, y + 30, x + 64, y + 18);
  targetCtx.stroke();

  targetCtx.beginPath();
  targetCtx.moveTo(x + 28, y + 20);
  targetCtx.quadraticCurveTo(x + 38, y + 42, x + 56, y + 52);
  targetCtx.stroke();
  targetCtx.restore();
}

function drawSealStamp(targetCtx, x, y, char) {
  targetCtx.save();
  targetCtx.translate(x, y);
  targetCtx.rotate(-0.06);
  targetCtx.fillStyle = 'rgba(181, 56, 42, 0.78)';
  targetCtx.fillRect(0, 0, 34, 34);
  targetCtx.strokeStyle = 'rgba(140, 38, 27, 0.9)';
  targetCtx.lineWidth = 1.5;
  targetCtx.strokeRect(2, 2, 30, 30);

  targetCtx.fillStyle = '#f6ebd4';
  targetCtx.font = 'bold 18px Georgia, serif';
  targetCtx.textAlign = 'center';
  targetCtx.textBaseline = 'middle';
  targetCtx.fillText(char, 17, 18);
  targetCtx.restore();
}

function bindCanvasEvents() {
  canvas.addEventListener('pointerdown', (e) => {
    if (gameState === 'paused') return;
    isPointerDown = true;
    const pos = getCanvasPos(e);
    inkRipples.push({ x: pos.x, y: pos.y, radius: 4, alpha: 0.45 });
    addInkPoint(pos.x, pos.y, 6);
    if (gameState === 'playing') {
      playTone(300, 0.05, 'sine', 0.04);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (gameState === 'paused') return;
    const pos = getCanvasPos(e);
    addInkPoint(pos.x, pos.y, isPointerDown ? 5.5 : 2.5);

    if (gameState === 'playing' && isPointerDown) {
      progress = Math.min(100, progress + 0.35);
      const dx = Math.abs(pos.x - canvas.width / 2);
      const dy = Math.abs(pos.y - canvas.height / 2);
      const fieldLabel = dx + dy < 160 ? 'Focused' : dx > dy ? 'Horizontal Pull' : 'Vertical Pull';
      updateHud(fieldLabel);
    }
  });

  window.addEventListener('pointerup', () => {
    isPointerDown = false;
  });
}

function getCanvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * canvas.width,
    y: ((e.clientY - rect.top) / rect.height) * canvas.height
  };
}

function addInkPoint(x, y, size) {
  inkTrail.push({ x, y, size, alpha: 0.55 });
  if (inkTrail.length > 40) {
    inkTrail.shift();
  }
}

function update() {
  if (gameState === 'paused') return;

  for (let i = inkTrail.length - 1; i >= 0; i--) {
    inkTrail[i].alpha -= 0.015;
    inkTrail[i].size *= 0.985;
    if (inkTrail[i].alpha <= 0.02) {
      inkTrail.splice(i, 1);
    }
  }

  for (let i = inkRipples.length - 1; i >= 0; i--) {
    inkRipples[i].radius += 1.4;
    inkRipples[i].alpha -= 0.012;
    if (inkRipples[i].alpha <= 0.01) {
      inkRipples.splice(i, 1);
    }
  }
}

function render() {
  ctx.drawImage(parchmentCanvas, 0, 0);

  for (const ripple of inkRipples) {
    ctx.beginPath();
    ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(30, 25, 21, ${ripple.alpha})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  for (const pt of inkTrail) {
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(30, 25, 21, ${pt.alpha})`;
    ctx.fill();
  }
}

function gameLoop() {
  update();
  render();
  requestAnimationFrame(gameLoop);
}

init();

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
const winOverlay = document.getElementById('win-overlay');
const failOverlay = document.getElementById('fail-overlay');
const winSummary = document.getElementById('win-summary');
const gameHud = document.getElementById('game-hud');

const hudLevelLabel = document.getElementById('hud-level-label');
const hudProgressFill = document.getElementById('hud-progress-fill');
const hudProgressText = document.getElementById('hud-progress-text');
const hudAttempts = document.getElementById('hud-attempts');
const hudScore = document.getElementById('hud-score');
const hudField = document.getElementById('hud-field');
const tutorialBanner = document.getElementById('tutorial-banner');

const btnPlay = document.getElementById('btn-play');
const btnHowToPlay = document.getElementById('btn-how-to-play');
const btnLevelSelect = document.getElementById('btn-level-select');
const btnSound = document.getElementById('btn-sound');
const btnHowBack = document.getElementById('btn-how-back');
const btnLevelStart = document.getElementById('btn-level-start');
const btnLevelBack = document.getElementById('btn-level-back');

const btnSwitchField = document.getElementById('btn-switch-field');
const btnPause = document.getElementById('btn-pause');
const btnRestart = document.getElementById('btn-restart');
const btnHudMenu = document.getElementById('btn-hud-menu');
const btnResume = document.getElementById('btn-resume');
const btnPauseRestart = document.getElementById('btn-pause-restart');
const btnPauseMenu = document.getElementById('btn-pause-menu');
const btnWinNext = document.getElementById('btn-win-next');
const btnWinRetry = document.getElementById('btn-win-retry');
const btnWinMenu = document.getElementById('btn-win-menu');
const btnFailRetry = document.getElementById('btn-fail-retry');
const btnFailMenu = document.getElementById('btn-fail-menu');
const levelButtons = document.querySelectorAll('.level-btn');

const LEVELS = {
  1: 'Level I: The First Ink Journey',
  2: 'Level II: Balanced Poles (Medium)',
  3: 'Level III: Master Scroll'
};

const LEVEL_CONFIGS = {
  1: {
    pathwayWidth: 68,
    points: [
      { x: 110, y: 310 },
      { x: 250, y: 170 },
      { x: 430, y: 420 },
      { x: 640, y: 210 },
      { x: 830, y: 300 }
    ],
    quadrupoles: [{ cx: 470, cy: 300, offset: 92 }],
    highFrictionZones: [{ x: 560, y: 230, width: 110, height: 90 }],
    zeroFrictionZones: [{ x: 250, y: 150, width: 115, height: 85 }],
    inkSpills: [
      { x: 310, y: 255, radius: 24 },
      { x: 485, y: 345, radius: 22 },
      { x: 675, y: 315, radius: 22 }
    ],
    collector: { x: 830, y: 300, width: 46, height: 54 }
  },
  2: {
    pathwayWidth: 58,
    points: [
      { x: 95, y: 165 },
      { x: 235, y: 440 },
      { x: 425, y: 170 },
      { x: 595, y: 430 },
      { x: 745, y: 215 },
      { x: 850, y: 320 }
    ],
    quadrupoles: [
      { cx: 330, cy: 300, offset: 86, requiredConfig: 0 },
      { cx: 660, cy: 300, offset: 86, requiredConfig: 1 }
    ],
    highFrictionZones: [
      { x: 350, y: 200, width: 105, height: 85 },
      { x: 645, y: 255, width: 95, height: 80 }
    ],
    zeroFrictionZones: [
      { x: 185, y: 340, width: 105, height: 80 },
      { x: 455, y: 280, width: 95, height: 80 }
    ],
    inkSpills: [
      { x: 270, y: 365, radius: 22 },
      { x: 515, y: 285, radius: 24 },
      { x: 700, y: 275, radius: 22 }
    ],
    collector: { x: 850, y: 320, width: 46, height: 54 }
  },
  3: {
    pathwayWidth: 50,
    points: [
      { x: 85, y: 300 },
      { x: 165, y: 120 },
      { x: 295, y: 470 },
      { x: 420, y: 135 },
      { x: 525, y: 465 },
      { x: 645, y: 145 },
      { x: 760, y: 440 },
      { x: 865, y: 260 }
    ],
    branches: [
      [
        { x: 295, y: 470 },
        { x: 375, y: 340 },
        { x: 420, y: 135 }
      ],
      [
        { x: 525, y: 465 },
        { x: 620, y: 345 },
        { x: 760, y: 440 }
      ]
    ],
    quadrupoles: [
      { cx: 260, cy: 290, offset: 82, requiredConfig: 0 },
      { cx: 490, cy: 300, offset: 88, requiredConfig: 1 },
      { cx: 720, cy: 295, offset: 82, requiredConfig: 0 }
    ],
    highFrictionZones: [
      { x: 215, y: 295, width: 95, height: 80 },
      { x: 345, y: 285, width: 105, height: 85 },
      { x: 665, y: 250, width: 95, height: 80 }
    ],
    zeroFrictionZones: [
      { x: 310, y: 370, width: 95, height: 75 },
      { x: 575, y: 175, width: 105, height: 80 }
    ],
    inkSpills: [
      { x: 215, y: 285, radius: 21 },
      { x: 470, y: 300, radius: 22 },
      { x: 605, y: 315, radius: 21 },
      { x: 715, y: 310, radius: 20 }
    ],
    collector: { x: 865, y: 260, width: 46, height: 54 }
  }
};

const STORAGE_KEY = 'calligraphy_quadrupole_progress_v1';

let gameState = 'menu'; // 'menu' | 'playing' | 'paused' | 'won' | 'failing' | 'failed'
let selectedLevel = 1;
let soundEnabled = true;
let audioCtx = null;

let savedProgress = {
  unlockedLevel: 1,
  bestScores: { 1: 0, 2: 0, 3: 0 },
  bestTimes: { 1: null, 2: null, 3: null }
};

let attempts = 1;
let score = 0;
let progress = 0;
let animTime = 0;
let levelStartTime = 0;

// Game Objects (Phase 5)
const pathway = {
  width: 68,
  points: [
    { x: 110, y: 310 },
    { x: 250, y: 170 },
    { x: 430, y: 420 },
    { x: 640, y: 210 },
    { x: 830, y: 300 }
  ]
};

const ionParticle = {
  x: 110,
  y: 310,
  radius: 10,
  vx: 0,
  vy: 0,
  accel: 0.32,
  maxSpeed: 4.2,
  friction: 0.94
};

const pathwaySamples = [];
const keysPressed = new Set();
let pointerTarget = null;

const quadrupoles = [];

const highFrictionZones = [];
const zeroFrictionZones = [];
let currentDamping = 0.94;
let currentMaxSpeed = 4.2;

let lastMoveSoundTime = 0;

const inkSpills = [
  { x: 310, y: 255, radius: 26 },
  { x: 675, y: 315, radius: 22 }
];

const collector = {
  x: 830,
  y: 300,
  width: 46,
  height: 54
};

const inkTrail = [];
const inkRipples = [];
const inkSplatters = [];
let isPointerDown = false;

function init() {
  loadSavedProgress();
  buildParchmentBackground();
  loadLevel(selectedLevel);
  bindCanvasEvents();
  bindMenuEvents();
  bindKeyboardShortcuts();
  refreshLevelButtons();
  requestAnimationFrame(gameLoop);
}

function loadSavedProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      savedProgress.unlockedLevel = Math.max(1, Number(parsed.unlockedLevel) || 1);
      if (parsed.bestScores) Object.assign(savedProgress.bestScores, parsed.bestScores);
      if (parsed.bestTimes) Object.assign(savedProgress.bestTimes, parsed.bestTimes);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedProgress));
  } catch {
    // Ignore storage errors
  }
}

function refreshLevelButtons() {
  levelButtons.forEach((btn) => {
    const lvl = Number(btn.dataset.level);
    const isLocked = lvl > savedProgress.unlockedLevel;
    btn.classList.toggle('locked', isLocked);
    btn.disabled = isLocked;
  });
}

function loadLevel(levelNum) {
  const cfg = LEVEL_CONFIGS[levelNum] || LEVEL_CONFIGS[1];
  pathway.width = cfg.pathwayWidth;
  pathway.points = cfg.points.map((p) => ({ ...p }));
  pathway.branches = (cfg.branches || []).map((b) => b.map((p) => ({ ...p })));

  quadrupoles.length = 0;
  for (const qCfg of cfg.quadrupoles) {
    quadrupoles.push({
      cx: qCfg.cx,
      cy: qCfg.cy,
      offset: qCfg.offset,
      poleRadius: 20,
      config: 0,
      requiredConfig: qCfg.requiredConfig,
      poles: [
        { label: 'N', dx: 0, dy: -qCfg.offset, polarity: 1 },
        { label: 'S', dx: 0, dy: qCfg.offset, polarity: 1 },
        { label: 'E', dx: qCfg.offset, dy: 0, polarity: -1 },
        { label: 'W', dx: -qCfg.offset, dy: 0, polarity: -1 }
      ]
    });
  }

  highFrictionZones.length = 0;
  for (const z of cfg.highFrictionZones || []) {
    highFrictionZones.push({ ...z });
  }
  zeroFrictionZones.length = 0;
  for (const z of cfg.zeroFrictionZones || []) {
    zeroFrictionZones.push({ ...z });
  }
  currentDamping = ionParticle.friction;
  currentMaxSpeed = ionParticle.maxSpeed;
  inkSpills.length = 0;
  for (const s of cfg.inkSpills) {
    inkSpills.push({ ...s });
  }
  Object.assign(collector, cfg.collector);

  ionParticle.x = pathway.points[0].x;
  ionParticle.y = pathway.points[0].y;
  ionParticle.vx = 0;
  ionParticle.vy = 0;

  buildPathwaySamples();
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
      const lvl = Number(btn.dataset.level);
      if (lvl > savedProgress.unlockedLevel) return;
      selectedLevel = lvl;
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

  btnSwitchField.addEventListener('click', toggleQuadrupoleConfig);
  btnPause.addEventListener('click', togglePause);
  btnResume.addEventListener('click', togglePause);

  btnRestart.addEventListener('click', restartLevel);
  btnPauseRestart.addEventListener('click', restartLevel);

  btnHudMenu.addEventListener('click', returnToMenu);
  btnPauseMenu.addEventListener('click', returnToMenu);
  btnWinNext.addEventListener('click', () => {
    if (selectedLevel < 3) {
      selectedLevel += 1;
      attempts = 1;
      startGame();
    } else {
      returnToMenu();
    }
  });
  btnWinRetry.addEventListener('click', restartLevel);
  btnWinMenu.addEventListener('click', returnToMenu);
  btnFailRetry.addEventListener('click', restartLevel);
  btnFailMenu.addEventListener('click', returnToMenu);
}

function bindKeyboardShortcuts() {
  window.addEventListener('keydown', (e) => {
    keysPressed.add(e.key.toLowerCase());
    if (gameState === 'menu') return;
    if (e.code === 'Space') {
      e.preventDefault();
      if (gameState === 'playing') {
        toggleQuadrupoleConfig();
      }
    } else if (e.key === 'p' || e.key === 'P') {
      togglePause();
    } else if (e.key === 'r' || e.key === 'R') {
      restartLevel();
    }
  });

  window.addEventListener('keyup', (e) => {
    keysPressed.delete(e.key.toLowerCase());
  });
}

function startGame() {
  gameState = 'playing';
  score = 0;
  progress = 0;
  levelStartTime = performance.now();
  loadLevel(selectedLevel);
  inkTrail.length = 0;
  inkRipples.length = 0;
  mainMenu.classList.add('hidden');
  howToPlayPanel.classList.add('hidden');
  levelSelectPanel.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  winOverlay.classList.add('hidden');
  failOverlay.classList.add('hidden');
  tutorialBanner.classList.remove('hidden');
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
  levelStartTime = performance.now();
  ionParticle.x = pathway.points[0].x;
  ionParticle.y = pathway.points[0].y;
  ionParticle.vx = 0;
  ionParticle.vy = 0;
  inkTrail.length = 0;
  inkRipples.length = 0;
  gameState = 'playing';
  btnPause.textContent = 'Pause';
  pauseOverlay.classList.add('hidden');
  winOverlay.classList.add('hidden');
  failOverlay.classList.add('hidden');
  updateHud();
  playTone(420, 0.09, 'triangle');
}

function returnToMenu() {
  playTone(360, 0.08);
  gameState = 'menu';
  btnPause.textContent = 'Pause';
  pauseOverlay.classList.add('hidden');
  winOverlay.classList.add('hidden');
  failOverlay.classList.add('hidden');
  gameHud.classList.add('hidden');
  mainMenu.classList.remove('hidden');
}

function toggleQuadrupoleConfig() {
  if (quadrupoles.length === 0) return;
  const nextConfig = quadrupoles[0].config === 0 ? 1 : 0;
  for (const q of quadrupoles) {
    q.config = nextConfig;
    for (const pole of q.poles) {
      pole.polarity *= -1;
    }
  }
  const configName = nextConfig === 0 ? 'Config A (N/S+)' : 'Config B (E/W+)';
  hudField.textContent = `Field: ${configName}`;
  playTone(nextConfig === 0 ? 520 : 640, 0.08, 'triangle', 0.07);
}

function updateHud(fieldLabel = null) {
  hudLevelLabel.textContent = LEVELS[selectedLevel] || LEVELS[1];
  const clamped = Math.min(100, Math.max(0, Math.round(progress)));
  hudProgressFill.style.width = `${clamped}%`;
  hudProgressText.textContent = `${clamped}%`;
  hudAttempts.textContent = `Attempts: ${attempts}`;
  hudScore.textContent = `Score: ${score}`;
  if (progress > 15) {
    tutorialBanner.classList.add('hidden');
  }
  if (fieldLabel) {
    hudField.textContent = `Field: ${fieldLabel}`;
  } else {
    const activeConfig = quadrupoles[0] ? quadrupoles[0].config : 0;
    const configName = activeConfig === 0 ? 'Config A (N/S+)' : 'Config B (E/W+)';
    hudField.textContent = `Field: ${configName}`;
  }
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
  drawBrushFlourish(pCtx, 52, h - 122);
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
    pointerTarget = pos;
    inkRipples.push({ x: pos.x, y: pos.y, radius: 4, alpha: 0.45 });
    addInkPoint(pos.x, pos.y, 6);
    if (gameState === 'playing') {
      playTone(300, 0.05, 'sine', 0.04);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (gameState === 'paused') return;
    const pos = getCanvasPos(e);
    if (isPointerDown) {
      pointerTarget = pos;
    }
    addInkPoint(pos.x, pos.y, isPointerDown ? 5.5 : 2.5);
  });

  window.addEventListener('pointerup', () => {
    isPointerDown = false;
    pointerTarget = null;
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
  animTime += 0.04;

  if (gameState === 'playing') {
    updateIonMovement();
    enforceTubeBoundary();
    checkCollisions();
  }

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

  for (let i = inkSplatters.length - 1; i >= 0; i--) {
    const s = inkSplatters[i];
    s.x += s.vx;
    s.y += s.vy;
    s.vx *= 0.92;
    s.vy *= 0.92;
    s.alpha -= 0.025;
    if (s.alpha <= 0.02) {
      inkSplatters.splice(i, 1);
    }
  }
}

function render() {
  ctx.drawImage(parchmentCanvas, 0, 0);

  if (gameState !== 'menu') {
    drawLevelVisuals();
    drawPathway();
    drawFrictionZones();
    drawZeroFrictionZones();
    drawInkSpills();
    drawQuadrupoles();
    drawCollector();
    drawIonParticle();
  }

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

  for (const s of inkSplatters) {
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(26, 21, 18, ${s.alpha})`;
    ctx.fill();
  }
}

function gameLoop() {
  update();
  render();
  requestAnimationFrame(gameLoop);
}

// --- Phase 5 & 18: Game Object Renderers ---

function drawLevelVisuals() {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillStyle = 'rgba(138, 109, 70, 0.08)';
  const watermark = selectedLevel === 1 ? '初' : selectedLevel === 2 ? '平衡' : '極';
  ctx.fillText(watermark, canvas.width / 2, canvas.height / 2);
  ctx.restore();
}

function tracePathwayCurve(targetCtx, pts = pathway.points) {
  targetCtx.beginPath();
  targetCtx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i].x + pts[i + 1].x) / 2;
    const midY = (pts[i].y + pts[i + 1].y) / 2;
    targetCtx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
  }
  const last = pts[pts.length - 1];
  targetCtx.lineTo(last.x, last.y);
}

function drawPathway() {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const allPaths = [pathway.points, ...(pathway.branches || [])];

  // Outer sumi-ink tube border
  for (const pts of allPaths) {
    tracePathwayCurve(ctx, pts);
    ctx.strokeStyle = 'rgba(42, 32, 24, 0.72)';
    ctx.lineWidth = pathway.width + 8;
    ctx.stroke();
  }

  // Inner parchment channel
  for (const pts of allPaths) {
    tracePathwayCurve(ctx, pts);
    ctx.strokeStyle = '#f8eed9';
    ctx.lineWidth = pathway.width;
    ctx.stroke();
  }

  // Subtle center guide line
  for (const pts of allPaths) {
    tracePathwayCurve(ctx, pts);
    ctx.setLineDash([8, 10]);
    ctx.strokeStyle = 'rgba(138, 109, 70, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

function drawFrictionZones() {
  for (const zone of highFrictionZones) {
    const { x, y, width, height } = zone;
    ctx.save();
    ctx.fillStyle = 'rgba(186, 136, 72, 0.28)';
    ctx.strokeStyle = 'rgba(138, 92, 38, 0.75)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.fillRect(x, y, width, height);
    ctx.strokeRect(x, y, width, height);

    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(120, 78, 32, 0.35)';
    ctx.lineWidth = 1;
    for (let i = 10; i < width; i += 14) {
      ctx.beginPath();
      ctx.moveTo(x + i, y + 8);
      ctx.lineTo(x + i - 6, y + height - 8);
      ctx.stroke();
    }

    ctx.fillStyle = '#6b471e';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIGH FRICTION', x + width / 2, y + height - 8);
    ctx.restore();
  }
}

function drawZeroFrictionZones() {
  for (const zone of zeroFrictionZones) {
    const { x, y, width, height } = zone;
    ctx.save();
    ctx.fillStyle = 'rgba(72, 148, 130, 0.18)';
    ctx.strokeStyle = 'rgba(48, 118, 102, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.fillRect(x, y, width, height);
    ctx.strokeRect(x, y, width, height);

    ctx.fillStyle = '#255c4f';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('ZERO FRICTION', x + width / 2, y + height - 8);
    ctx.restore();
  }
}

function drawInkSpills() {
  for (const spill of inkSpills) {
    ctx.save();
    ctx.translate(spill.x, spill.y);
    ctx.fillStyle = 'rgba(26, 21, 18, 0.88)';

    // Organic blotch lobes
    const lobes = 7;
    ctx.beginPath();
    for (let i = 0; i <= lobes; i++) {
      const angle = (i / lobes) * Math.PI * 2;
      const r = spill.radius * (0.82 + 0.24 * Math.sin(i * 2.3 + spill.x));
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    // Glossy ink highlight
    ctx.fillStyle = 'rgba(246, 235, 212, 0.22)';
    ctx.beginPath();
    ctx.arc(-spill.radius * 0.28, -spill.radius * 0.28, spill.radius * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawQuadrupoles() {
  for (const q of quadrupoles) {
    const { cx, cy, offset, poleRadius, poles, config } = q;
    ctx.save();

    // Subtle rotating quadrupole field ring + inner pulse
    const pulse = 1 + Math.sin(animTime * 2.2) * 0.05;
    ctx.strokeStyle = config === 0 ? 'rgba(181, 56, 42, 0.32)' : 'rgba(45, 59, 78, 0.32)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = -animTime * 8;
    ctx.beginPath();
    ctx.arc(cx, cy, offset * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    for (const pole of poles) {
      const px = cx + pole.dx;
      const py = cy + pole.dy;
      const isPositive = pole.polarity > 0;

      // Pole glow aura
      const glow = ctx.createRadialGradient(px, py, 2, px, py, poleRadius * 1.65 * pulse);
      glow.addColorStop(0, isPositive ? 'rgba(181, 56, 42, 0.45)' : 'rgba(58, 107, 140, 0.45)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, py, poleRadius * 1.65 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(px, py, poleRadius, 0, Math.PI * 2);
      ctx.fillStyle = isPositive ? '#b5382a' : '#2d3b4e';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#c89b4b';
      ctx.stroke();

      ctx.fillStyle = '#f9ebd2';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${pole.label}${isPositive ? '+' : '−'}`, px, py + 1);
    }

    if (q.requiredConfig !== undefined) {
      const matched = config === q.requiredConfig;
      ctx.fillStyle = matched ? '#255c4f' : '#9f2d20';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(`REQ: ${q.requiredConfig === 0 ? 'A' : 'B'}`, cx, cy - offset - 28);
    }
    ctx.restore();
  }
}

function drawCollector() {
  const { x, y, width, height } = collector;
  ctx.save();
  ctx.translate(x, y);

  const grad = ctx.createLinearGradient(-width / 2, -height / 2, width / 2, height / 2);
  grad.addColorStop(0, '#f3d27a');
  grad.addColorStop(0.5, '#c89b4b');
  grad.addColorStop(1, '#8a6220');

  // Golden aura shimmer
  const shimmer = 1 + Math.sin(animTime * 2.5) * 0.08;
  ctx.strokeStyle = 'rgba(200, 155, 75, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect((-width / 2 - 5) * shimmer, (-height / 2 - 5) * shimmer, (width + 10) * shimmer, (height + 10) * shimmer, 10);
  ctx.stroke();

  // Golden vessel body
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#5c3f10';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-width / 2, -height / 2, width, height, 8);
  ctx.fill();
  ctx.stroke();

  // Inner rim & shimmer
  ctx.strokeStyle = 'rgba(255, 248, 220, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-width / 2 + 5, -height / 2 + 5, width - 10, height - 10);

  ctx.fillStyle = '#4a310b';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('金', 0, 1);
  ctx.restore();
}

function drawIonParticle() {
  const pulse = 1 + Math.sin(animTime * 2) * 0.14;
  const { x, y, radius } = ionParticle;
  ctx.save();

  // Outer warm glow
  const glow = ctx.createRadialGradient(x, y, 2, x, y, radius * 2.6 * pulse);
  glow.addColorStop(0, 'rgba(255, 232, 148, 0.95)');
  glow.addColorStop(0.45, 'rgba(218, 152, 54, 0.55)');
  glow.addColorStop(1, 'rgba(218, 152, 54, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius * 2.6 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Core particle
  ctx.fillStyle = '#fff8dc';
  ctx.strokeStyle = '#c89b4b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// --- Phase 6: Ion Movement, Tube Boundary & Collisions ---

function sampleCurvePoints(pts, targetArray) {
  let prevX = pts[0].x;
  let prevY = pts[0].y;
  const stepsPerSeg = 28;

  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i].x + pts[i + 1].x) / 2;
    const midY = (pts[i].y + pts[i + 1].y) / 2;
    for (let s = 0; s <= stepsPerSeg; s++) {
      const t = s / stepsPerSeg;
      const inv = 1 - t;
      const x = inv * inv * prevX + 2 * inv * t * pts[i].x + t * t * midX;
      const y = inv * inv * prevY + 2 * inv * t * pts[i].y + t * t * midY;
      targetArray.push({ x, y });
    }
    prevX = midX;
    prevY = midY;
  }

  const last = pts[pts.length - 1];
  for (let s = 1; s <= stepsPerSeg; s++) {
    const t = s / stepsPerSeg;
    targetArray.push({
      x: prevX + (last.x - prevX) * t,
      y: prevY + (last.y - prevY) * t
    });
  }
}

function buildPathwaySamples() {
  pathwaySamples.length = 0;
  sampleCurvePoints(pathway.points, pathwaySamples);
  for (const branchPts of pathway.branches || []) {
    sampleCurvePoints(branchPts, pathwaySamples);
  }
}

function updateIonMovement() {
  let dirX = 0;
  let dirY = 0;

  if (keysPressed.has('arrowright') || keysPressed.has('d')) dirX += 1;
  if (keysPressed.has('arrowleft') || keysPressed.has('a')) dirX -= 1;
  if (keysPressed.has('arrowdown') || keysPressed.has('s')) dirY += 1;
  if (keysPressed.has('arrowup') || keysPressed.has('w')) dirY -= 1;

  if (pointerTarget && isPointerDown) {
    const dx = pointerTarget.x - ionParticle.x;
    const dy = pointerTarget.y - ionParticle.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 6) {
      dirX = dx / dist;
      dirY = dy / dist;
    }
  } else if (dirX !== 0 || dirY !== 0) {
    const len = Math.hypot(dirX, dirY);
    dirX /= len;
    dirY /= len;
  }

  ionParticle.vx += dirX * ionParticle.accel;
  ionParticle.vy += dirY * ionParticle.accel;

  // Apply quadrupole field force from every mechanism within range
  let fieldMismatch = false;
  for (const q of quadrupoles) {
    const qDx = ionParticle.x - q.cx;
    const qDy = ionParticle.y - q.cy;
    const qDist = Math.hypot(qDx, qDy);
    if (qDist < 220) {
      const strength = 0.0022 * (1 - qDist / 220);
      if (q.config === 0) {
        // Config A (N/S +, E/W -): focuses vertically, pulls horizontally
        ionParticle.vy -= qDy * strength;
        ionParticle.vx += qDx * strength;
      } else {
        // Config B (N/S -, E/W +): focuses horizontally, pulls vertically
        ionParticle.vx -= qDx * strength;
        ionParticle.vy += qDy * strength;
      }

      if (q.requiredConfig !== undefined && qDist < 120 && q.config !== q.requiredConfig) {
        fieldMismatch = true;
        ionParticle.vx *= 0.78;
        ionParticle.vy *= 0.78;
        if (qDist < 90 && qDist > 1) {
          // Gentle repelling barrier until the player switches to the required configuration
          ionParticle.vx += (qDx / qDist) * 0.45;
          ionParticle.vy += (qDy / qDist) * 0.45;
        }
      }
    }
  }

  const isInsideZone = (zone) =>
    ionParticle.x >= zone.x &&
    ionParticle.x <= zone.x + zone.width &&
    ionParticle.y >= zone.y &&
    ionParticle.y <= zone.y + zone.height;

  const inHighFriction = highFrictionZones.some(isInsideZone);
  const inZeroFriction = zeroFrictionZones.some(isInsideZone);

  const targetDamping = inHighFriction ? 0.78 : inZeroFriction ? 1.02 : ionParticle.friction;
  const targetMaxSpeed = inHighFriction ? 2.1 : inZeroFriction ? 6.2 : ionParticle.maxSpeed;

  // Smooth consecutive friction transition
  currentDamping += (targetDamping - currentDamping) * 0.12;
  currentMaxSpeed += (targetMaxSpeed - currentMaxSpeed) * 0.12;

  ionParticle.vx *= currentDamping;
  ionParticle.vy *= currentDamping;

  const speed = Math.hypot(ionParticle.vx, ionParticle.vy);
  if (speed > currentMaxSpeed) {
    ionParticle.vx = (ionParticle.vx / speed) * currentMaxSpeed;
    ionParticle.vy = (ionParticle.vy / speed) * currentMaxSpeed;
  }

  ionParticle.x += ionParticle.vx;
  ionParticle.y += ionParticle.vy;

  const now = performance.now();
  if (speed > 1.2 && now - lastMoveSoundTime > 190) {
    lastMoveSoundTime = now;
    playTone(240 + speed * 35, 0.045, 'sine', 0.025);
  }

  const activeConfig = quadrupoles[0] ? quadrupoles[0].config : 0;
  const configName = activeConfig === 0 ? 'Config A (N/S+)' : 'Config B (E/W+)';
  const fieldLabel = fieldMismatch
    ? 'Mismatch! Switch Field (Space)'
    : inHighFriction
      ? `${configName} • High Friction`
      : inZeroFriction
        ? `${configName} • Zero Friction`
        : configName;
  updateHud(fieldLabel);
}

function enforceTubeBoundary() {
  if (pathwaySamples.length === 0) return;

  let closestIdx = 0;
  let minDistSq = Infinity;
  for (let i = 0; i < pathwaySamples.length; i++) {
    const dx = ionParticle.x - pathwaySamples[i].x;
    const dy = ionParticle.y - pathwaySamples[i].y;
    const dSq = dx * dx + dy * dy;
    if (dSq < minDistSq) {
      minDistSq = dSq;
      closestIdx = i;
    }
  }

  progress = (closestIdx / (pathwaySamples.length - 1)) * 100;

  const maxRadius = pathway.width / 2 - ionParticle.radius;
  const dist = Math.sqrt(minDistSq);
  if (dist > maxRadius && dist > 0) {
    const nx = (ionParticle.x - pathwaySamples[closestIdx].x) / dist;
    const ny = (ionParticle.y - pathwaySamples[closestIdx].y) / dist;
    ionParticle.x = pathwaySamples[closestIdx].x + nx * maxRadius;
    ionParticle.y = pathwaySamples[closestIdx].y + ny * maxRadius;

    // Dampen outward velocity along the wall normal
    const dot = ionParticle.vx * nx + ionParticle.vy * ny;
    if (dot > 0) {
      ionParticle.vx -= 1.2 * dot * nx;
      ionParticle.vy -= 1.2 * dot * ny;
      if (dot > 0.8) {
        playTone(210, 0.04, 'sine', 0.035);
      }
    }
  }
}

function checkCollisions() {
  // Ink spill obstacles -> Accurate collision + splatter failure animation
  for (const spill of inkSpills) {
    const dx = ionParticle.x - spill.x;
    const dy = ionParticle.y - spill.y;
    const dist = Math.hypot(dx, dy);
    if (dist < ionParticle.radius + spill.radius * 0.85) {
      playTone(150, 0.2, 'sawtooth', 0.09);
      inkRipples.push({ x: ionParticle.x, y: ionParticle.y, radius: 6, alpha: 0.8 });
      inkRipples.push({ x: ionParticle.x, y: ionParticle.y, radius: 14, alpha: 0.55 });
      for (let i = 0; i < 14; i++) {
        const angle = (i / 14) * Math.PI * 2 + Math.random() * 0.3;
        const spd = 1.5 + Math.random() * 3.2;
        inkSplatters.push({
          x: ionParticle.x,
          y: ionParticle.y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          size: 2.5 + Math.random() * 3.5,
          alpha: 0.9
        });
      }
      ionParticle.vx = 0;
      ionParticle.vy = 0;
      gameState = 'failing';
      updateHud('Ink Spilled!');
      setTimeout(() => {
        if (gameState === 'failing') {
          gameState = 'failed';
          failOverlay.classList.remove('hidden');
        }
      }, 420);
      return;
    }
  }

  // Golden collection container -> Winning condition
  const halfW = collector.width / 2;
  const halfH = collector.height / 2;
  if (
    Math.abs(ionParticle.x - collector.x) < halfW &&
    Math.abs(ionParticle.y - collector.y) < halfH
  ) {
    progress = 100;
    const elapsedSec = Math.max(0.1, (performance.now() - levelStartTime) / 1000);
    const timeStr = elapsedSec.toFixed(1);
    score = Math.max(100, selectedLevel * 1000 - (attempts - 1) * 150 - Math.floor(elapsedSec * 5));

    if (selectedLevel >= savedProgress.unlockedLevel && selectedLevel < 3) {
      savedProgress.unlockedLevel = selectedLevel + 1;
    }
    if (score > (savedProgress.bestScores[selectedLevel] || 0)) {
      savedProgress.bestScores[selectedLevel] = score;
    }
    if (
      savedProgress.bestTimes[selectedLevel] === null ||
      elapsedSec < savedProgress.bestTimes[selectedLevel]
    ) {
      savedProgress.bestTimes[selectedLevel] = Number(timeStr);
    }
    saveProgress();
    refreshLevelButtons();

    ionParticle.vx = 0;
    ionParticle.vy = 0;
    gameState = 'won';
    updateHud('Collected!');
    winSummary.textContent = `Completed in ${attempts} ${attempts === 1 ? 'attempt' : 'attempts'} • Time: ${timeStr}s • Score: ${score}`;
    winOverlay.classList.remove('hidden');
    playTone(587.33, 0.12, 'triangle', 0.09);
    setTimeout(() => playTone(880, 0.22, 'triangle', 0.09), 90);
  }
}

init();

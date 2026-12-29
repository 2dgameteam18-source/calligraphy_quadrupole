const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const parchmentCanvas = document.createElement('canvas');
parchmentCanvas.width = canvas.width;
parchmentCanvas.height = canvas.height;
const pCtx = parchmentCanvas.getContext('2d');

const inkTrail = [];
const inkRipples = [];
let isPointerDown = false;

function init() {
  buildParchmentBackground();
  bindEvents();
  requestAnimationFrame(gameLoop);
}

function buildParchmentBackground() {
  const w = parchmentCanvas.width;
  const h = parchmentCanvas.height;

  // Warm aged parchment base gradient
  const baseGrad = pCtx.createRadialGradient(w * 0.5, h * 0.45, 80, w * 0.5, h * 0.5, w * 0.72);
  baseGrad.addColorStop(0, '#f6ebd4');
  baseGrad.addColorStop(0.65, '#ebd8b3');
  baseGrad.addColorStop(1, '#d4b686');
  pCtx.fillStyle = baseGrad;
  pCtx.fillRect(0, 0, w, h);

  // Subtle paper grain and aged fibers
  for (let i = 0; i < 2600; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const alpha = Math.random() * 0.045;
    pCtx.fillStyle = i % 2 === 0 ? `rgba(92, 62, 30, ${alpha})` : `rgba(255, 248, 232, ${alpha})`;
    pCtx.fillRect(x, y, Math.random() * 3 + 1, Math.random() * 2 + 1);
  }

  // Traditional scroll double-border
  pCtx.strokeStyle = 'rgba(110, 75, 38, 0.35)';
  pCtx.lineWidth = 2;
  pCtx.strokeRect(22, 22, w - 44, h - 44);
  pCtx.strokeStyle = 'rgba(181, 56, 42, 0.25)';
  pCtx.lineWidth = 1;
  pCtx.strokeRect(28, 28, w - 56, h - 56);

  // Faint calligraphy ruling lines
  pCtx.strokeStyle = 'rgba(130, 96, 56, 0.1)';
  pCtx.lineWidth = 1;
  for (let x = 120; x < w - 80; x += 120) {
    pCtx.beginPath();
    pCtx.moveTo(x, 40);
    pCtx.lineTo(x, h - 40);
    pCtx.stroke();
  }

  // Decorative ink-brush bamboo/stroke motif in top-left corner
  drawBrushFlourish(pCtx, 48, 52);

  // Traditional vermilion seal stamp in bottom-right corner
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

function bindEvents() {
  canvas.addEventListener('pointerdown', (e) => {
    isPointerDown = true;
    const pos = getCanvasPos(e);
    inkRipples.push({ x: pos.x, y: pos.y, radius: 4, alpha: 0.45 });
    addInkPoint(pos.x, pos.y, 6);
  });

  canvas.addEventListener('pointermove', (e) => {
    const pos = getCanvasPos(e);
    addInkPoint(pos.x, pos.y, isPointerDown ? 5.5 : 2.5);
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

  // Interactive ink-wash ripples
  for (const ripple of inkRipples) {
    ctx.beginPath();
    ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(30, 25, 21, ${ripple.alpha})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Interactive ink-brush cursor trail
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

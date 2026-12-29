const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

function init() {
  clearCanvas();
  requestAnimationFrame(gameLoop);
}

function clearCanvas() {
  ctx.fillStyle = '#0b0b0f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function update() {
  // Game state updates will go here
}

function render() {
  clearCanvas();
  // Game rendering will go here
}

function gameLoop() {
  update();
  render();
  requestAnimationFrame(gameLoop);
}

init();

"use strict";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const gameState = {
  lastTimestamp: 0,
  elapsedTime: 0,
  isRunning: true,
};

/**
 * Update game state.
 * @param {number} dt - Delta time in seconds.
 */
function update(dt) {
  gameState.elapsedTime += dt;
}

/**
 * Render the current frame to the canvas.
 * @param {CanvasRenderingContext2D} context
 */
function render(context) {
  context.clearRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = "#111722";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = "#e6edf3";
  context.font = "600 28px system-ui, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("G0655 Chronicle Chronograph", canvas.width / 2, canvas.height / 2 - 16);

  context.fillStyle = "#8b9bb4";
  context.font = "400 15px system-ui, sans-serif";
  context.fillText(
    `Canvas Ready — ${gameState.elapsedTime.toFixed(1)}s`,
    canvas.width / 2,
    canvas.height / 2 + 20
  );
}

/**
 * Main animation loop.
 * @param {number} timestamp
 */
function gameLoop(timestamp) {
  if (!gameState.isRunning) {
    return;
  }

  if (gameState.lastTimestamp === 0) {
    gameState.lastTimestamp = timestamp;
  }

  const dt = Math.min((timestamp - gameState.lastTimestamp) / 1000, 0.1);
  gameState.lastTimestamp = timestamp;

  update(dt);
  render(ctx);

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);

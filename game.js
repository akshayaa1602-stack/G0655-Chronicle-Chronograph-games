"use strict";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const chronoReadout = document.getElementById("chronoReadout");

const ROMAN_NUMERALS = [
  "XII", "I", "II", "III", "IV", "V",
  "VI", "VII", "VIII", "IX", "X", "XI",
];

const gameState = {
  lastTimestamp: 0,
  elapsedTime: 0,
  isRunning: true,
};

/**
 * Format elapsed seconds as MM:SS for the chronograph badge.
 * @param {number} totalSeconds
 * @returns {string}
 */
function formatChrono(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `HORA ${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/**
 * Update game state.
 * @param {number} dt - Delta time in seconds.
 */
function update(dt) {
  gameState.elapsedTime += dt;
  if (chronoReadout) {
    chronoReadout.textContent = formatChrono(gameState.elapsedTime);
  }
}

/**
 * Draw parchment background and manuscript ruling lines.
 * @param {CanvasRenderingContext2D} context
 */
function drawParchmentBackground(context) {
  const grad = context.createRadialGradient(
    canvas.width * 0.5,
    canvas.height * 0.45,
    40,
    canvas.width * 0.5,
    canvas.height * 0.5,
    canvas.width * 0.65
  );
  grad.addColorStop(0, "#fbf2dc");
  grad.addColorStop(0.65, "#f0dfb9");
  grad.addColorStop(1, "#d9be8d");

  context.fillStyle = grad;
  context.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle manuscript ruling lines
  context.strokeStyle = "rgba(122, 84, 24, 0.12)";
  context.lineWidth = 1;
  for (let y = 48; y < canvas.height - 36; y += 28) {
    context.beginPath();
    context.moveTo(36, y);
    context.lineTo(canvas.width - 36, y);
    context.stroke();
  }

  // Inner gold & ink border
  context.strokeStyle = "#7a5418";
  context.lineWidth = 2;
  context.strokeRect(16, 16, canvas.width - 32, canvas.height - 32);

  context.strokeStyle = "#c29237";
  context.lineWidth = 1;
  context.strokeRect(22, 22, canvas.width - 44, canvas.height - 44);
}

/**
 * Draw an astrolabe-inspired medieval chronograph dial.
 * @param {CanvasRenderingContext2D} context
 * @param {number} cx
 * @param {number} cy
 * @param {number} radius
 * @param {number} elapsed
 */
function drawChronographDial(context, cx, cy, radius, elapsed) {
  context.save();
  context.translate(cx, cy);

  // Outer brass & gold rings
  context.beginPath();
  context.arc(0, 0, radius, 0, Math.PI * 2);
  context.fillStyle = "rgba(251, 242, 220, 0.85)";
  context.fill();
  context.lineWidth = 4;
  context.strokeStyle = "#8a601c";
  context.stroke();

  context.beginPath();
  context.arc(0, 0, radius - 10, 0, Math.PI * 2);
  context.lineWidth = 1.5;
  context.strokeStyle = "#c29237";
  context.stroke();

  // 60 tick marks
  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isMajor = i % 5 === 0;
    const inner = radius - (isMajor ? 22 : 16);
    const outer = radius - 11;

    context.beginPath();
    context.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    context.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
    context.strokeStyle = isMajor ? "#7b1e1e" : "#7a5418";
    context.lineWidth = isMajor ? 2.2 : 1;
    context.stroke();
  }

  // Roman numerals
  context.fillStyle = "#2a1b12";
  context.font = "700 15px Cinzel, Georgia, serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const r = radius - 38;
    context.fillText(ROMAN_NUMERALS[i], Math.cos(angle) * r, Math.sin(angle) * r);
  }

  // Slowly rotating astrolabe inner ring
  context.save();
  context.rotate(elapsed * 0.15);
  context.beginPath();
  context.arc(0, 0, radius * 0.42, 0, Math.PI * 2);
  context.strokeStyle = "rgba(29, 53, 87, 0.55)";
  context.lineWidth = 1.5;
  context.setLineDash([6, 4]);
  context.stroke();
  context.setLineDash([]);
  context.restore();

  // Chronograph second hand
  const secAngle = (elapsed * (Math.PI * 2)) / 60 - Math.PI / 2;
  context.beginPath();
  context.moveTo(0, 0);
  context.lineTo(Math.cos(secAngle) * (radius - 26), Math.sin(secAngle) * (radius - 26));
  context.strokeStyle = "#7b1e1e";
  context.lineWidth = 2.5;
  context.stroke();

  // Center jewel pin
  context.beginPath();
  context.arc(0, 0, 6, 0, Math.PI * 2);
  context.fillStyle = "#c29237";
  context.fill();
  context.lineWidth = 1.5;
  context.strokeStyle = "#2a1b12";
  context.stroke();

  context.restore();
}

/**
 * Render the current frame to the canvas.
 * @param {CanvasRenderingContext2D} context
 */
function render(context) {
  context.clearRect(0, 0, canvas.width, canvas.height);

  drawParchmentBackground(context);
  drawChronographDial(context, canvas.width / 2, canvas.height / 2 - 12, 138, gameState.elapsedTime);

  context.fillStyle = "#2a1b12";
  context.font = "700 22px 'Cinzel Decorative', Cinzel, Georgia, serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("CHRONOGRAPHVM", canvas.width / 2, canvas.height / 2 + 162);

  context.fillStyle = "#5c4028";
  context.font = "italic 16px 'IM Fell English', Georgia, serif";
  context.fillText(
    "Awaiting the next chapter of the chronicle...",
    canvas.width / 2,
    canvas.height / 2 + 190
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

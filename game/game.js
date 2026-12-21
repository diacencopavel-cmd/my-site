// ---------- Настройки: меняй и смотри, что будет ----------
const LANES = 4;            // сколько кабелей
const START_SPEED = 320;    // скорость в начале
const SPEED_UP = 0.012;     // насколько быстро игра ускоряется
const DATA_POINTS = 3;      // очки за данные

const COLORS = { cable: "#4d666d", packet: "#ffc34d", seal: "#15262b", wall: "#ff6b57", mortar: "#7d2a20", data: "#5cf08a" };

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const el = id => document.getElementById(id);

let W, H;                   // размер поля
let running = false;
let time, score, lane, y, walls, data, nextWave, safeLane, lastFrame;
let best = 0;
try { best = Number(localStorage.getItem("packet-best")) || 0; } catch {}
el("best").textContent = best;

const laneY = i => (i + 0.5) * H / LANES;
const packetX = () => Math.max(45, W * 0.12);
const speed = () => Math.min(START_SPEED, W * 0.45) * Math.min(2.2, 1 + time * SPEED_UP);

function resize() {
  const dpr = window.devicePixelRatio || 1;
  W = canvas.clientWidth;
  H = canvas.clientHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (!running) draw();
}

function reset() {
  time = 0;
  score = 0;
  lane = safeLane = 1;
  y = laneY(lane);
  walls = [];
  data = [];
  nextWave = 0;
}

function start() {
  reset();
  running = true;
  el("score").textContent = 0;
  el("overlay").hidden = true;
  lastFrame = performance.now();
  requestAnimationFrame(frame);
}

function gameOver() {
  running = false;
  let text = `Файрвол заблокировал пакет. Счёт: ${score}`;
  if (score > best) {
    best = score;
    text = `Новый рекорд: ${score}`;
    try { localStorage.setItem("packet-best", best); } catch {}
    el("best").textContent = best;
  }
  el("message").textContent = text;
  el("play").textContent = "Ещё раз";
  el("overlay").hidden = false;
}

function move(d) {
  if (running) lane = Math.max(0, Math.min(LANES - 1, lane + d));
}

// Новая стена. Один кабель (safeLane) всегда свободен, поэтому пройти можно всегда
function addWave() {
  const shift = Math.floor(Math.random() * 5) - 2;
  safeLane = Math.max(0, Math.min(LANES - 1, safeLane + shift));
  const chance = Math.min(0.85, 0.45 + time * 0.01);
  const wave = { x: W + 30, lanes: [], passed: false };
  for (let i = 0; i < LANES; i++)
    if (i !== safeLane && Math.random() < chance) wave.lanes.push(i);
  if (!wave.lanes.length) wave.lanes.push((safeLane + 1) % LANES);
  walls.push(wave);
  if (Math.random() < 0.5) data.push({ x: W + 30, lane: safeLane });
}

function update(dt) {
  time += dt;
  const dx = speed() * dt;
  const px = packetX();
  y += (laneY(lane) - y) * Math.min(1, dt * 20);

  nextWave -= dt;
  if (nextWave <= 0) {
    addWave();
    nextWave = Math.max(0.65, 1.05 - time * 0.008);
  }

  const touches = i => Math.abs(y - laneY(i)) < H / LANES * 0.5;

  for (const w of walls) {
    w.x -= dx;
    if (Math.abs(w.x - px) < 28 && w.lanes.some(touches)) return gameOver();
    if (!w.passed && w.x < px - 28) { w.passed = true; score++; }
  }
  for (const d of data) {
    d.x -= dx;
    if (Math.abs(d.x - px) < 28 && touches(d.lane)) { d.taken = true; score += DATA_POINTS; }
  }
  walls = walls.filter(w => w.x > -40);
  data = data.filter(d => d.x > -40 && !d.taken);
  el("score").textContent = score;
}

function draw() {
  ctx.clearRect(0, 0, W, H);

  ctx.fillStyle = COLORS.cable;
  for (let i = 0; i < LANES; i++) ctx.fillRect(0, laneY(i) - 2, W, 4);

  for (const w of walls) for (const i of w.lanes) drawWall(w.x, laneY(i));

  ctx.fillStyle = COLORS.data;
  for (const d of data) {
    ctx.beginPath();
    ctx.arc(d.x, laneY(d.lane), 9, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPacket(packetX(), y);
}

// Файрвол: кирпичная стенка
function drawWall(x, cy) {
  const h = H / LANES - 14, top = cy - h / 2, row = h / 4;
  ctx.fillStyle = COLORS.wall;
  ctx.fillRect(x - 14, top, 28, h);
  ctx.fillStyle = COLORS.mortar;
  for (let r = 0; r < 4; r++) {
    if (r) ctx.fillRect(x - 14, top + r * row - 1, 28, 2);
    ctx.fillRect(x + (r % 2 ? -7 : 5), top + r * row, 2, row);
  }
}

// Пакет: конверт
function drawPacket(x, cy) {
  ctx.fillStyle = COLORS.packet;
  ctx.fillRect(x - 20, cy - 14, 40, 28);
  ctx.strokeStyle = COLORS.seal;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x - 19, cy - 13);
  ctx.lineTo(x, cy + 3);
  ctx.lineTo(x + 19, cy - 13);
  ctx.stroke();
}

function frame(now) {
  if (!running) return;
  const dt = Math.min(0.04, (now - lastFrame) / 1000);
  lastFrame = now;
  update(dt);
  draw();
  if (running) requestAnimationFrame(frame);
}

// ---------- Управление ----------
window.addEventListener("keydown", e => {
  if (e.code === "ArrowUp" || e.code === "KeyW") { e.preventDefault(); move(-1); }
  if (e.code === "ArrowDown" || e.code === "KeyS") { e.preventDefault(); move(1); }
});
canvas.addEventListener("pointerdown", e => {
  const tapY = e.clientY - canvas.getBoundingClientRect().top;
  move(tapY < laneY(lane) ? -1 : 1);
});
el("play").addEventListener("click", start);
window.addEventListener("resize", resize);

W = canvas.clientWidth;
H = canvas.clientHeight;
reset();
resize();

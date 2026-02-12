const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const GROUND_HEIGHT = 120;

const GRAVITY = 1400;
const FLAP_VELOCITY = -420;
const PIPE_SPEED = 190;
const PIPE_WIDTH = 72;
const PIPE_GAP = 190;
const PIPE_SPAWN_SECS = 1.45;

const STATE_READY = "ready";
const STATE_PLAYING = "playing";
const STATE_GAME_OVER = "gameover";

const bird = {
  x: WIDTH * 0.27,
  y: HEIGHT * 0.5,
  r: 18,
  vy: 0,
};

let state = STATE_READY;
let score = 0;
let best = Number(localStorage.getItem("floppy_best") || 0);
let pipes = [];
let spawnTimer = 0;
let lastTime = performance.now();

function resetGame() {
  bird.y = HEIGHT * 0.5;
  bird.vy = 0;
  score = 0;
  pipes = [];
  spawnTimer = 0;
  state = STATE_READY;
}

function flap() {
  if (state === STATE_GAME_OVER) {
    resetGame();
    return;
  }
  if (state === STATE_READY) {
    state = STATE_PLAYING;
  }
  bird.vy = FLAP_VELOCITY;
}

function addPipePair() {
  const margin = 90;
  const min = margin + PIPE_GAP / 2;
  const max = HEIGHT - GROUND_HEIGHT - margin - PIPE_GAP / 2;
  const gapY = Math.random() * (max - min) + min;
  pipes.push({
    x: WIDTH + 20,
    gapY,
    scored: false,
  });
}

function circleIntersectsRect(cx, cy, cr, rx, ry, rw, rh) {
  const nearestX = Math.max(rx, Math.min(cx, rx + rw));
  const nearestY = Math.max(ry, Math.min(cy, ry + rh));
  const dx = cx - nearestX;
  const dy = cy - nearestY;
  return dx * dx + dy * dy <= cr * cr;
}

function update(dt) {
  if (state !== STATE_PLAYING) return;

  spawnTimer += dt;
  if (spawnTimer >= PIPE_SPAWN_SECS) {
    spawnTimer = 0;
    addPipePair();
  }

  bird.vy += GRAVITY * dt;
  bird.y += bird.vy * dt;

  for (const pipe of pipes) {
    pipe.x -= PIPE_SPEED * dt;

    if (!pipe.scored && pipe.x + PIPE_WIDTH < bird.x) {
      pipe.scored = true;
      score += 1;
      if (score > best) {
        best = score;
        localStorage.setItem("floppy_best", String(best));
      }
    }
  }

  pipes = pipes.filter((p) => p.x + PIPE_WIDTH > -20);

  const hitBounds = bird.y - bird.r <= 0 || bird.y + bird.r >= HEIGHT - GROUND_HEIGHT;
  if (hitBounds) {
    state = STATE_GAME_OVER;
    return;
  }

  for (const pipe of pipes) {
    const topH = pipe.gapY - PIPE_GAP / 2;
    const bottomY = pipe.gapY + PIPE_GAP / 2;
    const bottomH = HEIGHT - GROUND_HEIGHT - bottomY;

    const hitTop = circleIntersectsRect(bird.x, bird.y, bird.r, pipe.x, 0, PIPE_WIDTH, topH);
    const hitBottom = circleIntersectsRect(
      bird.x,
      bird.y,
      bird.r,
      pipe.x,
      bottomY,
      PIPE_WIDTH,
      bottomH,
    );

    if (hitTop || hitBottom) {
      state = STATE_GAME_OVER;
      return;
    }
  }
}

function drawBackground() {
  ctx.fillStyle = "#87ceeb";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const cloud = (x, y, s) => {
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath();
    ctx.arc(x, y, 20 * s, 0, Math.PI * 2);
    ctx.arc(x + 18 * s, y - 8 * s, 16 * s, 0, Math.PI * 2);
    ctx.arc(x + 36 * s, y, 20 * s, 0, Math.PI * 2);
    ctx.fill();
  };

  cloud(50, 120, 1);
  cloud(300, 90, 0.9);
  cloud(180, 180, 0.7);

  ctx.fillStyle = "#ddd895";
  ctx.fillRect(0, HEIGHT - GROUND_HEIGHT, WIDTH, GROUND_HEIGHT);

  ctx.strokeStyle = "#b8b278";
  ctx.lineWidth = 2;
  for (let i = 0; i < WIDTH + 30; i += 30) {
    ctx.beginPath();
    ctx.moveTo(i, HEIGHT - GROUND_HEIGHT);
    ctx.lineTo(i + 14, HEIGHT);
    ctx.stroke();
  }
}

function drawPipes() {
  for (const pipe of pipes) {
    const topH = pipe.gapY - PIPE_GAP / 2;
    const bottomY = pipe.gapY + PIPE_GAP / 2;

    ctx.fillStyle = "#4cae4c";
    ctx.strokeStyle = "#387f38";
    ctx.lineWidth = 3;

    ctx.fillRect(pipe.x, 0, PIPE_WIDTH, topH);
    ctx.strokeRect(pipe.x, 0, PIPE_WIDTH, topH);

    ctx.fillRect(pipe.x, bottomY, PIPE_WIDTH, HEIGHT - GROUND_HEIGHT - bottomY);
    ctx.strokeRect(pipe.x, bottomY, PIPE_WIDTH, HEIGHT - GROUND_HEIGHT - bottomY);
  }
}

function drawBird() {
  ctx.fillStyle = "#ffe840";
  ctx.beginPath();
  ctx.arc(bird.x, bird.y, bird.r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.arc(bird.x + 5, bird.y - 6, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ff8c00";
  ctx.beginPath();
  ctx.moveTo(bird.x + bird.r - 2, bird.y);
  ctx.lineTo(bird.x + bird.r + 12, bird.y - 4);
  ctx.lineTo(bird.x + bird.r + 12, bird.y + 4);
  ctx.closePath();
  ctx.fill();
}

function drawUI() {
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff";
  ctx.font = "bold 56px 'Trebuchet MS', sans-serif";
  ctx.fillText(String(score), WIDTH / 2, 70);

  ctx.fillStyle = "#0f2438";
  ctx.font = "600 24px 'Trebuchet MS', sans-serif";
  ctx.fillText(`Best: ${best}`, WIDTH / 2, 108);

  if (state === STATE_READY) {
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.fillRect(44, HEIGHT / 2 - 52, WIDTH - 88, 96);
    ctx.fillStyle = "#0f2438";
    ctx.font = "700 30px 'Trebuchet MS', sans-serif";
    ctx.fillText("Floppy Bird", WIDTH / 2, HEIGHT / 2 - 14);
    ctx.font = "600 20px 'Trebuchet MS', sans-serif";
    ctx.fillText("Tap / Click / Space to start", WIDTH / 2, HEIGHT / 2 + 20);
  }

  if (state === STATE_GAME_OVER) {
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.fillRect(52, HEIGHT / 2 - 70, WIDTH - 104, 134);
    ctx.fillStyle = "#b3261e";
    ctx.font = "700 42px 'Trebuchet MS', sans-serif";
    ctx.fillText("Game Over", WIDTH / 2, HEIGHT / 2 - 20);
    ctx.fillStyle = "#0f2438";
    ctx.font = "600 20px 'Trebuchet MS', sans-serif";
    ctx.fillText("Tap or Space to restart", WIDTH / 2, HEIGHT / 2 + 18);
  }
}

function render() {
  drawBackground();
  drawPipes();
  drawBird();
  drawUI();
}

function frame(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.033);
  lastTime = now;

  update(dt);
  render();
  requestAnimationFrame(frame);
}

window.addEventListener("keydown", (event) => {
  if (event.code === "Space" || event.code === "ArrowUp") {
    event.preventDefault();
    flap();
  }
});

canvas.addEventListener("pointerdown", flap);

resetGame();
requestAnimationFrame(frame);

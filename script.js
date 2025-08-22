const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const highscoreEl = document.getElementById("highscore");
const livesEl = document.getElementById("lives");
const startBtn = document.getElementById("startBtn");

let player, bullets, enemies, keys, score, highscore, lives, gameOver, gameStarted;

function resetGame() {
  player = { x: canvas.width/2, y: canvas.height - 60, size: 40, speed: 5 };
  bullets = [];
  enemies = [];
  keys = {};
  score = 0;
  lives = 3;
  gameOver = false;
  gameStarted = true;
  scoreEl.textContent = score;
  livesEl.textContent = lives;
  highscore = localStorage.getItem("highscore") || 0;
  highscoreEl.textContent = highscore;
}

function drawPlayer() {
  ctx.fillStyle = "cyan";
  ctx.beginPath();
  ctx.moveTo(player.x, player.y);
  ctx.lineTo(player.x - player.size/2, player.y + player.size);
  ctx.lineTo(player.x + player.size/2, player.y + player.size);
  ctx.closePath();
  ctx.fill();
}

function drawBullets() {
  ctx.fillStyle = "yellow";
  bullets.forEach((b, i) => {
    b.y -= b.speed;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    if (b.y < 0) bullets.splice(i, 1);
  });
}

function drawEnemies() {
  ctx.fillStyle = "red";
  enemies.forEach((e, i) => {
    e.y += e.speed;
    ctx.fillRect(e.x, e.y, e.w, e.h);
    if (e.y > canvas.height) enemies.splice(i, 1);
  });
}

function spawnEnemy() {
  const size = 30;
  const x = Math.random() * (canvas.width - size);
  enemies.push({ x, y: -size, w: size, h: size, speed: 2 });
}

function checkCollisions() {
  enemies.forEach((e, ei) => {
    // player vs enemy
    if (player.x - player.size/2 < e.x + e.w && player.x + player.size/2 > e.x &&
        player.y < e.y + e.h && player.y + player.size > e.y) {
      enemies.splice(ei, 1);
      lives--;
      livesEl.textContent = lives;
      if (lives <= 0) {
        gameOver = true;
        gameStarted = false;
        startBtn.style.display = "block";
        if (score > highscore) {
          localStorage.setItem("highscore", score);
        }
      }
    }
    // bullets vs enemy
    bullets.forEach((b, bi) => {
      if (b.x < e.x + e.w && b.x + b.w > e.x &&
          b.y < e.y + e.h && b.y + b.h > e.y) {
        enemies.splice(ei, 1);
        bullets.splice(bi, 1);
        score += 10;
        scoreEl.textContent = score;
        if (score > highscore) highscoreEl.textContent = score;
      }
    });
  });
}

function movePlayer() {
  if (keys["ArrowLeft"] || keys["a"] || keys["left"]) player.x -= player.speed;
  if (keys["ArrowRight"] || keys["d"] || keys["right"]) player.x += player.speed;
  if (player.x - player.size/2 < 0) player.x = player.size/2;
  if (player.x + player.size/2 > canvas.width) player.x = canvas.width - player.size/2;
}

function shoot() {
  bullets.push({ x: player.x - 3, y: player.y, w: 6, h: 10, speed: 7 });
}

function gameLoop() {
  if (!gameStarted) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  movePlayer();
  drawPlayer();
  drawBullets();
  drawEnemies();
  checkCollisions();
  requestAnimationFrame(gameLoop);
}

// input keyboard
document.addEventListener("keydown", e => {
  if (["ArrowLeft","ArrowRight"," "].includes(e.key)) e.preventDefault();
  keys[e.key] = true;
  if (e.key === " ") shoot();
});
document.addEventListener("keyup", e => {
  keys[e.key] = false;
});

// spawn enemy tiap 1.5 detik
setInterval(() => {
  if (gameStarted && !gameOver) spawnEnemy();
}, 1500);

startBtn.addEventListener("click", () => {
  resetGame();
  startBtn.style.display = "none";
  gameLoop();
});

// tombol kontrol layar sentuh
document.getElementById("leftBtn").addEventListener("mousedown", ()=> keys["left"]=true);
document.getElementById("leftBtn").addEventListener("mouseup", ()=> keys["left"]=false);
document.getElementById("rightBtn").addEventListener("mousedown", ()=> keys["right"]=true);
document.getElementById("rightBtn").addEventListener("mouseup", ()=> keys["right"]=false);
document.getElementById("shootBtn").addEventListener("click", ()=> shoot());

// support touch (HP)
document.getElementById("leftBtn").addEventListener("touchstart", e=>{e.preventDefault();keys["left"]=true;});
document.getElementById("leftBtn").addEventListener("touchend", e=>{e.preventDefault();keys["left"]=false;});
document.getElementById("rightBtn").addEventListener("touchstart", e=>{e.preventDefault();keys["right"]=true;});
document.getElementById("rightBtn").addEventListener("touchend", e=>{e.preventDefault();keys["right"]=false;});
document.getElementById("shootBtn").addEventListener("touchstart", e=>{e.preventDefault();shoot();});
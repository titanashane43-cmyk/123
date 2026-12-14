const canvas = document.getElementById("c");
const context = canvas.getContext("2d");
const popup = document.getElementById("pop");

const GROUND = 320;
const BEAR_X = 110;
const GOAL = 10;

let state;
let bearY;
let bearVelocity;
let donuts;
let score;
let elapsed;
let nextDonut;
let endTime;
let popupShown;
let hearts;

function resetGame() {
  state = "ready";
  bearY = 0;
  bearVelocity = 0;
  donuts = [];
  score = 0;
  elapsed = 0;
  nextDonut = 0;
  endTime = 0;
  popupShown = false;
  hearts = [];
  popup.hidden = true;
}

function jump() {
  if (state === "ready") {
    state = "play";
  }

  if (state === "play" && bearY === 0) {
    bearVelocity = 720;
  }
}

function oval(cx, cy, rx, ry, fill) {
  context.fillStyle = fill;
  context.beginPath();
  context.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  context.fill();
}

function heart(cx, cy, size, fill) {
  context.fillStyle = fill;
  context.beginPath();
  context.moveTo(cx, cy + size);
  context.bezierCurveTo(
    cx - size * 2,
    cy - size * 0.3,
    cx - size * 0.6,
    cy - size * 1.5,
    cx,
    cy - size * 0.4
  );
  context.bezierCurveTo(
    cx + size * 0.6,
    cy - size * 1.5,
    cx + size * 2,
    cy - size * 0.3,
    cx,
    cy + size
  );
  context.fill();
}

function drawBear() {
  const cy = GROUND - bearY;
  const run =
    state === "play" && bearY === 0 ? Math.sin(elapsed * 16) * 5 : 0;
  const sad = state === "lose";
  const happy = state === "win";

  context.save();
  context.translate(BEAR_X, cy);

  oval(-14 + run, -5, 12, 8, "#f580ad");
  oval(14 - run, -5, 12, 8, "#f580ad");
  oval(0, -25, 25, 22, "#ff9cc2");
  oval(0, -21, 15, 14, "#ffd6e6");

  const earLift = happy ? -18 : 0;
  oval(-25, -28 + earLift, 8, 12, "#ff9cc2");
  oval(25, -28 + earLift, 8, 12, "#ff9cc2");

  for (const side of [-1, 1]) {
    oval(side * 24, -82, 13, 13, "#ff9cc2");
    oval(side * 24, -82, 7, 7, "#ffd6e6");
  }

  oval(0, -60, 33, 29, "#ff9cc2");
  oval(0, -51, 14, 11, "#ffe8f1");
  oval(0, -55, 5, 3.5, "#6b2545");

  context.strokeStyle = "#6b2545";
  context.lineWidth = 3;
  context.lineCap = "round";

  for (const side of [-1, 1]) {
    if (sad || happy) {
      context.beginPath();
      context.arc(
        side * 14,
        sad ? -62 : -60,
        6,
        Math.PI * 1.15,
        Math.PI * 1.85
      );
      context.stroke();
    } else {
      oval(side * 14, -64, 4.5, 5.5, "#6b2545");
      oval(side * 14 + 1.5, -66, 1.6, 1.6, "#fff");
    }

    oval(side * 22, -53, 6, 4, "#ff6fa5");
  }

  context.beginPath();
  if (sad) {
    context.arc(0, -41, 6, Math.PI * 1.15, Math.PI * 1.85);
  } else {
    context.arc(0, -50, 5, 0.2, Math.PI - 0.2);
  }
  context.stroke();

  if (sad) {
    for (const side of [-1, 1]) {
      context.strokeStyle = "#6cc8ff";
      context.lineWidth = 6;
      context.beginPath();
      context.moveTo(side * 15, -60);
      context.quadraticCurveTo(side * 30, -48, side * 28, -30);
      context.stroke();

      for (let i = 0; i < 3; i++) {
        const k = (elapsed * 1.4 + i / 3) % 1;
        oval(
          side * (20 + k * 34),
          -58 - Math.sin(k * 3.1) * 18 + k * 50,
          3.5,
          5,
          "#6cc8ff"
        );
      }
    }
  }

  context.restore();
}

function drawDonut(donut) {
  context.save();
  context.translate(donut.x, GROUND - 28);
  oval(0, 0, 30, 29, "#e8a860");

  context.fillStyle = donut.icing;
  context.beginPath();
  for (let i = 0; i <= 40; i++) {
    const angle = (i / 40) * Math.PI * 2;
    const radius = 24 + Math.sin(angle * 7) * 2.5;
    context.lineTo(
      Math.cos(angle) * radius,
      Math.sin(angle) * radius - 1
    );
  }
  context.fill();

  const sprinkleColors = ["#fff", "#ffe14d", "#6cc8ff", "#8ddf8d"];
  context.lineWidth = 3;
  context.lineCap = "round";

  for (let i = 0; i < 9; i++) {
    const angle = i * 0.7;
    context.strokeStyle = sprinkleColors[i % sprinkleColors.length];
    context.beginPath();
    context.moveTo(
      Math.cos(angle) * 17,
      Math.sin(angle) * 17
    );
    context.lineTo(
      Math.cos(angle + 0.22) * 18,
      Math.sin(angle + 0.22) * 18
    );
    context.stroke();
  }

  oval(0, 0, 9, 8, "#e8a860");
  oval(0, 0, 6, 5, "#cdeeff");

  for (const side of [-1, 1]) {
    oval(side * 7, 14, 2.5, 3, "#6b2545");
  }

  context.restore();
}

function bindPlayAgain() {
  const button = document.getElementById("again");
  button.onclick = resetGame;
  button.focus({ preventScroll: true });
}

function showPopup() {
  popupShown = true;
  popup.hidden = false;

  if (state === "lose") {
    popup.innerHTML = `
      <div class="card">
        <h2>Oh no, bonk!</h2>
        <p> Ouch! Donuts passed: ${score}. A hug and one more try?</p>
        <button id="again">Try again</button>
      </div>
    `;
    bindPlayAgain();
    return;
  }

  popup.innerHTML = `
    <div class="card">
      <h2>You won!</h2>
      <p>A letter for you. Tap to open it.</p>
      <button id="env" aria-label="Open envelope">
        <svg viewBox="0 0 130 90">
          <rect x="3" y="3" width="124" height="84" rx="8" fill="#ffd6e6" stroke="#ff6fa5" stroke-width="4"/>
          <path d="M5 7L65 52L125 7M5 85L48 42M125 85L82 42" fill="none" stroke="#ff6fa5" stroke-width="4"/>
          <path d="M65 68C35 48 48 30 65 43C82 30 95 48 65 68Z" fill="#ff4d8d"/>
        </svg>
      </button>
    </div>
  `;

  const envelope = document.getElementById("env");
  envelope.onclick = () => {
    popup.innerHTML = `
      <div class="card">
        <h2>Dear superstar,</h2>
        <p>You helped me jump over all 10 donuuts!, thank you wanna build a snowman? AHAHAHA</p>
        <p>Love, Pink Bear &#9825;</p>
        <button id="again">Play again</button>
      </div>
    `;
    bindPlayAgain();
  };
  envelope.focus({ preventScroll: true });
}

function update(deltaTime) {
  elapsed += deltaTime;

  if (state === "play" || state === "win") {
    bearVelocity -= 2000 * deltaTime;
    bearY += bearVelocity * deltaTime;

    if (bearY < 0) {
      bearY = 0;
      bearVelocity = 0;
    }
  }

  if (state === "play") {
    const speed = 240 + score * 8;
    nextDonut -= speed * deltaTime;

    if (
      nextDonut <= 0 &&
      score + donuts.filter((donut) => !donut.done).length < GOAL
    ) {
      const icingColors = ["#ff7bac", "#8b4a2f", "#b98cff", "#7fdcc0"];
      donuts.push({
        x: 640,
        icing: icingColors[Math.random() * icingColors.length | 0],
      });
      nextDonut = 290 + Math.random() * 180;
    }

    for (const donut of donuts) {
      donut.x -= speed * deltaTime;

      if (Math.abs(donut.x - BEAR_X) < 40 && bearY < 42) {
        state = "lose";
        endTime = elapsed + 1.6;
      }

      if (!donut.done && donut.x < BEAR_X - 42 && state === "play") {
        donut.done = true;
        score++;
      }
    }

    donuts = donuts.filter((donut) => donut.x > -40);

    if (score >= GOAL) {
      state = "win";
      endTime = elapsed + 1.2;
    }
  }

  if (state === "win" && Math.random() < deltaTime * 14) {
    hearts.push({
      x: Math.random() * 600,
      y: 420,
      size: 6 + Math.random() * 9,
    });
  }

  for (const heartParticle of hearts) {
    heartParticle.y -= 110 * deltaTime;
  }

  if (endTime && !popupShown && elapsed >= endTime) {
    showPopup();
  }
}

function draw() {
  context.setTransform(2, 0, 0, 2, 0, 0);
  context.fillStyle = "#cdeeff";
  context.fillRect(0, 0, 600, 400);

  for (let i = 0; i < 3; i++) {
    const cx = ((i * 240 - elapsed * 25) % 720 + 720) % 720 - 60;
    const cy = 70 + (i % 2) * 40;
    oval(cx, cy, 42, 18, "#fff");
    oval(cx - 12, cy - 12, 22, 18, "#fff");
    oval(cx + 14, cy - 8, 18, 15, "#fff");
  }

  oval(120, 340, 200, 90, "#ffd0e2");
  oval(450, 350, 230, 110, "#ffc2d9");
  context.fillStyle = "#a8e6a1";
  context.fillRect(0, GROUND, 600, 80);
  context.fillStyle = "#8ed886";
  context.fillRect(0, GROUND, 600, 10);

  donuts.forEach(drawDonut);
  drawBear();
  hearts.forEach((heartParticle) =>
    heart(
      heartParticle.x,
      heartParticle.y,
      heartParticle.size,
      "#ff4d8d"
    )
  );

  context.fillStyle = "#6b2545";
  context.font = "700 26px Fredoka, sans-serif";
  context.textAlign = "left";
  context.fillText(`Donuts ${score} / ${GOAL}`, 18, 36);

  if (state === "ready") {
    context.textAlign = "center";
    context.fillText("Tap to start!", 300, 180);
  }
}

let lastFrame = 0;

function gameLoop(timestamp) {
  const deltaTime = Math.min(
    (timestamp - lastFrame) / 1000 || 0,
    0.033
  );
  lastFrame = timestamp;

  update(deltaTime);
  draw();
  requestAnimationFrame(gameLoop);
}

canvas.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  jump();
});

window.addEventListener("keydown", (event) => {
  if (
    (event.code === "Space" || event.code === "ArrowUp") &&
    event.target.tagName !== "BUTTON"
  ) {
    event.preventDefault();
    if (!event.repeat) {
      jump();
    }
  }
});

resetGame();
requestAnimationFrame(gameLoop);

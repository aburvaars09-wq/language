const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const sourceWordEl = document.getElementById("sourceWord");
const optionsGridEl = document.getElementById("optionsGrid");
const feedbackTextEl = document.getElementById("feedbackText");
const nextWordBtnEl = document.getElementById("nextWordBtn");
const translationPanelEl = document.getElementById("translationPanel");

const hudLevelEl = document.getElementById("hudLevel");
const hudScoreEl = document.getElementById("hudScore");
const hudTimerEl = document.getElementById("hudTimer");
const hudCorrectEl = document.getElementById("hudCorrect");
const hudIncorrectEl = document.getElementById("hudIncorrect");
const hudResourcesEl = document.getElementById("hudResources");

const startOverlayEl = document.getElementById("startOverlay");
const playBtnEl = document.getElementById("playBtn");
const instructionsBtnEl = document.getElementById("instructionsBtn");
const instructionsBoxEl = document.getElementById("instructionsBox");

const levelCompleteOverlayEl = document.getElementById("levelCompleteOverlay");
const completeScoreEl = document.getElementById("completeScore");
const completeCorrectEl = document.getElementById("completeCorrect");
const completeIncorrectEl = document.getElementById("completeIncorrect");
const continueLevel2BtnEl = document.getElementById("continueLevel2Btn");

const timeUpOverlayEl = document.getElementById("timeUpOverlay");
const restartBtnEl = document.getElementById("restartBtn");

const INITIAL_TIME_SECONDS = 60;
const LEVEL2_MAX_RESOURCES = 8;

let remainingResources = LEVEL2_MAX_RESOURCES;

let gameStarted = false;

let level = 1;
let score = 0;
let timeRemaining = INITIAL_TIME_SECONDS;
let correctCount = 0;
let incorrectCount = 0;
let timerAccumulator = 0;

const translationQuestions = [
  { source: "Water", options: ["தண்ணீர்", "மரம்", "வீடு"], correctIndex: 0 },
  { source: "Book", options: ["சூரியன்", "புத்தகம்", "நண்பன்"], correctIndex: 1 },
  { source: "House", options: ["வீடு", "பூ", "நிலா"], correctIndex: 0 },
  { source: "Sun", options: ["மழை", "நதி", "சூரியன்"], correctIndex: 2 },
  { source: "Tree", options: ["மரம்", "பழம்", "பள்ளி"], correctIndex: 0 },
  { source: "Friend", options: ["வானம்", "நண்பன்", "கடல்"], correctIndex: 1 }
];

const level2Questions = [
  { source: "Moon", options: ["நிலா", "மழை", "பள்ளி"], correctIndex: 0 },
  { source: "Flower", options: ["நதி", "பூ", "கடல்"], correctIndex: 1 },
  { source: "Rain", options: ["வானம்", "பழம்", "மழை"], correctIndex: 2 },
  { source: "River", options: ["நதி", "நிலா", "மரம்"], correctIndex: 0 },
  { source: "Sky", options: ["கடல்", "வானம்", "வீடு"], correctIndex: 1 },
  { source: "Fruit", options: ["பள்ளி", "சூரியன்", "பழம்"], correctIndex: 2 },
  { source: "School", options: ["பள்ளி", "பூ", "தண்ணீர்"], correctIndex: 0 },
  { source: "Sea", options: ["நண்பன்", "கடல்", "மழை"], correctIndex: 1 }
];

function getActiveQuestions() {
  return level === 2 ? level2Questions : translationQuestions;
}

let currentQuestionIndex = 0;
let completedQuestions = 0;
let hasAnswered = false;

const WORLD_WIDTH = 1000;
const WORLD_HEIGHT = 600;
const GRAVITY = 1500;

const level1Platforms = [
  { x: 40, y: 390, width: 270, height: 210 },
  { x: 690, y: 390, width: 270, height: 210 }
];

const level2Platforms = [
  { x: 30, y: 360, width: 200, height: 240 },
  { x: 410, y: 360, width: 160, height: 240 },
  { x: 750, y: 360, width: 220, height: 240 }
];

const level1Destination = { x: 880, y: 318, width: 44, height: 72 };
const level2Destination = { x: 895, y: 288, width: 44, height: 72 };

const level2Switches = [
  { id: "midSwitch", x: 474, y: 336, width: 32, height: 24, activated: false }
];

function getActivePlatforms() {
  return level === 2 ? level2Platforms : level1Platforms;
}

function getActiveDestination() {
  return level === 2 ? level2Destination : level1Destination;
}

const bridge = {
  active: false,
  progress: 0,
  startX: 310,
  endX: 690,
  y: 390,
  height: 18
};

let destinationReached = false;

const player = {
  x: 120,
  y: 342,
  width: 34,
  height: 48,
  vx: 0,
  vy: 0,
  speed: 260,
  jumpForce: 580,
  onGround: false,
  facing: 1
};

const keys = {
  left: false,
  right: false,
  jump: false
};

let canvasWidth = 0;
let canvasHeight = 0;
let lastTime = 0;

function resizeCanvas() {
  const { width, height } = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;

  canvasWidth = width;
  canvasHeight = height;
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function handleKeyDown(event) {
  switch (event.code) {
    case "ArrowLeft":
    case "KeyA":
      if (event.code === "ArrowLeft") event.preventDefault();
      keys.left = true;
      break;
    case "ArrowRight":
    case "KeyD":
      if (event.code === "ArrowRight") event.preventDefault();
      keys.right = true;
      break;
    case "ArrowUp":
    case "KeyW":
    case "Space":
      if (event.code === "ArrowUp" || event.code === "Space") event.preventDefault();
      keys.jump = true;
      break;
  }
}

function handleKeyUp(event) {
  switch (event.code) {
    case "ArrowLeft":
    case "KeyA":
      keys.left = false;
      break;
    case "ArrowRight":
    case "KeyD":
      keys.right = false;
      break;
    case "ArrowUp":
    case "KeyW":
    case "Space":
      keys.jump = false;
      break;
  }
}

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function updatePlayer(dt) {
  if (destinationReached) {
    player.vx = 0;
    player.vy = 0;
    player.onGround = true;
    return;
  }

  // Horizontal movement
  if (keys.left && !keys.right) {
    player.vx = -player.speed;
    player.facing = -1;
  } else if (keys.right && !keys.left) {
    player.vx = player.speed;
    player.facing = 1;
  } else {
    player.vx = 0;
  }

  // Jumping
  if (keys.jump && player.onGround) {
    player.vy = -player.jumpForce;
    player.onGround = false;
  }

  // Apply gravity
  player.vy += GRAVITY * dt;

  // Move horizontally and clamp within canvas world bounds
  player.x += player.vx * dt;
  if (player.x < 0) {
    player.x = 0;
  } else if (player.x + player.width > WORLD_WIDTH) {
    player.x = WORLD_WIDTH - player.width;
  }

  // Move vertically and check platform ground collisions
  const previousBottom = player.y + player.height;
  player.y += player.vy * dt;
  player.onGround = false;

  const walkableSurfaces = [...getActivePlatforms()];
  if (bridge.active && bridge.progress >= 0.95) {
    walkableSurfaces.push({
      x: bridge.startX,
      y: bridge.y,
      width: bridge.endX - bridge.startX,
      height: bridge.height
    });
  }

  if (level === 2 && level2Switches[0].activated) {
    walkableSurfaces.push({
      x: 570,
      y: 360,
      width: 180,
      height: 18
    });
  }

  for (const platform of walkableSurfaces) {
    const withinX =
      player.x + player.width > platform.x &&
      player.x < platform.x + platform.width;

    if (
      withinX &&
      player.vy >= 0 &&
      previousBottom <= platform.y + 8 &&
      player.y + player.height >= platform.y
    ) {
      player.y = platform.y - player.height;
      player.vy = 0;
      player.onGround = true;
      break;
    }
  }

  // Respawn on starting platform if the player falls into the river gap
  if (player.y > WORLD_HEIGHT + 60) {
    player.x = 120;
    player.y = 342;
    player.vx = 0;
    player.vy = 0;
    player.onGround = false;
  }

  // Level 2 environmental switches
  if (level === 2) {
    for (const sw of level2Switches) {
      if (!sw.activated && rectsOverlap(player, sw)) {
        sw.activated = true;
        feedbackTextEl.textContent = "Switch activated! The second bridge is now open!";
        feedbackTextEl.className = "feedback-text is-correct";
      }
    }
  }

  // Detect when the player reaches the destination goal
  const activeGoal = getActiveDestination();
  if (!destinationReached && rectsOverlap(player, activeGoal)) {
    destinationReached = true;
    player.vx = 0;
    player.vy = 0;
    player.onGround = true;
    const activePlatforms = getActivePlatforms();
    player.y = activePlatforms[activePlatforms.length - 1].y - player.height;
    score += 20;
    updateHud();

    const activeQuestions = getActiveQuestions();
    const isLevelComplete = completedQuestions >= activeQuestions.length;
    if (isLevelComplete) {
      completeScoreEl.textContent = String(score);
      completeCorrectEl.textContent = String(correctCount);
      completeIncorrectEl.textContent = String(incorrectCount);
      levelCompleteOverlayEl.hidden = false;
      gameStarted = false;
      feedbackTextEl.textContent = `LEVEL ${level} COMPLETED! Final Score: ${score}.`;
      nextWordBtnEl.hidden = true;
    } else {
      feedbackTextEl.textContent = "Awesome! You crossed the bridge! Click Next Word for the next challenge.";
      nextWordBtnEl.textContent = "Next Word";
      nextWordBtnEl.hidden = false;
    }

    feedbackTextEl.className = "feedback-text is-correct";
  }
}

function drawScene(width, height) {
  ctx.clearRect(0, 0, width, height);

  // Full-canvas sky backdrop
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#bde4f8");
  sky.addColorStop(0.65, "#eaf6ef");
  sky.addColorStop(1, "#cbe7da");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Scale a virtual 1000x600 world to fit the canvas
  const scale = Math.min(width / 1000, height / 600);
  const offsetX = (width - 1000 * scale) / 2;
  const offsetY = (height - 600 * scale) / 2;

  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  drawLandscape();
  drawClouds();
  drawEducationalSymbols();

  // Draw active level platforms, bridge space, and decorative trees
  const activePlatforms = getActivePlatforms();
  activePlatforms.forEach((platform) => {
    drawPlatform(platform.x, platform.y, platform.width, platform.height, "#5ca46c", "#7a5b47");
  });

  if (level === 2) {
    drawBridgeSpace(230, 410, 366);
    drawBridgeSpace(570, 750, 366);
    drawTree(95, 360, 0.9);
    drawTree(490, 360, 0.8);
    drawTree(815, 360, 0.95);
    drawLevel2Switches();
    drawSecondBridge();
  } else {
    drawBridgeSpace(310, 690, 396);
    drawTree(115, 390, 1);
    drawTree(220, 390, 0.78);
    drawTree(775, 390, 0.85);
  }

  drawBridge();
  drawDestinationFlag();

  drawPlayer();

  ctx.restore();
}

function drawLandscape() {
  // Distant rolling hills
  ctx.fillStyle = "#b5d8c5";
  ctx.beginPath();
  ctx.moveTo(0, 355);
  ctx.quadraticCurveTo(180, 245, 410, 355);
  ctx.quadraticCurveTo(680, 230, 1000, 345);
  ctx.lineTo(1000, 600);
  ctx.lineTo(0, 600);
  ctx.closePath();
  ctx.fill();

  // Midground hills
  ctx.fillStyle = "#8fc6bd";
  ctx.beginPath();
  ctx.moveTo(0, 415);
  ctx.quadraticCurveTo(230, 355, 460, 420);
  ctx.quadraticCurveTo(720, 470, 1000, 395);
  ctx.lineTo(1000, 600);
  ctx.lineTo(0, 600);
  ctx.closePath();
  ctx.fill();

  // River / valley in the gap
  ctx.fillStyle = "#5aa9b8";
  ctx.fillRect(0, 475, 1000, 125);

  // Subtle water ripples
  ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
  ctx.lineWidth = 3;
  [505, 535, 565].forEach((lineY) => {
    ctx.beginPath();
    ctx.moveTo(330, lineY);
    ctx.quadraticCurveTo(450, lineY - 8, 560, lineY + 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(590, lineY + 4);
    ctx.quadraticCurveTo(640, lineY - 6, 675, lineY);
    ctx.stroke();
  });
}

function drawPlatform(x, y, width, height, grassColor, earthColor) {
  // Earth base
  ctx.fillStyle = earthColor;
  ctx.beginPath();
  ctx.roundRect(x, y + 14, width, height - 14, [0, 0, 12, 12]);
  ctx.fill();

  // Grass top
  ctx.fillStyle = grassColor;
  ctx.beginPath();
  ctx.roundRect(x - 6, y, width + 12, 24, 10);
  ctx.fill();
}

function drawBridgeSpace(startX, endX, y) {
  // Anchor posts on platform edges
  ctx.fillStyle = "#8c6239";
  ctx.fillRect(startX - 10, y - 24, 12, 24);
  ctx.fillRect(endX - 2, y - 24, 12, 24);

  // Subtle dashed guide showing where the bridge will be built
  ctx.save();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 10]);
  ctx.beginPath();
  ctx.moveTo(startX + 4, y);
  ctx.lineTo(endX - 4, y);
  ctx.stroke();
  ctx.restore();
}

function drawTree(x, groundY, scale) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);

  // Trunk
  ctx.fillStyle = "#7c5840";
  ctx.fillRect(-8, -56, 16, 56);

  // Foliage
  ctx.fillStyle = "#3f8f5b";
  ctx.beginPath();
  ctx.arc(0, -76, 32, 0, Math.PI * 2);
  ctx.arc(-22, -58, 22, 0, Math.PI * 2);
  ctx.arc(22, -58, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawClouds() {
  ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
  drawCloud(170, 115, 1);
  drawCloud(515, 85, 0.85);
  drawCloud(820, 120, 0.95);
}

function drawCloud(centerX, centerY, size) {
  ctx.beginPath();
  ctx.ellipse(centerX, centerY, 48 * size, 22 * size, 0, 0, Math.PI * 2);
  ctx.ellipse(centerX - 28 * size, centerY + 5 * size, 28 * size, 17 * size, 0, 0, Math.PI * 2);
  ctx.ellipse(centerX + 27 * size, centerY + 5 * size, 32 * size, 18 * size, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawEducationalSymbols() {
  const symbols = [
    { text: "A", x: 350, y: 155, bg: "#f4a261" },
    { text: "文", x: 460, y: 195, bg: "#2a9d8f" },
    { text: "Ω", x: 565, y: 145, bg: "#457b9d" },
    { text: "?", x: 660, y: 200, bg: "#e76f51" }
  ];

  symbols.forEach((item) => {
    drawEducationalSymbol(item.text, item.x, item.y, item.bg);
  });
}

function drawEducationalSymbol(symbol, x, y, bgColor) {
  ctx.save();
  ctx.translate(x, y);

  // Soft badge
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Symbol text
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 20px 'Trebuchet MS', 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(symbol, 0, 1);

  ctx.restore();
}

function drawLevel2Switches() {
  for (const sw of level2Switches) {
    ctx.save();
    // Base pad
    ctx.fillStyle = "#457b9d";
    ctx.fillRect(sw.x, sw.y + 14, sw.width, 10);

    // Interactive switch button/lever
    ctx.fillStyle = sw.activated ? "#2a9d8f" : "#e76f51";
    ctx.beginPath();
    ctx.roundRect(sw.x + 4, sw.activated ? sw.y + 8 : sw.y, sw.width - 8, 14, 4);
    ctx.fill();
    ctx.restore();
  }
}

function drawSecondBridge() {
  if (!level2Switches[0].activated) return;

  ctx.save();
  ctx.fillStyle = "#c68b59";
  ctx.fillRect(570, 360, 180, 18);

  ctx.strokeStyle = "#8c5a32";
  ctx.lineWidth = 2;
  for (let px = 594; px < 750; px += 24) {
    ctx.beginPath();
    ctx.moveTo(px, 360);
    ctx.lineTo(px, 378);
    ctx.stroke();
  }

  ctx.strokeStyle = "#2a9d8f";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(570, 348);
  ctx.lineTo(750, 348);
  ctx.stroke();
  ctx.restore();
}

function drawDestinationFlag() {
  const { x, y, height } = getActiveDestination();

  ctx.save();
  // Flagpole
  ctx.fillStyle = "#457b9d";
  ctx.fillRect(x + 6, y, 6, height);

  // Flag banner
  ctx.fillStyle = destinationReached ? "#2a9d8f" : "#f4a261";
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 4);
  ctx.lineTo(x + 44, y + 18);
  ctx.lineTo(x + 12, y + 32);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPlayer() {
  const { x, y, width, height, facing } = player;

  ctx.save();
  ctx.translate(x + width / 2, y);
  ctx.scale(facing, 1);

  // Backpack
  ctx.fillStyle = "#e76f51";
  ctx.beginPath();
  ctx.roundRect(-width / 2 - 4, 18, 10, 20, 4);
  ctx.fill();

  // Body
  ctx.fillStyle = "#2a9d8f";
  ctx.beginPath();
  ctx.roundRect(-width / 2 + 2, 18, width - 4, 22, 6);
  ctx.fill();

  // Legs
  ctx.fillStyle = "#264653";
  ctx.fillRect(-10, 38, 7, 10);
  ctx.fillRect(3, 38, 7, 10);

  // Head
  ctx.fillStyle = "#f9dcc4";
  ctx.beginPath();
  ctx.arc(0, 12, 12, 0, Math.PI * 2);
  ctx.fill();

  // Explorer cap
  ctx.fillStyle = "#f4a261";
  ctx.beginPath();
  ctx.arc(0, 9, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-2, 7, 16, 4);

  // Eye
  ctx.fillStyle = "#183446";
  ctx.beginPath();
  ctx.arc(5, 13, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function updateBridge(dt) {
  if (bridge.active && bridge.progress < 1) {
    bridge.progress = Math.min(1, bridge.progress + dt * 1.8);
  }
}

function drawBridge() {
  if (!bridge.active || bridge.progress <= 0) return;

  const totalWidth = bridge.endX - bridge.startX;
  const currentWidth = totalWidth * bridge.progress;

  ctx.save();

  // Bridge deck
  ctx.fillStyle = "#c68b59";
  ctx.fillRect(bridge.startX, bridge.y, currentWidth, bridge.height);

  // Wooden plank dividers
  ctx.strokeStyle = "#8c5a32";
  ctx.lineWidth = 2;
  const plankSpacing = 24;
  for (let px = bridge.startX + plankSpacing; px < bridge.startX + currentWidth; px += plankSpacing) {
    ctx.beginPath();
    ctx.moveTo(px, bridge.y);
    ctx.lineTo(px, bridge.y + bridge.height);
    ctx.stroke();
  }

  // Top handrail
  ctx.strokeStyle = "#f4a261";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(bridge.startX, bridge.y - 12);
  ctx.lineTo(bridge.startX + currentWidth, bridge.y - 12);
  ctx.stroke();

  ctx.restore();
}

function updateHud() {
  hudLevelEl.textContent = String(level);
  hudScoreEl.textContent = String(score);
  hudCorrectEl.textContent = String(correctCount);
  hudIncorrectEl.textContent = String(incorrectCount);
  hudResourcesEl.textContent = level === 2 ? String(remainingResources) : "-";

  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  hudTimerEl.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function updateTimer(dt) {
  if (timeRemaining <= 0) return;

  timerAccumulator += dt;
  if (timerAccumulator >= 1) {
    const elapsedSeconds = Math.floor(timerAccumulator);
    timerAccumulator -= elapsedSeconds;
    timeRemaining = Math.max(0, timeRemaining - elapsedSeconds);
    updateHud();

    if (timeRemaining <= 0) {
      gameStarted = false;
      player.vx = 0;
      player.vy = 0;
      nextWordBtnEl.hidden = true;
      optionsGridEl.querySelectorAll(".option-btn").forEach((btn) => {
        btn.disabled = true;
      });
      timeUpOverlayEl.hidden = false;
    }
  }
}

function gameLoop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
  lastTime = timestamp;

  if (gameStarted) {
    updateTimer(dt);
    updateBridge(dt);
    updatePlayer(dt);
  }

  drawScene(canvasWidth, canvasHeight);

  requestAnimationFrame(gameLoop);
}

function loadQuestion(index) {
  const activeQuestions = getActiveQuestions();
  const question = activeQuestions[index];
  hasAnswered = false;

  sourceWordEl.textContent = question.source;
  feedbackTextEl.textContent = `Challenge ${index + 1} of ${activeQuestions.length}: Choose the Tamil translation to build the bridge!`;
  feedbackTextEl.className = "feedback-text";
  nextWordBtnEl.textContent = "Next Word";
  nextWordBtnEl.hidden = true;

  const buttons = optionsGridEl.querySelectorAll(".option-btn");
  buttons.forEach((button, idx) => {
    button.textContent = question.options[idx];
    button.disabled = false;
    button.className = "option-btn";
  });
}

function handleAnswerSelection(selectedIndex) {
  if (hasAnswered) return;
  if (level === 2 && remainingResources <= 0) {
    feedbackTextEl.textContent = "Out of resources! No more bridge activations left.";
    feedbackTextEl.className = "feedback-text is-incorrect";
    return;
  }

  hasAnswered = true;
  if (level === 2) {
    remainingResources = Math.max(0, remainingResources - 1);
  }

  const activeQuestions = getActiveQuestions();
  const question = activeQuestions[currentQuestionIndex];
  const buttons = optionsGridEl.querySelectorAll(".option-btn");
  const isCorrect = selectedIndex === question.correctIndex;

  buttons.forEach((button, idx) => {
    button.disabled = true;
    if (idx === question.correctIndex) {
      button.classList.add("is-correct");
    } else if (idx === selectedIndex && !isCorrect) {
      button.classList.add("is-incorrect");
    }
  });

  if (isCorrect) {
    bridge.active = true;
    score += 10;
    correctCount += 1;
    completedQuestions += 1;
    feedbackTextEl.textContent = `Correct! "${question.source}" = "${question.options[question.correctIndex]}". Walk across the bridge to the flag!`;
    feedbackTextEl.className = "feedback-text is-correct";
  } else {
    incorrectCount += 1;
    feedbackTextEl.textContent = `Not quite! "${question.source}" = "${question.options[question.correctIndex]}". Try the next word!`;
    feedbackTextEl.className = "feedback-text is-incorrect";
    nextWordBtnEl.hidden = false;
  }

  updateHud();
}

optionsGridEl.addEventListener("click", (event) => {
  const button = event.target.closest(".option-btn");
  if (!button) return;
  const selectedIndex = Number(button.dataset.index);
  handleAnswerSelection(selectedIndex);
});

nextWordBtnEl.addEventListener("click", () => {
  const activeQuestions = getActiveQuestions();
  if (completedQuestions >= activeQuestions.length) return;

  bridge.active = false;
  bridge.progress = 0;
  destinationReached = false;
  player.x = level === 2 ? 90 : 120;
  player.y = level === 2 ? 312 : 342;
  player.vx = 0;
  player.vy = 0;

  currentQuestionIndex = (currentQuestionIndex + 1) % activeQuestions.length;
  updateHud();
  loadQuestion(currentQuestionIndex);
});

playBtnEl.addEventListener("click", () => {
  gameStarted = true;
  startOverlayEl.hidden = true;
  translationPanelEl.hidden = false;
});

instructionsBtnEl.addEventListener("click", () => {
  const isHidden = instructionsBoxEl.hidden;
  instructionsBoxEl.hidden = !isHidden;
  instructionsBtnEl.setAttribute("aria-expanded", String(isHidden));
});

continueLevel2BtnEl.addEventListener("click", () => {
  levelCompleteOverlayEl.hidden = true;
  level = 2;
  completedQuestions = 0;
  remainingResources = LEVEL2_MAX_RESOURCES;
  level2Switches.forEach((sw) => {
    sw.activated = false;
  });
  bridge.active = false;
  bridge.progress = 0;
  bridge.startX = 230;
  bridge.endX = 410;
  bridge.y = 360;
  destinationReached = false;
  player.x = 90;
  player.y = 312;
  player.vx = 0;
  player.vy = 0;
  currentQuestionIndex = 0;
  timeRemaining = INITIAL_TIME_SECONDS;
  gameStarted = true;
  updateHud();
  loadQuestion(currentQuestionIndex);
});

restartBtnEl.addEventListener("click", () => {
  timeUpOverlayEl.hidden = true;
  level = 1;
  score = 0;
  correctCount = 0;
  incorrectCount = 0;
  completedQuestions = 0;
  remainingResources = LEVEL2_MAX_RESOURCES;
  currentQuestionIndex = 0;
  timeRemaining = INITIAL_TIME_SECONDS;
  timerAccumulator = 0;
  bridge.active = false;
  bridge.progress = 0;
  destinationReached = false;
  player.x = 120;
  player.y = 342;
  player.vx = 0;
  player.vy = 0;
  player.onGround = false;
  keys.left = false;
  keys.right = false;
  keys.jump = false;
  gameStarted = true;
  updateHud();
  loadQuestion(currentQuestionIndex);
});

window.addEventListener("keydown", handleKeyDown);
window.addEventListener("keyup", handleKeyUp);
window.addEventListener("resize", resizeCanvas);

updateHud();
loadQuestion(currentQuestionIndex);
resizeCanvas();
requestAnimationFrame((timestamp) => {
  lastTime = timestamp;
  gameLoop(timestamp);
});

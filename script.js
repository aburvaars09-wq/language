const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
  const { width, height } = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;

  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawScene(width, height);
}

function drawScene(width, height) {
  ctx.clearRect(0, 0, width, height);

  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#c8e7f6");
  sky.addColorStop(0.68, "#eaf5ee");
  sky.addColorStop(1, "#cde8dc");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  const scale = Math.min(width / 1000, height / 600);
  const x = (width - 1000 * scale) / 2;
  const y = (height - 600 * scale) / 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
  drawCloud(190, 132, 1);
  drawCloud(804, 104, 0.75);

  ctx.fillStyle = "#b5d8c5";
  ctx.beginPath();
  ctx.moveTo(0, 350);
  ctx.quadraticCurveTo(180, 236, 390, 350);
  ctx.quadraticCurveTo(640, 218, 1000, 343);
  ctx.lineTo(1000, 600);
  ctx.lineTo(0, 600);
  ctx.fill();

  ctx.fillStyle = "#8fc6bd";
  ctx.beginPath();
  ctx.moveTo(0, 402);
  ctx.quadraticCurveTo(220, 340, 420, 400);
  ctx.quadraticCurveTo(690, 462, 1000, 383);
  ctx.lineTo(1000, 600);
  ctx.lineTo(0, 600);
  ctx.fill();

  ctx.fillStyle = "#67aeb0";
  ctx.beginPath();
  ctx.moveTo(0, 456);
  ctx.quadraticCurveTo(238, 421, 495, 466);
  ctx.quadraticCurveTo(733, 506, 1000, 444);
  ctx.lineTo(1000, 600);
  ctx.lineTo(0, 600);
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.38)";
  ctx.lineWidth = 3;
  [510, 540, 570].forEach((lineY) => {
    ctx.beginPath();
    ctx.moveTo(80, lineY);
    ctx.quadraticCurveTo(300, lineY - 12, 460, lineY + 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(650, lineY + 4);
    ctx.quadraticCurveTo(820, lineY - 10, 930, lineY - 2);
    ctx.stroke();
  });

  ctx.fillStyle = "#795f4c";
  ctx.beginPath();
  ctx.moveTo(190, 425);
  ctx.quadraticCurveTo(500, 300, 810, 425);
  ctx.lineTo(810, 449);
  ctx.quadraticCurveTo(500, 327, 190, 449);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#f3c776";
  ctx.beginPath();
  ctx.moveTo(170, 418);
  ctx.quadraticCurveTo(500, 286, 830, 418);
  ctx.lineTo(822, 435);
  ctx.quadraticCurveTo(500, 309, 178, 435);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#fff2cf";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(255, 382);
  ctx.quadraticCurveTo(500, 307, 745, 382);
  ctx.stroke();

  ctx.fillStyle = "#356d66";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 30px 'Trebuchet MS', 'Segoe UI', sans-serif";
  ctx.fillText("A world of words awaits", 500, 190);
  ctx.fillStyle = "#426e72";
  ctx.font = "500 18px 'Trebuchet MS', 'Segoe UI', sans-serif";
  ctx.fillText("Your next adventure starts here", 500, 224);
  ctx.restore();
}

function drawCloud(centerX, centerY, size) {
  ctx.beginPath();
  ctx.ellipse(centerX, centerY, 48 * size, 22 * size, 0, 0, Math.PI * 2);
  ctx.ellipse(centerX - 28 * size, centerY + 5 * size, 28 * size, 17 * size, 0, 0, Math.PI * 2);
  ctx.ellipse(centerX + 27 * size, centerY + 5 * size, 32 * size, 18 * size, 0, 0, Math.PI * 2);
  ctx.fill();
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// ======================================
// COMPASS CLEPSYDRA - GAME ENGINE
// ======================================

// Get HTML Elements
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const levelText = document.getElementById("level");
const scoreText = document.getElementById("score");
const timerText = document.getElementById("timer");
const temperatureText = document.getElementById("temperature");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");

const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");

// ======================================
// GAME VARIABLES
// ======================================

let gameRunning = false;
let gameOver = false;

let level = 1;
let score = 0;
let timeLeft = 60;

let temperature = "NORMAL";
let temperatureTimer = 0;

let waterLevel = 50;
let targetLevel = 70;

let compassAngle = 0;

let lastTime = 0;
let timerAccumulator = 0;

// ======================================
// GAME CONSTANTS
// ======================================

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

const CENTER_X = WIDTH / 2;
const CENTER_Y = HEIGHT / 2;

// ======================================
// BACKGROUND DRAWING
// ======================================

function drawBackground() {

    ctx.fillStyle = "#0b3047";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Sea chart grid
    ctx.strokeStyle = "rgba(180, 210, 220, 0.12)";
    ctx.lineWidth = 1;

    for (let x = 0; x < WIDTH; x += 50) {

        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, HEIGHT);
        ctx.stroke();

    }

    for (let y = 0; y < HEIGHT; y += 50) {

        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(WIDTH, y);
        ctx.stroke();

    }

}

// ======================================
// COMPASS DRAWING
// ======================================

function drawCompass() {

    const compassX = 180;
    const compassY = 220;
    const radius = 90;

    // Outer Circle
    ctx.beginPath();
    ctx.arc(compassX, compassY, radius, 0, Math.PI * 2);

    ctx.fillStyle = "#173f52";
    ctx.fill();

    ctx.strokeStyle = "#e8b85e";
    ctx.lineWidth = 5;
    ctx.stroke();

    // Inner Circle
    ctx.beginPath();
    ctx.arc(compassX, compassY, radius - 12, 0, Math.PI * 2);

    ctx.strokeStyle = "#d6a94e";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Compass Directions
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px Arial";
    ctx.textAlign = "center";

    ctx.fillText("N", compassX, compassY - 62);
    ctx.fillText("S", compassX, compassY + 72);
    ctx.fillText("E", compassX + 68, compassY + 5);
    ctx.fillText("W", compassX - 68, compassY + 5);

    // Compass Needle
    ctx.save();

    ctx.translate(compassX, compassY);
    ctx.rotate(compassAngle);

    ctx.beginPath();
    ctx.moveTo(0, -65);
    ctx.lineTo(-12, 5);
    ctx.lineTo(0, 0);
    ctx.lineTo(12, 5);
    ctx.closePath();

    ctx.fillStyle = "#e85d4a";
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, 65);
    ctx.lineTo(-12, -5);
    ctx.lineTo(0, 0);
    ctx.lineTo(12, -5);
    ctx.closePath();

    ctx.fillStyle = "#f5c76b";
    ctx.fill();

    // Display Compass Angle
    ctx.fillStyle = Math.abs(compassAngle) >= Math.PI ? "#ff6b6b" : "#ffffff";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "ANGLE: " + Math.round(compassAngle * 180 / Math.PI) + "°",
        compassX,
        compassY + 120
    );

    ctx.restore();

    // Center Point
    ctx.beginPath();
    ctx.arc(compassX, compassY, 7, 0, Math.PI * 2);

    ctx.fillStyle = "#ffffff";
    ctx.fill();

}

// ======================================
// WATER VESSEL DRAWING
// ======================================

function drawWaterVessel(x, y, currentLevel, target) {

    const vesselWidth = 150;
    const vesselHeight = 220;

    // Vessel Background
    ctx.fillStyle = "#173f52";
    ctx.fillRect(x, y, vesselWidth, vesselHeight);

    // Vessel Border
    ctx.strokeStyle = "#e8b85e";
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, vesselWidth, vesselHeight);

    // Water
    const waterHeight = vesselHeight * (currentLevel / 100);

    ctx.fillStyle = "#38a6c7";

    ctx.fillRect(
        x + 4,
        y + vesselHeight - waterHeight,
        vesselWidth - 8,
        waterHeight - 4
    );

    // Target Line
    const targetY = y + vesselHeight -
        vesselHeight * (target / 100);

    ctx.strokeStyle = "#f5c76b";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(x - 10, targetY);
    ctx.lineTo(x + vesselWidth + 10, targetY);
    ctx.stroke();

    // Label
    ctx.fillStyle = "#ffffff";
    ctx.font = "14px Arial";
    ctx.textAlign = "center";

    ctx.fillText("WATER VESSEL", x + vesselWidth / 2, y - 15);

}

// ======================================
// WATER METER
// ======================================

function drawWaterMeter() {

    const x = 430;
    const y = 180;
    const width = 280;
    const height = 25;

    ctx.fillStyle = "#173f52";
    ctx.fillRect(x, y, width, height);

    if (waterLevel >= 80) {
        ctx.fillStyle = "#e85d4a";
    } else if (waterLevel >= 50) {
        ctx.fillStyle = "#f5c76b";
    } else {
        ctx.fillStyle = "#38a6c7";
    }

    ctx.fillRect(
        x,
        y,
        width * (waterLevel / 100),
        height
    );

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, width, height);

    ctx.fillStyle = "#ffffff";
    ctx.font = "16px Arial";
    ctx.textAlign = "left";

    ctx.fillText(
        "WATER METER: " + Math.round(waterLevel) + "%",
        x,
        y - 15
    );

}

// ======================================
// TEMPERATURE DISPLAY
// ======================================

function drawTemperature() {

    if (temperature === "NORMAL") {
        ctx.fillStyle = "#ffffff";
    } else if (temperature === "EXPANSION") {
        ctx.fillStyle = "#ff9f43";
    } else {
        ctx.fillStyle = "#55c7ff";
    }
    ctx.font = "bold 20px Arial";
    ctx.textAlign = "left";

    ctx.fillText(
        "TEMPERATURE: " + temperature,
        430,
        250
    );

}

// ======================================
// DRAW GAME
// ======================================

function drawGame() {

    drawBackground();

    drawCompass();

    drawWaterVessel(
        680,
        180,
        waterLevel,
        targetLevel
    );

    drawWaterMeter();

    drawTemperature();

}

// ======================================
// ANIMATION LOOP
// ======================================

function gameLoop(timestamp) {

    const deltaTime = lastTime
        ? Math.min((timestamp - lastTime) / 1000, 0.1)
        : 0;

    lastTime = timestamp;

    if (gameRunning) {

        updateGame(deltaTime);

    }

    drawGame();

    requestAnimationFrame(gameLoop);

}

// ======================================
// UPDATE GAME
// ======================================

function updateGame(deltaTime) {

    // Water increases over time
    waterLevel += deltaTime * 3;

    if (waterLevel > 100) {
        waterLevel = 100;
    }

    // Temperature cycle
    temperatureTimer += deltaTime;

    if (temperatureTimer >= 10) {

        temperatureTimer = 0;

        if (temperature === "NORMAL") {
            temperature = "EXPANSION";
        }

        else if (temperature === "EXPANSION") {
            temperature = "CONTRACTION";
        }

        else {
            temperature = "NORMAL";
        }

        temperatureText.textContent = temperature;

    }

    // Game Timer
    timerAccumulator += deltaTime;

    while (timerAccumulator >= 1) {

        timeLeft--;

        timerAccumulator -= 1;

        timerText.textContent = timeLeft;

        if (timeLeft <= 0) {

            endGame(false);
            return;

        }

    }

    if (timeLeft <= 0) {

        endGame(false);

    }

}

// ======================================
// START GAME
// ======================================

function startGame() {

    gameRunning = true;
    gameOver = false;

    overlay.style.display = "none";

    lastTime = 0;

}

// ======================================
// END GAME
// ======================================

function endGame(won) {

    gameRunning = false;
    gameOver = true;

    overlay.style.display = "flex";

    if (won) {

        overlayTitle.textContent = "YOU WON!";

        overlayMessage.textContent =
            "Congratulations! You completed the challenge.";

    }

    else {

        overlayTitle.textContent = "TIME'S UP!";

        overlayMessage.textContent =
            "You ran out of time. Try again!";

    }

    startButton.textContent = "PLAY AGAIN";

}

// ======================================
// RESTART GAME
// ======================================

function restartGame() {

    level = 1;
    score = 0;
    timeLeft = 60;

    waterLevel = 50;
    targetLevel = 70;

    compassAngle = 0;

    temperature = "NORMAL";
    temperatureTimer = 0;

    timerAccumulator = 0;

    levelText.textContent = level;
    scoreText.textContent = score;
    timerText.textContent = timeLeft;
    temperatureText.textContent = temperature;

    startButton.textContent = "START GAME";

    startGame();

}

// ======================================
// KEYBOARD CONTROLS
// ======================================

document.addEventListener("keydown", function(event) {

    const key = event.key.toLowerCase();

    // Prevent page scrolling with arrow keys
    if (
        key === "arrowleft" ||
        key === "arrowright"
    ) {
        event.preventDefault();
    }

    // Stop compass rotation when game is not running
    if (!gameRunning) {
        return;
    }

    // Rotate compass left
    if (key === "arrowleft" || key === "a") {
        compassAngle = Math.max(
            -Math.PI,
            compassAngle - 0.04
        );
    }

    // Rotate compass right
    if (key === "arrowright" || key === "d") {
        compassAngle = Math.min(
            Math.PI,
            compassAngle + 0.04
        );
    }

});

// ======================================
// BUTTON EVENTS
// ======================================

startButton.addEventListener("click", function() {

    if (gameOver) {
        restartGame();
    } else {
        startGame();
    }

});

restartButton.addEventListener("click", restartGame);

// ======================================
// INITIALIZE GAME
// ======================================

drawGame();

requestAnimationFrame(gameLoop);

// ======================================
// SPACEBAR CONTROL
// ======================================

document.addEventListener("keydown", function(event) {

    if (event.code !== "Space") {
        return;
    }

    event.preventDefault();

    if (event.repeat || gameRunning) {
        return;
    }

    if (gameOver) {
        restartGame();
    } else {
        startGame();
    }

});
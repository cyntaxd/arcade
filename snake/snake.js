const gameAlert = document.getElementById('gameAlert');

let blockSize = 25;
let total_row = 17;
let total_col = 17;
let board;
let context;

let snakeX = blockSize * 5;
let snakeY = blockSize * 5;

let speedX = 0;
let speedY = 0;

let snakeBody = [];

let foodX;
let foodY;

let gameOver = false;
let gameInterval;

const colors = {
    board: "#071a24",
    grid: "#123a47",
    snake: "#79d89b",
    snakeHead: "#b8f2c9",
    apple: "#ff6b6b",
    appleStem: "#d9b56d"
};

window.onload = function() {
    board = document.getElementById("board");
    context = board.getContext("2d");

    setDifficulty(17, 17);

    document.addEventListener("keyup", changeDirection);

    document.getElementById("bigArea").addEventListener("click", () => {
        setDifficulty(21, 21);
        clearInterval(gameInterval);
        gameInterval = setInterval(update, 1000 / 5);
    });

    document.getElementById("mediumArea").addEventListener("click", () => {
        setDifficulty(17, 17);
        clearInterval(gameInterval);
        gameInterval = setInterval(update, 1000 / 5);
    });

    document.getElementById("smallArea").addEventListener("click", () => {
        setDifficulty(13, 13);
        clearInterval(gameInterval);
        gameInterval = setInterval(update, 1000 / 5);
    });

    document.getElementById("impossible").addEventListener("click", () => {
        setDifficulty(9, 9);
        clearInterval(gameInterval);
        gameInterval = setInterval(update, 1000 / 10);
    });

    gameInterval = setInterval(update, 1000 / 5);
}

function update() {
    if (gameOver) {
        return;
    }

    context.fillStyle = colors.board;
    context.fillRect(0, 0, board.width, board.height);

    drawGrid();
    drawApple();

    if (snakeX == foodX && snakeY == foodY) {
        snakeBody.push([foodX, foodY]);
        placeFood();
    }

    for (let i = snakeBody.length - 1; i > 0; i--) {
        snakeBody[i] = snakeBody[i - 1];
    }
    if (snakeBody.length) {
        snakeBody[0] = [snakeX, snakeY];
    }

    snakeX += speedX * blockSize;
    snakeY += speedY * blockSize;

    context.fillStyle = colors.snakeHead;
    drawBlock(snakeX, snakeY);

    context.fillStyle = colors.snake;
    for (let i = 0; i < snakeBody.length; i++) {
        drawBlock(snakeBody[i][0], snakeBody[i][1]);
    }

    if (snakeX < 0
        || snakeX > total_col * blockSize
        || snakeY < 0
        || snakeY > total_row * blockSize) {
        gameOver = true;
        gameAlert.classList.remove('hidden');
        }
    
    for (let i = 0; i < snakeBody.length; i++) {
        if (snakeX == snakeBody[i][0] && snakeY == snakeBody[i][1]) {
            gameOver = true;
            gameAlert.classList.remove('hidden');
        }
    }
}

function drawGrid() {
    context.strokeStyle = colors.grid;
    context.lineWidth = 1;

    for (let x = blockSize; x < board.width; x += blockSize) {
        context.beginPath();
        context.moveTo(x + 0.5, 0);
        context.lineTo(x + 0.5, board.height);
        context.stroke();
    }

    for (let y = blockSize; y < board.height; y += blockSize) {
        context.beginPath();
        context.moveTo(0, y + 0.5);
        context.lineTo(board.width, y + 0.5);
        context.stroke();
    }
}

function drawBlock(x, y) {
    context.fillRect(x + 2, y + 2, blockSize - 4, blockSize - 4);
}

function drawApple() {
    context.fillStyle = colors.apple;
    context.beginPath();
    context.arc(
        foodX + blockSize / 2,
        foodY + blockSize / 2 + 1,
        blockSize * 0.34,
        0,
        Math.PI * 2
    );
    context.fill();

    context.fillStyle = colors.appleStem;
    context.fillRect(foodX + blockSize / 2 - 1, foodY + 3, 3, 7);
}

function changeDirection(e) {
    if ((e.code == "ArrowUp" || e.code == "KeyW") && speedY != 1) {
        speedX = 0;
        speedY = -1;
    }
    else if ((e.code == "ArrowDown" || e.code == "KeyS" ) && speedY != -1) {
        speedX = 0;
        speedY = 1;
    }
    else if ((e.code == "ArrowLeft" || e.code == "KeyA" ) && speedX != 1) {
        speedX = -1;
        speedY = 0;
    }
    else if ((e.code == "ArrowRight" || e.code =="KeyD" ) && speedX != -1) {
        speedX = 1;
        speedY = 0;
    }
}

function setDifficulty(rows, cols) {
    total_row = rows;
    total_col = cols;

    board.width = total_col * blockSize;
    board.height = total_row * blockSize;

    snakeX = Math.floor(total_col / 2) * blockSize;
    snakeY = Math.floor(total_row / 2) * blockSize;

    speedX = 0;
    speedY = 0;
    snakeBody = [];
    gameOver = false;

    placeFood()
}

function placeFood() {
    foodX = Math.floor(Math.random() * total_col) * blockSize;
    foodY = Math.floor(Math.random() * total_row) * blockSize;
}

function restart() {
    setDifficulty(total_row, total_col);
    gameAlert.classList.add('hidden');
}

function hideGameAlert() {
    gameAlert.classList.add('hidden');
}
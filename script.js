const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const startButton = document.getElementById('startButton');
const messageDisplay = document.getElementById('message');
const controlButtons = document.querySelectorAll('.control-btn'); 

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake = [];
let food = {};
let dx = gridSize;
let dy = 0;
let score = 0;
let gameInterval;
let isGameRunning = false;
let changingDirection = false;
let gameSpeed = 100;
let initialSpeed = 100; 

// --- Core Drawing Function ---
function drawRect(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, gridSize - 1, gridSize - 1);
}

// --- Game Control ---
function resetGame() {
    snake = [{ x: 10 * gridSize, y: 10 * gridSize }];
    dx = gridSize;
    dy = 0;
    score = 0;
    gameSpeed = initialSpeed; 
    scoreDisplay.textContent = 'Score: 0';
    placeFood();
    messageDisplay.textContent = "Use arrow keys or touch controls.";
}

function placeFood() {
    food.x = Math.floor(Math.random() * tileCount) * gridSize;
    food.y = Math.floor(Math.random() * tileCount) * gridSize;

    for (let i = 0; i < snake.length; i++) {
        if (snake[i].x === food.x && snake[i].y === food.y) {
            placeFood();
            return;
        }
    }
}

function updateSpeed() {
    const speedFactor = initialSpeed / 100; 
    const minSpeed = 50;
    
    // Calculates speed decrease based on the initial speed, then clamps it.
    const newSpeed = Math.max(minSpeed, initialSpeed - (score * speedFactor));

    if (newSpeed !== gameSpeed) {
        gameSpeed = newSpeed;
        clearInterval(gameInterval);
        gameInterval = setInterval(updateGame, gameSpeed);
    }
}

function startGame() {
    if (isGameRunning) return;

    // Get the selected difficulty speed value (Easy: 150, Medium: 100, Hard: 70)
    const selectedDifficulty = document.querySelector('input[name="difficulty"]:checked');
    if (selectedDifficulty) {
        initialSpeed = parseInt(selectedDifficulty.value);
    }

    resetGame();
    isGameRunning = true;
    startButton.style.display = 'none';
    messageDisplay.textContent = "Go get that food!";
    gameInterval = setInterval(updateGame, gameSpeed);
}

function endGame() {
    isGameRunning = false;
    clearInterval(gameInterval);
    messageDisplay.textContent = `Game Over! Final Score: ${score}. Select difficulty and press 'Start Game'.`;
    startButton.style.display = 'block';
}

// --- Main Game Loop ---
function updateGame() {
    if (!isGameRunning) return;

    changingDirection = false;

    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreDisplay.textContent = `Score: ${score}`;
        placeFood();
        updateSpeed();
    } else {
        snake.pop();
    }

    if (checkCollision()) {
        endGame();
        return;
    }

    drawGame();
}

function checkCollision() {
    const head = snake[0];
    
    // Wall collision
    const hitWall = head.x < 0 || head.x >= canvas.width || head.y < 0 || head.y >= canvas.height;

    // Self collision
    let hitSelf = false;
    for (let i = 4; i < snake.length; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) {
            hitSelf = true;
            break;
        }
    }
    return hitWall || hitSelf;
}

function drawGame() {
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawRect(food.x, food.y, '#FFD700');

    snake.forEach((segment, index) => {
        const color = index === 0 ? '#5cb85c' : '#76c7c0';
        drawRect(segment.x, segment.y, color);
    });
}

// --- Input Handling (for Keyboard and Mobile) ---
function changeDirection(directionKey) {
     if (changingDirection) return;

    changingDirection = true;

    const goingUp = dy === -gridSize;
    const goingDown = dy === gridSize;
    const goingRight = dx === gridSize;
    const goingLeft = dx === -gridSize;

    if (directionKey === 'ArrowLeft' && !goingRight) {
        dx = -gridSize; dy = 0;
    } else if (directionKey === 'ArrowUp' && !goingDown) {
        dx = 0; dy = -gridSize;
    } else if (directionKey === 'ArrowRight' && !goingLeft) {
        dx = gridSize; dy = 0;
    } else if (directionKey === 'ArrowDown' && !goingUp) {
        dx = 0; dy = gridSize;
    }
}


function handleKeyDown(event) {
    if (!isGameRunning) {
        startGame();
        return;
    }
    changeDirection(event.key);
}

// --- Event Listeners ---
startButton.addEventListener('click', startGame);
document.addEventListener('keydown', handleKeyDown);

// Listener for mobile control buttons
controlButtons.forEach(button => {
    button.addEventListener('click', () => {
        if (!isGameRunning) {
            startGame();
        }
        changeDirection(button.dataset.direction);
    });
});

drawGame();
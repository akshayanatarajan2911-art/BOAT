const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const gameState = {
    isRunning: true,
    lastTime: 0,
    keys: {}
};

window.addEventListener('keydown', (e) => {
    gameState.keys[e.code] = true;
});

window.addEventListener('keyup', (e) => {
    gameState.keys[e.code] = false;
});

function update(dt) {
    // Game logic updates go here
}

function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw water background
    ctx.fillStyle = '#1e3e62';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Placeholder text
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Boat Game - Canvas Ready', canvas.width / 2, canvas.height / 2);
}

function gameLoop(timestamp) {
    const dt = (timestamp - gameState.lastTime) / 1000;
    gameState.lastTime = timestamp;

    if (gameState.isRunning) {
        update(dt);
        render();
    }

    requestAnimationFrame(gameLoop);
}

requestAnimationFrame((timestamp) => {
    gameState.lastTime = timestamp;
    gameLoop(timestamp);
});

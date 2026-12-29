import { createControls } from './modules/controls.js';
import { updatePhysics } from './modules/physics.js';
import { resolveBoundaryCollisions, checkCircleCollisions } from './modules/collisions.js';
import { createRenderer } from './modules/renderer.js';

const canvas = document.getElementById('gameCanvas');
const controls = createControls();
const renderer = createRenderer(canvas);

const bounds = {
    width: canvas.width,
    height: canvas.height
};

const gameState = {
    isRunning: true,
    lastTime: 0,
    player: {
        x: canvas.width / 2,
        y: canvas.height / 2,
        vx: 0,
        vy: 0,
        angle: -Math.PI / 2,
        radius: 18
    },
    obstacles: [
        { x: 200, y: 180, radius: 24 },
        { x: 600, y: 420, radius: 30 }
    ]
};

function update(dt) {
    const input = controls.getInputState();
    updatePhysics(gameState.player, input, dt);
    resolveBoundaryCollisions(gameState.player, bounds);
    checkCircleCollisions(gameState.player, gameState.obstacles);
}

function gameLoop(timestamp) {
    const dt = Math.min((timestamp - gameState.lastTime) / 1000, 0.1);
    gameState.lastTime = timestamp;

    if (gameState.isRunning) {
        update(dt);
        renderer.render(gameState);
    }

    requestAnimationFrame(gameLoop);
}

requestAnimationFrame((timestamp) => {
    gameState.lastTime = timestamp;
    gameLoop(timestamp);
});

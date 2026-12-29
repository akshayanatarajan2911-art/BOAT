import { createControls } from './modules/controls.js';
import { updatePhysics } from './modules/physics.js';
import { resolveBoundaryCollisions, checkObstacleCollisions, updateFloatingLogs, updateGates, checkGateCollisions } from './modules/collisions.js';
import { createRenderer } from './modules/renderer.js';
import { LEVELS } from './modules/levels.js';

const canvas = document.getElementById('gameCanvas');
const controls = createControls();
const renderer = createRenderer(canvas);

const screens = {
    title: document.getElementById('title-screen'),
    instructions: document.getElementById('instructions-screen'),
    settings: document.getElementById('settings-screen')
};

const bounds = {
    width: canvas.width,
    height: canvas.height
};

const gameState = {
    screen: 'title', // 'title' | 'instructions' | 'settings' | 'playing'
    lastTime: 0,
    levelIndex: 0,
    level: LEVELS[0],
    settings: {
        difficulty: 'normal',
        boatColor: '#ff6500',
        sound: true
    },
    player: {
        x: canvas.width / 2,
        y: canvas.height / 2,
        vx: 0,
        vy: 0,
        angle: -Math.PI / 2,
        radius: 18,
        isSprinting: false
    },
    obstacles: LEVELS[0].obstacles,
    gates: LEVELS[0].gates
};

function loadLevel(index) {
    const clamped = Math.max(0, Math.min(index, LEVELS.length - 1));
    gameState.levelIndex = clamped;
    gameState.level = LEVELS[clamped];
    gameState.obstacles = gameState.level.obstacles;
    gameState.gates = gameState.level.gates;
    resetPlayer();
}

function showScreen(name) {
    gameState.screen = name;
    Object.entries(screens).forEach(([key, el]) => {
        el.classList.toggle('active', key === name);
    });
}

function resetPlayer() {
    gameState.player.x = canvas.width / 2;
    gameState.player.y = canvas.height / 2;
    gameState.player.vx = 0;
    gameState.player.vy = 0;
    gameState.player.angle = -Math.PI / 2;
}

// Menu Navigation
document.getElementById('btn-play').addEventListener('click', () => {
    resetPlayer();
    showScreen('playing');
});

document.getElementById('btn-instructions').addEventListener('click', () => {
    showScreen('instructions');
});

document.getElementById('btn-settings').addEventListener('click', () => {
    showScreen('settings');
});

document.getElementById('btn-instructions-back').addEventListener('click', () => {
    showScreen('title');
});

document.getElementById('btn-settings-back').addEventListener('click', () => {
    showScreen('title');
});

// Settings Listeners
document.getElementById('setting-difficulty').addEventListener('change', (e) => {
    gameState.settings.difficulty = e.target.value;
});

document.getElementById('setting-boat-color').addEventListener('change', (e) => {
    gameState.settings.boatColor = e.target.value;
});

document.getElementById('setting-sound').addEventListener('change', (e) => {
    gameState.settings.sound = e.target.checked;
});

// Escape key to return to title screen; 1-3 to switch levels
window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && gameState.screen !== 'title') {
        showScreen('title');
    }
    if (gameState.screen === 'playing') {
        if (e.code === 'Digit1') loadLevel(0);
        if (e.code === 'Digit2') loadLevel(1);
        if (e.code === 'Digit3') loadLevel(2);
    }
});

function update(dt, timeSec) {
    const input = controls.getInputState();
    updatePhysics(gameState.player, input, dt, gameState.level);
    updateFloatingLogs(gameState.obstacles, dt, bounds);
    updateGates(gameState.gates, timeSec);
    resolveBoundaryCollisions(gameState.player, bounds);
    checkObstacleCollisions(gameState.player, gameState.obstacles);
    checkGateCollisions(gameState.player, gameState.gates);
}

function gameLoop(timestamp) {
    const dt = Math.min((timestamp - gameState.lastTime) / 1000, 0.1);
    gameState.lastTime = timestamp;
    const timeSec = timestamp / 1000;

    if (gameState.screen === 'playing') {
        update(dt, timeSec);
        renderer.render(gameState, timeSec);
    } else {
        renderer.renderMenu(timeSec, gameState.settings);
    }

    requestAnimationFrame(gameLoop);
}

requestAnimationFrame((timestamp) => {
    gameState.lastTime = timestamp;
    gameLoop(timestamp);
});

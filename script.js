import { createControls } from './modules/controls.js';
import { updatePhysics } from './modules/physics.js';
import { resolveBoundaryCollisions, checkObstacleCollisions, updateFloatingLogs, updateGates, checkGateCollisions, checkCheckpointsAndFinish } from './modules/collisions.js';
import { createRenderer } from './modules/renderer.js';
import { LEVELS } from './modules/levels.js';
import { createAudio } from './modules/audio.js';

const canvas = document.getElementById('gameCanvas');
const controls = createControls();
const renderer = createRenderer(canvas);
const audio = createAudio();

const screens = {
    title: document.getElementById('title-screen'),
    level_select: document.getElementById('level-select-screen'),
    instructions: document.getElementById('instructions-screen'),
    settings: document.getElementById('settings-screen'),
    ready: document.getElementById('ready-screen'),
    paused: document.getElementById('paused-screen'),
    level_completed: document.getElementById('level-completed-screen'),
    game_over: document.getElementById('game-over-screen')
};

const dashboard = {
    el: document.getElementById('game-dashboard'),
    level: document.getElementById('dash-level'),
    score: document.getElementById('dash-score'),
    timer: document.getElementById('dash-timer'),
    progressText: document.getElementById('dash-progress-text'),
    progressFill: document.getElementById('dash-progress-fill')
};

const bounds = {
    width: canvas.width,
    height: canvas.height
};

const STORAGE_KEY = 'boat_sprint_save_v1';

function saveProgress() {
    try {
        const payload = {
            settings: gameState.settings,
            levelStats: gameState.levelStats
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
        // Ignore storage quota or private-mode errors
    }
}

function loadProgress() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const data = JSON.parse(raw);

        if (data.settings) {
            Object.assign(gameState.settings, data.settings);
            document.getElementById('setting-difficulty').value = gameState.settings.difficulty;
            document.getElementById('setting-boat-color').value = gameState.settings.boatColor;
            document.getElementById('setting-sound').checked = gameState.settings.sound;
            document.getElementById('setting-music').checked = gameState.settings.music;
            audio.setSoundEnabled(gameState.settings.sound);
            audio.setMusicEnabled(gameState.settings.music);
        }

        if (Array.isArray(data.levelStats)) {
            data.levelStats.forEach((saved, idx) => {
                if (gameState.levelStats[idx] && saved) {
                    gameState.levelStats[idx].progress = Number(saved.progress) || 0;
                    gameState.levelStats[idx].bestScore = Number(saved.bestScore) || 0;
                    gameState.levelStats[idx].completed = Boolean(saved.completed);
                }
            });
        }
    } catch {
        // Ignore malformed saved data
    }
}

const gameState = {
    screen: 'title', // 'title' | 'instructions' | 'settings' | 'playing'
    lastTime: 0,
    elapsedTime: 0,
    timeRemaining: LEVELS[0].timeLimit ?? null,
    score: 0,
    progress: 0,
    collisionCount: 0,
    levelIndex: 0,
    levelStats: LEVELS.map(() => ({ progress: 0, bestScore: 0, completed: false })),
    level: LEVELS[0],
    settings: {
        difficulty: 'normal',
        boatColor: '#ff6500',
        sound: true,
        music: true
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
    gates: LEVELS[0].gates,
    checkpoints: LEVELS[0].checkpoints.map((cp) => ({ ...cp, reached: false })),
    targets: (LEVELS[0].targets || []).map((t) => ({ ...t, reached: false })),
    finish: LEVELS[0].finish
};

function loadLevel(index) {
    const clamped = Math.max(0, Math.min(index, LEVELS.length - 1));
    gameState.levelIndex = clamped;
    gameState.level = LEVELS[clamped];
    gameState.obstacles = gameState.level.obstacles;
    gameState.gates = gameState.level.gates;
    gameState.checkpoints = gameState.level.checkpoints.map((cp) => ({ ...cp, reached: false }));
    gameState.targets = (gameState.level.targets || []).map((t) => ({ ...t, reached: false }));
    gameState.finish = gameState.level.finish;
    gameState.timeRemaining = gameState.level.timeLimit ?? null;
    gameState.collisionCount = 0;
    resetPlayer();
    gameState.progress = gameState.levelStats[clamped].progress;
}

function showScreen(name) {
    gameState.screen = name;
    Object.entries(screens).forEach(([key, el]) => {
        el.classList.toggle('active', key === name);
    });
    const showDash = ['ready', 'playing', 'paused', 'level_completed', 'game_over'].includes(name);
    dashboard.el.classList.toggle('active', showDash);
}

function resetPlayer() {
    gameState.player.x = 60;
    gameState.player.y = canvas.height / 2;
    gameState.player.vx = 0;
    gameState.player.vy = 0;
    gameState.player.angle = 0;
    gameState.progress = 0;
}

function updateLevelSelectCards() {
    gameState.levelStats.forEach((stats, idx) => {
        const el = document.getElementById(`best-${idx}`);
        if (el) {
            el.textContent = stats.completed ? `Best: ${stats.bestScore} (Cleared)` : `Best: ${stats.bestScore}`;
        }
    });
}

// Menu Navigation
document.getElementById('btn-play').addEventListener('click', () => {
    audio.unlock();
    updateLevelSelectCards();
    showScreen('level_select');
});

document.getElementById('btn-level-back').addEventListener('click', () => {
    showScreen('title');
});

document.querySelectorAll('.level-card').forEach((card) => {
    card.addEventListener('click', () => {
        const levelIdx = Number(card.dataset.level);
        gameState.score = 0;
        gameState.elapsedTime = 0;
        loadLevel(levelIdx);
        document.getElementById('ready-level-name').textContent = gameState.level.name;
        updateDashboard();
        showScreen('ready');
    });
});

document.getElementById('btn-start-race').addEventListener('click', () => {
    showScreen('playing');
});

document.getElementById('btn-resume').addEventListener('click', () => {
    showScreen('playing');
});

document.getElementById('btn-restart-level').addEventListener('click', () => {
    loadLevel(gameState.levelIndex);
    updateDashboard();
    showScreen('playing');
});

document.getElementById('btn-pause-title').addEventListener('click', () => {
    showScreen('title');
});

document.getElementById('btn-next-level').addEventListener('click', () => {
    const nextLevel = (gameState.levelIndex + 1) % LEVELS.length;
    loadLevel(nextLevel);
    document.getElementById('ready-level-name').textContent = gameState.level.name;
    updateDashboard();
    showScreen('ready');
});

document.getElementById('btn-completed-title').addEventListener('click', () => {
    showScreen('title');
});

document.getElementById('btn-retry-level').addEventListener('click', () => {
    loadLevel(gameState.levelIndex);
    updateDashboard();
    showScreen('playing');
});

document.getElementById('btn-gameover-title').addEventListener('click', () => {
    showScreen('title');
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
    saveProgress();
});

document.getElementById('setting-boat-color').addEventListener('change', (e) => {
    gameState.settings.boatColor = e.target.value;
    saveProgress();
});

document.getElementById('setting-sound').addEventListener('change', (e) => {
    gameState.settings.sound = e.target.checked;
    audio.setSoundEnabled(e.target.checked);
    saveProgress();
});

document.getElementById('setting-music').addEventListener('change', (e) => {
    gameState.settings.music = e.target.checked;
    audio.setMusicEnabled(e.target.checked);
    saveProgress();
});

// Escape / P key to pause or return; 1-3 to switch levels
window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' || e.code === 'KeyP') {
        if (gameState.screen === 'playing') {
            showScreen('paused');
        } else if (gameState.screen === 'paused') {
            showScreen('playing');
        } else if (e.code === 'Escape' && gameState.screen !== 'title') {
            showScreen('title');
        }
    }
    if (gameState.screen === 'ready' && (e.code === 'Space' || e.code === 'Enter')) {
        showScreen('playing');
    }
    if (gameState.screen === 'playing') {
        if (e.code === 'Digit1') loadLevel(0);
        if (e.code === 'Digit2') loadLevel(1);
        if (e.code === 'Digit3') loadLevel(2);
    }
});

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const tenths = Math.floor((seconds % 1) * 10);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

function updateDashboard() {
    dashboard.level.textContent = gameState.level.name;
    dashboard.score.textContent = Math.floor(gameState.score);
    const displayTime = gameState.timeRemaining !== null ? gameState.timeRemaining : gameState.elapsedTime;
    dashboard.timer.textContent = formatTime(Math.max(0, displayTime));
    const pct = Math.round(gameState.progress);
    dashboard.progressText.textContent = `${pct}%`;
    dashboard.progressFill.style.width = `${pct}%`;
}

function update(dt, timeSec) {
    const prevX = gameState.player.x;
    const prevY = gameState.player.y;

    const input = controls.getInputState();
    updatePhysics(gameState.player, input, dt, gameState.level, timeSec);
    updateFloatingLogs(gameState.obstacles, dt, bounds, timeSec);
    updateGates(gameState.gates, timeSec);

    const onHit = () => {
        gameState.collisionCount += 1;
        audio.playCollision();
    };

    resolveBoundaryCollisions(gameState.player, bounds);
    checkObstacleCollisions(gameState.player, gameState.obstacles, onHit);
    checkGateCollisions(gameState.player, gameState.gates, onHit);

    // Distance-based score (with clean-navigation bonus)
    const distMoved = Math.hypot(gameState.player.x - prevX, gameState.player.y - prevY);
    const cleanMultiplier = gameState.collisionCount === 0 ? 1.25 : 1.0;
    gameState.score += distMoved * 0.15 * cleanMultiplier;

    checkCheckpointsAndFinish(
        gameState.player,
        gameState.checkpoints,
        gameState.targets,
        gameState.finish,
        () => {
            gameState.score += 100;
            audio.playCheckpoint();
        },
        () => {
            gameState.score += 150;
            audio.playCheckpoint();
        },
        () => {
            audio.playVictory();
            const timeBonus = gameState.timeRemaining !== null ? Math.round(gameState.timeRemaining * 10) : 0;
            const cleanBonus = gameState.collisionCount === 0 ? 200 : 0;
            gameState.score += 250 + timeBonus + cleanBonus;

            const stats = gameState.levelStats[gameState.levelIndex];
            stats.progress = 100;
            stats.completed = true;
            stats.bestScore = Math.max(stats.bestScore, Math.floor(gameState.score));
            saveProgress();

            document.getElementById('completed-summary').textContent = `Score: ${Math.floor(gameState.score)} | Clean Bonus: +${cleanBonus}`;
            showScreen('level_completed');
        }
    );

    // Update timer and per-level progress
    gameState.elapsedTime += dt;
    if (gameState.timeRemaining !== null) {
        gameState.timeRemaining -= dt;
        if (gameState.timeRemaining <= 0) {
            gameState.timeRemaining = 0;
            updateDashboard();
            document.getElementById('gameover-summary').textContent = `Time ran out! Final Score: ${Math.floor(gameState.score)}`;
            showScreen('game_over');
            return;
        }
    }
    const startX = 60;
    const finishX = gameState.finish.x;
    const rawProgress = ((gameState.player.x - startX) / (finishX - startX)) * 100;
    const clampedProgress = Math.max(0, Math.min(100, rawProgress));
    const currentStats = gameState.levelStats[gameState.levelIndex];
    currentStats.progress = Math.max(currentStats.progress, clampedProgress);
    gameState.progress = currentStats.progress;

    updateDashboard();
}

function gameLoop(timestamp) {
    const dt = Math.min((timestamp - gameState.lastTime) / 1000, 0.1);
    gameState.lastTime = timestamp;
    const timeSec = timestamp / 1000;

    if (gameState.screen === 'playing') {
        update(dt, timeSec);
        const speed = Math.hypot(gameState.player.vx, gameState.player.vy);
        audio.updateEngine(speed, gameState.player.isSprinting, true);
        renderer.render(gameState, timeSec);
    } else if (['ready', 'paused', 'level_completed', 'game_over'].includes(gameState.screen)) {
        audio.updateEngine(0, false, false);
        renderer.render(gameState, timeSec);
    } else {
        audio.updateEngine(0, false, false);
        renderer.renderMenu(timeSec, gameState.settings);
    }

    requestAnimationFrame(gameLoop);
}

loadProgress();

requestAnimationFrame((timestamp) => {
    gameState.lastTime = timestamp;
    gameLoop(timestamp);
});

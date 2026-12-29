export const LEVELS = [
    {
        id: 1,
        name: 'Level 1: Peaceful River',
        ambientCurrent: { vx: 12, vy: 0 },
        currents: [
            { x: 160, y: 110, width: 480, height: 120, vx: 32, vy: 4, strength: 0.6 },
            { x: 200, y: 360, width: 440, height: 120, vx: 28, vy: -4, strength: 0.55 }
        ],
        obstacles: [
            { type: 'rock', x: 250, y: 300, radius: 24 },
            { type: 'rock', x: 540, y: 285, radius: 26 },
            { type: 'log', x: 350, y: 165, width: 72, height: 18, vx: 10, vy: 0 },
            { type: 'log', x: 280, y: 410, width: 68, height: 18, vx: 12, vy: 0 },
            { type: 'barrier', x: 430, y: 455, width: 110, height: 20 }
        ],
        gates: [
            { type: 'horizontal', x: 320, y: 230, width: 150, height: 18, baseX: 320, range: 95, speed: 0.75 },
            { type: 'vertical', x: 645, y: 220, width: 18, height: 130, baseY: 220, range: 75, speed: 0.85 }
        ],
        checkpoints: [
            { x: 280, y: 170, radius: 26, label: 'CP 1' },
            { x: 520, y: 410, radius: 26, label: 'CP 2' }
        ],
        finish: { x: 740, y: 300, radius: 30 }
    },
    {
        id: 2,
        name: 'Level 2: Tidal Surge',
        timeLimit: 45,
        ambientCurrent: { vx: 15, vy: 0 },
        currents: [
            { x: 140, y: 75, width: 170, height: 450, vx: 0, vy: 135, strength: 1.6, oscillate: true, freq: 0.7 },
            { x: 340, y: 90, width: 170, height: 420, vx: 0, vy: -145, strength: 1.7, oscillate: true, freq: 0.85 },
            { x: 540, y: 190, width: 210, height: 220, vx: 140, vy: -40, strength: 1.8, oscillate: true, freq: 0.6 }
        ],
        whirlpools: [
            { x: 325, y: 300, radius: 68, pullStrength: 170, spinDir: 1 },
            { x: 560, y: 140, radius: 60, pullStrength: 150, spinDir: -1 }
        ],
        obstacles: [
            { type: 'barrel', x: 200, y: 200, radius: 16, vx: 0, vy: 28 },
            { type: 'barrel', x: 400, y: 380, radius: 16, vx: 0, vy: -30 },
            { type: 'barrel', x: 610, y: 420, radius: 16, vx: 22, vy: 0 },
            { type: 'moving_barrier', x: 230, y: 120, width: 90, height: 20, baseX: 230, range: 70, speed: 1.4 },
            { type: 'moving_barrier', x: 520, y: 455, width: 100, height: 20, baseX: 520, range: 80, speed: 1.6 }
        ],
        gates: [
            { type: 'rotating', cx: 470, cy: 295, length: 130, thickness: 16, angularSpeed: 1.35, angle: 0 },
            { type: 'rotating', cx: 240, cy: 430, length: 110, thickness: 16, angularSpeed: -1.2, angle: 0 }
        ],
        checkpoints: [
            { x: 180, y: 180, radius: 24, label: 'CP 1' },
            { x: 240, y: 420, radius: 24, label: 'CP 2' },
            { x: 420, y: 160, radius: 24, label: 'CP 3' },
            { x: 520, y: 390, radius: 24, label: 'CP 4' }
        ],
        targets: [
            { x: 640, y: 150, radius: 26, label: 'TARGET A' },
            { x: 640, y: 450, radius: 26, label: 'TARGET B' }
        ],
        finish: { x: 745, y: 300, radius: 30 }
    },
    {
        id: 3,
        name: 'Level 3: Raging Rapids',
        ambientCurrent: { vx: 25, vy: -10 },
        currents: [
            { x: 120, y: 70, width: 260, height: 150, vx: 140, vy: 55, strength: 1.8 },
            { x: 420, y: 70, width: 260, height: 150, vx: 120, vy: -70, strength: 1.8 },
            { x: 180, y: 250, width: 460, height: 110, vx: -155, vy: 20, strength: 2.0 },
            { x: 140, y: 390, width: 520, height: 140, vx: 135, vy: -45, strength: 1.9 }
        ],
        obstacles: [
            { type: 'rock', x: 240, y: 210, radius: 24 },
            { type: 'rock', x: 410, y: 305, radius: 30 },
            { type: 'rock', x: 580, y: 210, radius: 24 },
            { type: 'log', x: 260, y: 295, width: 80, height: 18, vx: -28, vy: 0 },
            { type: 'log', x: 480, y: 440, width: 80, height: 18, vx: 25, vy: 0 },
            { type: 'barrier', x: 150, y: 130, width: 22, height: 100 },
            { type: 'barrier', x: 640, y: 360, width: 22, height: 110 }
        ],
        gates: [
            { type: 'horizontal', x: 290, y: 135, width: 140, height: 18, baseX: 290, range: 120, speed: 2.0 },
            { type: 'vertical', x: 680, y: 170, width: 18, height: 120, baseY: 170, range: 100, speed: 2.2 },
            { type: 'rotating', cx: 360, cy: 380, length: 120, thickness: 16, angularSpeed: -1.6, angle: 0 },
            { type: 'swinging', pivotX: 540, pivotY: 500, length: 115, thickness: 16, baseAngle: -Math.PI / 2, swingArc: 1.0, speed: 2.1 }
        ],
        checkpoints: [
            { x: 260, y: 160, radius: 26, label: 'CP 1' },
            { x: 510, y: 360, radius: 26, label: 'CP 2' }
        ],
        finish: { x: 740, y: 300, radius: 30 }
    }
];

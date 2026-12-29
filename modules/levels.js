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
        name: 'Level 2: Cross-Currents',
        ambientCurrent: { vx: 12, vy: 10 },
        currents: [
            { x: 150, y: 80, width: 150, height: 440, vx: 0, vy: 95, strength: 1.3 },
            { x: 350, y: 100, width: 150, height: 400, vx: 0, vy: -105, strength: 1.4 },
            { x: 540, y: 220, width: 200, height: 160, vx: 110, vy: -35, strength: 1.5 }
        ],
        obstacles: [
            { type: 'rock', x: 325, y: 180, radius: 26 },
            { type: 'rock', x: 325, y: 420, radius: 26 },
            { type: 'log', x: 185, y: 260, width: 74, height: 18, vx: 0, vy: 22 },
            { type: 'log', x: 385, y: 310, width: 74, height: 18, vx: 0, vy: -24 },
            { type: 'barrier', x: 560, y: 130, width: 120, height: 22 },
            { type: 'barrier', x: 560, y: 450, width: 120, height: 22 }
        ],
        gates: [
            { type: 'rotating', cx: 480, cy: 300, length: 130, thickness: 16, angularSpeed: 1.2, angle: 0 },
            { type: 'swinging', pivotX: 250, pivotY: 110, length: 110, thickness: 16, baseAngle: Math.PI / 2, swingArc: 0.9, speed: 1.8 }
        ],
        checkpoints: [
            { x: 240, y: 420, radius: 26, label: 'CP 1' },
            { x: 520, y: 190, radius: 26, label: 'CP 2' }
        ],
        finish: { x: 740, y: 300, radius: 30 }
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

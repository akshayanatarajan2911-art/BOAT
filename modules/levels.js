export const LEVELS = [
    {
        id: 1,
        name: 'Level 1: Calm Harbor',
        ambientCurrent: { vx: 18, vy: 0 },
        currents: [
            { x: 180, y: 120, width: 440, height: 110, vx: 65, vy: 0, strength: 1.0 },
            { x: 220, y: 370, width: 400, height: 110, vx: -55, vy: 0, strength: 0.9 }
        ],
        obstacles: [
            { x: 260, y: 300, radius: 24 },
            { x: 540, y: 290, radius: 28 }
        ]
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
            { x: 325, y: 180, radius: 26 },
            { x: 325, y: 420, radius: 26 },
            { x: 580, y: 140, radius: 22 },
            { x: 580, y: 460, radius: 22 }
        ]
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
            { x: 240, y: 210, radius: 24 },
            { x: 410, y: 305, radius: 30 },
            { x: 580, y: 210, radius: 24 },
            { x: 300, y: 460, radius: 22 },
            { x: 530, y: 450, radius: 25 }
        ]
    }
];

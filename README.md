# BOAT SPRINT

A 2D HTML5 Canvas water racing game featuring realistic boat momentum, water currents, dynamic obstacles, moving gates, Web Audio sound effects/music, and `localStorage` progress persistence.

## Features

- **3 Playable Levels**:
  1. **Level 1: Peaceful River** — Gentle currents, rocks, floating logs, wooden barriers, slowly moving gates, and 2 navigation checkpoints.
  2. **Level 2: Tidal Surge** — 45s time limit, oscillating tidal currents, whirlpools, floating barrels, moving barriers, rotating gates, 4 checkpoints, and 2 simultaneous navigation targets (`TARGET A`, `TARGET B`).
  3. **Level 3: Stormy Ocean** — 40s time limit, strong opposing currents, large whirlpools, swinging & rotating gates, moving platforms, fast floating obstacles, 3 checkpoints, and 3 precision targets (`TARGET A`–`C`).
- **Physics & Controls**: Smooth acceleration, active braking, momentum, water friction, lateral grip, and sprint boost.
- **Game States & Dashboard**: Title screen, Level Select, Instructions, Settings (Difficulty, Boat Color, separate Sound Effects & Music toggles), Ready, Playing, Paused, Level Completed, and Game Over screens.
- **Audio & Visuals**: Procedural Web Audio engine (speed-reactive boat engine, collision, checkpoint, victory SFX, and background music) plus animated water, wakes, splashes, and storm/tidal particle effects.
- **Persistence**: Saves best scores, completed levels, and settings in `localStorage`.

## Controls

| Key | Action |
| --- | --- |
| `W` / `↑` | Accelerate forward |
| `S` / `↓` | Brake / Reverse |
| `A` / `D` or `←` / `→` | Steer left & right |
| `Space` / `Shift` | Sprint boost |
| `P` / `Esc` | Pause / Resume |
| `1` / `2` / `3` | Quick-switch levels while playing |

## Project Structure

- `index.html` — Game canvas and UI overlay screens
- `atyle.css` — Responsive layout, dashboard, and menu styling
- `script.js` — Main `requestAnimationFrame` loop, state machine, scoring, and `localStorage` persistence
- `modules/controls.js` — Keyboard input handling
- `modules/physics.js` — Boat movement, water friction, currents, and whirlpool forces
- `modules/collisions.js` — Boundary, rock, log, barrel, barrier, gate, checkpoint, and target collision detection
- `modules/renderer.js` — 2D canvas rendering and particle effects
- `modules/levels.js` — Level definitions for all three courses
- `modules/audio.js` — Web Audio synthesizer for SFX and music

## Running & Deployment

Because the project uses native ES Modules (`type="module"`), serve the directory over any static HTTP server:

```bash
npx serve .
```

The project is a zero-build static site and can be deployed directly to **GitHub Pages**, **Netlify**, **Vercel**, or any static web host.

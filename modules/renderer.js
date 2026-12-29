export function createRenderer(canvas) {
    const ctx = canvas.getContext('2d');
    const particles = [];

    function spawnWakeParticles(player) {
        const speed = Math.hypot(player.vx || 0, player.vy || 0);
        if (speed < 25 || particles.length >= 120) return;

        const count = player.isSprinting ? 3 : 1;
        for (let i = 0; i < count; i++) {
            const backX = player.x - Math.cos(player.angle) * (player.radius * 0.9);
            const backY = player.y - Math.sin(player.angle) * (player.radius * 0.9);
            particles.push({
                x: backX + (Math.random() - 0.5) * 8,
                y: backY + (Math.random() - 0.5) * 8,
                vx: -Math.cos(player.angle) * (20 + Math.random() * 25) + (Math.random() - 0.5) * 20,
                vy: -Math.sin(player.angle) * (20 + Math.random() * 25) + (Math.random() - 0.5) * 20,
                life: 0.45 + Math.random() * 0.25,
                maxLife: 0.7,
                size: player.isSprinting ? 4 : 3,
                color: player.isSprinting ? '0, 210, 255' : '255, 255, 255'
            });
        }
    }

    function updateAndDrawParticles(dt = 0.016) {
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= dt;

            if (p.life <= 0) {
                particles.splice(i, 1);
                continue;
            }

            const alpha = Math.max(0, p.life / p.maxLife) * 0.65;
            ctx.fillStyle = `rgba(${p.color}, ${alpha})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (p.life / p.maxLife), 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function drawEnvironmentParticles(levelId, timeSec) {
        if (levelId === 3) {
            // Stormy Ocean: diagonal rain streaks
            ctx.strokeStyle = 'rgba(200, 230, 255, 0.28)';
            ctx.lineWidth = 1.5;
            for (let i = 0; i < 40; i++) {
                const rx = ((i * 73 + timeSec * 320) % (canvas.width + 60)) - 30;
                const ry = ((i * 59 + timeSec * 520) % (canvas.height + 40)) - 20;
                ctx.beginPath();
                ctx.moveTo(rx, ry);
                ctx.lineTo(rx - 10, ry + 18);
                ctx.stroke();
            }
        } else if (levelId === 2) {
            // Tidal Surge: sea spray droplets
            ctx.fillStyle = 'rgba(0, 210, 255, 0.22)';
            for (let i = 0; i < 16; i++) {
                const sx = ((i * 91 + timeSec * 90) % canvas.width);
                const sy = ((i * 53 + Math.sin(timeSec * 2 + i) * 30) % canvas.height);
                ctx.beginPath();
                ctx.arc(sx, sy, 2, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    function drawAnimatedWater(timeSec) {
        // Deep-to-mid water gradient
        const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        grad.addColorStop(0, '#102a43');
        grad.addColorStop(0.5, '#1e3e62');
        grad.addColorStop(1, '#102a43');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Animated water ripples
        ctx.strokeStyle = 'rgba(0, 210, 255, 0.14)';
        ctx.lineWidth = 2;
        for (let row = 0; row < 10; row++) {
            const baseY = 55 + row * 54;
            ctx.beginPath();
            for (let x = 0; x <= canvas.width; x += 24) {
                const wave = Math.sin(x * 0.02 + timeSec * 2.2 + row) * 4;
                if (x === 0) {
                    ctx.moveTo(x, baseY + wave);
                } else {
                    ctx.lineTo(x, baseY + wave);
                }
            }
            ctx.stroke();
        }

        // Subtle drifting water sparkles
        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        for (let i = 0; i < 18; i++) {
            const x = ((i * 97 + timeSec * 25) % canvas.width);
            const y = 40 + ((i * 67) % (canvas.height - 80));
            const r = 1.5 + Math.sin(timeSec * 3 + i) * 0.8;
            ctx.beginPath();
            ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function drawWaterCurrents(currents, timeSec) {
        if (!currents) return;

        for (const c of currents) {
            const factor = c.oscillate ? Math.sin(timeSec * (c.freq || 0.7)) : 1;
            const curVx = c.vx * factor;
            const curVy = c.vy * factor;
            const angle = Math.atan2(curVy, curVx);
            const speed = Math.hypot(curVx, curVy);
            const alpha = Math.min(0.28, 0.1 + c.strength * Math.abs(factor) * 0.07);

            // Tinted current zone
            ctx.fillStyle = `rgba(0, 210, 255, ${alpha})`;
            ctx.fillRect(c.x, c.y, c.width, c.height);

            ctx.strokeStyle = 'rgba(0, 210, 255, 0.35)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(c.x, c.y, c.width, c.height);

            // Animated directional flow chevrons
            ctx.save();
            ctx.beginPath();
            ctx.rect(c.x, c.y, c.width, c.height);
            ctx.clip();

            const spacing = 48;
            const travel = (timeSec * speed * 0.65) % spacing;
            const dirX = Math.cos(angle);
            const dirY = Math.sin(angle);

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
            ctx.lineWidth = 2;

            for (let gx = c.x - spacing; gx < c.x + c.width + spacing; gx += spacing) {
                for (let gy = c.y - spacing; gy < c.y + c.height + spacing; gy += spacing) {
                    const ax = gx + dirX * travel;
                    const ay = gy + dirY * travel;

                    ctx.save();
                    ctx.translate(ax, ay);
                    ctx.rotate(angle);
                    ctx.beginPath();
                    ctx.moveTo(-6, -5);
                    ctx.lineTo(4, 0);
                    ctx.lineTo(-6, 5);
                    ctx.stroke();
                    ctx.restore();
                }
            }

            ctx.restore();
        }
    }

    function drawEnvironment(timeSec) {
        // Top & bottom sandy shorelines
        ctx.fillStyle = '#d4a373';
        ctx.fillRect(0, 0, canvas.width, 22);
        ctx.fillRect(0, canvas.height - 22, canvas.width, 22);

        // Grass strips
        ctx.fillStyle = '#2d6a4f';
        ctx.fillRect(0, 0, canvas.width, 10);
        ctx.fillRect(0, canvas.height - 10, canvas.width, 10);

        // Shore foam
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 2;
        const foamShift = Math.sin(timeSec * 2.5) * 2;
        ctx.beginPath();
        ctx.moveTo(0, 24 + foamShift);
        ctx.lineTo(canvas.width, 24 + foamShift);
        ctx.moveTo(0, canvas.height - 24 - foamShift);
        ctx.lineTo(canvas.width, canvas.height - 24 - foamShift);
        ctx.stroke();

        // Start / Finish racing line on the left
        const lineX = 90;
        const squareSize = 12;
        for (let y = 40; y < canvas.height - 40; y += squareSize) {
            const isEven = Math.floor(y / squareSize) % 2 === 0;
            ctx.fillStyle = isEven ? 'rgba(255, 255, 255, 0.45)' : 'rgba(11, 25, 44, 0.45)';
            ctx.fillRect(lineX, y, 8, squareSize);
        }

        // Racing lane buoys
        for (let x = 140; x < canvas.width - 60; x += 130) {
            ctx.fillStyle = '#ff6500';
            ctx.beginPath();
            ctx.arc(x, 42, 6, 0, Math.PI * 2);
            ctx.arc(x, canvas.height - 42, 6, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(x, 42, 2.5, 0, Math.PI * 2);
            ctx.arc(x, canvas.height - 42, 2.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function drawGates(gates) {
        if (!gates) return;

        for (const gate of gates) {
            if (gate.type === 'horizontal' || gate.type === 'vertical') {
                ctx.fillStyle = '#ff9f1c';
                ctx.fillRect(gate.x, gate.y, gate.width, gate.height);
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2;
                ctx.strokeRect(gate.x, gate.y, gate.width, gate.height);

                // Safe-opening end caps
                ctx.fillStyle = '#2ec4b6';
                ctx.beginPath();
                ctx.arc(gate.x, gate.y + gate.height / 2, 5, 0, Math.PI * 2);
                ctx.arc(gate.x + gate.width, gate.y + gate.height / 2, 5, 0, Math.PI * 2);
                ctx.fill();
            } else if (gate.type === 'rotating' || gate.type === 'swinging') {
                ctx.save();
                ctx.strokeStyle = '#ff9f1c';
                ctx.lineWidth = gate.thickness;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(gate.x1, gate.y1);
                ctx.lineTo(gate.x2, gate.y2);
                ctx.stroke();

                // Pivot / hinge hub
                const px = gate.type === 'rotating' ? gate.cx : gate.pivotX;
                const py = gate.type === 'rotating' ? gate.cy : gate.pivotY;
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(px, py, gate.thickness * 0.55, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }
    }

    function drawCheckpointsAndFinish(checkpoints, targets, finish, timeSec) {
        if (checkpoints) {
            for (const cp of checkpoints) {
                const pulse = Math.sin(timeSec * 3.5) * 3;
                ctx.save();
                ctx.strokeStyle = cp.reached ? '#2ec4b6' : '#ffd500';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(cp.x, cp.y, cp.radius + (cp.reached ? 0 : pulse), 0, Math.PI * 2);
                ctx.stroke();

                ctx.fillStyle = cp.reached ? 'rgba(46, 196, 182, 0.25)' : 'rgba(255, 213, 0, 0.18)';
                ctx.fill();

                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 11px system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(cp.reached ? 'OK' : cp.label, cp.x, cp.y);
                ctx.restore();
            }
        }

        if (targets) {
            for (const tgt of targets) {
                const pulse = Math.sin(timeSec * 4.5) * 3;
                ctx.save();
                ctx.strokeStyle = tgt.reached ? '#2ec4b6' : '#ff2e63';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(tgt.x, tgt.y, tgt.radius + (tgt.reached ? 0 : pulse), 0, Math.PI * 2);
                ctx.stroke();

                ctx.fillStyle = tgt.reached ? 'rgba(46, 196, 182, 0.25)' : 'rgba(255, 46, 99, 0.22)';
                ctx.fill();

                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 10px system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(tgt.reached ? 'DONE' : tgt.label, tgt.x, tgt.y);
                ctx.restore();
            }
        }

        if (finish) {
            const pulse = Math.sin(timeSec * 4) * 3;
            ctx.save();
            ctx.strokeStyle = '#ff6500';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(finish.x, finish.y, finish.radius + pulse, 0, Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = 'rgba(255, 101, 0, 0.25)';
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 11px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('FINISH', finish.x, finish.y);
            ctx.restore();
        }
    }

    function drawWhirlpools(whirlpools, timeSec) {
        if (!whirlpools) return;

        for (const wp of whirlpools) {
            ctx.save();
            ctx.translate(wp.x, wp.y);
            ctx.rotate(timeSec * 2.5 * wp.spinDir);

            for (let r = 14; r <= wp.radius; r += 14) {
                ctx.strokeStyle = `rgba(0, 210, 255, ${0.45 - (r / wp.radius) * 0.3})`;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(0, 0, r, 0, Math.PI * 1.4);
                ctx.stroke();
            }

            ctx.fillStyle = '#0b192c';
            ctx.beginPath();
            ctx.arc(0, 0, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    function drawObstacles(obstacles, timeSec) {
        for (const obs of obstacles) {
            if (obs.type === 'barrier' || obs.type === 'moving_barrier') {
                // Wooden barrier
                ctx.fillStyle = '#5c3a21';
                ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
                ctx.strokeStyle = '#3b2313';
                ctx.lineWidth = 2;
                ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);

                // Plank & post accents
                ctx.fillStyle = '#8b5a2b';
                ctx.fillRect(obs.x + 3, obs.y + 3, obs.width - 6, obs.height - 6);
                ctx.fillStyle = '#d4a373';
                ctx.fillRect(obs.x + 4, obs.y + 4, 5, 5);
                ctx.fillRect(obs.x + obs.width - 9, obs.y + obs.height - 9, 5, 5);
            } else if (obs.type === 'log') {
                // Floating log with subtle bobbing foam
                const bob = Math.sin(timeSec * 3 + obs.x * 0.05) * 1.5;
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
                ctx.lineWidth = 2;
                ctx.strokeRect(obs.x - 2, obs.y - 2 + bob, obs.width + 4, obs.height + 4);

                ctx.fillStyle = '#6f4e37';
                ctx.beginPath();
                ctx.roundRect(obs.x, obs.y + bob, obs.width, obs.height, 6);
                ctx.fill();

                // Bark grain line
                ctx.strokeStyle = '#4a3222';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(obs.x + 8, obs.y + obs.height / 2 + bob);
                ctx.lineTo(obs.x + obs.width - 8, obs.y + obs.height / 2 + bob);
                ctx.stroke();
            } else if (obs.type === 'barrel') {
                // Floating hazard barrel
                ctx.fillStyle = '#e63946';
                ctx.beginPath();
                ctx.arc(obs.x, obs.y, obs.radius, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = '#ffd500';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(obs.x, obs.y, obs.radius * 0.65, 0, Math.PI * 2);
                ctx.stroke();
            } else {
                // Rock with animated water foam ring
                const pulse = Math.sin(timeSec * 3 + obs.x) * 2;
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(obs.x, obs.y, obs.radius + 5 + pulse, 0, Math.PI * 2);
                ctx.stroke();

                ctx.fillStyle = '#6c757d';
                ctx.beginPath();
                ctx.arc(obs.x, obs.y, obs.radius, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = '#8b9bb4';
                ctx.beginPath();
                ctx.arc(obs.x - obs.radius * 0.25, obs.y - obs.radius * 0.25, obs.radius * 0.45, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    function drawBoat(player, color = '#ff6500') {
        const speed = Math.hypot(player.vx || 0, player.vy || 0);

        ctx.save();
        ctx.translate(player.x, player.y);
        ctx.rotate(player.angle);

        // Wake trail when moving
        if (speed > 15) {
            const wakeLen = Math.min(player.isSprinting ? 52 : 36, speed * 0.14);
            ctx.strokeStyle = player.isSprinting ? 'rgba(0, 210, 255, 0.7)' : 'rgba(255, 255, 255, 0.45)';
            ctx.lineWidth = player.isSprinting ? 3 : 2;
            ctx.beginPath();
            ctx.moveTo(-player.radius * 0.7, -player.radius * 0.35);
            ctx.lineTo(-player.radius - wakeLen, -player.radius * 0.85);
            ctx.moveTo(-player.radius * 0.7, player.radius * 0.35);
            ctx.lineTo(-player.radius - wakeLen, player.radius * 0.85);
            ctx.stroke();
        }

        // Boat hull
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(player.radius, 0);
        ctx.lineTo(-player.radius, -player.radius * 0.65);
        ctx.lineTo(-player.radius * 0.6, 0);
        ctx.lineTo(-player.radius, player.radius * 0.65);
        ctx.closePath();
        ctx.fill();

        // Cockpit accent
        ctx.fillStyle = '#0b192c';
        ctx.beginPath();
        ctx.ellipse(-player.radius * 0.15, 0, player.radius * 0.35, player.radius * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    function drawRacingBackground(timeSec, boatColor = '#ff6500') {
        drawAnimatedWater(timeSec);
        drawEnvironment(timeSec);

        // Demo racing boat cruising in the background
        const demoX = ((timeSec * 220) % (canvas.width + 120)) - 60;
        const demoY = canvas.height * 0.72 + Math.sin(timeSec * 3) * 18;
        drawBoat({ x: demoX, y: demoY, angle: 0, radius: 20, vx: 220, vy: 0 }, boatColor);
    }

    return {
        renderMenu(timeSec, settings) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            drawRacingBackground(timeSec, settings?.boatColor);
        },
        render(state, timeSec = 0) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            drawAnimatedWater(timeSec);
            drawWaterCurrents(state.level?.currents, timeSec);
            drawWhirlpools(state.level?.whirlpools, timeSec);
            drawEnvironment(timeSec);
            drawCheckpointsAndFinish(state.checkpoints, state.targets, state.finish, timeSec);
            drawObstacles(state.obstacles, timeSec);
            drawGates(state.gates);
            if (state.screen === 'playing') {
                spawnWakeParticles(state.player);
            }
            updateAndDrawParticles(0.016);
            drawBoat(state.player, state.settings.boatColor);
            drawEnvironmentParticles(state.level?.id, timeSec);
        }
    };
}

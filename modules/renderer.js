export function createRenderer(canvas) {
    const ctx = canvas.getContext('2d');

    function drawBackground() {
        ctx.fillStyle = '#1e3e62';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    function drawRacingBackground(timeSec, boatColor = '#ff6500') {
        drawBackground();

        // Animated water speed lines
        ctx.strokeStyle = 'rgba(0, 210, 255, 0.18)';
        ctx.lineWidth = 2;
        const speed = 260;
        for (let i = 0; i < 14; i++) {
            const y = (i * 45 + 20) % canvas.height;
            const length = 60 + (i % 3) * 40;
            const x = canvas.width - (((timeSec * speed + i * 130) % (canvas.width + length)));
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + length, y);
            ctx.stroke();
        }

        // Racing lane buoys scrolling across top and bottom
        const buoySpacing = 120;
        const buoyOffset = (timeSec * 180) % buoySpacing;
        for (let x = -buoyOffset; x < canvas.width + buoySpacing; x += buoySpacing) {
            ctx.fillStyle = '#ff6500';
            ctx.beginPath();
            ctx.arc(x, 60, 7, 0, Math.PI * 2);
            ctx.arc(x, canvas.height - 60, 7, 0, Math.PI * 2);
            ctx.fill();
        }

        // Demo racing boat cruising in the background
        const demoX = ((timeSec * 220) % (canvas.width + 120)) - 60;
        const demoY = canvas.height * 0.72 + Math.sin(timeSec * 3) * 18;
        drawBoat({ x: demoX, y: demoY, angle: 0, radius: 20 }, boatColor);
    }

    function drawBoat(player, color = '#ff6500') {
        ctx.save();
        ctx.translate(player.x, player.y);
        ctx.rotate(player.angle);

        // Boat hull
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(player.radius, 0);
        ctx.lineTo(-player.radius, -player.radius * 0.65);
        ctx.lineTo(-player.radius * 0.6, 0);
        ctx.lineTo(-player.radius, player.radius * 0.65);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }

    function drawObstacles(obstacles) {
        ctx.fillStyle = '#8b9bb4';
        for (const obs of obstacles) {
            ctx.beginPath();
            ctx.arc(obs.x, obs.y, obs.radius, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    return {
        renderMenu(timeSec, settings) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            drawRacingBackground(timeSec, settings?.boatColor);
        },
        render(state) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            drawBackground();
            drawObstacles(state.obstacles);
            drawBoat(state.player, state.settings.boatColor);
        }
    };
}

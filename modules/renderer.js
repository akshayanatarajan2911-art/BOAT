export function createRenderer(canvas) {
    const ctx = canvas.getContext('2d');

    function drawBackground() {
        ctx.fillStyle = '#1e3e62';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    function drawBoat(player) {
        ctx.save();
        ctx.translate(player.x, player.y);
        ctx.rotate(player.angle);

        // Boat hull
        ctx.fillStyle = '#ff6500';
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
        render(state) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            drawBackground();
            drawObstacles(state.obstacles);
            drawBoat(state.player);
        }
    };
}

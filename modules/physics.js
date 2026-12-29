export function updatePhysics(player, input, dt) {
    const thrust = 300;
    const turnSpeed = 3.2;
    const drag = 0.98;

    if (input.left) {
        player.angle -= turnSpeed * dt;
    }
    if (input.right) {
        player.angle += turnSpeed * dt;
    }

    if (input.forward) {
        player.vx += Math.cos(player.angle) * thrust * dt;
        player.vy += Math.sin(player.angle) * thrust * dt;
    }
    if (input.backward) {
        player.vx -= Math.cos(player.angle) * (thrust * 0.5) * dt;
        player.vy -= Math.sin(player.angle) * (thrust * 0.5) * dt;
    }

    // Apply water drag
    const damping = Math.pow(drag, dt * 60);
    player.vx *= damping;
    player.vy *= damping;

    // Update position
    player.x += player.vx * dt;
    player.y += player.vy * dt;
}

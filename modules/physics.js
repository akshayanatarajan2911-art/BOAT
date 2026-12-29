export function updatePhysics(player, input, dt) {
    const baseThrust = 340;
    const sprintMultiplier = 1.65;
    const maxSpeed = input.sprint ? 380 : 250;
    const turnSpeed = 3.6;
    const waterDrag = 0.985;
    const lateralGrip = 0.9;

    player.isSprinting = Boolean(input.sprint && input.forward);

    // Responsive rotation
    const steerInput = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (steerInput !== 0) {
        player.angle += steerInput * turnSpeed * dt;
    }

    // Forward / Reverse thrust
    const thrust = player.isSprinting ? baseThrust * sprintMultiplier : baseThrust;
    const forwardX = Math.cos(player.angle);
    const forwardY = Math.sin(player.angle);

    if (input.forward) {
        player.vx += forwardX * thrust * dt;
        player.vy += forwardY * thrust * dt;
    } else if (input.backward) {
        player.vx -= forwardX * (baseThrust * 0.55) * dt;
        player.vy -= forwardY * (baseThrust * 0.55) * dt;
    }

    // Reduce sideways drift so the boat carves cleanly through turns
    const forwardSpeed = player.vx * forwardX + player.vy * forwardY;
    const rightX = -forwardY;
    const rightY = forwardX;
    const lateralSpeed = (player.vx * rightX + player.vy * rightY) * Math.pow(lateralGrip, dt * 60);

    player.vx = forwardX * forwardSpeed + rightX * lateralSpeed;
    player.vy = forwardY * forwardSpeed + rightY * lateralSpeed;

    // Apply water drag
    const damping = Math.pow(waterDrag, dt * 60);
    player.vx *= damping;
    player.vy *= damping;

    // Clamp max speed
    const speed = Math.hypot(player.vx, player.vy);
    if (speed > maxSpeed) {
        const scale = maxSpeed / speed;
        player.vx *= scale;
        player.vy *= scale;
    }

    // Update position
    player.x += player.vx * dt;
    player.y += player.vy * dt;
}

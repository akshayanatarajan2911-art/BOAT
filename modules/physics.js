export function getWaterCurrentAt(x, y, level) {
    let totalVx = level?.ambientCurrent?.vx ?? 0;
    let totalVy = level?.ambientCurrent?.vy ?? 0;

    if (level?.currents) {
        for (const c of level.currents) {
            if (x >= c.x && x <= c.x + c.width && y >= c.y && y <= c.y + c.height) {
                totalVx += c.vx;
                totalVy += c.vy;
            }
        }
    }

    return { vx: totalVx, vy: totalVy };
}

export function updatePhysics(player, input, dt, level) {
    const baseAccel = 360;
    const sprintMultiplier = 1.65;
    const reverseAccel = 200;
    const brakeDecel = 240;
    const maxSpeed = input.sprint ? 390 : 260;
    const turnSpeed = 3.5;

    // Linear & quadratic water friction
    const linearFriction = 0.45;
    const quadraticDrag = 0.0018;
    const lateralGrip = 0.88;

    player.isSprinting = Boolean(input.sprint && input.forward);

    // Rotation responsiveness scales slightly with forward momentum
    const speed = Math.hypot(player.vx, player.vy);
    const turnFactor = 0.65 + Math.min(speed / 260, 1) * 0.35;
    const steerInput = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (steerInput !== 0) {
        player.angle += steerInput * turnSpeed * turnFactor * dt;
    }

    const forwardX = Math.cos(player.angle);
    const forwardY = Math.sin(player.angle);

    // Acceleration & Deceleration
    if (input.forward) {
        const accel = player.isSprinting ? baseAccel * sprintMultiplier : baseAccel;
        player.vx += forwardX * accel * dt;
        player.vy += forwardY * accel * dt;
    } else if (input.backward) {
        const forwardVel = player.vx * forwardX + player.vy * forwardY;
        const decel = forwardVel > 10 ? brakeDecel : reverseAccel;
        player.vx -= forwardX * decel * dt;
        player.vy -= forwardY * decel * dt;
    }

    // Water current influence at the boat's current position
    const current = getWaterCurrentAt(player.x, player.y, level);
    const currentBlend = 1.6 * dt;
    player.vx += (current.vx - player.vx * 0.05) * currentBlend;
    player.vy += (current.vy - player.vy * 0.05) * currentBlend;

    // Lateral grip: reduce sideways drift while preserving forward momentum
    const forwardSpeed = player.vx * forwardX + player.vy * forwardY;
    const rightX = -forwardY;
    const rightY = forwardX;
    const lateralSpeed = (player.vx * rightX + player.vy * rightY) * Math.pow(lateralGrip, dt * 60);

    player.vx = forwardX * forwardSpeed + rightX * lateralSpeed;
    player.vy = forwardY * forwardSpeed + rightY * lateralSpeed;

    // Water friction (linear + quadratic drag)
    const currentSpeed = Math.hypot(player.vx, player.vy);
    if (currentSpeed > 0.01) {
        const dragForce = linearFriction + quadraticDrag * currentSpeed;
        const dragFactor = Math.max(0, 1 - dragForce * dt);
        player.vx *= dragFactor;
        player.vy *= dragFactor;
    }

    // Clamp max speed
    const finalSpeed = Math.hypot(player.vx, player.vy);
    if (finalSpeed > maxSpeed) {
        const scale = maxSpeed / finalSpeed;
        player.vx *= scale;
        player.vy *= scale;
    }

    // Update position
    player.x += player.vx * dt;
    player.y += player.vy * dt;
}

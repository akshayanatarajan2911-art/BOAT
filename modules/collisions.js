export function resolveBoundaryCollisions(entity, bounds) {
    const r = entity.radius;

    if (entity.x - r < 0) {
        entity.x = r;
        entity.vx *= -0.5;
    } else if (entity.x + r > bounds.width) {
        entity.x = bounds.width - r;
        entity.vx *= -0.5;
    }

    if (entity.y - r < 0) {
        entity.y = r;
        entity.vy *= -0.5;
    } else if (entity.y + r > bounds.height) {
        entity.y = bounds.height - r;
        entity.vy *= -0.5;
    }
}

export function checkCircleCollisions(player, obstacles, onCollision) {
    for (const obstacle of obstacles) {
        const dx = player.x - obstacle.x;
        const dy = player.y - obstacle.y;
        const dist = Math.hypot(dx, dy);
        const minDist = player.radius + obstacle.radius;

        if (dist < minDist) {
            // Push player out of obstacle
            const angle = Math.atan2(dy, dx);
            const overlap = minDist - dist;
            player.x += Math.cos(angle) * overlap;
            player.y += Math.sin(angle) * overlap;
            player.vx *= -0.4;
            player.vy *= -0.4;

            if (onCollision) {
                onCollision(player, obstacle);
            }
        }
    }
}

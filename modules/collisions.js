export function resolveBoundaryCollisions(entity, bounds) {
    const r = entity.radius;

    if (entity.x - r < 0) {
        entity.x = r;
        entity.vx *= -0.5;
    } else if (entity.x + r > bounds.width) {
        entity.x = bounds.width - r;
        entity.vx *= -0.5;
    }

    if (entity.y - r < 24) {
        entity.y = 24 + r;
        entity.vy *= -0.5;
    } else if (entity.y + r > bounds.height - 24) {
        entity.y = bounds.height - 24 - r;
        entity.vy *= -0.5;
    }
}

export function updateFloatingLogs(obstacles, dt, bounds) {
    for (const obs of obstacles) {
        if (obs.type !== 'log') continue;

        obs.x += (obs.vx || 0) * dt;
        obs.y += (obs.vy || 0) * dt;

        // Bounce logs gently off playfield bounds
        if (obs.x < 20) {
            obs.x = 20;
            obs.vx = Math.abs(obs.vx || 0);
        } else if (obs.x + obs.width > bounds.width - 20) {
            obs.x = bounds.width - 20 - obs.width;
            obs.vx = -Math.abs(obs.vx || 0);
        }

        if (obs.y < 32) {
            obs.y = 32;
            obs.vy = Math.abs(obs.vy || 0);
        } else if (obs.y + obs.height > bounds.height - 32) {
            obs.y = bounds.height - 32 - obs.height;
            obs.vy = -Math.abs(obs.vy || 0);
        }
    }
}

function resolveCircleVsRect(player, rect, restitution, onHit) {
    const closestX = Math.max(rect.x, Math.min(player.x, rect.x + rect.width));
    const closestY = Math.max(rect.y, Math.min(player.y, rect.y + rect.height));
    const dx = player.x - closestX;
    const dy = player.y - closestY;
    const dist = Math.hypot(dx, dy);

    if (dist < player.radius) {
        const nx = dist > 0.001 ? dx / dist : 0;
        const ny = dist > 0.001 ? dy / dist : -1;
        const overlap = player.radius - dist;

        // Separate player from rectangle
        player.x += nx * overlap;
        player.y += ny * overlap;

        // Reflect velocity along collision normal
        const dot = player.vx * nx + player.vy * ny;
        if (dot < 0) {
            player.vx -= (1 + restitution) * dot * nx;
            player.vy -= (1 + restitution) * dot * ny;
        }

        if (onHit) onHit(nx, ny);
        return true;
    }
    return false;
}

export function checkObstacleCollisions(player, obstacles, onCollision) {
    for (const obs of obstacles) {
        if (obs.type === 'rock' || obs.radius !== undefined) {
            const dx = player.x - obs.x;
            const dy = player.y - obs.y;
            const dist = Math.hypot(dx, dy);
            const minDist = player.radius + obs.radius;

            if (dist < minDist) {
                const nx = dist > 0.001 ? dx / dist : 1;
                const ny = dist > 0.001 ? dy / dist : 0;
                const overlap = minDist - dist;

                player.x += nx * overlap;
                player.y += ny * overlap;

                const dot = player.vx * nx + player.vy * ny;
                if (dot < 0) {
                    const restitution = 0.45;
                    player.vx -= (1 + restitution) * dot * nx;
                    player.vy -= (1 + restitution) * dot * ny;
                }

                if (onCollision) onCollision(player, obs);
            }
        } else if (obs.type === 'barrier') {
            resolveCircleVsRect(player, obs, 0.35, () => {
                if (onCollision) onCollision(player, obs);
            });
        } else if (obs.type === 'log') {
            resolveCircleVsRect(player, obs, 0.2, (nx, ny) => {
                // Nudge floating log slightly on impact
                obs.x -= nx * 6;
                obs.y -= ny * 6;
                if (onCollision) onCollision(player, obs);
            });
        }
    }
}

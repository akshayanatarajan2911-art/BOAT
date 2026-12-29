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

export function updateFloatingLogs(obstacles, dt, bounds, timeSec = 0) {
    for (const obs of obstacles) {
        if (obs.type === 'moving_barrier') {
            obs.x = obs.baseX + Math.sin(timeSec * obs.speed) * obs.range;
            continue;
        }

        if (obs.type !== 'log' && obs.type !== 'barrel') continue;

        obs.x += (obs.vx || 0) * dt;
        obs.y += (obs.vy || 0) * dt;

        const w = obs.width ?? obs.radius * 2;
        const h = obs.height ?? obs.radius * 2;
        const minX = obs.type === 'barrel' ? obs.radius + 20 : 20;
        const maxX = obs.type === 'barrel' ? bounds.width - 20 - obs.radius : bounds.width - 20 - w;
        const minY = obs.type === 'barrel' ? obs.radius + 32 : 32;
        const maxY = obs.type === 'barrel' ? bounds.height - 32 - obs.radius : bounds.height - 32 - h;

        if (obs.x < minX) {
            obs.x = minX;
            obs.vx = Math.abs(obs.vx || 0);
        } else if (obs.x > maxX) {
            obs.x = maxX;
            obs.vx = -Math.abs(obs.vx || 0);
        }

        if (obs.y < minY) {
            obs.y = minY;
            obs.vy = Math.abs(obs.vy || 0);
        } else if (obs.y > maxY) {
            obs.y = maxY;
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

export function updateGates(gates, timeSec) {
    if (!gates) return;

    for (const gate of gates) {
        if (gate.type === 'horizontal') {
            gate.x = gate.baseX + Math.sin(timeSec * gate.speed) * gate.range;
        } else if (gate.type === 'vertical') {
            gate.y = gate.baseY + Math.sin(timeSec * gate.speed) * gate.range;
        } else if (gate.type === 'rotating') {
            gate.angle = timeSec * gate.angularSpeed;
            const half = gate.length / 2;
            const cos = Math.cos(gate.angle);
            const sin = Math.sin(gate.angle);
            gate.x1 = gate.cx - cos * half;
            gate.y1 = gate.cy - sin * half;
            gate.x2 = gate.cx + cos * half;
            gate.y2 = gate.cy + sin * half;
        } else if (gate.type === 'swinging') {
            gate.angle = gate.baseAngle + Math.sin(timeSec * gate.speed) * gate.swingArc;
            gate.x1 = gate.pivotX;
            gate.y1 = gate.pivotY;
            gate.x2 = gate.pivotX + Math.cos(gate.angle) * gate.length;
            gate.y2 = gate.pivotY + Math.sin(gate.angle) * gate.length;
        }
    }
}

function resolveCircleVsSegment(player, x1, y1, x2, y2, thickness, restitution = 0.4) {
    const segX = x2 - x1;
    const segY = y2 - y1;
    const segLenSq = segX * segX + segY * segY;
    if (segLenSq === 0) return false;

    const t = Math.max(0, Math.min(1, ((player.x - x1) * segX + (player.y - y1) * segY) / segLenSq));
    const closestX = x1 + t * segX;
    const closestY = y1 + t * segY;

    const dx = player.x - closestX;
    const dy = player.y - closestY;
    const dist = Math.hypot(dx, dy);
    const minDist = player.radius + thickness / 2;

    if (dist < minDist) {
        const nx = dist > 0.001 ? dx / dist : 0;
        const ny = dist > 0.001 ? dy / dist : -1;
        const overlap = minDist - dist;

        player.x += nx * overlap;
        player.y += ny * overlap;

        const dot = player.vx * nx + player.vy * ny;
        if (dot < 0) {
            player.vx -= (1 + restitution) * dot * nx;
            player.vy -= (1 + restitution) * dot * ny;
        }
        return true;
    }
    return false;
}

export function checkGateCollisions(player, gates, onCollision) {
    if (!gates) return;

    for (const gate of gates) {
        let hit = false;
        if (gate.type === 'horizontal' || gate.type === 'vertical') {
            hit = resolveCircleVsRect(player, gate, 0.4);
        } else if (gate.type === 'rotating' || gate.type === 'swinging') {
            hit = resolveCircleVsSegment(player, gate.x1, gate.y1, gate.x2, gate.y2, gate.thickness, 0.45);
        }
        if (hit && onCollision) {
            onCollision(player, gate);
        }
    }
}

export function checkCheckpointsAndFinish(player, checkpoints, targets, finish, onCheckpoint, onTarget, onFinish) {
    if (checkpoints) {
        for (const cp of checkpoints) {
            if (cp.reached) continue;
            const dist = Math.hypot(player.x - cp.x, player.y - cp.y);
            if (dist < player.radius + cp.radius) {
                cp.reached = true;
                if (onCheckpoint) onCheckpoint(cp);
            }
        }
    }

    if (targets) {
        for (const tgt of targets) {
            if (tgt.reached) continue;
            const dist = Math.hypot(player.x - tgt.x, player.y - tgt.y);
            if (dist < player.radius + tgt.radius) {
                tgt.reached = true;
                if (onTarget) onTarget(tgt);
            }
        }
    }

    if (finish) {
        const dist = Math.hypot(player.x - finish.x, player.y - finish.y);
        if (dist < player.radius + finish.radius) {
            if (onFinish) onFinish(finish);
        }
    }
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
        } else if (obs.type === 'barrier' || obs.type === 'moving_barrier') {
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

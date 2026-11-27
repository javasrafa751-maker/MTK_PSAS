export interface Waypoint2D {
  x: number;
  z: number;
}

export type GuardAIState = 'patrol' | 'chase' | 'retreat';

export interface GuardConfig {
  id: string;
  levelId: 1 | 2 | 3;
  waypoints: Waypoint2D[];
  patrolSpeed: number;
  chaseSpeed: number;
  radarRange: number;
  radarHalfAngle: number; // radians
}

export interface GuardRuntime {
  config: GuardConfig;
  x: number;
  z: number;
  yaw: number; // facing angle where +Z is 0 or -Z is 0: forward = (sin(yaw), cos(yaw))
  waypointIdx: number;
  state: GuardAIState;
  retreatTimer: number;
  attackCooldown: number;
  detectingPlayer: boolean;
}

export interface GuardTickResult {
  anyDetected: boolean;
  caughtPlayer: boolean;
  caughtByGuardId: string | null;
}

export const GUARD_CATCH_DISTANCE = 1.25;
export const GUARD_RETREAT_DURATION = 3.2;
export const GUARD_ATTACK_COOLDOWN = 2.6;

export function createGuardRuntime(config: GuardConfig): GuardRuntime {
  const start = config.waypoints[0];
  const next = config.waypoints[1] ?? start;
  const yaw = Math.atan2(next.x - start.x, next.z - start.z);
  return {
    config,
    x: start.x,
    z: start.z,
    yaw,
    waypointIdx: config.waypoints.length > 1 ? 1 : 0,
    state: 'patrol',
    retreatTimer: 0,
    attackCooldown: 0,
    detectingPlayer: false,
  };
}

function normalizeAngle(rad: number): number {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Checks whether a target point (playerX, playerZ) lies inside a guard's
 * forward radar cone (defined by radarRange and radarHalfAngle).
 */
export function isPointInRadarCone(
  guardX: number,
  guardZ: number,
  guardYaw: number,
  targetX: number,
  targetZ: number,
  radarRange: number,
  radarHalfAngle: number
): boolean {
  const dx = targetX - guardX;
  const dz = targetZ - guardZ;
  const distSq = dx * dx + dz * dz;
  if (distSq > radarRange * radarRange) return false;
  if (distSq < 0.04) return true; // right on top of guard

  const angleToTarget = Math.atan2(dx, dz);
  const diff = Math.abs(normalizeAngle(angleToTarget - guardYaw));
  return diff <= radarHalfAngle;
}

/**
 * Steps all guards belonging to the active level, handling patrol waypoints,
 * radar cone detection, chase pursuit, attack hit with cooldown, and retreat.
 */
export function updateGuardsAI(
  guards: GuardRuntime[],
  activeLevelId: 1 | 2 | 3,
  playerX: number,
  playerZ: number,
  dt: number,
  playerInvulnerable: boolean,
  securityDisabled: boolean
): GuardTickResult {
  let anyDetected = false;
  let caughtPlayer = false;
  let caughtByGuardId: string | null = null;

  for (const guard of guards) {
    if (guard.attackCooldown > 0) {
      guard.attackCooldown = Math.max(0, guard.attackCooldown - dt);
    }

    // Guards in other levels or when security is disabled stay calm on patrol
    if (securityDisabled || guard.config.levelId !== activeLevelId) {
      guard.detectingPlayer = false;
      if (guard.state !== 'patrol') {
        guard.state = 'patrol';
      }
      if (!securityDisabled) {
        advancePatrol(guard, dt);
      }
      continue;
    }

    if (guard.state === 'retreat') {
      guard.detectingPlayer = false;
      guard.retreatTimer = Math.max(0, guard.retreatTimer - dt);
      advancePatrol(guard, dt, 1.35);
      if (guard.retreatTimer <= 0) {
        guard.state = 'patrol';
      }
      continue;
    }

    const inCone = isPointInRadarCone(
      guard.x,
      guard.z,
      guard.yaw,
      playerX,
      playerZ,
      guard.config.radarRange,
      guard.config.radarHalfAngle
    );

    const distToPlayer = Math.hypot(playerX - guard.x, playerZ - guard.z);
    // Keep chasing while player stays within 1.45x radarRange after spotting
    const keepChase =
      guard.state === 'chase' && distToPlayer <= guard.config.radarRange * 1.45;

    if (inCone || keepChase) {
      guard.state = 'chase';
      guard.detectingPlayer = true;
      anyDetected = true;

      // Move toward player
      if (distToPlayer > 0.05) {
        const targetYaw = Math.atan2(playerX - guard.x, playerZ - guard.z);
        const turnDelta = normalizeAngle(targetYaw - guard.yaw);
        guard.yaw = normalizeAngle(guard.yaw + turnDelta * Math.min(1, dt * 8));

        const step = Math.min(distToPlayer, guard.config.chaseSpeed * dt);
        guard.x += (playerX - guard.x) / distToPlayer * step;
        guard.z += (playerZ - guard.z) / distToPlayer * step;
      }

      // Check catch collision with cooldown guard
      if (
        !caughtPlayer &&
        !playerInvulnerable &&
        guard.attackCooldown <= 0 &&
        distToPlayer <= GUARD_CATCH_DISTANCE
      ) {
        caughtPlayer = true;
        caughtByGuardId = guard.config.id;
        guard.attackCooldown = GUARD_ATTACK_COOLDOWN;
        guard.state = 'retreat';
        guard.retreatTimer = GUARD_RETREAT_DURATION;
        guard.detectingPlayer = false;
      }
    } else {
      guard.state = 'patrol';
      guard.detectingPlayer = false;
      advancePatrol(guard, dt);
    }
  }

  return { anyDetected, caughtPlayer, caughtByGuardId };
}

function advancePatrol(guard: GuardRuntime, dt: number, speedScale = 1) {
  const waypoints = guard.config.waypoints;
  if (waypoints.length < 2) return;

  const target = waypoints[guard.waypointIdx];
  const dx = target.x - guard.x;
  const dz = target.z - guard.z;
  const dist = Math.hypot(dx, dz);

  if (dist < 0.25) {
    guard.waypointIdx = (guard.waypointIdx + 1) % waypoints.length;
    return;
  }

  const desiredYaw = Math.atan2(dx, dz);
  const diff = normalizeAngle(desiredYaw - guard.yaw);
  guard.yaw = normalizeAngle(guard.yaw + diff * Math.min(1, dt * 5.5));

  const move = Math.min(dist, guard.config.patrolSpeed * speedScale * dt);
  guard.x += (dx / dist) * move;
  guard.z += (dz / dist) * move;
}

import { GuardConfig } from './guards';

export interface TerminalSlot {
  id: string; // e.g. 'T1-1', 'T1-2', 'T1-3'
  levelId: 1 | 2 | 3;
  slotIndex: 0 | 1 | 2;
  code: string;
  position: { x: number; z: number; rotY: number };
}

export interface LevelMeta {
  id: 1 | 2 | 3;
  code: string;
  title: string;
  subtitle: string;
  difficultyLabel: 'MUDAH' | 'MENENGAH' | 'SULIT';
  timeLimitSeconds: number;
  guardCount: number;
  spawn: { x: number; y: number; z: number; yaw: number; pitch: number };
  doorId: 1 | 2 | 3;
  doorZ: number;
}

export interface AabbCollider {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  doorId?: 1 | 2 | 3;
}

export const LEVEL_METAS: readonly LevelMeta[] = [
  {
    id: 1,
    code: 'LEVEL 1',
    title: 'ABANDONED LABORATORY',
    subtitle: 'Laboratorium Terbengkalai',
    difficultyLabel: 'MUDAH',
    timeLimitSeconds: 90,
    guardCount: 2,
    spawn: { x: 0, y: 1.65, z: 6.2, yaw: 0, pitch: -0.02 },
    doorId: 1,
    doorZ: -12.0,
  },
  {
    id: 2,
    code: 'LEVEL 2',
    title: 'THE DARK SERVER',
    subtitle: 'Ruang Server Gelap',
    difficultyLabel: 'MENENGAH',
    timeLimitSeconds: 150,
    guardCount: 3,
    spawn: { x: 0, y: 1.65, z: -13.8, yaw: 0, pitch: -0.02 },
    doorId: 2,
    doorZ: -38.0,
  },
  {
    id: 3,
    code: 'LEVEL 3',
    title: 'THE FINAL CORE',
    subtitle: 'Pusat Kendali Utama',
    difficultyLabel: 'SULIT',
    timeLimitSeconds: 210,
    guardCount: 4,
    spawn: { x: 0, y: 1.65, z: -39.8, yaw: 0, pitch: -0.02 },
    doorId: 3,
    doorZ: -66.0,
  },
];

export const TERMINALS: readonly TerminalSlot[] = [
  // Level 1: 3 terminals (z: 8 to -12, x: -10 to +10)
  { id: 'T1-1', levelId: 1, slotIndex: 0, code: 'TERM-1A', position: { x: -5.8, z: 2.2, rotY: 0.75 } },
  { id: 'T1-2', levelId: 1, slotIndex: 1, code: 'TERM-1B', position: { x: 5.8, z: -3.2, rotY: -0.75 } },
  { id: 'T1-3', levelId: 1, slotIndex: 2, code: 'TERM-1C', position: { x: -3.6, z: -8.6, rotY: 0.45 } },

  // Level 2: 3 terminals (z: -12 to -38, x: -12 to +12)
  { id: 'T2-1', levelId: 2, slotIndex: 0, code: 'TERM-2A', position: { x: -8.2, z: -19.0, rotY: 0.9 } },
  { id: 'T2-2', levelId: 2, slotIndex: 1, code: 'TERM-2B', position: { x: 8.2, z: -26.0, rotY: -0.9 } },
  { id: 'T2-3', levelId: 2, slotIndex: 2, code: 'TERM-2C', position: { x: 3.4, z: -34.2, rotY: -0.45 } },

  // Level 3: 3 terminals (z: -38 to -66, x: -13 to +13)
  { id: 'T3-1', levelId: 3, slotIndex: 0, code: 'TERM-3A', position: { x: -9.0, z: -46.0, rotY: 0.85 } },
  { id: 'T3-2', levelId: 3, slotIndex: 1, code: 'TERM-3B', position: { x: 9.0, z: -53.0, rotY: -0.85 } },
  { id: 'T3-3', levelId: 3, slotIndex: 2, code: 'TERM-3C', position: { x: -3.6, z: -61.5, rotY: 0.42 } },
];

export const GUARD_CONFIGS: readonly GuardConfig[] = [
  // Level 1: 2 slow guards, smaller radar
  {
    id: 'G1-1',
    levelId: 1,
    patrolSpeed: 1.55,
    chaseSpeed: 2.65,
    radarRange: 4.5,
    radarHalfAngle: 0.42, // ~48 deg cone
    waypoints: [
      { x: -4.2, z: -0.5 },
      { x: 4.2, z: -0.5 },
    ],
  },
  {
    id: 'G1-2',
    levelId: 1,
    patrolSpeed: 1.65,
    chaseSpeed: 2.75,
    radarRange: 4.6,
    radarHalfAngle: 0.42,
    waypoints: [
      { x: 4.5, z: -6.8 },
      { x: -4.5, z: -6.8 },
    ],
  },

  // Level 2: 3 medium guards, wider radar & multi-point routes
  {
    id: 'G2-1',
    levelId: 2,
    patrolSpeed: 2.1,
    chaseSpeed: 3.3,
    radarRange: 5.6,
    radarHalfAngle: 0.52, // ~60 deg cone
    waypoints: [
      { x: -6.0, z: -17.5 },
      { x: 6.0, z: -17.5 },
      { x: 6.0, z: -22.5 },
      { x: -6.0, z: -22.5 },
    ],
  },
  {
    id: 'G2-2',
    levelId: 2,
    patrolSpeed: 2.25,
    chaseSpeed: 3.4,
    radarRange: 5.8,
    radarHalfAngle: 0.52,
    waypoints: [
      { x: 6.5, z: -29.5 },
      { x: -6.5, z: -29.5 },
      { x: -6.5, z: -24.5 },
    ],
  },
  {
    id: 'G2-3',
    levelId: 2,
    patrolSpeed: 2.15,
    chaseSpeed: 3.35,
    radarRange: 5.5,
    radarHalfAngle: 0.52,
    waypoints: [
      { x: -4.5, z: -33.8 },
      { x: 4.5, z: -33.8 },
    ],
  },

  // Level 3: 4 aggressive guards, longest & widest radar, criss-cross routes
  {
    id: 'G3-1',
    levelId: 3,
    patrolSpeed: 2.65,
    chaseSpeed: 3.9,
    radarRange: 6.6,
    radarHalfAngle: 0.62, // ~71 deg cone
    waypoints: [
      { x: -8.0, z: -43.5 },
      { x: 8.0, z: -43.5 },
      { x: 8.0, z: -49.5 },
      { x: -8.0, z: -49.5 },
    ],
  },
  {
    id: 'G3-2',
    levelId: 3,
    patrolSpeed: 2.75,
    chaseSpeed: 4.0,
    radarRange: 6.8,
    radarHalfAngle: 0.62,
    waypoints: [
      { x: 7.5, z: -56.5 },
      { x: -7.5, z: -56.5 },
      { x: -7.5, z: -49.5 },
      { x: 7.5, z: -49.5 },
    ],
  },
  {
    id: 'G3-3',
    levelId: 3,
    patrolSpeed: 2.7,
    chaseSpeed: 3.95,
    radarRange: 6.4,
    radarHalfAngle: 0.6,
    waypoints: [
      { x: -3.2, z: -45.0 },
      { x: -3.2, z: -59.5 },
      { x: 3.2, z: -59.5 },
      { x: 3.2, z: -45.0 },
    ],
  },
  {
    id: 'G3-4',
    levelId: 3,
    patrolSpeed: 2.8,
    chaseSpeed: 4.05,
    radarRange: 6.6,
    radarHalfAngle: 0.62,
    waypoints: [
      { x: 6.5, z: -61.8 },
      { x: -6.5, z: -61.8 },
    ],
  },
];

export const PLAYER_SPAWN = LEVEL_METAS[0].spawn;
export const PLAYER_RADIUS = 0.42;
export const INTERACTION_DISTANCE = 3.2;

export function getLevelMeta(levelId: 1 | 2 | 3): LevelMeta {
  return LEVEL_METAS[levelId - 1];
}

export const LAB_COLLIDERS: readonly AabbCollider[] = [
  // Level 1 outer walls (x: -10..10, z: -12..8)
  { id: 'l1-south', minX: -10.3, maxX: 10.3, minZ: 7.8, maxZ: 8.4 },
  { id: 'l1-west', minX: -10.4, maxX: -9.8, minZ: -12.2, maxZ: 8.2 },
  { id: 'l1-east', minX: 9.8, maxX: 10.4, minZ: -12.2, maxZ: 8.2 },
  // Level 1 interior lab cover pillars/benches (gives stealth cover from guards!)
  { id: 'l1-cover-w', minX: -4.4, maxX: -2.6, minZ: 1.4, maxZ: 3.2 },
  { id: 'l1-cover-e', minX: 2.6, maxX: 4.4, minZ: -4.2, maxZ: -2.4 },

  // Partition 1 (z = -12, doorway x in [-1.8, 1.8])
  { id: 'p1-left', minX: -10.4, maxX: -1.8, minZ: -12.25, maxZ: -11.75 },
  { id: 'p1-right', minX: 1.8, maxX: 10.4, minZ: -12.25, maxZ: -11.75 },
  { id: 'door-1', minX: -1.85, maxX: 1.85, minZ: -12.2, maxZ: -11.8, doorId: 1 },

  // Level 2 outer walls (x: -12..12, z: -38..-12)
  { id: 'l2-west', minX: -12.4, maxX: -11.8, minZ: -38.2, maxZ: -11.8 },
  { id: 'l2-east', minX: 11.8, maxX: 12.4, minZ: -38.2, maxZ: -11.8 },
  // Server rack aisles for stealth & navigation
  { id: 'l2-rack-1', minX: -5.2, maxX: -3.4, minZ: -21.0, maxZ: -18.2 },
  { id: 'l2-rack-2', minX: 3.4, maxX: 5.2, minZ: -21.0, maxZ: -18.2 },
  { id: 'l2-rack-3', minX: -5.2, maxX: -3.4, minZ: -29.0, maxZ: -26.2 },
  { id: 'l2-rack-4', minX: 3.4, maxX: 5.2, minZ: -29.0, maxZ: -26.2 },

  // Partition 2 (z = -38, doorway x in [-1.8, 1.8])
  { id: 'p2-left', minX: -12.4, maxX: -1.8, minZ: -38.25, maxZ: -37.75 },
  { id: 'p2-right', minX: 1.8, maxX: 12.4, minZ: -38.25, maxZ: -37.75 },
  { id: 'door-2', minX: -1.85, maxX: 1.85, minZ: -38.2, maxZ: -37.8, doorId: 2 },

  // Level 3 outer walls (x: -13..13, z: -66..-38)
  { id: 'l3-west', minX: -13.4, maxX: -12.8, minZ: -66.2, maxZ: -37.8 },
  { id: 'l3-east', minX: 12.8, maxX: 13.4, minZ: -66.2, maxZ: -37.8 },
  // Core shielding pillars
  { id: 'l3-pillar-nw', minX: -6.2, maxX: -4.6, minZ: -47.5, maxZ: -45.5 },
  { id: 'l3-pillar-ne', minX: 4.6, maxX: 6.2, minZ: -47.5, maxZ: -45.5 },
  { id: 'l3-pillar-sw', minX: -6.2, maxX: -4.6, minZ: -56.5, maxZ: -54.5 },
  { id: 'l3-pillar-se', minX: 4.6, maxX: 6.2, minZ: -56.5, maxZ: -54.5 },

  // Partition 3 / Main Exit Wall (z = -66, doorway x in [-1.9, 1.9])
  { id: 'p3-left', minX: -13.4, maxX: -1.9, minZ: -66.25, maxZ: -65.75 },
  { id: 'p3-right', minX: 1.9, maxX: 13.4, minZ: -66.25, maxZ: -65.75 },
  { id: 'door-3', minX: -1.95, maxX: 1.95, minZ: -66.2, maxZ: -65.8, doorId: 3 },

  // Extraction airlock bounds (z: -72..-66)
  { id: 'ext-west', minX: -2.6, maxX: -2.1, minZ: -72.2, maxZ: -65.8 },
  { id: 'ext-east', minX: 2.1, maxX: 2.6, minZ: -72.2, maxZ: -65.8 },
  { id: 'ext-north', minX: -2.6, maxX: 2.6, minZ: -72.4, maxZ: -71.8 },

  // All 9 terminal pedestals
  ...TERMINALS.map((t) => ({
    id: `term-${t.id}`,
    minX: t.position.x - 0.72,
    maxX: t.position.x + 0.72,
    minZ: t.position.z - 0.72,
    maxZ: t.position.z + 0.72,
  })),
];

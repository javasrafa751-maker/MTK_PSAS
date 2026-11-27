import {
  AabbCollider,
  getLevelMeta,
  INTERACTION_DISTANCE,
  LAB_COLLIDERS,
  PLAYER_RADIUS,
  TERMINALS,
  TerminalSlot,
} from './levels';
import { generateLevelQuestions, MathQuestion } from './questions';

export type GamePhase = 'title' | 'playing' | 'paused' | 'defeat' | 'victory';
export type TimerSeverity = 'safe' | 'warning' | 'critical';

export const MAX_LIVES = 3;

export interface GameProgressState {
  phase: GamePhase;
  currentLevel: 1 | 2 | 3;
  lives: number;
  levelTimeRemaining: number;
  totalElapsedSeconds: number;
  levelQuestions: Record<1 | 2 | 3, MathQuestion[]>;
  solvedTerminals: Record<string, boolean>;
  unlockedDoors: Record<1 | 2 | 3, boolean>;
  score: number;
  totalCorrectAnswers: number;
  hintsUsed: number;
  wrongAttempts: number;
  activeTerminalId: string | null;
  detectedByGuard: boolean;
  gameOverReason: string | null;
  muted: boolean;
}

export interface AnswerEvaluation {
  isValidInput: boolean;
  isCorrect: boolean;
  numericValue: number | null;
  pointsAwarded: number;
  feedbackTitle: string;
  feedbackMessage: string;
}

export function createInitialGameState(
  autostart = false,
  rng: () => number = Math.random
): GameProgressState {
  return {
    phase: autostart ? 'playing' : 'title',
    currentLevel: 1,
    lives: MAX_LIVES,
    levelTimeRemaining: getLevelMeta(1).timeLimitSeconds,
    totalElapsedSeconds: 0,
    levelQuestions: {
      1: generateLevelQuestions(1, rng),
      2: generateLevelQuestions(2, rng),
      3: generateLevelQuestions(3, rng),
    },
    solvedTerminals: {},
    unlockedDoors: { 1: false, 2: false, 3: false },
    score: 0,
    totalCorrectAnswers: 0,
    hintsUsed: 0,
    wrongAttempts: 0,
    activeTerminalId: null,
    detectedByGuard: false,
    gameOverReason: null,
    muted: false,
  };
}

export function getTerminalSlot(terminalId: string): TerminalSlot {
  const slot = TERMINALS.find((t) => t.id === terminalId);
  if (!slot) {
    throw new Error(`Unknown terminal id: ${terminalId}`);
  }
  return slot;
}

export function getTerminalQuestion(
  state: GameProgressState,
  terminalId: string
): MathQuestion {
  const slot = getTerminalSlot(terminalId);
  return state.levelQuestions[slot.levelId][slot.slotIndex];
}

export function getLevelSolvedCount(
  state: GameProgressState,
  levelId: 1 | 2 | 3
): number {
  return TERMINALS.filter(
    (t) => t.levelId === levelId && Boolean(state.solvedTerminals[t.id])
  ).length;
}

export function getTimerSeverity(secondsRemaining: number): TimerSeverity {
  if (secondsRemaining <= 10) return 'critical';
  if (secondsRemaining <= 20) return 'warning';
  return 'safe';
}

/**
 * Resets only the current level checkpoint (preserving earlier completed levels),
 * restores 3 lives, resets the level timer, and draws 3 fresh random questions.
 */
export function retryLevelCheckpoint(
  prevState: GameProgressState,
  rng: () => number = Math.random
): GameProgressState {
  const lvl = prevState.currentLevel;
  const clearedSolved = { ...prevState.solvedTerminals };
  for (const t of TERMINALS) {
    if (t.levelId === lvl) {
      delete clearedSolved[t.id];
    }
  }

  return {
    ...prevState,
    phase: 'playing',
    lives: MAX_LIVES,
    levelTimeRemaining: getLevelMeta(lvl).timeLimitSeconds,
    levelQuestions: {
      ...prevState.levelQuestions,
      [lvl]: generateLevelQuestions(lvl, rng),
    },
    solvedTerminals: clearedSolved,
    unlockedDoors: {
      ...prevState.unlockedDoors,
      [lvl]: false,
    },
    activeTerminalId: null,
    detectedByGuard: false,
    gameOverReason: null,
  };
}

/**
 * Evaluates a player's answer against a specific MathQuestion.
 */
export function evaluateQuestionAnswer(
  question: MathQuestion,
  rawInput: string,
  hintsUsedOnTerminal: number,
  wrongAttemptsOnTerminal: number
): AnswerEvaluation {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      isValidInput: false,
      isCorrect: false,
      numericValue: null,
      pointsAwarded: 0,
      feedbackTitle: 'Input Kosong',
      feedbackMessage: 'Masukkan jawaban angka sebelum menekan SUBMIT.',
    };
  }

  const normalized = trimmed.replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) {
    return {
      isValidInput: false,
      isCorrect: false,
      numericValue: null,
      pointsAwarded: 0,
      feedbackTitle: 'Format Tidak Valid',
      feedbackMessage: 'Jawaban harus berupa bilangan angka (contoh: 11 atau 4).',
    };
  }

  const numericValue = Number(normalized);
  if (!Number.isFinite(numericValue)) {
    return {
      isValidInput: false,
      isCorrect: false,
      numericValue: null,
      pointsAwarded: 0,
      feedbackTitle: 'Format Tidak Valid',
      feedbackMessage: 'Nilai angka tidak valid.',
    };
  }

  const isCorrect = Math.abs(numericValue - question.correctAnswer) < 1e-6;
  if (!isCorrect) {
    return {
      isValidInput: true,
      isCorrect: false,
      numericValue,
      pointsAwarded: 0,
      feedbackTitle: 'SALAH — -1 Nyawa',
      feedbackMessage: `Nilai ${numericValue} bukan kode dekripsi yang benar. Periksa kembali langkah perhitungan Anda.`,
    };
  }

  const basePoints = question.levelId * 500;
  const hintPenalty = Math.min(hintsUsedOnTerminal * 100, 200);
  const attemptPenalty = Math.min(wrongAttemptsOnTerminal * 50, 200);
  const pointsAwarded = Math.max(200, basePoints - hintPenalty - attemptPenalty);

  return {
    isValidInput: true,
    isCorrect: true,
    numericValue,
    pointsAwarded,
    feedbackTitle: 'BENAR — Terminal Terdekripsi!',
    feedbackMessage: `Kode ${question.correctAnswer} terverifikasi (+${pointsAwarded} poin).`,
  };
}

/**
 * Finds the nearest interactable terminal within range of the player.
 */
export function findNearestInteractableTerminal(
  playerX: number,
  playerZ: number,
  unlockedDoors: Record<1 | 2 | 3, boolean>
): { terminal: TerminalSlot; distance: number } | null {
  let best: { terminal: TerminalSlot; distance: number } | null = null;

  for (const terminal of TERMINALS) {
    if (terminal.levelId === 2 && !unlockedDoors[1]) continue;
    if (terminal.levelId === 3 && !unlockedDoors[2]) continue;

    const dx = playerX - terminal.position.x;
    const dz = playerZ - terminal.position.z;
    const distance = Math.hypot(dx, dz);

    if (distance <= INTERACTION_DISTANCE) {
      if (!best || distance < best.distance) {
        best = { terminal, distance };
      }
    }
  }

  return best;
}

/**
 * Resolves 2D circle-vs-AABB collision in the XZ plane with sub-stepping from
 * previous position so the player slides smoothly along walls and closed doors.
 */
export function resolvePlayerMovement(
  prevX: number,
  prevZ: number,
  targetX: number,
  targetZ: number,
  unlockedDoors: Record<1 | 2 | 3, boolean>,
  colliders: readonly AabbCollider[] = LAB_COLLIDERS,
  radius: number = PLAYER_RADIUS
): { x: number; z: number } {
  const totalDx = targetX - prevX;
  const totalDz = targetZ - prevZ;
  const moveDist = Math.hypot(totalDx, totalDz);
  const maxStep = radius * 0.4;
  const steps = Math.max(1, Math.ceil(moveDist / maxStep));

  let x = prevX;
  let z = prevZ;

  for (let s = 1; s <= steps; s++) {
    x += totalDx / steps;
    z += totalDz / steps;

    for (let pass = 0; pass < 2; pass++) {
      for (const box of colliders) {
        if (box.doorId && unlockedDoors[box.doorId]) {
          continue;
        }

        const closestX = Math.max(box.minX, Math.min(x, box.maxX));
        const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));

        const dx = x - closestX;
        const dz = z - closestZ;
        const distSq = dx * dx + dz * dz;

        if (distSq < radius * radius) {
          const dist = Math.sqrt(distSq);
          if (dist > 1e-6) {
            const overlap = radius - dist;
            x += (dx / dist) * overlap;
            z += (dz / dist) * overlap;
          } else {
            const penLeft = Math.abs(x - box.minX);
            const penRight = Math.abs(box.maxX - x);
            const penTop = Math.abs(z - box.minZ);
            const penBottom = Math.abs(box.maxZ - z);
            const minPen = Math.min(penLeft, penRight, penTop, penBottom);

            if (minPen === penLeft) x = box.minX - radius;
            else if (minPen === penRight) x = box.maxX + radius;
            else if (minPen === penTop) z = box.minZ - radius;
            else z = box.maxZ + radius;
          }
        }
      }
    }
  }

  return { x, z };
}

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.ceil(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getRoomObjective(state: GameProgressState): string {
  const lvl = state.currentLevel;
  const solvedHere = getLevelSolvedCount(state, lvl);

  if (solvedHere < 3) {
    return `Level ${lvl}: Selesaikan 3 terminal (${solvedHere}/3). Hindari radar penjaga!`;
  }
  if (lvl < 3) {
    return `Pintu Level ${lvl} terbuka! Masuk ke area berikutnya sebelum waktu habis.`;
  }
  return 'Semua 9 sandi terdekripsi! Pintu utama terbuka — keluar dari laboratorium!';
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialGameState,
  evaluateQuestionAnswer,
  findNearestInteractableTerminal,
  formatTimer,
  getLevelSolvedCount,
  getRoomObjective,
  getTimerSeverity,
  MAX_LIVES,
  resolvePlayerMovement,
  retryLevelCheckpoint,
} from './engine';
import { createGuardRuntime, isPointInRadarCone, updateGuardsAI } from './guards';
import { GUARD_CONFIGS, LEVEL_METAS, PLAYER_SPAWN } from './levels';
import { generateLevelQuestions, getAllQuestionBanks } from './questions';

test('each level bank has valid numeric answers and random draw yields 3 unique questions with >=1 inverse', () => {
  const banks = getAllQuestionBanks();
  for (const lvl of [1, 2, 3] as const) {
    assert.ok(banks[lvl].length >= 6);
    for (const q of banks[lvl]) {
      assert.ok(Number.isFinite(q.correctAnswer), `Invalid answer in ${q.id}`);
      assert.ok(q.solutionSteps.length >= 2);
    }

    const drawn = generateLevelQuestions(lvl);
    assert.equal(drawn.length, 3);
    const ids = new Set(drawn.map((q) => q.id));
    assert.equal(ids.size, 3, `Duplicate questions drawn in level ${lvl}`);
    assert.ok(
      drawn.some((q) => q.isInverse),
      `Level ${lvl} must include at least one inverse function question`
    );
  }
});

test('createInitialGameState sets 3 lives, 90s/150s/210s level timers, and respects autostart', () => {
  const state = createInitialGameState(false);
  assert.equal(state.phase, 'title');
  assert.equal(state.lives, MAX_LIVES);
  assert.equal(state.levelTimeRemaining, 90);
  assert.equal(LEVEL_METAS[1].timeLimitSeconds, 150);
  assert.equal(LEVEL_METAS[2].timeLimitSeconds, 210);

  const auto = createInitialGameState(true);
  assert.equal(auto.phase, 'playing');
});

test('evaluateQuestionAnswer rejects empty/invalid inputs and scores valid answers', () => {
  const q = generateLevelQuestions(1)[0];
  const empty = evaluateQuestionAnswer(q, '   ', 0, 0);
  assert.equal(empty.isValidInput, false);
  assert.equal(empty.isCorrect, false);

  const wrong = evaluateQuestionAnswer(q, String(q.correctAnswer + 5), 0, 0);
  assert.equal(wrong.isValidInput, true);
  assert.equal(wrong.isCorrect, false);
  assert.match(wrong.feedbackTitle, /SALAH/);

  const correct = evaluateQuestionAnswer(q, String(q.correctAnswer), 1, 1);
  assert.equal(correct.isValidInput, true);
  assert.equal(correct.isCorrect, true);
  assert.ok(correct.pointsAwarded >= 200);
});

test('retryLevelCheckpoint restores 3 lives, resets current level timer, keeps earlier levels solved', () => {
  let state = createInitialGameState(true);
  // Mark level 1 solved and advance to level 2
  state.solvedTerminals['T1-1'] = true;
  state.solvedTerminals['T1-2'] = true;
  state.solvedTerminals['T1-3'] = true;
  state.unlockedDoors[1] = true;
  state.currentLevel = 2;
  state.solvedTerminals['T2-1'] = true;
  state.lives = 0;
  state.phase = 'defeat';
  state.levelTimeRemaining = 12;

  state = retryLevelCheckpoint(state);
  assert.equal(state.phase, 'playing');
  assert.equal(state.currentLevel, 2);
  assert.equal(state.lives, 3);
  assert.equal(state.levelTimeRemaining, 150);
  // Level 1 stays solved, Level 2 terminals reset
  assert.equal(getLevelSolvedCount(state, 1), 3);
  assert.equal(getLevelSolvedCount(state, 2), 0);
  assert.equal(state.unlockedDoors[1], true);
  assert.equal(state.unlockedDoors[2], false);
});

test('timer severity and formatting work as expected', () => {
  assert.equal(getTimerSeverity(35), 'safe');
  assert.equal(getTimerSeverity(18), 'warning');
  assert.equal(getTimerSeverity(10), 'critical');
  assert.equal(formatTimer(0), '00:00');
  assert.equal(formatTimer(90), '01:30');
});

test('guard radar cone detection, chase, single-hit cooldown, and retreat work accurately', () => {
  assert.equal(GUARD_CONFIGS.filter((g) => g.levelId === 1).length, 2);
  assert.equal(GUARD_CONFIGS.filter((g) => g.levelId === 2).length, 3);
  assert.equal(GUARD_CONFIGS.filter((g) => g.levelId === 3).length, 4);

  // Guard facing +Z (yaw = 0) at (0, 0) with range 5 and halfAngle 0.5 rad
  assert.equal(isPointInRadarCone(0, 0, 0, 0, 3, 5, 0.5), true);
  assert.equal(isPointInRadarCone(0, 0, 0, 0, -3, 5, 0.5), false); // behind guard
  assert.equal(isPointInRadarCone(0, 0, 0, 0, 6, 5, 0.5), false); // out of range

  const guard = createGuardRuntime({
    id: 'test-g',
    levelId: 1,
    patrolSpeed: 1.5,
    chaseSpeed: 3.0,
    radarRange: 5.0,
    radarHalfAngle: 0.5,
    waypoints: [
      { x: 0, z: 0 },
      { x: 0, z: 5 },
    ],
  });

  // Player right inside cone and within catch distance (0.8m)
  const hit1 = updateGuardsAI([guard], 1, 0, 0.8, 0.016, false, false);
  assert.equal(hit1.caughtPlayer, true);
  assert.equal(guard.state, 'retreat');

  // Immediate next frame must NOT double-hit while guard is in retreat / cooldown
  const hit2 = updateGuardsAI([guard], 1, 0, 0.8, 0.016, false, false);
  assert.equal(hit2.caughtPlayer, false);
});

test('player spawn and movement collision protect closed doors and open unlocked doors', () => {
  const locked = { 1: false, 2: false, 3: false };
  const spawnCheck = resolvePlayerMovement(
    PLAYER_SPAWN.x,
    PLAYER_SPAWN.z,
    PLAYER_SPAWN.x,
    PLAYER_SPAWN.z,
    locked
  );
  assert.equal(spawnCheck.x, PLAYER_SPAWN.x);
  assert.equal(spawnCheck.z, PLAYER_SPAWN.z);

  // Blocked by Door 1 at z=-12
  const blocked = resolvePlayerMovement(0, -11.0, 0, -12.5, locked);
  assert.ok(blocked.z > -11.8);

  // Passes when Door 1 unlocked
  const open1 = { 1: true, 2: false, 3: false };
  const passed = resolvePlayerMovement(0, -11.0, 0, -12.5, open1);
  assert.ok(Math.abs(passed.z - (-12.5)) < 1e-6);

  // Terminal 2A unreachable if Door 1 locked
  assert.equal(findNearestInteractableTerminal(-8.0, -18.5, locked), null);
  assert.equal(findNearestInteractableTerminal(-8.0, -18.5, open1)?.terminal.id, 'T2-1');

  const s = createInitialGameState(true);
  assert.match(getRoomObjective(s), /0\/3/);
});

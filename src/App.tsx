import { useCallback, useEffect, useRef, useState } from 'react';
import { GameHud } from './components/GameHud';
import { GameOverModal } from './components/GameOverModal';
import { PauseModal } from './components/PauseModal';
import { TerminalModal } from './components/TerminalModal';
import { TitleScreen } from './components/TitleScreen';
import { VictoryModal } from './components/VictoryModal';
import { soundEngine } from './game/audio';
import { CyberLabScene, SceneCallbacks } from './game/CyberLabScene';
import {
  createInitialGameState,
  GameProgressState,
  getLevelSolvedCount,
  getTerminalQuestion,
  getTerminalSlot,
  retryLevelCheckpoint,
} from './game/engine';
import { getLevelMeta, TerminalSlot } from './game/levels';
import { generateLevelQuestions } from './game/questions';

function hasAutostartParam(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('autostart') === '1';
}

export default function App() {
  const [gameState, setGameState] = useState<GameProgressState>(() =>
    createInitialGameState(hasAutostartParam())
  );
  const [nearbyTerminal, setNearbyTerminal] = useState<TerminalSlot | null>(null);
  const [pointerLocked, setPointerLocked] = useState(false);
  const [damageFlashActive, setDamageFlashActive] = useState(false);
  const [victorySnapshot, setVictorySnapshot] = useState<GameProgressState | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<CyberLabScene | null>(null);
  const stateRef = useRef<GameProgressState>(gameState);
  const nearbyRef = useRef<TerminalSlot | null>(nearbyTerminal);
  const bannerTimerRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const lastWarnTickRef = useRef<number>(-1);
  const victoryStartedRef = useRef<boolean>(false);

  stateRef.current = gameState;
  nearbyRef.current = nearbyTerminal;

  const showBanner = useCallback((msg: string) => {
    setBannerMessage(msg);
    if (bannerTimerRef.current) {
      window.clearTimeout(bannerTimerRef.current);
    }
    bannerTimerRef.current = window.setTimeout(() => {
      setBannerMessage(null);
    }, 3600);
  }, []);

  const triggerDamageFlash = useCallback(() => {
    setDamageFlashActive(true);
    sceneRef.current?.triggerDamageEffect();
    if (flashTimerRef.current) {
      window.clearTimeout(flashTimerRef.current);
    }
    flashTimerRef.current = window.setTimeout(() => {
      setDamageFlashActive(false);
    }, 380);
  }, []);

  const handleVictoryComplete = useCallback(() => {
    soundEngine.playVictoryFanfare();
    setGameState((prev) => {
      const next: GameProgressState = {
        ...prev,
        phase: 'victory',
        activeTerminalId: null,
        detectedByGuard: false,
      };
      setVictorySnapshot(next);
      return next;
    });
  }, []);

  const callbacksRef = useRef<SceneCallbacks>({
    onNearbyTerminalChange: (terminal) => {
      setNearbyTerminal(terminal);
    },
    onLevelTimerTick: (remainingSeconds, totalElapsedSeconds) => {
      if (
        remainingSeconds <= 10 &&
        remainingSeconds > 0 &&
        lastWarnTickRef.current !== remainingSeconds
      ) {
        lastWarnTickRef.current = remainingSeconds;
        soundEngine.playCountdownTick(remainingSeconds <= 5);
      } else if (remainingSeconds > 10) {
        lastWarnTickRef.current = -1;
      }

      setGameState((prev) =>
        prev.phase === 'playing'
          ? {
              ...prev,
              levelTimeRemaining: remainingSeconds,
              totalElapsedSeconds,
            }
          : prev
      );
    },
    onTimeExpired: () => {
      soundEngine.playDamage();
      triggerDamageFlash();

      setGameState((prev) => {
        if (prev.phase !== 'playing') return prev;
        const nextLives = prev.lives - 1;
        if (nextLives <= 0) {
          soundEngine.playGameOver();
          return {
            ...prev,
            lives: 0,
            levelTimeRemaining: 0,
            phase: 'defeat',
            activeTerminalId: null,
            detectedByGuard: false,
            gameOverReason: 'Waktu level habis dan seluruh nyawa Anda telah berakhir.',
          };
        }

        // Lose 1 life and restart current level with fresh random questions & full timer
        const lvl = prev.currentLevel;
        const freshLevelQuestions = {
          ...prev.levelQuestions,
          [lvl]: generateLevelQuestions(lvl),
        };
        const clearedSolved = { ...prev.solvedTerminals };
        for (const key of Object.keys(clearedSolved)) {
          if (key.startsWith(`T${lvl}-`)) {
            delete clearedSolved[key];
          }
        }
        const meta = getLevelMeta(lvl);
        lastWarnTickRef.current = -1;
        sceneRef.current?.resetForLevelCheckpoint(lvl, freshLevelQuestions);
        showBanner(`Waktu habis! -1 Nyawa. Mengulang Level ${lvl} dengan soal acak baru.`);

        return {
          ...prev,
          lives: nextLives,
          levelTimeRemaining: meta.timeLimitSeconds,
          levelQuestions: freshLevelQuestions,
          solvedTerminals: clearedSolved,
          unlockedDoors: { ...prev.unlockedDoors, [lvl]: false },
          activeTerminalId: null,
          detectedByGuard: false,
        };
      });
    },
    onDetectionChange: (detected) => {
      setGameState((prev) =>
        prev.phase === 'playing' ? { ...prev, detectedByGuard: detected } : prev
      );
    },
    onGuardCatch: () => {
      soundEngine.playDamage();
      triggerDamageFlash();

      setGameState((prev) => {
        if (prev.phase !== 'playing') return prev;
        const nextLives = Math.max(0, prev.lives - 1);
        if (nextLives <= 0) {
          soundEngine.playGameOver();
          return {
            ...prev,
            lives: 0,
            phase: 'defeat',
            activeTerminalId: null,
            detectedByGuard: false,
            gameOverReason: 'Anda tertangkap oleh robot penjaga keamanan laboratorium.',
          };
        }
        showBanner(`Tertangkap radar penjaga! -1 Nyawa (${nextLives}/3 tersisa).`);
        return {
          ...prev,
          lives: nextLives,
          activeTerminalId: null,
        };
      });
    },
    onEnterLevel: (levelId) => {
      const meta = getLevelMeta(levelId);
      lastWarnTickRef.current = -1;
      setGameState((prev) => ({
        ...prev,
        currentLevel: levelId,
        levelTimeRemaining: meta.timeLimitSeconds,
        detectedByGuard: false,
      }));
      showBanner(
        `Memasuki LEVEL ${levelId}: ${meta.title} (${Math.floor(meta.timeLimitSeconds / 60)}m ${meta.timeLimitSeconds % 60}d)`
      );
    },
    onVictorySequenceComplete: () => {
      handleVictoryComplete();
    },
    onPointerLockChange: (locked) => {
      setPointerLocked(locked);
    },
  });

  // Mount Three.js WebGL scene once
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const labScene = new CyberLabScene(
      mount,
      callbacksRef,
      stateRef.current.levelQuestions
    );
    sceneRef.current = labScene;

    return () => {
      labScene.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Sync React state -> Three.js scene & body[data-state]
  useEffect(() => {
    const bodyState =
      gameState.phase === 'defeat' || gameState.phase === 'victory'
        ? 'gameover'
        : gameState.phase;
    document.body.dataset.state = bodyState;

    sceneRef.current?.syncState({
      phase: gameState.phase,
      currentLevel: gameState.currentLevel,
      modalOpen: gameState.activeTerminalId !== null,
      unlockedDoors: gameState.unlockedDoors,
      solvedTerminals: gameState.solvedTerminals,
      levelQuestions: gameState.levelQuestions,
    });
  }, [gameState]);

  const startGame = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    const fresh = createInitialGameState(true);
    victoryStartedRef.current = false;
    lastWarnTickRef.current = -1;
    setVictorySnapshot(null);
    setNearbyTerminal(null);
    setBannerMessage(null);
    setDamageFlashActive(false);
    sceneRef.current?.resetFullGame(fresh.levelQuestions);
    setGameState((prev) => ({
      ...fresh,
      muted: prev.muted,
    }));
  }, []);

  const restartGame = useCallback(() => {
    startGame();
  }, [startGame]);

  const retryCheckpoint = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    victoryStartedRef.current = false;
    lastWarnTickRef.current = -1;
    setNearbyTerminal(null);
    setBannerMessage(null);
    setDamageFlashActive(false);

    setGameState((prev) => {
      const next = retryLevelCheckpoint(prev);
      sceneRef.current?.resetForLevelCheckpoint(next.currentLevel, next.levelQuestions);
      return next;
    });
  }, []);

  const returnToMainMenu = useCallback(() => {
    const fresh = createInitialGameState(false);
    victoryStartedRef.current = false;
    lastWarnTickRef.current = -1;
    setVictorySnapshot(null);
    setNearbyTerminal(null);
    setBannerMessage(null);
    setDamageFlashActive(false);
    sceneRef.current?.resetFullGame(fresh.levelQuestions);
    setGameState((prev) => ({
      ...fresh,
      muted: prev.muted,
    }));
  }, []);

  const toggleMute = useCallback(() => {
    setGameState((prev) => {
      const nextMuted = !prev.muted;
      soundEngine.setMuted(nextMuted);
      return { ...prev, muted: nextMuted };
    });
  }, []);

  const openTerminal = useCallback((terminal: TerminalSlot) => {
    soundEngine.playTerminalOpen();
    setGameState((prev) => ({
      ...prev,
      activeTerminalId: terminal.id,
    }));
  }, []);

  const closeTerminal = useCallback(() => {
    setGameState((prev) => {
      const activeId = prev.activeTerminalId;
      if (activeId) {
        const slot = getTerminalSlot(activeId);
        const solvedHere = getLevelSolvedCount(prev, slot.levelId);
        if (solvedHere === 3 && prev.unlockedDoors[slot.levelId]) {
          if (slot.levelId === 3 && !victoryStartedRef.current) {
            victoryStartedRef.current = true;
            soundEngine.playDoorOpen();
            sceneRef.current?.startVictoryCameraSequence();
            showBanner('Semua 9 sandi terdekripsi! Penjaga nonaktif — Pintu Utama terbuka!');
          } else if (slot.levelId === 1) {
            soundEngine.playDoorOpen();
            showBanner('3/3 Soal Level 1 selesai! Pintu menuju THE DARK SERVER terbuka.');
          } else if (slot.levelId === 2) {
            soundEngine.playDoorOpen();
            showBanner('3/3 Soal Level 2 selesai! Pintu menuju THE FINAL CORE terbuka.');
          }
        }
      }
      return {
        ...prev,
        activeTerminalId: null,
      };
    });
  }, [showBanner]);

  const handleSolvedTerminal = useCallback(
    (terminalId: string, pointsAwarded: number) => {
      setGameState((prev) => {
        if (prev.solvedTerminals[terminalId]) return prev;
        const slot = getTerminalSlot(terminalId);
        const nextSolved = { ...prev.solvedTerminals, [terminalId]: true };
        const solvedInLvl = getLevelSolvedCount(
          { ...prev, solvedTerminals: nextSolved },
          slot.levelId
        );
        const nextUnlocked =
          solvedInLvl >= 3
            ? { ...prev.unlockedDoors, [slot.levelId]: true }
            : prev.unlockedDoors;

        return {
          ...prev,
          score: prev.score + pointsAwarded,
          totalCorrectAnswers: prev.totalCorrectAnswers + 1,
          solvedTerminals: nextSolved,
          unlockedDoors: nextUnlocked,
        };
      });
    },
    []
  );

  const handleWrongAnswer = useCallback(() => {
    triggerDamageFlash();
    setGameState((prev) => {
      const nextLives = Math.max(0, prev.lives - 1);
      if (nextLives <= 0) {
        soundEngine.playGameOver();
        return {
          ...prev,
          lives: 0,
          wrongAttempts: prev.wrongAttempts + 1,
          phase: 'defeat',
          activeTerminalId: null,
          detectedByGuard: false,
          gameOverReason: 'Terlalu banyak jawaban salah — seluruh nyawa habis.',
        };
      }
      return {
        ...prev,
        lives: nextLives,
        wrongAttempts: prev.wrongAttempts + 1,
      };
    });
  }, [triggerDamageFlash]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const current = stateRef.current;
      const target = e.target as HTMLElement | null;
      const isTyping =
        target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;

      if (current.phase === 'title') {
        const dialogOpen = Boolean(document.querySelector('[role="dialog"]'));
        if (!dialogOpen && (e.code === 'Enter' || e.code === 'Space')) {
          e.preventDefault();
          soundEngine.playClick();
          startGame();
        }
        return;
      }

      if (current.phase === 'playing') {
        if (current.activeTerminalId !== null) {
          if (e.code === 'Escape') {
            e.preventDefault();
            closeTerminal();
          }
          return;
        }

        if (e.code === 'KeyE' && nearbyRef.current) {
          e.preventDefault();
          openTerminal(nearbyRef.current);
          return;
        }

        if (e.code === 'KeyP' || e.code === 'Escape') {
          e.preventDefault();
          setGameState((prev) => ({ ...prev, phase: 'paused' }));
          return;
        }

        if (!isTyping && e.code === 'KeyM') {
          e.preventDefault();
          toggleMute();
          return;
        }

        if (!isTyping && e.code === 'KeyR') {
          e.preventDefault();
          restartGame();
          return;
        }
      } else if (current.phase === 'paused') {
        if (e.code === 'KeyP' || e.code === 'Escape') {
          e.preventDefault();
          setGameState((prev) => ({ ...prev, phase: 'playing' }));
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeTerminal, openTerminal, restartGame, startGame, toggleMute]);

  const activeTerminalSlot = gameState.activeTerminalId
    ? getTerminalSlot(gameState.activeTerminalId)
    : null;
  const activeQuestion = activeTerminalSlot
    ? getTerminalQuestion(gameState, activeTerminalSlot.id)
    : null;

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#050811]">
      {/* Isolated WebGL mount container outside React HUD */}
      <div ref={canvasMountRef} className="fixed inset-0 z-0" />

      {gameState.phase === 'title' && <TitleScreen onStart={startGame} />}

      {gameState.phase === 'playing' && (
        <GameHud
          state={gameState}
          nearbyTerminal={gameState.activeTerminalId ? null : nearbyTerminal}
          pointerLocked={pointerLocked}
          damageFlashActive={damageFlashActive}
          onInteractTerminal={openTerminal}
          onToggleMute={toggleMute}
          onPause={() => setGameState((prev) => ({ ...prev, phase: 'paused' }))}
          onRestart={restartGame}
        />
      )}

      {/* Non-blocking status/transition banner */}
      {bannerMessage && gameState.phase === 'playing' && !activeTerminalSlot && (
        <div
          role="status"
          className="fixed top-28 left-1/2 -translate-x-1/2 z-20 px-5 py-2.5 bg-[#061816] border border-cyan-400/60 text-cyan-100 font-semibold text-sm rounded-lg shadow-xl pointer-events-none text-center max-w-lg"
        >
          {bannerMessage}
        </div>
      )}

      {gameState.phase === 'playing' && activeTerminalSlot && activeQuestion && (
        <TerminalModal
          terminal={activeTerminalSlot}
          question={activeQuestion}
          alreadySolved={Boolean(gameState.solvedTerminals[activeTerminalSlot.id])}
          levelTimeRemaining={gameState.levelTimeRemaining}
          lives={gameState.lives}
          onSolved={handleSolvedTerminal}
          onHintUsed={() =>
            setGameState((prev) => ({ ...prev, hintsUsed: prev.hintsUsed + 1 }))
          }
          onWrongAttempt={handleWrongAnswer}
          onClose={closeTerminal}
        />
      )}

      {gameState.phase === 'paused' && (
        <PauseModal
          onResume={() => setGameState((prev) => ({ ...prev, phase: 'playing' }))}
          onRestart={restartGame}
          onMainMenu={returnToMainMenu}
        />
      )}

      {gameState.phase === 'defeat' && (
        <GameOverModal
          currentLevel={gameState.currentLevel}
          reason={gameState.gameOverReason}
          onRetryLevel={retryCheckpoint}
          onMainMenu={returnToMainMenu}
        />
      )}

      {gameState.phase === 'victory' && (
        <VictoryModal
          snapshot={victorySnapshot ?? gameState}
          onRestart={restartGame}
          onMainMenu={returnToMainMenu}
        />
      )}
    </main>
  );
}

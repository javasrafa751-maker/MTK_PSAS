import {
  Heart,
  Pause,
  Radar,
  RotateCcw,
  ShieldAlert,
  Terminal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  formatTimer,
  GameProgressState,
  getLevelSolvedCount,
  getRoomObjective,
  getTimerSeverity,
  MAX_LIVES,
} from '../game/engine';
import { getLevelMeta, TerminalSlot } from '../game/levels';

interface GameHudProps {
  state: GameProgressState;
  nearbyTerminal: TerminalSlot | null;
  pointerLocked: boolean;
  damageFlashActive: boolean;
  onInteractTerminal: (terminal: TerminalSlot) => void;
  onToggleMute: () => void;
  onPause: () => void;
  onRestart: () => void;
}

export function GameHud({
  state,
  nearbyTerminal,
  pointerLocked,
  damageFlashActive,
  onInteractTerminal,
  onToggleMute,
  onPause,
  onRestart,
}: GameHudProps) {
  const solvedInLevel = getLevelSolvedCount(state, state.currentLevel);
  const levelMeta = getLevelMeta(state.currentLevel);
  const objective = getRoomObjective(state);
  const severity = getTimerSeverity(state.levelTimeRemaining);

  const timerStyle =
    severity === 'critical'
      ? 'text-rose-400 border-rose-500/75 bg-[#1b0810]/95'
      : severity === 'warning'
        ? 'text-amber-300 border-amber-400/60 bg-[#181207]/95'
        : 'text-emerald-400 border-emerald-500/45 bg-[#061614]/95';

  const showLevel3Glitch =
    state.currentLevel === 3 && (state.detectedByGuard || severity === 'critical');

  return (
    <>
      {/* Fullscreen critical timer blinking vignette (<= 10s) */}
      {severity === 'critical' && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-10 pointer-events-none cyber-critical-vignette"
        />
      )}

      {/* Damage hit red flash */}
      {damageFlashActive && (
        <div
          aria-hidden="true"
          data-testid="damage-flash"
          className="fixed inset-0 z-20 pointer-events-none bg-rose-600/30 border-4 border-rose-500"
        />
      )}

      {/* Level 3 glitch overlay on alert/critical */}
      {showLevel3Glitch && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-10 pointer-events-none cyber-level3-glitch"
        />
      )}

      <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-4 md:p-6">
        {/* Top Perimeter Clusters */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          {/* Top-Left: Level Progress, Hearts & Guard Radar Status */}
          <div className="space-y-2.5 max-w-md">
            <div className="bg-[#070c1a]/92 border border-cyan-500/35 rounded-lg px-4 py-3 shadow-lg">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono-code">
                <span className="font-bold tracking-wider text-cyan-400">
                  LEVEL {state.currentLevel} / 3
                </span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span className="text-slate-200 font-semibold">{levelMeta.title}</span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span data-testid="hud-progress" className="text-purple-300 font-bold">
                  SOAL: {solvedInLevel}/3
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-200 leading-snug">{objective}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* 3-Heart Lives Indicator */}
              <div
                data-testid="hud-lives"
                aria-label={`Nyawa tersisa ${state.lives} dari ${MAX_LIVES}`}
                className="inline-flex items-center gap-1.5 bg-[#070c1a]/92 border border-rose-500/35 rounded-lg px-3 py-2 shadow-lg"
              >
                {Array.from({ length: MAX_LIVES }).map((_, idx) => {
                  const active = idx < state.lives;
                  return (
                    <Heart
                      key={idx}
                      className={`w-5 h-5 transition-transform ${
                        active
                          ? 'text-rose-500 fill-rose-500 scale-100'
                          : 'text-slate-700 fill-transparent scale-90'
                      }`}
                      aria-hidden="true"
                    />
                  );
                })}
                <span className="ml-1 text-xs font-mono-code font-bold text-slate-200 tabular-nums">
                  {state.lives}/{MAX_LIVES}
                </span>
              </div>

              {/* Guard Radar Detection Status */}
              <div
                data-testid="hud-detection"
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-mono-code font-bold border shadow-lg ${
                  state.detectedByGuard
                    ? 'bg-[#2a0710]/95 border-rose-500 text-rose-200'
                    : 'bg-[#070c1a]/92 border-emerald-500/35 text-emerald-300'
                }`}
              >
                {state.detectedByGuard ? (
                  <>
                    <ShieldAlert className="w-4 h-4 text-rose-400" aria-hidden="true" />
                    <span>TERDETEKSI! HINDARI PENJAGA</span>
                  </>
                ) : (
                  <>
                    <Radar className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                    <span>RADAR: AMAN</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Top-Right: Color-Coded Countdown Timer, Score, Utility Controls */}
          <div className="flex items-center gap-3 pointer-events-auto">
            <div
              className={`border rounded-lg px-4 py-2.5 flex items-center gap-5 shadow-lg ${timerStyle}`}
            >
              <div>
                <div className="text-[10px] font-mono-code tracking-widest text-slate-400 uppercase">
                  Timer Level {state.currentLevel}
                </div>
                <div
                  data-testid="hud-timer"
                  data-severity={severity}
                  className="font-mono-code text-xl font-extrabold tabular-nums leading-tight"
                >
                  {formatTimer(state.levelTimeRemaining)}
                </div>
              </div>

              <div className="h-8 w-px bg-slate-800" aria-hidden="true" />

              <div>
                <div className="text-[10px] font-mono-code tracking-widest text-slate-400 uppercase">
                  Skor
                </div>
                <div
                  data-testid="hud-score"
                  className="font-display text-lg font-bold text-cyan-400 tabular-nums leading-tight"
                >
                  {Math.round(state.score)}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 bg-[#070c1a]/92 border border-slate-700/80 rounded-lg p-1.5 shadow-lg">
              <button
                type="button"
                tabIndex={-1}
                aria-label={state.muted ? 'Nyalakan suara [M]' : 'Bisukan suara [M]'}
                title={state.muted ? 'Nyalakan suara (M)' : 'Bisukan suara (M)'}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleMute();
                }}
                className="w-10 h-10 flex items-center justify-center rounded-md text-slate-300 hover:text-cyan-300 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {state.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <button
                type="button"
                tabIndex={-1}
                aria-label="Jeda permainan [P]"
                title="Jeda (P)"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onPause();
                }}
                className="w-10 h-10 flex items-center justify-center rounded-md text-slate-300 hover:text-cyan-300 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Pause className="w-4 h-4" />
              </button>

              <button
                type="button"
                tabIndex={-1}
                aria-label="Mulai ulang permainan [R]"
                title="Restart (R)"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onRestart();
                }}
                className="w-10 h-10 flex items-center justify-center rounded-md text-slate-300 hover:text-rose-300 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Center Crosshair & Contextual Terminal Interaction Prompt */}
        <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center">
          <svg viewBox="0 0 24 24" className="w-6 h-6 opacity-80" aria-hidden="true">
            <circle cx="12" cy="12" r="2.2" fill="#00e5ff" />
            <path
              d="M12 3v4M12 17v4M3 12h4M17 12h4"
              stroke="#00e5ff"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>

          {nearbyTerminal && (
            <button
              type="button"
              data-testid="interact-terminal-btn"
              onClick={() => onInteractTerminal(nearbyTerminal)}
              className="mt-5 pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 bg-[#091124] hover:bg-[#101c38] border border-cyan-400 text-cyan-200 rounded-lg text-sm font-semibold shadow-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <Terminal className="w-4 h-4 text-cyan-400" aria-hidden="true" />
              <span>
                {state.solvedTerminals[nearbyTerminal.id]
                  ? `[E] Lihat Pembahasan ${nearbyTerminal.code}`
                  : `[E] Akses ${nearbyTerminal.code} (Soal ${nearbyTerminal.slotIndex + 1}/3)`}
              </span>
            </button>
          )}
        </div>

        {/* Bottom Control Bar */}
        <div className="flex justify-center">
          <div className="bg-[#070c1a]/88 border border-slate-800 rounded-lg px-4 py-2 text-xs font-mono-code text-slate-300 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <span>WASD: Bergerak</span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span>
              {pointerLocked
                ? 'Mouse Aktif (Esc lepaskan kursor)'
                : 'Klik / Seret Mouse: Putar Kamera'}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span>E: Akses Terminal</span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span>Hindari Radar Penjaga!</span>
          </div>
        </div>
      </div>
    </>
  );
}

import { Home, RotateCcw, ShieldAlert } from 'lucide-react';
import { soundEngine } from '../game/audio';

interface GameOverModalProps {
  currentLevel: 1 | 2 | 3;
  reason: string | null;
  onRetryLevel: () => void;
  onMainMenu: () => void;
}

export function GameOverModal({
  currentLevel,
  reason,
  onRetryLevel,
  onMainMenu,
}: GameOverModalProps) {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/88 cyber-defeat-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-modal-title"
    >
      <div className="w-full max-w-md bg-[#0b0710] border border-rose-500/60 rounded-xl p-7 shadow-2xl text-center">
        <div className="w-14 h-14 mx-auto rounded-xl bg-rose-500/15 border border-rose-500/45 flex items-center justify-center text-rose-400 mb-4">
          <ShieldAlert className="w-8 h-8" aria-hidden="true" />
        </div>

        <p className="text-xs font-mono-code uppercase tracking-[0.24em] text-rose-400">
          GAME OVER · LEVEL {currentLevel}
        </p>

        <h2
          id="gameover-modal-title"
          className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-wide mt-2"
        >
          YOU HAVE BEEN CAUGHT
        </h2>

        <p className="text-sm text-slate-300 mt-3 leading-relaxed">
          {reason ??
            'Seluruh nyawa Anda habis. Sistem keamanan laboratorium berhasil melumpuhkan penyusup.'}
        </p>

        <div className="mt-5 bg-[#120b18] border border-rose-500/30 rounded-lg px-4 py-3 text-xs text-slate-300 leading-relaxed">
          <div className="font-mono-code text-rose-300 font-bold uppercase tracking-wider">
            Checkpoint Aktif: Level {currentLevel}
          </div>
          <div className="mt-1">
            Level sebelumnya tetap tersimpan. Mengulang Level {currentLevel} akan memulihkan{' '}
            <strong className="text-white">3 nyawa</strong>, mereset timer, dan mengacak soal baru.
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            data-start="true"
            onClick={() => {
              soundEngine.playClick();
              onRetryLevel();
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-rose-500 hover:bg-rose-400 text-slate-950 font-display font-bold text-sm uppercase tracking-wider rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            RETRY LEVEL
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onMainMenu();
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#0f172a] hover:bg-[#192642] border border-slate-700 text-slate-100 font-semibold text-sm rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Home className="w-4 h-4 text-cyan-400" aria-hidden="true" />
            MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
}

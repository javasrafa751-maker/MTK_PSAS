import { Home, Play, RotateCcw } from 'lucide-react';
import { soundEngine } from '../game/audio';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
}

export function PauseModal({ onResume, onRestart, onMainMenu }: PauseModalProps) {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
    >
      <div className="w-full max-w-md bg-[#080e1d] border border-cyan-500/40 rounded-xl p-6 shadow-2xl text-center">
        <p className="text-xs font-mono-code uppercase tracking-[0.2em] text-cyan-400">
          Simulasi Dijeda
        </p>
        <h2
          id="pause-modal-title"
          className="font-display text-2xl font-bold text-white mt-1"
        >
          PERMAINAN DIJEDA
        </h2>
        <p className="text-sm text-slate-400 mt-2">
          Timer dan pergerakan dihentikan sementara.
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onResume();
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display font-bold text-sm uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            Lanjutkan
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onRestart();
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#0f172a] hover:bg-[#192642] border border-slate-700 text-slate-100 font-semibold text-sm rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-cyan-400" aria-hidden="true" />
            Mulai Ulang
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onMainMenu();
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#0f172a] hover:bg-[#192642] border border-slate-800 text-slate-300 font-semibold text-sm rounded-lg transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4 text-purple-400" aria-hidden="true" />
            Menu Utama
          </button>
        </div>
      </div>
    </div>
  );
}

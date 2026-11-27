import { Award, Home, RotateCcw } from 'lucide-react';
import { soundEngine } from '../game/audio';
import { formatTimer, GameProgressState, MAX_LIVES } from '../game/engine';

interface VictoryModalProps {
  snapshot: GameProgressState;
  onRestart: () => void;
  onMainMenu: () => void;
}

export function VictoryModal({ snapshot, onRestart, onMainMenu }: VictoryModalProps) {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/82"
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-modal-title"
    >
      <div className="w-full max-w-xl bg-[#080f1f] border border-emerald-400/55 rounded-xl p-7 shadow-2xl text-center">
        <div className="w-14 h-14 mx-auto rounded-xl bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center text-emerald-400 mb-4">
          <Award className="w-8 h-8" aria-hidden="true" />
        </div>

        <h2
          id="victory-modal-title"
          className="font-display text-3xl sm:text-4xl font-extrabold text-emerald-400 tracking-wide"
        >
          MISSION COMPLETED
        </h2>

        <p className="font-display text-sm sm:text-base font-bold text-cyan-300 mt-2 tracking-wide">
          YOU HAVE SUCCESSFULLY DECRYPTED THE SYSTEM
        </p>

        <p className="font-display text-sm sm:text-base font-bold text-white mt-1 tracking-wide">
          YOU ESCAPED THE CYBER LABORATORY
        </p>

        {/* 4 Required Final Statistics */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-[#050914] border border-slate-800 rounded-lg p-3">
            <div className="text-[10px] font-mono-code uppercase text-slate-400">
              Total Waktu
            </div>
            <div className="font-mono-code text-lg font-bold text-white tabular-nums mt-1">
              {formatTimer(snapshot.totalElapsedSeconds)}
            </div>
          </div>

          <div className="bg-[#050914] border border-slate-800 rounded-lg p-3">
            <div className="text-[10px] font-mono-code uppercase text-slate-400">
              Jawaban Benar
            </div>
            <div className="font-mono-code text-lg font-bold text-emerald-400 tabular-nums mt-1">
              {snapshot.totalCorrectAnswers} / 9
            </div>
          </div>

          <div className="bg-[#050914] border border-slate-800 rounded-lg p-3">
            <div className="text-[10px] font-mono-code uppercase text-slate-400">
              Nyawa Tersisa
            </div>
            <div className="font-mono-code text-lg font-bold text-rose-400 tabular-nums mt-1">
              {snapshot.lives} / {MAX_LIVES}
            </div>
          </div>

          <div className="bg-[#050914] border border-slate-800 rounded-lg p-3">
            <div className="text-[10px] font-mono-code uppercase text-slate-400">
              Total Skor
            </div>
            <div className="font-display text-lg font-bold text-cyan-400 tabular-nums mt-1">
              {Math.round(snapshot.score)}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            data-start="true"
            onClick={() => {
              soundEngine.playClick();
              onRestart();
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-sm uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            PLAY AGAIN
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onMainMenu();
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#0f172a] hover:bg-[#192642] border border-slate-700 text-slate-100 font-semibold text-sm rounded-lg transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4 text-cyan-400" aria-hidden="true" />
            MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
}

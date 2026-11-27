import { useState } from 'react';
import { BookOpen, Info, Play, Presentation, X } from 'lucide-react';
import { soundEngine } from '../game/audio';
import { PresentationModal } from './PresentationModal';

interface TitleScreenProps {
  onStart: () => void;
}

type InfoTab = 'how' | 'about' | 'ppt' | null;

export function TitleScreen({ onStart }: TitleScreenProps) {
  const [activeInfo, setActiveInfo] = useState<InfoTab>(null);

  const openInfo = (tab: InfoTab) => {
    soundEngine.playClick();
    setActiveInfo(tab);
  };

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-6 md:p-12 pointer-events-none">
      {/* Asymmetric left-aligned scrim so 3D laboratory remains clearly visible on the right */}
      <div
        className="fixed inset-y-0 left-0 w-full md:w-[58%] pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, rgba(5,8,17,0.94) 0%, rgba(5,8,17,0.78) 65%, rgba(5,8,17,0) 100%)',
        }}
      />

      {/* Top-right compact Presentation / PPT trigger */}
      <div className="relative z-10 flex justify-end pointer-events-auto">
        <button
          type="button"
          data-testid="open-ppt-btn"
          onClick={() => openInfo('ppt')}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#091124]/92 hover:bg-[#132040] text-emerald-300 border border-emerald-500/40 font-mono-code font-bold text-xs tracking-wider rounded-lg transition-colors cursor-pointer shadow-lg whitespace-nowrap"
        >
          <Presentation className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          PRESENTASI (PPT)
        </button>
      </div>

      <div className="relative z-10 max-w-xl mt-2 md:mt-6 pointer-events-auto">
        <div className="flex items-center gap-4 mb-6">
          <svg
            viewBox="0 0 64 64"
            className="w-14 h-14 shrink-0"
            aria-hidden="true"
          >
            <polygon
              points="32,3 59,18 59,46 32,61 5,46 5,18"
              fill="#0a1224"
              stroke="#00e5ff"
              strokeWidth="2.5"
            />
            <polygon
              points="32,10 52,21 52,43 32,54 12,43 12,21"
              fill="none"
              stroke="#a855f7"
              strokeWidth="1.5"
            />
            <text
              x="32"
              y="38"
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="18"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
            >
              f(x)
            </text>
          </svg>
          <div>
            <p className="text-xs font-mono-code tracking-[0.22em] text-cyan-400 uppercase">
              3D Mathematical Escape Room
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              Fungsi · Komposisi Fungsi · Invers Fungsi · Stealth Survival
            </p>
          </div>
        </div>

        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.06] text-balance">
          CYBER ESCAPE
          <span className="block text-2xl sm:text-3xl md:text-4xl font-bold text-cyan-400 mt-2">
            THE FUNCTION CODE
          </span>
        </h1>

        <p className="mt-5 text-base text-slate-300 leading-relaxed max-w-lg">
          Selesaikan 9 terminal enkripsi matematika di 3 zona laboratorium rahasia sebelum waktu
          habis, sambil menghindari radar penjaga robot dengan 3 nyawa!
        </p>

        {/* Primary & Secondary Menu Actions */}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            data-start="true"
            onClick={() => {
              soundEngine.playClick();
              onStart();
            }}
            className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-cyan-500 hover:bg-cyan-400 active:bg-cyan-600 text-slate-950 font-display font-bold text-sm tracking-wider uppercase rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap shrink-0"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            PLAY
          </button>

          <button
            type="button"
            onClick={() => openInfo('how')}
            className="inline-flex items-center gap-2 px-5 py-3.5 bg-[#0d1426] hover:bg-[#16203b] text-slate-100 border border-cyan-500/35 font-semibold text-sm rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-4 h-4 text-cyan-400" aria-hidden="true" />
            HOW TO PLAY
          </button>

          <button
            type="button"
            onClick={() => openInfo('about')}
            className="inline-flex items-center gap-2 px-5 py-3.5 bg-[#0d1426] hover:bg-[#16203b] text-slate-100 border border-purple-500/35 font-semibold text-sm rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 whitespace-nowrap shrink-0"
          >
            <Info className="w-4 h-4 text-purple-400" aria-hidden="true" />
            ABOUT
          </button>
        </div>
      </div>

      {/* Bottom flat control hint line */}
      <div className="relative z-10 text-xs font-mono-code text-slate-400 flex flex-wrap items-center gap-x-4 gap-y-1">
        <span>WASD / Panah: Bergerak</span>
        <span aria-hidden="true">·</span>
        <span>Mouse / Seret: Arahkan Kamera</span>
        <span aria-hidden="true">·</span>
        <span>E: Akses Terminal</span>
        <span aria-hidden="true">·</span>
        <span>Esc / P: Jeda</span>
      </div>

      {/* Interactive Slide Deck & .PPTX Download Modal */}
      {activeInfo === 'ppt' && <PresentationModal onClose={() => openInfo(null)} />}

      {/* HOW TO PLAY / ABOUT Modal */}
      {(activeInfo === 'how' || activeInfo === 'about') && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/75 pointer-events-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="info-modal-title"
        >
          <div className="w-full max-w-lg bg-[#090f1e] border border-cyan-500/40 rounded-xl p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <h2
                id="info-modal-title"
                className="font-display text-xl font-bold text-white"
              >
                {activeInfo === 'how' ? 'Cara Bermain' : 'Tentang Game'}
              </h2>
              <button
                type="button"
                aria-label="Tutup jendela informasi"
                onClick={() => openInfo(null)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {activeInfo === 'how' ? (
              <div className="mt-4 space-y-3 text-sm text-slate-300 leading-relaxed">
                <p>
                  <strong className="text-cyan-400">1. Bergerak & Pandangan:</strong>{' '}
                  Gunakan <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-cyan-300 font-mono-code">WASD</kbd>{' '}
                  untuk bergerak dan klik/seret mouse untuk melihat sekitar.
                </p>
                <p>
                  <strong className="text-cyan-400">2. Selesaikan 3 Terminal per Level:</strong>{' '}
                  Setiap ruangan memiliki 3 terminal soal acak (selalu ada minimal 1 soal invers fungsi).
                  Tekan <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-cyan-300 font-mono-code">E</kbd>{' '}
                  untuk membuka terminal dan ketik jawabannya.
                </p>
                <p>
                  <strong className="text-rose-400">3. Hindari Penjaga & Perhatikan Timer:</strong>{' '}
                  Jangan masuk ke kerucut radar robot penjaga! Timer (1m 30d / 2m 30d / 3m 30d) terus
                  berjalan bahkan saat terminal dibuka. Jawaban salah, serangan penjaga, atau waktu
                  habis mengurangi 1 dari 3 nyawa.
                </p>
                <p>
                  <strong className="text-emerald-400">4. Sistem Checkpoint:</strong>{' '}
                  Jika seluruh nyawa habis, Anda dapat mengulang langsung dari level terakhir
                  dengan soal acak baru dan 3 nyawa penuh.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3 text-sm text-slate-300 leading-relaxed">
                <p>
                  <strong className="text-purple-400">CYBER ESCAPE: THE FUNCTION CODE</strong>{' '}
                  menggabungkan petualangan escape room stealth 3D dengan materi aljabar fungsi:
                </p>
                <ul className="space-y-2 list-disc list-inside text-slate-300">
                  <li>
                    <strong>Level 1 — Abandoned Laboratory (1m 30d · 2 Penjaga):</strong> Fungsi linear{' '}
                    <span className="font-mono-code text-cyan-300">f(x)</span>,{' '}
                    <span className="font-mono-code text-cyan-300">g(x)</span>, dan invers dasar.
                  </li>
                  <li>
                    <strong>Level 2 — The Dark Server (2m 30d · 3 Penjaga):</strong> Komposisi fungsi{' '}
                    <span className="font-mono-code text-cyan-300">(f o g)(x)</span>,{' '}
                    <span className="font-mono-code text-cyan-300">(g o f)(x)</span>, dan invers.
                  </li>
                  <li>
                    <strong>Level 3 — The Final Core (3m 30d · 4 Penjaga):</strong> Komposisi lanjutan
                    dan invers komposisi <span className="font-mono-code text-cyan-300">(f o g)⁻¹(x)</span>.
                  </li>
                </ul>
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => openInfo(null)}
                className="px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm rounded-lg transition-colors cursor-pointer"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

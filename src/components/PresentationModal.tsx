import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Presentation, X } from 'lucide-react';
import { soundEngine } from '../game/audio';
import { PRESENTATION_SLIDES, SlideAccent } from '../game/slidesData';

interface PresentationModalProps {
  onClose: () => void;
}

const ACCENT_CLASSES: Record<
  SlideAccent,
  { text: string; border: string; bar: string; badge: string }
> = {
  cyan: {
    text: 'text-cyan-400',
    border: 'border-cyan-500/45',
    bar: 'bg-cyan-400',
    badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
  },
  purple: {
    text: 'text-purple-400',
    border: 'border-purple-500/45',
    bar: 'bg-purple-400',
    badge: 'bg-purple-500/15 text-purple-300 border-purple-500/40',
  },
  emerald: {
    text: 'text-emerald-400',
    border: 'border-emerald-500/45',
    bar: 'bg-emerald-400',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  },
  rose: {
    text: 'text-rose-400',
    border: 'border-rose-500/45',
    bar: 'bg-rose-400',
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
  },
  amber: {
    text: 'text-amber-400',
    border: 'border-amber-500/45',
    bar: 'bg-amber-400',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  },
};

export function PresentationModal({ onClose }: PresentationModalProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const slide = PRESENTATION_SLIDES[slideIdx];
  const accent = ACCENT_CLASSES[slide.accent];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowRight' || e.code === 'Space') {
        e.preventDefault();
        setSlideIdx((i) => Math.min(PRESENTATION_SLIDES.length - 1, i + 1));
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        setSlideIdx((i) => Math.max(0, i - 1));
      } else if (e.code === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/85 pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ppt-modal-title"
    >
      <div className="w-full max-w-5xl max-h-[94vh] flex flex-col bg-[#070d1d] border border-cyan-500/40 rounded-xl shadow-2xl overflow-hidden">
        {/* Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-slate-800 bg-[#050914]">
          <div className="flex items-center gap-2.5">
            <Presentation className="w-5 h-5 text-cyan-400" aria-hidden="true" />
            <h2
              id="ppt-modal-title"
              className="font-display text-sm sm:text-base font-bold text-white tracking-wide"
            >
              PRESENTASI GAME (PPT)
            </h2>
            <span className="text-xs font-mono-code text-slate-400">
              · Slide {slide.number}/{PRESENTATION_SLIDES.length}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="/CYBER_ESCAPE_THE_FUNCTION_CODE.pptx"
              download="CYBER_ESCAPE_THE_FUNCTION_CODE.pptx"
              onClick={() => soundEngine.playClick()}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-xs uppercase tracking-wider rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              DOWNLOAD .PPTX
            </a>

            <button
              type="button"
              aria-label="Tutup presentasi"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 16:9 Slide Canvas */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#040710]">
          <div
            className={`relative w-full min-h-[380px] sm:aspect-[16/9] bg-[#050811] border ${accent.border} rounded-xl p-6 sm:p-8 flex flex-col justify-between overflow-hidden`}
          >
            {/* Top accent line */}
            <div className={`absolute top-0 left-0 right-0 h-1.5 ${accent.bar}`} />

            {/* Header */}
            <div>
              <div className="flex items-center justify-between gap-4">
                <span
                  className={`inline-block px-2.5 py-1 rounded border text-[11px] font-mono-code font-bold tracking-wider ${accent.badge}`}
                >
                  {slide.kicker}
                </span>
                <span className={`font-mono-code text-xs font-bold ${accent.text}`}>
                  {slide.number} / {PRESENTATION_SLIDES.length}
                </span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-3 leading-tight">
                {slide.title}
              </h3>
              <p className="text-sm sm:text-base text-slate-300 mt-1.5 leading-snug">
                {slide.subtitle}
              </p>
            </div>

            {/* Body by Layout */}
            <div className="my-4">
              {(slide.layout === 'cover' || slide.layout === 'closing') && (
                <div className="space-y-2.5">
                  {slide.highlights?.map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 bg-[#0b1326] border border-slate-800 rounded-lg px-4 py-3"
                    >
                      <span className={`w-1.5 h-6 rounded-full shrink-0 ${accent.bar}`} />
                      <p className="text-sm text-slate-100 leading-snug">{item}</p>
                    </div>
                  ))}
                </div>
              )}

              {slide.layout === 'cards-2' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {slide.cards?.map((card) => {
                    const cardAcc = ACCENT_CLASSES[card.accent ?? slide.accent];
                    return (
                      <div
                        key={card.title}
                        className="bg-[#0b1326] border border-slate-800 rounded-lg p-3.5 relative overflow-hidden"
                      >
                        <div className={`absolute top-0 left-0 right-0 h-1 ${cardAcc.bar}`} />
                        <div className={`font-display text-sm font-bold ${cardAcc.text}`}>
                          {card.title}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
                          {card.body}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {slide.layout === 'cards-3' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {slide.cards?.map((card) => {
                    const cardAcc = ACCENT_CLASSES[card.accent ?? slide.accent];
                    return (
                      <div
                        key={card.title}
                        className="bg-[#0b1326] border border-slate-800 rounded-lg p-4 relative overflow-hidden"
                      >
                        <div className={`absolute top-0 left-0 right-0 h-1 ${cardAcc.bar}`} />
                        <div className={`font-display text-sm font-bold ${cardAcc.text}`}>
                          {card.title}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                          {card.body}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {slide.layout === 'levels' && (
                <div className="space-y-2.5">
                  {slide.cards?.map((card) => {
                    const cardAcc = ACCENT_CLASSES[card.accent ?? slide.accent];
                    return (
                      <div
                        key={card.title}
                        className={`bg-[#0b1326] border ${cardAcc.border} rounded-lg px-4 py-3 relative overflow-hidden`}
                      >
                        <div className={`font-mono-code text-xs sm:text-sm font-bold ${cardAcc.text}`}>
                          {card.title}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-snug">
                          {card.body}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono-code text-slate-400">
              <span>{slide.footerNote}</span>
              <span className="hidden sm:inline">Gunakan tombol ← / → untuk navigasi</span>
            </div>
          </div>
        </div>

        {/* Bottom Slide Controls */}
        <div className="flex items-center justify-between gap-4 px-5 py-3 border-t border-slate-800 bg-[#050914]">
          <button
            type="button"
            disabled={slideIdx === 0}
            onClick={() => {
              soundEngine.playClick();
              setSlideIdx((i) => Math.max(0, i - 1));
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0d162c] hover:bg-[#152242] disabled:opacity-40 disabled:cursor-not-allowed border border-slate-700 text-slate-100 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            Sebelumnya
          </button>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            {PRESENTATION_SLIDES.map((s, idx) => (
              <button
                key={s.number}
                type="button"
                aria-label={`Pilih Slide ${s.number}`}
                onClick={() => {
                  soundEngine.playClick();
                  setSlideIdx(idx);
                }}
                className={`w-7 h-7 rounded-md text-xs font-mono-code font-bold transition-colors cursor-pointer ${
                  idx === slideIdx
                    ? 'bg-cyan-500 text-slate-950'
                    : 'bg-[#0d162c] text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {s.number}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={slideIdx === PRESENTATION_SLIDES.length - 1}
            onClick={() => {
              soundEngine.playClick();
              setSlideIdx((i) => Math.min(PRESENTATION_SLIDES.length - 1, i + 1));
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 text-xs font-bold rounded-lg transition-colors cursor-pointer"
          >
            Berikutnya
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

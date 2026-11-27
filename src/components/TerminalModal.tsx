import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Heart,
  HelpCircle,
  KeyRound,
  LockOpen,
  X,
} from 'lucide-react';
import { soundEngine } from '../game/audio';
import {
  AnswerEvaluation,
  evaluateQuestionAnswer,
  formatTimer,
  getTimerSeverity,
  MAX_LIVES,
} from '../game/engine';
import { getLevelMeta, TerminalSlot } from '../game/levels';
import { MathQuestion } from '../game/questions';

interface TerminalModalProps {
  terminal: TerminalSlot;
  question: MathQuestion;
  alreadySolved: boolean;
  levelTimeRemaining: number;
  lives: number;
  onSolved: (terminalId: string, pointsAwarded: number) => void;
  onHintUsed: () => void;
  onWrongAttempt: () => void;
  onClose: () => void;
}

export function TerminalModal({
  terminal,
  question,
  alreadySolved,
  levelTimeRemaining,
  lives,
  onSolved,
  onHintUsed,
  onWrongAttempt,
  onClose,
}: TerminalModalProps) {
  const [answerInput, setAnswerInput] = useState(
    alreadySolved ? String(question.correctAnswer) : ''
  );
  const [revealedHints, setRevealedHints] = useState(0);
  const [wrongCountHere, setWrongCountHere] = useState(0);
  const [evaluation, setEvaluation] = useState<AnswerEvaluation | null>(
    alreadySolved
      ? {
          isValidInput: true,
          isCorrect: true,
          numericValue: question.correctAnswer,
          pointsAwarded: 0,
          feedbackTitle: 'BENAR — Terminal Sudah Terdekripsi',
          feedbackMessage: `Kode akses ${terminal.code} telah terbuka.`,
        }
      : null
  );

  const inputRef = useRef<HTMLInputElement | null>(null);
  const levelMeta = getLevelMeta(terminal.levelId);
  const severity = getTimerSeverity(levelTimeRemaining);

  useEffect(() => {
    if (!alreadySolved) {
      inputRef.current?.focus();
    }
  }, [alreadySolved, terminal.id]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (alreadySolved || evaluation?.isCorrect) {
      onClose();
      return;
    }

    const result = evaluateQuestionAnswer(
      question,
      answerInput,
      revealedHints,
      wrongCountHere
    );
    setEvaluation(result);

    if (result.isCorrect) {
      soundEngine.playSuccess();
      onSolved(terminal.id, result.pointsAwarded);
    } else {
      soundEngine.playError();
      if (result.isValidInput) {
        setWrongCountHere((c) => c + 1);
        onWrongAttempt();
      }
    }
  };

  const handleShowHint = () => {
    if (revealedHints < question.hints.length) {
      soundEngine.playHint();
      setRevealedHints((h) => h + 1);
      onHintUsed();
    }
  };

  const isUnlocked = alreadySolved || Boolean(evaluation?.isCorrect);
  const timerColor =
    severity === 'critical'
      ? 'text-rose-400 border-rose-500/60 bg-rose-950/60'
      : severity === 'warning'
        ? 'text-amber-300 border-amber-500/50 bg-amber-950/40'
        : 'text-emerald-400 border-emerald-500/40 bg-emerald-950/35';

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="terminal-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[94vh] overflow-y-auto bg-[#080e1d] border border-cyan-500/45 rounded-xl p-5 shadow-2xl">
        {/* Header with live ticking timer & lives */}
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-800">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-code text-cyan-400">
              <span>{terminal.code}</span>
              <span aria-hidden="true">·</span>
              <span className="text-purple-300">
                LEVEL {terminal.levelId}: {levelMeta.title}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-300">Soal {terminal.slotIndex + 1}/3</span>
            </div>
            <h2
              id="terminal-modal-title"
              className="font-display text-lg sm:text-xl font-bold text-white mt-0.5"
            >
              {question.topic}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              data-testid="modal-timer"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-mono-code font-bold tabular-nums ${timerColor}`}
            >
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{formatTimer(levelTimeRemaining)}</span>
            </div>

            <div className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-500/35 bg-rose-950/30 text-xs font-mono-code font-bold text-rose-200">
              <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" aria-hidden="true" />
              <span>
                {lives}/{MAX_LIVES}
              </span>
            </div>

            <button
              type="button"
              aria-label="Tutup terminal"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Question & Equations */}
        <div className="mt-3 space-y-2.5">
          {!isUnlocked && (
            <p className="text-sm text-slate-300 leading-relaxed">
              {question.promptQuestion}
            </p>
          )}

          <div className="bg-[#050913] border border-slate-800 rounded-lg p-3 space-y-1.5">
            <div className="text-[11px] font-mono-code uppercase tracking-wider text-slate-400">
              Diketahui
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-1">
              {question.equations.map((eq) => (
                <div
                  key={eq}
                  className="font-mono-code text-base font-bold text-cyan-300"
                >
                  {eq}
                </div>
              ))}
            </div>
            <div className="pt-1.5 border-t border-slate-800/80 text-sm font-semibold text-purple-300">
              {question.targetPrompt}
            </div>
          </div>

          {/* Numeric Answer Form */}
          {!isUnlocked && (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label
                  htmlFor="math-answer-input"
                  className="block text-sm font-medium text-slate-200 mb-1.5"
                >
                  Masukkan Jawaban Numerik (Jawaban salah mengurangi 1 nyawa)
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    id="math-answer-input"
                    ref={inputRef}
                    type="text"
                    inputMode="decimal"
                    value={answerInput}
                    onChange={(e) => setAnswerInput(e.target.value)}
                    placeholder={question.unitHint}
                    className="flex-1 bg-[#050913] border border-cyan-500/40 focus:border-cyan-400 focus:outline-none rounded-lg px-4 py-2.5 text-base font-mono-code text-white placeholder:text-slate-500"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display font-bold text-sm uppercase tracking-wider rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <KeyRound className="w-4 h-4" aria-hidden="true" />
                    SUBMIT
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleShowHint}
                  disabled={revealedHints >= question.hints.length}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#0d162c] hover:bg-[#152242] disabled:opacity-45 disabled:cursor-not-allowed border border-purple-500/40 text-purple-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4 text-purple-400" aria-hidden="true" />
                  {revealedHints < question.hints.length
                    ? `Petunjuk (${revealedHints}/${question.hints.length})`
                    : 'Semua Petunjuk Dibuka'}
                </button>
                <span className="text-xs text-slate-400">
                  Skor dasar: +{terminal.levelId * 500} poin
                </span>
              </div>
            </form>
          )}

          {/* Progressive Hints */}
          {revealedHints > 0 && !isUnlocked && (
            <div className="bg-[#120d26] border border-purple-500/35 rounded-lg p-3.5 space-y-1.5">
              <div className="text-xs font-mono-code uppercase tracking-wider text-purple-300">
                Petunjuk Dekripsi
              </div>
              {question.hints.slice(0, revealedHints).map((hint, idx) => (
                <p key={hint} className="text-sm text-slate-200">
                  <span className="font-mono-code text-purple-300 mr-1.5">
                    {idx + 1}.
                  </span>
                  {hint}
                </p>
              ))}
            </div>
          )}

          {/* Wrong / Validation Feedback */}
          {evaluation && !evaluation.isCorrect && (
            <div
              role="alert"
              className="flex items-start gap-3 bg-rose-950/60 border border-rose-500/55 rounded-lg p-3.5 text-rose-200"
            >
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-sm">
                <div className="font-semibold text-rose-300">
                  {evaluation.feedbackTitle}
                </div>
                <div className="mt-0.5">{evaluation.feedbackMessage}</div>
              </div>
            </div>
          )}

          {/* Solved Step-by-Step Solution */}
          {isUnlocked && (
            <div className="space-y-3">
              <div
                role="status"
                className="flex items-start gap-3 bg-emerald-950/55 border border-emerald-500/50 rounded-lg px-3.5 py-2.5 text-emerald-100"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-sm">
                  <div className="font-semibold text-emerald-300">
                    {evaluation?.feedbackTitle ?? 'BENAR — Terminal Terdekripsi!'}
                    {evaluation && evaluation.pointsAwarded > 0 && (
                      <span className="ml-2 font-mono-code text-cyan-300">
                        (+{evaluation.pointsAwarded} poin)
                      </span>
                    )}
                  </div>
                  <div className="text-xs mt-0.5">
                    {evaluation?.feedbackMessage ??
                      `Kode ${question.correctAnswer} terverifikasi.`}
                  </div>
                </div>
              </div>

              <div className="bg-[#050a16] border border-cyan-500/35 rounded-lg p-3.5 space-y-2">
                <h3 className="font-display text-xs font-bold tracking-wide text-cyan-300 uppercase">
                  Pembahasan Langkah Demi Langkah
                </h3>
                <div className="space-y-1.5">
                  {question.solutionSteps.map((step) => (
                    <div
                      key={step.label}
                      className="border border-slate-800 bg-[#091124] rounded-lg px-3 py-2"
                    >
                      <div className="text-[11px] font-semibold text-slate-300">
                        {step.label}
                      </div>
                      <div className="font-mono-code text-sm font-bold text-emerald-300 mt-0.5">
                        {step.expression}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{step.note}</div>
                    </div>
                  ))}
                </div>

                <div className="pt-1.5 border-t border-slate-800 text-xs text-slate-300 leading-relaxed">
                  <strong className="text-purple-300">Hubungan dengan Enkripsi: </strong>
                  {question.encryptionContext}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onClose();
                  }}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-sm uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
                >
                  <LockOpen className="w-4 h-4" aria-hidden="true" />
                  Lanjutkan
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

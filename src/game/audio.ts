class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private lastAlarmAt = 0;
  private lastStepAt = 0;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume = 0.12,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, endFreq),
        now + duration
      );
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(680, 0.06, 'triangle', 0.08, 0, 420);
  }

  public playTerminalOpen() {
    this.playTone(440, 0.09, 'sine', 0.1, 0);
    this.playTone(660, 0.12, 'sine', 0.1, 0.06);
    this.playTone(880, 0.16, 'triangle', 0.08, 0.12);
  }

  public playHint() {
    this.playTone(523.25, 0.1, 'sine', 0.09, 0);
    this.playTone(783.99, 0.14, 'sine', 0.09, 0.08);
  }

  public playError() {
    this.playTone(190, 0.18, 'sawtooth', 0.12, 0, 140);
    this.playTone(145, 0.24, 'sawtooth', 0.12, 0.14, 110);
  }

  public playDamage() {
    this.playTone(150, 0.22, 'sawtooth', 0.18, 0, 55);
    this.playTone(95, 0.28, 'square', 0.14, 0.05, 42);
  }

  public playAlarm() {
    const nowMs = performance.now();
    if (nowMs - this.lastAlarmAt < 900) return;
    this.lastAlarmAt = nowMs;
    this.playTone(860, 0.16, 'sawtooth', 0.09, 0, 620);
    this.playTone(620, 0.18, 'sawtooth', 0.09, 0.18, 880);
  }

  public playCountdownTick(critical = false) {
    this.playTone(critical ? 980 : 720, 0.08, 'sine', critical ? 0.11 : 0.06, 0, critical ? 840 : 680);
  }

  public playGuardStep(proximityRatio: number) {
    const nowMs = performance.now();
    if (nowMs - this.lastStepAt < 460) return;
    this.lastStepAt = nowMs;
    const vol = Math.max(0.015, Math.min(0.09, proximityRatio * 0.09));
    this.playTone(110, 0.09, 'triangle', vol, 0, 52);
  }

  public playSuccess() {
    this.playTone(523.25, 0.12, 'triangle', 0.12, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.12, 0.09);
    this.playTone(783.99, 0.16, 'triangle', 0.12, 0.18);
    this.playTone(1046.5, 0.28, 'sine', 0.14, 0.27);
  }

  public playDoorOpen() {
    this.playTone(120, 0.55, 'sawtooth', 0.09, 0, 58);
    this.playTone(880, 0.1, 'sine', 0.09, 0.04);
    this.playTone(1174.66, 0.2, 'sine', 0.09, 0.14);
  }

  public playGameOver() {
    const notes = [330, 293.66, 246.94, 174.61];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === notes.length - 1 ? 0.65 : 0.22, 'sawtooth', 0.12, idx * 0.18);
    });
  }

  public playVictoryFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(
        n,
        idx === notes.length - 1 ? 0.55 : 0.15,
        'triangle',
        0.13,
        idx * 0.11
      );
    });
  }
}

export const soundEngine = new SoundEngine();

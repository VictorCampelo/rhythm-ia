class AudioFeedbackManager {
  private context: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private enabled: boolean = true;
  private volume: number = 0.3;

  constructor() {
    if (typeof window !== 'undefined') {
      this.initializeAudio();
    }
  }

  private async initializeAudio() {
    if (typeof window === 'undefined') return;

    try {
      this.context = new (window.AudioContext ||
        (window as any).webkitAudioContext)();
      this.gainNode = this.context.createGain();
      this.gainNode.connect(this.context.destination);
      this.gainNode.gain.value = this.volume;
    } catch (error) {
      console.warn('Audio context not supported:', error);
      this.enabled = false;
    }
  }

  private async resumeContext() {
    if (this.context && this.context.state === 'suspended') {
      await this.context.resume();
    }
  }

  private createClickSound() {
    if (!this.context || !this.gainNode || !this.enabled) return;

    const now = this.context.currentTime;

    // Som principal - click seco e curto estilo osu!
    const osc1 = this.context.createOscillator();
    const osc2 = this.context.createOscillator();
    const clickGain = this.context.createGain();
    const highpass = this.context.createBiquadFilter();

    // Highpass para deixar mais "clicky" e seco
    highpass.type = 'highpass';
    highpass.frequency.value = 800;
    highpass.Q.value = 1;

    osc1.connect(clickGain);
    osc2.connect(clickGain);
    clickGain.connect(highpass);
    highpass.connect(this.gainNode);

    // Oscilador principal - tom agudo curto
    osc1.type = 'square';
    osc1.frequency.setValueAtTime(1200, now);
    osc1.frequency.exponentialRampToValueAtTime(600, now + 0.02);

    // Oscilador secundário - adiciona "punch"
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(2400, now);
    osc2.frequency.exponentialRampToValueAtTime(800, now + 0.015);

    // Envelope muito curto e agressivo - estilo osu!
    clickGain.gain.setValueAtTime(0, now);
    clickGain.gain.linearRampToValueAtTime(0.8, now + 0.002); // Attack instantâneo
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035); // Decay rápido

    const duration = 0.04;
    osc1.start(now);
    osc1.stop(now + duration);
    osc2.start(now);
    osc2.stop(now + duration);
  }

  public async playClickSound() {
    if (typeof window === 'undefined') return;

    if (!this.context) {
      await this.initializeAudio();
    }

    await this.resumeContext();
    this.createClickSound();
  }

  public setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.gainNode) {
      this.gainNode.gain.value = this.volume;
    }
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  public getEnabled(): boolean {
    return this.enabled;
  }
}

export const audioFeedback = new AudioFeedbackManager();

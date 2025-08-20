class AudioFeedbackManager {
  private context: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private enabled: boolean = true;
  private volume: number = 0.25;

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

    const oscillator = this.context.createOscillator();
    const clickGain = this.context.createGain();

    oscillator.connect(clickGain);
    clickGain.connect(this.gainNode);

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(300, this.context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(
      50,
      this.context.currentTime + 0.15
    );

    clickGain.gain.setValueAtTime(0, this.context.currentTime);
    clickGain.gain.linearRampToValueAtTime(
      0.7,
      this.context.currentTime + 0.01
    );
    clickGain.gain.exponentialRampToValueAtTime(
      0.001,
      this.context.currentTime + 0.15
    );

    oscillator.start(this.context.currentTime);
    oscillator.stop(this.context.currentTime + 0.15);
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

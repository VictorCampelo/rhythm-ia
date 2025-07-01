class AudioFeedbackManager {
  private context: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private enabled: boolean = true;
  private volume: number = 0.2;

  constructor() {
    if (typeof window !== 'undefined') {
      this.initializeAudio();
    }
  }

  private async initializeAudio() {
    if (typeof window === 'undefined') return;

    try {
      this.context = new (window.AudioContext || (window as any).webkitAudioContext)();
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

    const kickOsc = this.context.createOscillator();
    const snareOsc = this.context.createOscillator();
    const noiseSource = this.context.createBufferSource();

    const kickGain = this.context.createGain();
    const snareGain = this.context.createGain();
    const noiseGain = this.context.createGain();

    const compressor = this.context.createDynamicsCompressor();
    const filter = this.context.createBiquadFilter();

    kickOsc.connect(kickGain);
    snareOsc.connect(snareGain);
    noiseSource.connect(noiseGain);

    kickGain.connect(compressor);
    snareGain.connect(compressor);
    noiseGain.connect(filter);
    filter.connect(compressor);
    compressor.connect(this.gainNode);

    const noiseBuffer = this.context.createBuffer(1, this.context.sampleRate * 0.1, this.context.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseData.length; i++) {
      noiseData[i] = (Math.random() * 2 - 1) * 0.3;
    }
    noiseSource.buffer = noiseBuffer;

    kickOsc.type = 'sine';
    kickOsc.frequency.setValueAtTime(80, this.context.currentTime);
    kickOsc.frequency.exponentialRampToValueAtTime(40, this.context.currentTime + 0.05);

    snareOsc.type = 'triangle';
    snareOsc.frequency.setValueAtTime(200, this.context.currentTime);

    filter.type = 'highpass';
    filter.frequency.setValueAtTime(2000, this.context.currentTime);
    filter.Q.setValueAtTime(1, this.context.currentTime);

    compressor.threshold.setValueAtTime(-20, this.context.currentTime);
    compressor.knee.setValueAtTime(5, this.context.currentTime);
    compressor.ratio.setValueAtTime(8, this.context.currentTime);
    compressor.attack.setValueAtTime(0.001, this.context.currentTime);
    compressor.release.setValueAtTime(0.05, this.context.currentTime);

    kickGain.gain.setValueAtTime(0, this.context.currentTime);
    kickGain.gain.linearRampToValueAtTime(0.8, this.context.currentTime + 0.001);
    kickGain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.08);

    snareGain.gain.setValueAtTime(0, this.context.currentTime);
    snareGain.gain.linearRampToValueAtTime(0.3, this.context.currentTime + 0.002);
    snareGain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.06);

    noiseGain.gain.setValueAtTime(0, this.context.currentTime);
    noiseGain.gain.linearRampToValueAtTime(0.4, this.context.currentTime + 0.001);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.04);

    kickOsc.start(this.context.currentTime);
    snareOsc.start(this.context.currentTime);
    noiseSource.start(this.context.currentTime);

    kickOsc.stop(this.context.currentTime + 0.08);
    snareOsc.stop(this.context.currentTime + 0.06);
    noiseSource.stop(this.context.currentTime + 0.04);
  }

  public async playClickSound(accuracy?: string) {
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

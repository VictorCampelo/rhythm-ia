import { ClickSoundSettings } from '../types/game-theme';

export type ClickSoundType =
  | 'default'
  | 'soft'
  | 'hard'
  | 'electronic'
  | 'drum'
  | 'theme';

class AudioFeedbackManager {
  private context: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private enabled: boolean = true;
  private volume: number = 0.3;
  private clickVolume: number = 0.8; // Separate click volume control
  private currentClickSound: ClickSoundType = 'theme'; // Default to theme-based sounds
  private static readonly CLICK_GAIN_MULTIPLIER = 1.6;
  private soundPresets: Record<ClickSoundType, ClickSoundSettings> = {
    theme: {
      primaryWaveform: 'square',
      primaryStartFreq: 1200,
      primaryEndFreq: 600,
      secondaryWaveform: 'triangle',
      secondaryStartFreq: 2400,
      secondaryEndFreq: 800,
      attackTime: 0.002,
      decayTime: 0.035,
      duration: 0.04,
      filterType: 'highpass',
      filterFrequency: 800,
      filterQ: 1,
    },
    soft: {
      primaryWaveform: 'sine',
      primaryStartFreq: 800,
      primaryEndFreq: 400,
      secondaryWaveform: 'triangle',
      secondaryStartFreq: 1600,
      secondaryEndFreq: 600,
      attackTime: 0.005,
      decayTime: 0.055,
      duration: 0.08,
      filterType: 'lowpass',
      filterFrequency: 1200,
      filterQ: 0.8,
    },
    hard: {
      primaryWaveform: 'square',
      primaryStartFreq: 1500,
      primaryEndFreq: 750,
      secondaryWaveform: 'sawtooth',
      secondaryStartFreq: 3000,
      secondaryEndFreq: 1500,
      attackTime: 0.001,
      decayTime: 0.025,
      duration: 0.035,
      filterType: 'highpass',
      filterFrequency: 1000,
      filterQ: 2,
    },
    electronic: {
      primaryWaveform: 'sawtooth',
      primaryStartFreq: 1000,
      primaryEndFreq: 500,
      secondaryWaveform: 'square',
      secondaryStartFreq: 2000,
      secondaryEndFreq: 1000,
      attackTime: 0.0015,
      decayTime: 0.03,
      duration: 0.045,
      filterType: 'bandpass',
      filterFrequency: 1500,
      filterQ: 2.5,
    },
    drum: {
      primaryWaveform: 'triangle',
      primaryStartFreq: 200,
      primaryEndFreq: 150,
      secondaryWaveform: 'sine',
      secondaryStartFreq: 400,
      secondaryEndFreq: 100,
      attackTime: 0.001,
      decayTime: 0.02,
      duration: 0.03,
      filterType: 'lowpass',
      filterFrequency: 800,
      filterQ: 1.5,
    },
    default: {
      primaryWaveform: 'square',
      primaryStartFreq: 1200,
      primaryEndFreq: 600,
      attackTime: 0.002,
      decayTime: 0.035,
      duration: 0.04,
    },
  };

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

      // No need to load sound samples anymore - using presets
      // Sound presets are ready to use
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

  private createClickSound(settings?: ClickSoundSettings) {
    if (!this.context || !this.gainNode || !this.enabled) return;

    const now = this.context.currentTime;

    // Use default settings if none provided (backwards compatibility)
    const soundSettings = settings || {
      primaryWaveform: 'square' as OscillatorType,
      primaryStartFreq: 1200,
      primaryEndFreq: 600,
      secondaryWaveform: 'triangle' as OscillatorType,
      secondaryStartFreq: 2400,
      secondaryEndFreq: 800,
      attackTime: 0.002,
      decayTime: 0.035,
      duration: 0.04,
      filterType: 'highpass' as BiquadFilterType,
      filterFrequency: 800,
      filterQ: 1,
    };

    // Primary oscillator
    const osc1 = this.context.createOscillator();
    const clickGain = this.context.createGain();

    // Secondary oscillator (if specified)
    const osc2 = soundSettings.secondaryWaveform
      ? this.context.createOscillator()
      : null;

    // Filter (if specified)
    let filter: BiquadFilterNode | null = null;
    if (soundSettings.filterType) {
      filter = this.context.createBiquadFilter();
      filter.type = soundSettings.filterType!;
      filter.frequency.value = soundSettings.filterFrequency || 800;
      filter.Q.value = soundSettings.filterQ || 1;
    }

    // Connect the audio graph
    osc1.connect(clickGain);
    if (osc2) osc2.connect(clickGain);

    // Apply click volume (separate from main volume)
    const clickVolumeNode = this.context.createGain();
    clickVolumeNode.gain.value = Math.min(
      3,
      this.clickVolume * AudioFeedbackManager.CLICK_GAIN_MULTIPLIER
    );
    clickGain.connect(clickVolumeNode);

    if (filter) {
      clickVolumeNode.connect(filter);
      filter.connect(this.gainNode);
    } else {
      clickVolumeNode.connect(this.gainNode);
    }

    // Configure primary oscillator
    osc1.type = soundSettings.primaryWaveform;
    osc1.frequency.setValueAtTime(soundSettings.primaryStartFreq, now);
    osc1.frequency.exponentialRampToValueAtTime(
      soundSettings.primaryEndFreq,
      now + soundSettings.duration
    );

    // Configure secondary oscillator (if present)
    if (
      osc2 &&
      soundSettings.secondaryStartFreq &&
      soundSettings.secondaryEndFreq
    ) {
      osc2.type = soundSettings.secondaryWaveform!;
      osc2.frequency.setValueAtTime(soundSettings.secondaryStartFreq, now);
      osc2.frequency.exponentialRampToValueAtTime(
        soundSettings.secondaryEndFreq,
        now + soundSettings.duration
      );
    }

    // Envelope - attack and decay
    clickGain.gain.setValueAtTime(0, now);
    clickGain.gain.linearRampToValueAtTime(0.8, now + soundSettings.attackTime);
    clickGain.gain.exponentialRampToValueAtTime(
      0.001,
      now + soundSettings.attackTime + soundSettings.decayTime
    );

    // Start and stop oscillators
    osc1.start(now);
    osc1.stop(now + soundSettings.duration);
    if (osc2) {
      osc2.start(now);
      osc2.stop(now + soundSettings.duration);
    }
  }

  public async playClickSound(settings?: ClickSoundSettings) {
    if (typeof window === 'undefined') return;

    if (!this.context) {
      await this.initializeAudio();
    }

    await this.resumeContext();

    // Get sound settings based on current sound type
    let soundSettings: ClickSoundSettings;

    if (this.currentClickSound === 'theme' && settings) {
      // Use theme-based synthesized sound
      soundSettings = settings;
    } else {
      // Use preset sound for the selected type
      soundSettings =
        this.soundPresets[this.currentClickSound] || this.soundPresets.default;
    }

    this.createClickSound(soundSettings);
  }

  public setClickVolume(volume: number) {
    this.clickVolume = Math.max(0, Math.min(1, volume));
  }

  public getClickVolume(): number {
    return this.clickVolume;
  }

  public setClickSoundType(soundType: ClickSoundType) {
    this.currentClickSound = soundType;
  }

  public getClickSoundType(): ClickSoundType {
    return this.currentClickSound;
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  public getEnabled(): boolean {
    return this.enabled;
  }
}

export const audioFeedback = new AudioFeedbackManager();

import { ClickSoundSettings, ClickSoundType } from '../types/game-theme';

export type { ClickSoundType };

class AudioFeedbackManager {
  private context: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private enabled: boolean = true;
  private volume: number = 0.5;
  private clickVolume: number = 0.8;
  private clickGainMultiplier: number = 1.6;
  private currentClickSound: ClickSoundType = 'theme';
  private static readonly MAX_CLICK_GAIN = 4.0;

  private soundPresets: Record<
    Exclude<import('../types/game-theme').ClickSoundType, 'theme'>,
    ClickSoundSettings
  > = {
    soft: {
      primaryWaveform: 'sine',
      primaryStartFreq: 440,
      primaryEndFreq: 110,
      secondaryWaveform: 'sine',
      secondaryStartFreq: 220,
      secondaryEndFreq: 55,
      attackTime: 0.002,
      decayTime: 0.12,
      duration: 0.15,
      filterType: 'lowpass',
      filterFrequency: 600,
      filterQ: 0.5,
    },
    hard: {
      primaryWaveform: 'square',
      primaryStartFreq: 1000,
      primaryEndFreq: 200,
      secondaryWaveform: 'sawtooth',
      secondaryStartFreq: 800,
      secondaryEndFreq: 100,
      attackTime: 0.001,
      decayTime: 0.06,
      duration: 0.08,
      filterType: 'highpass',
      filterFrequency: 1500,
      filterQ: 2.0,
      noiseAmount: 0.45,
    },
    electronic: {
      primaryWaveform: 'sawtooth',
      primaryStartFreq: 2400,
      primaryEndFreq: 300,
      secondaryWaveform: 'square',
      secondaryStartFreq: 1200,
      secondaryEndFreq: 150,
      attackTime: 0.001,
      decayTime: 0.08,
      duration: 0.1,
      filterType: 'bandpass',
      filterFrequency: 1800,
      filterQ: 4.5,
      noiseAmount: 0.15,
    },
    drum: {
      primaryWaveform: 'triangle',
      primaryStartFreq: 150,
      primaryEndFreq: 40,
      secondaryWaveform: 'sine',
      secondaryStartFreq: 100,
      secondaryEndFreq: 30,
      attackTime: 0.001,
      decayTime: 0.25,
      duration: 0.3,
      filterType: 'lowpass',
      filterFrequency: 300,
      filterQ: 1.8,
      noiseAmount: 0.65,
    },
    default: {
      primaryWaveform: 'square',
      primaryStartFreq: 1200,
      primaryEndFreq: 600,
      attackTime: 0.002,
      decayTime: 0.05,
      duration: 0.06,
    },
    wood: {
      primaryWaveform: 'triangle',
      primaryStartFreq: 1200,
      primaryEndFreq: 200,
      attackTime: 0.001,
      decayTime: 0.05,
      duration: 0.07,
      filterType: 'lowpass',
      filterFrequency: 1500,
      filterQ: 1,
      noiseAmount: 0.2,
    },
    glass: {
      primaryWaveform: 'sine',
      primaryStartFreq: 3000,
      primaryEndFreq: 800,
      secondaryWaveform: 'sine',
      secondaryStartFreq: 4500,
      secondaryEndFreq: 1200,
      attackTime: 0.001,
      decayTime: 0.08,
      duration: 0.1,
      filterType: 'highpass',
      filterFrequency: 2000,
      filterQ: 0.5,
    },
    metal: {
      primaryWaveform: 'sawtooth',
      primaryStartFreq: 2000,
      primaryEndFreq: 100,
      secondaryWaveform: 'square',
      secondaryStartFreq: 3500,
      secondaryEndFreq: 150,
      attackTime: 0.001,
      decayTime: 0.1,
      duration: 0.12,
      filterType: 'highpass',
      filterFrequency: 1000,
      filterQ: 5,
      noiseAmount: 0.3,
    },
    'sci-fi': {
      primaryWaveform: 'sawtooth',
      primaryStartFreq: 4000,
      primaryEndFreq: 200,
      attackTime: 0.002,
      decayTime: 0.15,
      duration: 0.2,
      filterType: 'bandpass',
      filterFrequency: 1500,
      filterQ: 10,
    },
    snare: {
      primaryWaveform: 'triangle',
      primaryStartFreq: 180,
      primaryEndFreq: 100,
      attackTime: 0.001,
      decayTime: 0.1,
      duration: 0.15,
      filterType: 'highpass',
      filterFrequency: 1000,
      filterQ: 0.5,
      noiseAmount: 0.8,
    },
    cowbell: {
      primaryWaveform: 'square',
      primaryStartFreq: 800,
      primaryEndFreq: 540,
      secondaryWaveform: 'square',
      secondaryStartFreq: 1200,
      secondaryEndFreq: 810,
      attackTime: 0.001,
      decayTime: 0.1,
      duration: 0.15,
      filterType: 'bandpass',
      filterFrequency: 1000,
      filterQ: 2,
    },
    laser: {
      primaryWaveform: 'sawtooth',
      primaryStartFreq: 5000,
      primaryEndFreq: 50,
      attackTime: 0.001,
      decayTime: 0.05,
      duration: 0.06,
    },
    bubble: {
      primaryWaveform: 'sine',
      primaryStartFreq: 400,
      primaryEndFreq: 1200,
      attackTime: 0.005,
      decayTime: 0.05,
      duration: 0.1,
      filterType: 'lowpass',
      filterFrequency: 1500,
      filterQ: 2,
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
      if (this.context && this.context.state !== 'closed') {
        await this.context.close();
      }

      this.context = new (window.AudioContext ||
        (window as any).webkitAudioContext)();

      // Create a master gain node that persists
      this.gainNode = this.context.createGain();
      this.gainNode.connect(this.context.destination);
      this.gainNode.gain.setValueAtTime(this.volume, this.context.currentTime);

      console.log(
        '[Audio] Context initialized successfully',
        this.context.state
      );
    } catch (error) {
      console.warn('Audio context not supported:', error);
      this.enabled = false;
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

    // Main gain node for the click to apply envelope
    const clickGain = this.context.createGain();

    // Primary oscillator
    const osc1 = this.context.createOscillator();
    osc1.connect(clickGain);

    // Secondary oscillator (if specified)
    const osc2 = soundSettings.secondaryWaveform
      ? this.context.createOscillator()
      : null;
    if (osc2) osc2.connect(clickGain);

    // Noise generator for more "impactful" sounds
    let noise: AudioBufferSourceNode | null = null;
    if (soundSettings.noiseAmount && soundSettings.noiseAmount > 0) {
      const bufferSize = this.context.sampleRate * soundSettings.duration;
      const buffer = this.context.createBuffer(
        1,
        bufferSize,
        this.context.sampleRate
      );
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      noise = this.context.createBufferSource();
      noise.buffer = buffer;

      const noiseGain = this.context.createGain();
      noiseGain.gain.setValueAtTime(soundSettings.noiseAmount, now);
      noiseGain.gain.exponentialRampToValueAtTime(
        0.01,
        now + soundSettings.duration
      );

      noise.connect(noiseGain);
      noiseGain.connect(clickGain);
    }

    // Filter (if specified)
    let filter: BiquadFilterNode | null = null;
    if (soundSettings.filterType) {
      filter = this.context.createBiquadFilter();
      filter.type = soundSettings.filterType!;
      filter.frequency.setValueAtTime(
        soundSettings.filterFrequency || 800,
        now
      );
      filter.Q.setValueAtTime(soundSettings.filterQ || 1, now);
    }

    // Apply click volume and master gain
    const clickVolumeNode = this.context.createGain();
    clickVolumeNode.gain.setValueAtTime(
      Math.min(
        AudioFeedbackManager.MAX_CLICK_GAIN,
        this.clickVolume * this.clickGainMultiplier
      ),
      now
    );

    clickGain.connect(clickVolumeNode);

    if (filter) {
      clickVolumeNode.connect(filter);
      filter.connect(this.gainNode!);
    } else {
      clickVolumeNode.connect(this.gainNode!);
    }

    // Ensure master gain is connected to destination
    if (this.context && this.gainNode) {
      this.gainNode.connect(this.context.destination);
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

    // Envelope - attack, sustain, and decay
    clickGain.gain.setValueAtTime(0, now);
    clickGain.gain.linearRampToValueAtTime(1.0, now + soundSettings.attackTime);

    // ADSR-like envelope with smooth transitions
    const sustainLevel = 0.4;
    const sustainTime = soundSettings.duration * 0.15;
    const decayTime = soundSettings.duration * 0.4;

    clickGain.gain.exponentialRampToValueAtTime(
      sustainLevel,
      now + soundSettings.attackTime + decayTime
    );
    clickGain.gain.setValueAtTime(
      sustainLevel,
      now + soundSettings.attackTime + decayTime + sustainTime
    );
    clickGain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + soundSettings.duration
    );

    // FM Synthesis for "Professional" metallic/complex textures
    let modulator: OscillatorNode | null = null;
    if (
      this.currentClickSound !== 'soft' &&
      this.currentClickSound !== 'drum'
    ) {
      modulator = this.context.createOscillator();
      const modGain = this.context.createGain();

      // Modulator frequency is usually a ratio of the carrier
      modulator.frequency.setValueAtTime(
        soundSettings.primaryStartFreq * 2.5,
        now
      );
      modulator.frequency.exponentialRampToValueAtTime(
        soundSettings.primaryEndFreq * 2.5,
        now + soundSettings.duration
      );

      // Modulation index (depth) - increase for more "bite"
      modGain.gain.setValueAtTime(soundSettings.primaryStartFreq * 1.5, now);
      modGain.gain.exponentialRampToValueAtTime(
        1,
        now + soundSettings.duration
      );

      modulator.connect(modGain);
      modGain.connect(osc1.frequency);
      if (osc2) modGain.connect(osc2.frequency);
    }

    // Apply resonance/reverb-like tail if it's a drum or soft sound
    if (soundSettings.duration > 0.1) {
      const reverbGain = this.context.createGain();
      const delay = this.context.createDelay();
      const feedback = this.context.createGain();

      delay.delayTime.setValueAtTime(0.015, now);
      feedback.gain.setValueAtTime(0.3, now);
      reverbGain.gain.setValueAtTime(0.15, now);
      reverbGain.gain.exponentialRampToValueAtTime(
        0.001,
        now + soundSettings.duration * 1.5
      );

      clickGain.connect(delay);
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(reverbGain);
      reverbGain.connect(this.gainNode!);
    }

    // Start and stop components
    osc1.start(now);
    osc1.stop(now + soundSettings.duration);
    if (modulator) {
      modulator.start(now);
      modulator.stop(now + soundSettings.duration);
    }
    if (osc2) {
      osc2.start(now);
      osc2.stop(now + soundSettings.duration);
    }
    if (noise) {
      noise.start(now);
      noise.stop(now + soundSettings.duration);
    }
  }

  public async playClickSound(settings?: ClickSoundSettings) {
    if (typeof window === 'undefined') return;

    if (!this.context || this.context.state === 'closed') {
      await this.initializeAudio();
    }

    if (this.context?.state === 'suspended') {
      await this.context.resume();
    }

    // Get sound settings based on current sound type
    let soundSettings: ClickSoundSettings;

    if (this.currentClickSound === 'theme' && settings) {
      // Use theme-based synthesized sound
      soundSettings = settings;
    } else {
      // Use preset sound for the selected type
      const presetType =
        this.currentClickSound === 'theme' ? 'default' : this.currentClickSound;
      soundSettings =
        this.soundPresets[presetType] || this.soundPresets.default;
    }

    this.createClickSound(soundSettings);
  }

  public setMasterVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.gainNode) {
      this.gainNode.gain.setValueAtTime(
        this.volume,
        this.context?.currentTime || 0
      );
    }
  }

  public getMasterVolume(): number {
    return this.volume;
  }

  public setClickGainMultiplier(multiplier: number) {
    this.clickGainMultiplier = Math.max(0, Math.min(5, multiplier));
  }

  public getClickGainMultiplier(): number {
    return this.clickGainMultiplier;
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

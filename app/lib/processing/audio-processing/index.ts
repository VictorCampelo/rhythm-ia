import {
  AudioStats,
  Difficulty,
  GenerationSettings,
  OnsetData,
} from '@/lib/types/game-canvas-types';
import { normalizeAudio } from './audio-normalizer';
import { computeDynamicSettings } from './dynamic-settings';
import { detectOnsets } from './onset-detector';
import { analyzeAudioStats } from './statistics';
import type { AudioStats } from './statistics';
import { refineTimingPrecision } from './timing-refinement';

export type {
  Difficulty,
  FrequencyAnalysis,
  NoteType,
  OnsetData,
} from '../../types/game-canvas-types';

const AUDIO_CONFIG = {
  MAX_FILE_SIZE_MB: 25,
  MAX_DURATION_SECONDS: 420,
  TARGET_SAMPLE_RATE: 44100,
  DECODE_TIMEOUT_MS: 10000,
  CHUNK_DURATION_SECONDS: 30,
  MIN_ONSET_INTERVAL: 0.1,
  CHUNK_YIELD_MS: 10,
  ALLOWED_MIME_TYPES: [
    'audio/mpeg',
    'audio/wav',
    'audio/ogg',
    'audio/mp4',
    'audio/webm',
  ],
  ALLOWED_EXTENSIONS: /\.(mp3|wav|ogg|m4a|webm)$/i,
} as const;

const PROGRESS = {
  VALIDATE: 5,
  READ_FILE: 10,
  DECODE_START: 20,
  DOWNSAMPLE: 35,
  DECODE_COMPLETE: 60,
  PROCESS_START: 70,
  CHUNK_BASE: 75,
  CHUNK_RANGE: 20,
  REFINE: 95,
  REFINE_COMPLETE: 98,
  COMPLETE: 100,
} as const;

type ProgressCallback = (progress: number) => void;

export default class CoreAudioProcessor {
  private audioContext: AudioContext | null = null;

  constructor() {
    this.initializeContext();
  }

  private initializeContext(): void {
    if (typeof window === 'undefined') return;

    this.audioContext = new (window.AudioContext ||
      (window as any).webkitAudioContext)();
  }

  private async ensureContextReady(): Promise<AudioContext> {
    if (!this.audioContext) {
      throw new Error(
        'Contexto de áudio não disponível. Tente recarregar a página.'
      );
    }

    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }

    return this.audioContext;
  }

  private validateFile(file: File): void {
    const maxBytes = AUDIO_CONFIG.MAX_FILE_SIZE_MB * 1024 * 1024;

    if (file.size > maxBytes) {
      throw new Error(
        `Arquivo muito grande. Máximo de ${AUDIO_CONFIG.MAX_FILE_SIZE_MB}MB.`
      );
    }

    const hasValidType = AUDIO_CONFIG.ALLOWED_MIME_TYPES.includes(
      file.type as any
    );
    const hasValidExtension = AUDIO_CONFIG.ALLOWED_EXTENSIONS.test(file.name);

    if (!hasValidType && !hasValidExtension) {
      throw new Error('Formato não suportado. Use MP3, WAV, OGG, M4A ou WebM.');
    }
  }

  private validateDuration(duration: number): void {
    if (duration > AUDIO_CONFIG.MAX_DURATION_SECONDS) {
      const maxMinutes = Math.floor(AUDIO_CONFIG.MAX_DURATION_SECONDS / 60);
      throw new Error(`Música muito longa. Máximo de ${maxMinutes} minutos.`);
    }
  }

  private async decodeWithTimeout(
    arrayBuffer: ArrayBuffer
  ): Promise<AudioBuffer> {
    const context = await this.ensureContextReady();

    return Promise.race([
      context.decodeAudioData(arrayBuffer.slice(0)),
      new Promise<never>((_, reject) =>
        setTimeout(
          () => reject(new Error('Timeout na decodificação')),
          AUDIO_CONFIG.DECODE_TIMEOUT_MS
        )
      ),
    ]);
  }

  private handleDecodeError(error: unknown): never {
    if (!(error instanceof Error)) {
      throw new Error('Erro na decodificação do áudio.');
    }

    if (
      error.message.includes('Unable to decode') ||
      error.message.includes('EncodingError')
    ) {
      throw new Error(
        'Formato de áudio não suportado. Tente converter para MP3 ou WAV.'
      );
    }

    if (error.message.includes('Timeout')) {
      throw new Error(
        'Arquivo muito complexo para decodificar. Tente um arquivo menor.'
      );
    }

    throw new Error('Erro na decodificação do áudio.');
  }

  private async decodeAudio(
    arrayBuffer: ArrayBuffer,
    onProgress?: ProgressCallback
  ): Promise<AudioBuffer> {
    try {
      const audioBuffer = await this.decodeWithTimeout(arrayBuffer);

      if (audioBuffer.sampleRate > AUDIO_CONFIG.TARGET_SAMPLE_RATE) {
        onProgress?.(PROGRESS.DOWNSAMPLE);
        return this.downsample(audioBuffer);
      }

      return audioBuffer;
    } catch (error) {
      this.handleDecodeError(error);
    }
  }

  private downsample(buffer: AudioBuffer): AudioBuffer {
    const ratio = buffer.sampleRate / AUDIO_CONFIG.TARGET_SAMPLE_RATE;

    if (ratio <= 1) return buffer;

    const newLength = Math.floor(buffer.length / ratio);
    const newBuffer = this.audioContext!.createBuffer(
      1,
      newLength,
      AUDIO_CONFIG.TARGET_SAMPLE_RATE
    );

    const sourceData = buffer.getChannelData(0);
    const targetData = newBuffer.getChannelData(0);

    for (let i = 0; i < newLength; i++) {
      targetData[i] = sourceData[Math.floor(i * ratio)];
    }

    return newBuffer;
  }

  private async processInChunks(
    audioData: Float32Array,
    sampleRate: number,
    difficulty: Difficulty,
    settings?: GenerationSettings,
    onProgress?: ProgressCallback,
    globalStats?: AudioStats
  ): Promise<OnsetData[]> {
    const chunkSamples = AUDIO_CONFIG.CHUNK_DURATION_SECONDS * sampleRate;
    const totalChunks = Math.ceil(audioData.length / chunkSamples);
    const allOnsets: OnsetData[] = [];

    for (let i = 0; i < totalChunks; i++) {
      const chunkOnsets = this.processChunk(
        audioData,
        sampleRate,
        difficulty,
        i,
        chunkSamples,
        settings,
        globalStats
      );
      allOnsets.push(...chunkOnsets);

      this.reportChunkProgress(i, totalChunks, onProgress);

      if (i < totalChunks - 1) {
        await this.yieldToMainThread();
      }
    }

    return this.mergeOnsets(allOnsets.sort((a, b) => a.time - b.time));
  }

  private processChunk(
    audioData: Float32Array,
    sampleRate: number,
    difficulty: Difficulty,
    chunkIndex: number,
    chunkSamples: number,
    settings?: GenerationSettings,
    globalStats?: AudioStats
  ): OnsetData[] {
    const start = chunkIndex * chunkSamples;
    const end = Math.min(start + chunkSamples, audioData.length);
    const chunk = audioData.slice(start, end);
    const timeOffset = start / sampleRate;

    return detectOnsets(
      chunk,
      sampleRate,
      difficulty,
      settings,
      globalStats
    ).map(onset => ({
      ...onset,
      time: onset.time + timeOffset,
    }));
  }

  private reportChunkProgress(
    currentChunk: number,
    totalChunks: number,
    onProgress?: ProgressCallback
  ): void {
    const progress = Math.round(
      PROGRESS.CHUNK_BASE + (currentChunk / totalChunks) * PROGRESS.CHUNK_RANGE
    );
    onProgress?.(progress);
  }

  private yieldToMainThread(): Promise<void> {
    return new Promise(resolve =>
      setTimeout(resolve, AUDIO_CONFIG.CHUNK_YIELD_MS)
    );
  }

  private mergeOnsets(onsets: OnsetData[]): OnsetData[] {
    if (onsets.length <= 1) return onsets;

    return onsets.reduce<OnsetData[]>((merged, current) => {
      const last = merged[merged.length - 1];

      if (
        !last ||
        current.time - last.time >= AUDIO_CONFIG.MIN_ONSET_INTERVAL
      ) {
        merged.push(current);
      } else if (current.strength > last.strength) {
        merged[merged.length - 1] = current;
      }

      return merged;
    }, []);
  }

  private async detectOnsets(
    audioData: Float32Array,
    sampleRate: number,
    duration: number,
    difficulty: Difficulty,
    settings?: GenerationSettings,
    onProgress?: ProgressCallback,
    precomputedStats?: AudioStats
  ): Promise<OnsetData[]> {
    const useChunkedProcessing = duration > 60;

    if (useChunkedProcessing) {
      return this.processInChunks(
        audioData,
        sampleRate,
        difficulty,
        settings,
        onProgress,
        precomputedStats
      );
    }

    const onsets = detectOnsets(
      audioData,
      sampleRate,
      difficulty,
      settings,
      precomputedStats
    );

    onProgress?.(PROGRESS.REFINE);

    const refined = refineTimingPrecision(onsets, audioData, sampleRate);
    onProgress?.(PROGRESS.REFINE_COMPLETE);

    return refined;
  }

  async processAudio(
    file: File,
    onProgress?: ProgressCallback,
    difficulty: Difficulty = 'medium',
    settings?: GenerationSettings
  ): Promise<{ onsets: OnsetData[]; stats: AudioStats }> {
    await this.ensureContextReady();

    onProgress?.(PROGRESS.VALIDATE);
    this.validateFile(file);

    onProgress?.(PROGRESS.READ_FILE);
    const arrayBuffer = await file.arrayBuffer();

    onProgress?.(PROGRESS.DECODE_START);
    const audioBuffer = await this.decodeAudio(arrayBuffer, onProgress);

    onProgress?.(PROGRESS.DECODE_COMPLETE);
    this.validateDuration(audioBuffer.duration);

    const audioData = audioBuffer.getChannelData(0);
    const sampleRate = audioBuffer.sampleRate;
    const duration = audioBuffer.duration;

    onProgress?.(PROGRESS.PROCESS_START);
    normalizeAudio(audioData, { targetPeak: 0.95, inPlace: true });
    const stats = analyzeAudioStats(audioData, sampleRate, settings);
    const dynamicSettings = computeDynamicSettings(
      stats,
      duration,
      difficulty,
      settings ?? undefined
    );
    const mergedSettings: GenerationSettings | undefined = settings
      ? { ...settings, ...dynamicSettings }
      : (dynamicSettings as GenerationSettings);

    let onsets = await this.detectOnsets(
      audioData,
      sampleRate,
      duration,
      difficulty,
      mergedSettings,
      onProgress,
      stats
    );

    if (onsets.length === 0) {
      const fallbackSettings = {
        ...mergedSettings,
        onsetSensitivity: (mergedSettings?.onsetSensitivity ?? 1.0) * 2.5,
        bassThreshold: 0.1,
        midThreshold: 0.1,
        trebleThreshold: 0.1,
      } as GenerationSettings;

      onsets = await this.detectOnsets(
        audioData,
        sampleRate,
        duration,
        difficulty,
        fallbackSettings,
        onProgress,
        stats
      );
    }

    if (onsets.length === 0) {
      throw new Error(
        'Nenhum onset detectado. Tente um arquivo com mais ritmo definido.'
      );
    }

    onProgress?.(PROGRESS.COMPLETE);
    return { onsets, stats };
  }

  dispose(): void {
    if (this.audioContext?.state !== 'closed') {
      this.audioContext?.close().catch(console.error);
    }
    this.audioContext = null;
  }
}

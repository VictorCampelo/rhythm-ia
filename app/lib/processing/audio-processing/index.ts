import type { OnsetData } from '../../types/game-canvas-types';
import { detectOnsets } from './onset-detector';
import { Difficulty } from '@/lib/types/game-canvas-types';

export type {
  FrequencyAnalysis,
  NoteType,
  OnsetData,
  Difficulty,
} from '../../types/game-canvas-types';

export default class CoreAudioProcessor {
  private audioContext: AudioContext | null = null;
  private offlineContext: OfflineAudioContext | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.audioContext = new (window.AudioContext ||
        (window as any).webkitAudioContext)();
    }
  }

  private async resumeAudioContext(): Promise<void> {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
  }

  private async createOptimalOfflineContext(
    sampleRate: number,
    duration: number
  ): Promise<OfflineAudioContext> {
    const optimalSampleRate = Math.min(sampleRate, 44100);
    const channels = 1;
    const length = Math.ceil(duration * optimalSampleRate);

    return new OfflineAudioContext(channels, length, optimalSampleRate);
  }

  private async decodeAudioDataFast(
    arrayBuffer: ArrayBuffer,
    onProgress?: (p: number) => void
  ): Promise<AudioBuffer> {
    if (!this.audioContext) {
      throw new Error('AudioContext not available');
    }

    await this.resumeAudioContext();

    const startTime = performance.now();

    try {
      const audioBuffer = await Promise.race([
        this.audioContext.decodeAudioData(arrayBuffer.slice(0)),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Timeout na decodificação')), 10000)
        ),
      ]);

      const decodeTime = performance.now() - startTime;
      console.log(`Decode time: ${decodeTime.toFixed(2)}ms`);

      if (audioBuffer.sampleRate > 48000) {
        onProgress?.(35);
        return await this.downsampleAudio(audioBuffer);
      }

      return audioBuffer;
    } catch (error) {
      if (error instanceof Error) {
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
      }
      throw new Error('Erro na decodificação do áudio.');
    }
  }

  private async downsampleAudio(
    audioBuffer: AudioBuffer
  ): Promise<AudioBuffer> {
    const targetSampleRate = 44100;
    const ratio = audioBuffer.sampleRate / targetSampleRate;

    if (ratio <= 1) return audioBuffer;

    const newLength = Math.floor(audioBuffer.length / ratio);
    const newBuffer = this.audioContext!.createBuffer(
      1,
      newLength,
      targetSampleRate
    );
    const oldData = audioBuffer.getChannelData(0);
    const newData = newBuffer.getChannelData(0);

    for (let i = 0; i < newLength; i++) {
      const oldIndex = Math.floor(i * ratio);
      newData[i] = oldData[oldIndex];
    }

    return newBuffer;
  }

  private validateAudioFile(file: File): void {
    if (file.size > 25 * 1024 * 1024) {
      throw new Error('Arquivo muito grande. Máximo de 25MB.');
    }

    const allowedTypes = [
      'audio/mpeg',
      'audio/wav',
      'audio/ogg',
      'audio/mp4',
      'audio/webm',
    ];
    const hasValidType = allowedTypes.includes(file.type);
    const hasValidExtension = /\.(mp3|wav|ogg|m4a|webm)$/i.test(file.name);

    if (!hasValidType && !hasValidExtension) {
      throw new Error('Formato não suportado. Use MP3, WAV, OGG, M4A ou WebM.');
    }
  }

  private async processAudioInChunks(
    audioData: Float32Array,
    sampleRate: number,
    onProgress?: (p: number) => void,
    difficulty: Difficulty = 'medium'
  ): Promise<OnsetData[]> {
    const chunkSize = 30 * sampleRate;
    const chunks: OnsetData[][] = [];
    const totalChunks = Math.ceil(audioData.length / chunkSize);

    for (let i = 0; i < totalChunks; i++) {
      const start = i * chunkSize;
      const end = Math.min(start + chunkSize, audioData.length);
      const chunk = audioData.slice(start, end);

      const chunkOnsets = detectOnsets(chunk, sampleRate, difficulty);

      const timeOffset = start / sampleRate;
      const adjustedOnsets = chunkOnsets.map(onset => ({
        ...onset,
        time: onset.time + timeOffset,
      }));

      chunks.push(adjustedOnsets);

      const progress = Math.round(75 + (i / totalChunks) * 20);
      onProgress?.(progress);

      if (i < totalChunks - 1) {
        await new Promise(resolve => setTimeout(resolve, 10));
      }
    }

    const allOnsets = chunks.flat().sort((a, b) => a.time - b.time);
    return this.mergeOverlappingOnsets(allOnsets);
  }

  private mergeOverlappingOnsets(onsets: OnsetData[]): OnsetData[] {
    if (onsets.length <= 1) return onsets;

    const merged: OnsetData[] = [];
    const minInterval = 0.1;

    for (let i = 0; i < onsets.length; i++) {
      const current = onsets[i];

      if (
        merged.length === 0 ||
        current.time - merged[merged.length - 1].time >= minInterval
      ) {
        merged.push(current);
      } else {
        const last = merged[merged.length - 1];
        if (current.strength > last.strength) {
          merged[merged.length - 1] = current;
        }
      }
    }

    return merged;
  }

  async processAudio(
    file: File,
    onProgress?: (p: number) => void,
    difficulty: Difficulty = 'medium'
  ): Promise<OnsetData[]> {
    if (!this.audioContext) {
      throw new Error(
        'Contexto de áudio não disponível. Tente recarregar a página.'
      );
    }

    try {
      onProgress?.(5);
      this.validateAudioFile(file);

      onProgress?.(10);
      const arrayBuffer = await file.arrayBuffer();

      onProgress?.(20);
      const audioBuffer = await this.decodeAudioDataFast(
        arrayBuffer,
        onProgress
      );

      onProgress?.(60);

      if (audioBuffer.duration > 420) {
        throw new Error('Música muito longa. Máximo de 7 minutos.');
      }

      const audioData = audioBuffer.getChannelData(0);
      const sampleRate = audioBuffer.sampleRate;

      onProgress?.(70);

      let onsets: OnsetData[];
      if (audioBuffer.duration > 60) {
        onsets = await this.processAudioInChunks(
          audioData,
          sampleRate,
          onProgress,
          difficulty
        );
      } else {
        onsets = detectOnsets(audioData, sampleRate, difficulty);
        onProgress?.(95);
      }

      if (onsets.length === 0) {
        throw new Error(
          'Nenhum onset detectado. Tente um arquivo com mais ritmo definido.'
        );
      }

      onProgress?.(100);
      return onsets;
    } catch (error) {
      console.error('Erro no processamento de áudio:', error);

      if (error instanceof Error) {
        throw error;
      }

      throw new Error('Erro desconhecido durante o processamento do áudio.');
    }
  }

  dispose() {
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close().catch(console.error);
      this.audioContext = null;
    }
    if (this.offlineContext) {
      this.offlineContext = null;
    }
  }
}

import type { OnsetData } from '../shared/types';
import { detectOnsets } from './onset-detector-new';

export type { FrequencyAnalysis, NoteType, OnsetData } from '../shared/types';

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export default class CoreAudioProcessor {
  private audioContext: AudioContext | null = null;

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

  private async decodeAudioData(
    arrayBuffer: ArrayBuffer
  ): Promise<AudioBuffer> {
    if (!this.audioContext) {
      throw new Error('AudioContext not available');
    }

    await this.resumeAudioContext();

    try {
      return await this.audioContext.decodeAudioData(arrayBuffer);
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.includes('Unable to decode audio data')
      ) {
        throw new Error(
          'Formato de áudio não suportado. Tente converter para MP3 ou WAV.'
        );
      }
      throw error;
    }
  }

  async processAudio(
    file: File,
    onProgress?: (p: number) => void
  ): Promise<OnsetData[]> {
    if (!this.audioContext) {
      throw new Error(
        'Contexto de áudio não disponível. Tente recarregar a página.'
      );
    }

    try {
      onProgress?.(5);

      if (file.size > 50 * 1024 * 1024) {
        throw new Error('Arquivo muito grande. Máximo de 50MB.');
      }

      const allowedTypes = [
        'audio/mpeg',
        'audio/wav',
        'audio/ogg',
        'audio/mp4',
        'audio/webm',
      ];
      if (
        !allowedTypes.includes(file.type) &&
        !file.name.match(/\.(mp3|wav|ogg|m4a|webm)$/i)
      ) {
        throw new Error(
          'Formato não suportado. Use MP3, WAV, OGG, M4A ou WebM.'
        );
      }

      onProgress?.(15);

      const arrayBuffer = await file.arrayBuffer();
      onProgress?.(35);

      const audioBuffer = await this.decodeAudioData(arrayBuffer);
      onProgress?.(55);

      if (audioBuffer.duration > 600) {
        throw new Error('Música muito longa. Máximo de 10 minutos.');
      }

      const audioData = audioBuffer.getChannelData(0);
      const sampleRate = audioBuffer.sampleRate;

      onProgress?.(75);

      const onsets = detectOnsets(audioData, sampleRate);

      onProgress?.(90);

      if (onsets.length === 0) {
        throw new Error(
          'Nenhum onset detectado. Tente um arquivo com mais ritmo definido.'
        );
      }

      await sleep(300);
      onProgress?.(100);

      return onsets;
    } catch (error) {
      console.error('Erro no processamento de áudio:', error);

      if (error instanceof Error) {
        if (error.message.includes('decodeAudioData')) {
          throw new Error(
            'Não foi possível decodificar o arquivo de áudio. Verifique se o arquivo não está corrompido.'
          );
        }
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
  }
}

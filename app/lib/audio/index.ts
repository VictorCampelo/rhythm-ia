import type { OnsetData } from "../shared/types";
import { detectOnsets } from "./onset-detector-new";

export type { FrequencyAnalysis, NoteType, OnsetData } from "../shared/types";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default class CoreAudioProcessor {
  private audioContext: AudioContext | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  async processAudio(
    file: File,
    onProgress?: (p: number) => void
  ): Promise<OnsetData[]> {
    if (!this.audioContext) {
      throw new Error("AudioContext not available");
    }

    onProgress?.(10);

    const arrayBuffer = await file.arrayBuffer();
    onProgress?.(30);

    const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
    onProgress?.(50);

    const audioData = audioBuffer.getChannelData(0);
    const sampleRate = audioBuffer.sampleRate;
    onProgress?.(70);

    const onsets = detectOnsets(audioData, sampleRate);
    onProgress?.(95);

    await sleep(500);
    onProgress?.(100);

    return onsets;
  }

  dispose() {
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close();
    }
  }
}

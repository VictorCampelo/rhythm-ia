import type { OnsetData } from "../shared/types";
import { detectOnsets } from "./onset-detector-new";

export type { FrequencyAnalysis, NoteType, OnsetData } from "../shared/types";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default class CoreAudioProcessor {
  private ctx: AudioContext | null = null;

  constructor() {
    this.ctx = new ((window as any).AudioContext ||
      (window as any).webkitAudioContext)();
  }

  async processAudio(
    file: File,
    onProgress?: (p: number) => void
  ): Promise<OnsetData[]> {
    if (!this.ctx) {
      throw new Error("AudioContext not initialized.");
    }

    onProgress?.(10);
    const buffer = await file.arrayBuffer();
    await delay(2000);

    onProgress?.(30);
    const audioBuffer = await this.ctx!.decodeAudioData(buffer);

    await delay(2000);
    onProgress?.(60);
    const data = audioBuffer.getChannelData(0);
    const onsets = detectOnsets(data, audioBuffer.sampleRate);

    await delay(2000);

    onProgress?.(100);
    return onsets;
  }
  dispose() {
    this.ctx?.close();
    this.ctx = null;
  }
}

import { detectOnsets } from "./onset-detector";
import type { OnsetData, FrequencyAnalysis, NoteType } from "../shared/types";

export type {OnsetData,FrequencyAnalysis,NoteType} from '../shared/types'

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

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

    onProgress?.(30);
    const audioBuffer = await this.ctx!.decodeAudioData(buffer);

    onProgress?.(60);
    const data = audioBuffer.getChannelData(0);
    const onsets = detectOnsets(data, audioBuffer.sampleRate);

    onProgress?.(100);
    return onsets;
  }
  dispose() {
    this.ctx?.close();
    this.ctx = null;
  }
}

import { detectOnsets } from "./onset-detector";
import type { OnsetData, FrequencyAnalysis, NoteType } from "../shared/types";

export type {OnsetData,FrequencyAnalysis,NoteType} from '../shared/types'

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export default class CoreAudioProcessor {
  private ctx: AudioContext | null = null;
  async processAudio(
    file: File,
    onProgress?: (p: number) => void
  ): Promise<OnsetData[]> {
    onProgress?.(10);
    await delay(2000);
    this.ctx = new ((window as any).AudioContext ||
      (window as any).webkitAudioContext)();
    onProgress?.(20);
    await delay(2000);
    const buffer = await file.arrayBuffer();
    onProgress?.(40);
    await delay(2000);
    const audioBuffer = await this.ctx!.decodeAudioData(buffer);
    onProgress?.(60);
    await delay(2000);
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

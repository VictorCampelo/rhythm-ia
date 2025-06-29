import { detectOnsets } from "./onset-detector";
import type { OnsetData, FrequencyAnalysis, NoteType } from "../shared/types";

export type {OnsetData,FrequencyAnalysis,NoteType} from '../shared/types'

export default class CoreAudioProcessor {
  private ctx: AudioContext | null = null;
  async processAudio(
    file: File,
    onProgress?: (p: number) => void
  ): Promise<OnsetData[]> {
    onProgress?.(10);
    this.ctx = new ((window as any).AudioContext ||
      (window as any).webkitAudioContext)();
    onProgress?.(20);
    const buffer = await file.arrayBuffer();
    onProgress?.(40);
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

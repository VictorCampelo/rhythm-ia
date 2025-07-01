import type { OnsetData } from "../shared/types";

export type { FrequencyAnalysis, NoteType, OnsetData } from "../shared/types";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default class CoreAudioProcessor {
  constructor() {
    // No-op
  }

  async processAudio(
    file: File,
    onProgress?: (p: number) => void
  ): Promise<OnsetData[]> {
    onProgress?.(10);
    const formData = new FormData();
    formData.append("file", file);

    onProgress?.(30);

    const response = await fetch("/api/process-audio", {
      method: "POST",
      body: formData,
    });

    onProgress?.(80);
    await sleep(2000);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.details || "Failed to process audio");
    }

    const onsets = await response.json();
    onProgress?.(95);
    await sleep(1000);
    onProgress?.(100);
    return onsets;
  }
  dispose() {
    // No-op
  }
}

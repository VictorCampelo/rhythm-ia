export interface FrequencyAnalysis {
  bass: number;
  mid: number;
  treble: number;
  energy: number;
}

export interface OnsetData {
  time: number;
  frequency: FrequencyAnalysis;
  strength: number;
  type: "bass" | "mid" | "treble" | "full";
  patternId?: string;
  patternIndex?: number;
}

export class AudioProcessor {
  private audioContext: AudioContext | null = null;

  async processAudio(
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<OnsetData[]> {
    try {
      onProgress?.(10);

      this.audioContext = new (window.AudioContext ||
        (window as any).webkitAudioContext)();
      onProgress?.(20);

      const arrayBuffer = await file.arrayBuffer();
      onProgress?.(40);

      const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
      onProgress?.(60);

      const audioData = audioBuffer.getChannelData(0);
      const sampleRate = audioBuffer.sampleRate;

      onProgress?.(70);
      const onsets = this.detectOnsetsImproved(
        audioData,
        sampleRate,
        onProgress
      );
      const patternedOnsets = this.analyzeAndTagPatterns(onsets);

      onProgress?.(100);
      return patternedOnsets;
    } catch (err) {
      console.error("Error processing audio:", err);
      throw err;
    }
  }

  private analyzeAndTagPatterns(onsets: OnsetData[]): OnsetData[] {
    const minPatternLength = 3;
    const maxPatternLength = 5;
    const timeTolerance = 0.05;

    const patterns = new Map<string, number[][]>();

    for (
      let i = 0;
      i <= onsets.length - minPatternLength;
      i++
    ) {
      for (
        let len = minPatternLength;
        len <= maxPatternLength && i + len <= onsets.length;
        len++
      ) {
        const sequence = onsets.slice(i, i + len);
        const indices = Array.from({ length: len }, (_, k) => i + k);

        let fingerprint = sequence[0].type;
        for (let j = 1; j < sequence.length; j++) {
          const delta = sequence[j].time - sequence[j - 1].time;
          const roundedDelta = Math.round(delta / timeTolerance) * timeTolerance;
          fingerprint += `-${roundedDelta.toFixed(2)}-${sequence[j].type}`;
        }

        if (!patterns.has(fingerprint)) {
          patterns.set(fingerprint, []);
        }
        patterns.get(fingerprint)?.push(indices);
      }
    }

    let patternCounter = 0;
    const taggedIndices = new Set<number>();

    patterns.forEach((occurrences) => {
      if (occurrences.length > 1) {
        const patternId = `pattern-${patternCounter++}`;
        occurrences.forEach((indices) => {
          indices.forEach((onsetIndex, patternIndex) => {
            if (!taggedIndices.has(onsetIndex)) {
              const onset = onsets[onsetIndex];
              if (onset) {
                onset.patternId = patternId;
                onset.patternIndex = patternIndex;
                taggedIndices.add(onsetIndex);
              }
            }
          });
        });
      }
    });

    console.log(`Found and tagged ${patternCounter} unique repeating patterns.`);
    return onsets;
  }

  private detectOnsetsImproved(
    audio: Float32Array,
    sr: number,
    onProgress?: (p: number) => void
  ): OnsetData[] {
    const frameSize = 1024;
    const hopSize = 256;
    const onsets: OnsetData[] = [];
    const minInterval = 0.25;

    const energyHistory: number[] = [];
    const windowSize = 6;

    for (let i = 0; i + frameSize <= audio.length; i += hopSize) {
      const frame = audio.subarray(i, i + frameSize);

      let rms = 0;
      for (let j = 0; j < frameSize; j++) {
        rms += frame[j] * frame[j];
      }
      rms = Math.sqrt(rms / frameSize);

      const bassEnergy = this.calculateBandEnergy(
        frame,
        0,
        Math.floor(frameSize * 0.1)
      );
      const midEnergy = this.calculateBandEnergy(
        frame,
        Math.floor(frameSize * 0.1),
        Math.floor(frameSize * 0.4)
      );
      const trebleEnergy = this.calculateBandEnergy(
        frame,
        Math.floor(frameSize * 0.4),
        Math.floor(frameSize * 0.8)
      );

      const totalEnergy = bassEnergy + midEnergy + trebleEnergy;

      let bassRatio = 0,
        midRatio = 0,
        trebleRatio = 0;
      if (totalEnergy > 0) {
        bassRatio = bassEnergy / totalEnergy;
        midRatio = midEnergy / totalEnergy;
        trebleRatio = trebleEnergy / totalEnergy;
      }

      const time = (i + frameSize / 2) / sr;

      energyHistory.push(rms);
      if (energyHistory.length > windowSize) {
        energyHistory.shift();
      }

      if (energyHistory.length === windowSize) {
        const avgPastEnergy =
          energyHistory.slice(0, -1).reduce((a, b) => a + b, 0) /
          (windowSize - 1);
        const currentEnergy = energyHistory[energyHistory.length - 1];

        let threshold = Math.max(0.012, avgPastEnergy * 1.25);

        // Bass boost: se os graves forem dominantes, aumenta a sensibilidade
        if (bassRatio > 0.4) {
          threshold *= 0.85; // Diminui o limiar em 15%
        }

        if (currentEnergy > threshold && currentEnergy > 0.018) {
          let type: OnsetData["type"] = "full";
          // Prioriza a detecção de graves
          if (bassRatio > 0.38 && bassEnergy > midEnergy) {
            type = "bass";
          } else if (trebleRatio > 0.4) {
            type = "treble";
          } else if (midRatio > 0.45) {
            type = "mid";
          }

          // Permite notas de baixo mais rápidas (ex: batidas de bateria)
          const baseMinInterval = 0.25;
          const minInterval =
            type === "bass" && bassRatio > 0.5
              ? baseMinInterval * 0.7
              : baseMinInterval;

          if (
            !onsets.length ||
            time - onsets[onsets.length - 1].time >= minInterval
          ) {
            onsets.push({
              time,
              frequency: {
                bass: bassRatio,
                mid: midRatio,
                treble: trebleRatio,
                energy: currentEnergy,
              },
              strength: currentEnergy,
              type,
            });
          }
        }
      }

      if (onProgress && i % (hopSize * 50) === 0) {
        onProgress(70 + (i / audio.length) * 25);
      }
    }

    const duration = audio.length / sr;
    const avgIntensity =
      onsets.length > 0
        ? onsets.reduce((sum, onset) => sum + onset.strength, 0) / onsets.length
        : 0.3;

    let targetNotesPerSecond = 2.5;
    if (avgIntensity > 0.6) {
      targetNotesPerSecond = 4.5;
    } else if (avgIntensity > 0.4) {
      targetNotesPerSecond = 3.5;
    } else if (avgIntensity < 0.3) {
      targetNotesPerSecond = 2.8;
    }

    const targetTotalNotes = Math.floor(duration * targetNotesPerSecond);
    const currentNotes = onsets.length;

    if (currentNotes < targetTotalNotes) {
      const additionalNotes = this.generateAdditionalNotes(
        onsets,
        duration,
        targetTotalNotes - currentNotes,
        avgIntensity
      );
      onsets.push(...additionalNotes);
      onsets.sort((a, b) => a.time - b.time);
    }

    console.log(
      `Generated ${onsets.length} notes (${(onsets.length / duration).toFixed(
        1
      )} notes/sec avg)`
    );

    return onsets;
  }

  private calculateBandEnergy(
    frame: Float32Array,
    startIdx: number,
    endIdx: number
  ): number {
    let energy = 0;
    for (let i = startIdx; i < Math.min(endIdx, frame.length); i++) {
      energy += frame[i] * frame[i];
    }
    return energy / (endIdx - startIdx);
  }

  private generateAdditionalNotes(
    existingOnsets: OnsetData[],
    duration: number,
    count: number,
    avgIntensity: number = 0.3
  ): OnsetData[] {
    const additionalNotes: OnsetData[] = [];
    const noteTypes: ("bass" | "mid" | "treble" | "full")[] = [
      "bass",
      "mid",
      "treble",
      "full",
    ];
    const minGap = 0.25;

    for (let i = 0; i < count; i++) {
      let time: number;
      let attempts = 0;
      const maxAttempts = 100;

      do {
        time = Math.random() * duration;
        attempts++;
      } while (
        attempts < maxAttempts &&
        existingOnsets.some((onset) => Math.abs(onset.time - time) < minGap)
      );

      if (attempts < maxAttempts) {
        const type = noteTypes[Math.floor(Math.random() * noteTypes.length)];

        const baseIntensity = Math.min(0.8, avgIntensity + 0.1);
        const intensityVariation = baseIntensity + Math.sin(time * 0.5) * 0.2;

        additionalNotes.push({
          time,
          frequency: {
            bass: type === "bass" ? 0.5 + intensityVariation : 0.2,
            mid: type === "mid" ? 0.5 + intensityVariation : 0.25,
            treble: type === "treble" ? 0.5 + intensityVariation : 0.2,
            energy: baseIntensity + intensityVariation * 0.5,
          },
          strength: baseIntensity + intensityVariation * 0.3,
          type,
        });
      }
    }

    return additionalNotes;
  }

  dispose() {
    this.audioContext?.close();
    this.audioContext = null;
  }
}

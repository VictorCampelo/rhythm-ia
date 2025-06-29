import FFT from 'fft.js';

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
    const frameSize = 2048; // Increased for better frequency resolution
    const hopSize = 512;   // Standard hop size
    const onsets: OnsetData[] = [];

    // 1. Calculate spectral flux for the entire audio signal
    const spectralFlux = this.calculateSpectralFlux(audio, frameSize, hopSize);

    // 2. Use adaptive thresholding to find significant peaks in the spectral flux
    const thresholdWindow = Math.floor(sr / hopSize / 4); // ~1/4 second window for thresholding
    const threshold = this.calculateAdaptiveThreshold(spectralFlux, thresholdWindow);
    const peaks = this.findPeaks(spectralFlux, threshold);

    // 3. Process each detected peak to create an onset point
    for (const peak of peaks) {
        const time = (peak.index * hopSize + frameSize / 2) / sr;
        const frameStart = peak.index * hopSize;
        if (frameStart + frameSize > audio.length) continue;

        const frame = audio.subarray(frameStart, frameStart + frameSize);

        // 4. Analyze frequency bands to classify the note type
        const { bassRatio, midRatio, trebleRatio, totalEnergy } = this.analyzeFrequencyBands(frame, sr);

        let type: OnsetData['type'] = "full";
        if (bassRatio > 0.4 && totalEnergy > 0.01) {
            type = "bass";
        } else if (trebleRatio > 0.35) {
            type = "treble";
        } else if (midRatio > 0.4) {
            type = "mid";
        }

        // 5. Ensure a minimum time interval between onsets to avoid clustering
        const minInterval = (type === "bass" && bassRatio > 0.5) ? 0.12 : 0.20;

        if (!onsets.length || time - onsets[onsets.length - 1].time >= minInterval) {
            onsets.push({
                time,
                frequency: { bass: bassRatio, mid: midRatio, treble: trebleRatio, energy: totalEnergy },
                strength: Math.min(1.0, peak.value * 2.5), // Amplify and cap strength from spectral flux peak
                type,
            });
        }

        if (onProgress && peak.index % 50 === 0) {
            onProgress(70 + (peak.index / spectralFlux.length) * 25);
        }
    }

    return onsets;
  }

  private calculateSpectralFlux(audio: Float32Array, frameSize: number, hopSize: number): number[] {
      const flux: number[] = [];
      let prevSpectrum = new Float32Array(frameSize / 2 + 1).fill(0);

      for (let i = 0; i + frameSize <= audio.length; i += hopSize) {
          const frame = new Float32Array(audio.subarray(i, i + frameSize));
          const spectrum = this.getSpectrum(frame);

          let currentFlux = 0;
          for (let j = 0; j < spectrum.length; j++) {
              const diff = spectrum[j] - prevSpectrum[j];
              if (diff > 0) { // Sum only positive changes (rectification)
                  currentFlux += diff;
              }
          }
          flux.push(currentFlux);
          prevSpectrum = new Float32Array(spectrum);
      }
      return flux;
  }

  /**
   * Computes the magnitude spectrum of an audio frame using FFT.
   */
  private getSpectrum(frame: Float32Array): Float32Array {
      const frameSize = frame.length;
      const fft = new FFT(frameSize);
      const complexSpectrum = fft.createComplexArray();
      // @ts-ignore - fft.js has type inconsistencies with modern TypeScript ArrayBuffer types
      fft.realTransform(complexSpectrum, frame); // In-place transform

      const magnitudeSpectrum = new Float32Array(frameSize / 2 + 1);
      for (let i = 0; i < magnitudeSpectrum.length; i++) {
          const real = complexSpectrum[i * 2];
          const imag = complexSpectrum[i * 2 + 1];
          // Calculate magnitude and normalize
          magnitudeSpectrum[i] = Math.sqrt(real * real + imag * imag) / frameSize;
      }

      return magnitudeSpectrum;
  }

  private calculateAdaptiveThreshold(data: number[], windowSize: number): number[] {
      const thresholds: number[] = [];
      const buffer: number[] = [];
      const offset = 0.08; // Constant offset to add to the mean to avoid detecting noise

      for (let i = 0; i < data.length; i++) {
          buffer.push(data[i]);
          if (buffer.length > windowSize) {
              buffer.shift();
          }
          const mean = buffer.reduce((a, b) => a + b, 0) / buffer.length;
          thresholds.push(mean + offset);
      }
      return thresholds;
  }

  private findPeaks(data: number[], thresholds: number[]): { index: number, value: number }[] {
      const peaks: { index: number, value: number }[] = [];
      for (let i = 1; i < data.length - 1; i++) {
          const isPeak = data[i] > data[i - 1] && data[i] > data[i + 1];
          if (isPeak && data[i] > thresholds[i]) {
              peaks.push({ index: i, value: data[i] });
          }
      }
      return peaks;
  }

  private analyzeFrequencyBands(frame: Float32Array, sr: number) {
      const spectrum = this.getSpectrum(frame);
      const frameSize = frame.length;

      // Define frequency band boundaries in terms of spectrum indices
      const bassEnd = Math.floor((250 / (sr / 2)) * (frameSize / 2));    // Up to 250 Hz
      const midEnd = Math.floor((2000 / (sr / 2)) * (frameSize / 2));   // 250 Hz to 2 kHz
      const trebleEnd = Math.floor((8000 / (sr / 2)) * (frameSize / 2)); // 2 kHz to 8 kHz

      const bassEnergy = this.calculateBandEnergy(spectrum, 1, bassEnd);
      const midEnergy = this.calculateBandEnergy(spectrum, bassEnd, midEnd);
      const trebleEnergy = this.calculateBandEnergy(spectrum, midEnd, trebleEnd);

      const totalEnergy = bassEnergy + midEnergy + trebleEnergy;

      return {
          bassRatio: totalEnergy > 0 ? bassEnergy / totalEnergy : 0,
          midRatio: totalEnergy > 0 ? midEnergy / totalEnergy : 0,
          trebleRatio: totalEnergy > 0 ? trebleEnergy / totalEnergy : 0,
          totalEnergy,
      };
  }

  private calculateBandEnergy(
    spectrum: Float32Array,
    startIdx: number,
    endIdx: number
  ): number {
    let energy = 0;
    const count = Math.min(endIdx, spectrum.length)
    if (startIdx >= count) return 0;
    for (let i = startIdx; i < count; i++) {
        energy += spectrum[i] * spectrum[i];
    }
    return energy / (count - startIdx);
  }

  dispose() {
    this.audioContext?.close();
    this.audioContext = null;
  }
}

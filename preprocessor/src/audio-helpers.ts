import type { OnsetData } from "./game-state";

/**
 * @typedef {'bass' | 'mid' | 'treble' | 'full'} OnsetType
 */

/**
 * @typedef {Object} FrequencyAnalysis
 * @property {number} bass
 * @property {number} mid
 * @property {number} treble
 * @property {number} energy
 */

/**
 * @typedef {Object} OnsetData
 * @property {number} time
 * @property {FrequencyAnalysis} frequency
 * @property {number} strength
 * @property {OnsetType} type
 */

/**
 * Detects onsets in an audio buffer.
 * @param {Float32Array} audio
 * @param {number} sr
 * @returns {OnsetData[]}
 */
export function detectOnsetsImproved(audio: Float32Array, sr: number): OnsetData[] {
    const frameSize = 2048; // Increased for better frequency resolution
    const hopSize = 512;   // Standard hop size
    const onsets: OnsetData[] = [];

    // Calculate spectral flux for the entire audio
    const spectralFlux = calculateSpectralFlux(audio, frameSize, hopSize);

    // Use adaptive thresholding to find peaks in the spectral flux
    const threshold = calculateAdaptiveThreshold(spectralFlux, Math.floor(sr / hopSize / 4)); // ~1/4 second window
    const peaks = findPeaks(spectralFlux, threshold);

    for (const peak of peaks) {
        const time = (peak.index * hopSize + frameSize / 2) / sr;
        const frameStart = peak.index * hopSize;
        const frame = audio.subarray(frameStart, frameStart + frameSize);

        const { bassRatio, midRatio, trebleRatio, totalEnergy } = analyzeFrequencyBands(frame, sr);

        let type: OnsetData['type'] = "full";
        if (bassRatio > 0.4 && totalEnergy > 0.01) {
            type = "bass";
        } else if (trebleRatio > 0.35) {
            type = "treble";
        } else if (midRatio > 0.4) {
            type = "mid";
        }

        const minInterval = (type === "bass" && bassRatio > 0.5) ? 0.12 : 0.20;

        if (!onsets.length || time - onsets[onsets.length - 1].time >= minInterval) {
            onsets.push({
                time,
                frequency: { bass: bassRatio, mid: midRatio, treble: trebleRatio, energy: totalEnergy },
                strength: peak.value * 2.5, // Amplify strength from spectral flux peak
                type,
            });
        }
    }

    return onsets;
}

function calculateSpectralFlux(audio: Float32Array, frameSize: number, hopSize: number): number[] {
    const flux: number[] = [];
    let prevSpectrum = new Float32Array(frameSize / 2 + 1).fill(0);

    for (let i = 0; i + frameSize <= audio.length; i += hopSize) {
        const frame = audio.subarray(i, i + frameSize);
        const spectrum = getSpectrum(frame);

        let currentFlux = 0;
        for (let j = 0; j < spectrum.length; j++) {
            const diff = spectrum[j] - prevSpectrum[j];
            if (diff > 0) { // Sum only positive changes
                currentFlux += diff;
            }
        }
        flux.push(currentFlux);
        prevSpectrum = spectrum;
    }
    return flux;
}

function getSpectrum(frame: Float32Array): Float32Array {
    // Basic DFT magnitude calculation. For better results, a window function (e.g., Hann) and FFT would be ideal.
    const frameSize = frame.length;
    const spectrum = new Float32Array(frameSize / 2 + 1);
    // This is a simplified placeholder. A real FFT is complex.
    // Let's simulate a basic magnitude calculation for demonstration.
    for (let k = 0; k < spectrum.length; k++) {
        let real = 0;
        let imag = 0;
        for (let n = 0; n < frameSize; n++) {
            const angle = (2 * Math.PI * k * n) / frameSize;
            real += frame[n] * Math.cos(angle);
            imag += frame[n] * Math.sin(angle);
        }
        spectrum[k] = Math.sqrt(real * real + imag * imag) / frameSize;
    }
    return spectrum;
}

function calculateAdaptiveThreshold(data: number[], windowSize: number): number[] {
    const thresholds: number[] = [];
    const buffer: number[] = [];
    const offset = 0.08; // Constant offset to add to the mean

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

function findPeaks(data: number[], thresholds: number[]): { index: number, value: number }[] {
    const peaks: { index: number, value: number }[] = [];
    for (let i = 1; i < data.length - 1; i++) {
        const isPeak = data[i] > data[i - 1] && data[i] > data[i + 1];
        if (isPeak && data[i] > thresholds[i]) {
            peaks.push({ index: i, value: data[i] });
        }
    }
    return peaks;
}

function analyzeFrequencyBands(frame: Float32Array, sr: number) {
    const spectrum = getSpectrum(frame);
    const frameSize = frame.length;

    const bassEnd = Math.floor((250 / (sr / 2)) * (frameSize / 2));    // Up to 250 Hz
    const midEnd = Math.floor((2000 / (sr / 2)) * (frameSize / 2));   // 250 Hz to 2 kHz
    const trebleEnd = Math.floor((8000 / (sr / 2)) * (frameSize / 2)); // 2 kHz to 8 kHz

    const bassEnergy = calculateBandEnergy(spectrum, 1, bassEnd);
    const midEnergy = calculateBandEnergy(spectrum, bassEnd, midEnd);
    const trebleEnergy = calculateBandEnergy(spectrum, midEnd, trebleEnd);

    const totalEnergy = bassEnergy + midEnergy + trebleEnergy;

    return {
        bassRatio: totalEnergy > 0 ? bassEnergy / totalEnergy : 0,
        midRatio: totalEnergy > 0 ? midEnergy / totalEnergy : 0,
        trebleRatio: totalEnergy > 0 ? trebleEnergy / totalEnergy : 0,
        totalEnergy,
    };
}

export function calculateBandEnergy(frame: Float32Array, startIdx: number, endIdx: number): number {
    let energy = 0;
    const count = Math.min(endIdx, frame.length)
    for (let i = startIdx; i < count; i++) {
        energy += frame[i] * frame[i];
    }
    return energy / (count - startIdx || 1);
}

import type { OnsetData } from "./game-state";
import FFT from 'fft.js';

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
 * Detects onsets in an audio buffer using a spectral flux algorithm.
 * @param {Float32Array} audio The audio buffer.
 * @param {number} sr The sample rate of the audio.
 * @returns {OnsetData[]} An array of detected onsets.
 */
export function detectOnsetsImproved(audio: Float32Array, sr: number): OnsetData[] {
    const frameSize = 2048; // Increased for better frequency resolution
    const hopSize = 512;   // Standard hop size
    const onsets: OnsetData[] = [];

    // 1. Calculate spectral flux for the entire audio signal
    const spectralFlux = calculateSpectralFlux(audio, frameSize, hopSize);

    // 2. Use adaptive thresholding to find significant peaks in the spectral flux
    const thresholdWindow = Math.floor(sr / hopSize / 4); // ~1/4 second window for thresholding
    const threshold = calculateAdaptiveThreshold(spectralFlux, thresholdWindow);
    const peaks = findPeaks(spectralFlux, threshold);

    // 3. Process each detected peak to create an onset point
    for (const peak of peaks) {
        const time = (peak.index * hopSize + frameSize / 2) / sr;
        const frameStart = peak.index * hopSize;
        if (frameStart + frameSize > audio.length) continue;

        const frame = audio.subarray(frameStart, frameStart + frameSize);

        // 4. Analyze frequency bands to classify the note type
        const { bassRatio, midRatio, trebleRatio, totalEnergy } = analyzeFrequencyBands(frame, sr);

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
    }

    // This log can be noisy, let's keep it but be aware.
    // console.log(`Generated ${onsets.length} notes (${(onsets.length / duration).toFixed(1)} notes/sec avg)`);
    return onsets;
}

/**
 * Organizes onsets into groups of 3 to 5, based on timing.
 * @param {OnsetData[]} onsets The flat list of detected onsets.
 * @returns {OnsetData[][]} An array of onset groups.
 */
export function createSoundGroups(onsets: OnsetData[]): OnsetData[][] {
    const groups: OnsetData[][] = [];
    if (onsets.length < 3) {
        return [];
    }

    let currentGroup: OnsetData[] = [];
    const timeThreshold = 1.2; // Max time gap in seconds between notes in a group
    const minGroupSize = 3;
    const maxGroupSize = 5;

    for (const onset of onsets) {
        if (currentGroup.length > 0) {
            const lastOnset = currentGroup[currentGroup.length - 1];
            const timeDiff = onset.time - lastOnset.time;

            // Start a new group if the time gap is too big or the group is full
            if (timeDiff > timeThreshold || currentGroup.length >= maxGroupSize) {
                if (currentGroup.length >= minGroupSize) {
                    groups.push(currentGroup);
                }
                currentGroup = [];
            }
        }
        currentGroup.push(onset);
    }

    // Add the last remaining group if it's valid
    if (currentGroup.length >= minGroupSize) {
        groups.push(currentGroup);
    }

    return groups;
}

/**
 * Calculates the spectral flux of an audio signal.
 */
function calculateSpectralFlux(audio: Float32Array, frameSize: number, hopSize: number): number[] {
    const flux: number[] = [];
    let prevSpectrum = new Float32Array(frameSize / 2 + 1).fill(0);

    for (let i = 0; i + frameSize <= audio.length; i += hopSize) {
        const frame = audio.subarray(i, i + frameSize);
        const spectrum = getSpectrum(frame);

        let currentFlux = 0;
        for (let j = 0; j < spectrum.length; j++) {
            const diff = spectrum[j] - prevSpectrum[j];
            if (diff > 0) { // Sum only positive changes (rectification)
                currentFlux += diff;
            }
        }
        flux.push(currentFlux);
        prevSpectrum = spectrum;
    }
    return flux;
}

/**
 * Computes the magnitude spectrum of an audio frame using FFT.
 */
function getSpectrum(frame: Float32Array): Float32Array {
    const frameSize = frame.length;
    const fft = new FFT(frameSize);
    const complexSpectrum = fft.createComplexArray();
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

/**
 * Calculates an adaptive threshold based on the local mean of the data.
 */
function calculateAdaptiveThreshold(data: number[], windowSize: number): number[] {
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

/**
 * Finds peaks in a data array that are above a corresponding threshold.
 */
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

/**
 * Analyzes the energy distribution across different frequency bands.
 */
function analyzeFrequencyBands(frame: Float32Array, sr: number) {
    const spectrum = getSpectrum(frame);
    const frameSize = frame.length;

    // Define frequency band boundaries in terms of spectrum indices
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

/**
 * Calculates the average energy for a given band of a spectrum.
 */
export function calculateBandEnergy(spectrum: Float32Array, startIdx: number, endIdx: number): number {
    let energy = 0;
    const count = Math.min(endIdx, spectrum.length)
    if (startIdx >= count) return 0;
    for (let i = startIdx; i < count; i++) {
        energy += spectrum[i] * spectrum[i];
    }
    return energy / (count - startIdx);
}

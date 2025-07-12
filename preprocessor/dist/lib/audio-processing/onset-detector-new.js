"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectOnsets = void 0;
const fft_js_1 = __importDefault(require("fft.js"));
const band_energy_1 = require("./band-energy");
/**
 * Enhanced Onset Detector with improved accuracy and timing precision
 *
 * Features improved threshold calculation, enhanced peak detection,
 * and better timing synchronization for rhythm games.
 */
// Sensitivity control variable (0.1 = very sensitive, 2.0 = less sensitive)
const SENSITIVITY = 1;
// Enhanced parameters for better precision
const FRAME_SIZE = 512;
const HOP_SIZE = 128; // Reduced from 512 for better precision
const FLUX_WINDOW = 5; // Increased from 5 for better peak detection
const MIN_FLUX_HISTORY_LENGTH = 4;
const CENTROID_NORMALIZATION_FACTOR = FRAME_SIZE / 2;
const MAX_FLUX_FACTOR = 1.12;
const FLUX_FACTOR_MULTIPLIER = 0.16;
const MAX_STRENGTH = 1;
const STRENGTH_FLUX_MULTIPLIER = 0.20;
const MAX_FLUX = 1;
const BASE_DENSITY = 1.05;
const FLUX_DENSITY_MULTIPLIER = 0.65;
const MIN_TIME = 0.2;
// Enhanced peak detection parameters for better accuracy
const PEAK_PICKING_THRESHOLD_FACTOR = 1.05;
const ADAPTIVE_THRESHOLD_FACTOR = 0.65;
const MINIMUM_ONSET_STRENGTH = 0.025;
const TIMING_PRECISION_FACTOR = 0.5; // Enhanced sub-frame precision
const PEAK_VALIDATION_WINDOW = 3; // Look-ahead for peak validation
// Enhanced Hanning window for better frequency analysis
const hanningWindow = new Float32Array(FRAME_SIZE);
for (let i = 0; i < FRAME_SIZE; i++) {
    hanningWindow[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (FRAME_SIZE - 1)));
}
function applyWindow(frame) {
    const windowedFrame = new Float32Array(FRAME_SIZE);
    for (let i = 0; i < FRAME_SIZE; i++) {
        windowedFrame[i] = frame[i] * hanningWindow[i];
    }
    return windowedFrame;
}
function getMagnitudeSpectrum(fft, frame) {
    const complexSpectrum = fft.createComplexArray();
    fft.realTransform(complexSpectrum, frame);
    const magnitudeSpectrum = new Float32Array(FRAME_SIZE / 2);
    for (let i = 0; i < FRAME_SIZE / 2; i++) {
        magnitudeSpectrum[i] = Math.hypot(complexSpectrum[2 * i], complexSpectrum[2 * i + 1]);
    }
    return magnitudeSpectrum;
}
function getSpectralFlux(current, previous) {
    let flux = 0;
    const len = Math.min(current.length, previous.length);
    for (let i = 0; i < len; i++) {
        const diff = current[i] - previous[i];
        if (diff > 0)
            flux += diff;
    }
    return flux / len;
}
function getSpectralCentroid(spectrum) {
    let weightedSum = 0, magnitudeSum = 0;
    const len = spectrum.length;
    for (let i = 1; i < len; i++) {
        const mag = spectrum[i];
        weightedSum += i * mag;
        magnitudeSum += mag;
    }
    return magnitudeSum > 0 ? weightedSum / magnitudeSum : 0;
}
function getHighFrequencyContent(spectrum) {
    let hfc = 0;
    const len = spectrum.length;
    for (let i = 1; i < len; i++) {
        hfc += i * spectrum[i];
    }
    return hfc;
}
function getBandRatios(spectrum, sr, bassMaxFreq, midMaxFreq, trebleMaxFreq) {
    const freqPerBin = sr / FRAME_SIZE;
    const bassEndBin = Math.floor(bassMaxFreq / freqPerBin);
    const midEndBin = Math.floor(midMaxFreq / freqPerBin);
    const trebleEndBin = Math.floor(trebleMaxFreq / freqPerBin);
    const bass = (0, band_energy_1.calculateBandEnergy)(spectrum, 0, bassEndBin);
    const mid = (0, band_energy_1.calculateBandEnergy)(spectrum, bassEndBin, midEndBin);
    const treble = (0, band_energy_1.calculateBandEnergy)(spectrum, midEndBin, trebleEndBin);
    const total = bass + mid + treble;
    if (total === 0)
        return { bass: 0, mid: 0, treble: 0 };
    return { bass: bass / total, mid: mid / total, treble: treble / total };
}
function calculateAdaptiveThreshold(fluxHist, len, thresholdOffset, defaultThreshold) {
    if (len < MIN_FLUX_HISTORY_LENGTH)
        return defaultThreshold * SENSITIVITY;
    const sorted = fluxHist.slice(0, len).sort((a, b) => a - b);
    const median = sorted[Math.floor(len / 2)];
    const q75 = sorted[Math.floor(len * 0.75)];
    const q90 = sorted[Math.floor(len * 0.9)];
    // Enhanced threshold calculation using multiple percentiles
    const robustBase = (median * 0.3 + q75 * 0.5 + q90 * 0.2);
    const adaptiveThreshold = Math.max(defaultThreshold * SENSITIVITY, robustBase + thresholdOffset * SENSITIVITY);
    return Math.min(adaptiveThreshold, defaultThreshold * 3 * SENSITIVITY); // Cap excessive thresholds
}
function isPeakValid(values, centerIndex, threshold) {
    if (centerIndex < 1 || centerIndex >= values.length - 1)
        return false;
    const current = values[centerIndex];
    const previous = values[centerIndex - 1];
    const next = values[centerIndex + 1];
    // Enhanced peak validation with look-ahead
    let isLocalMaximum = current > threshold &&
        current > previous * PEAK_PICKING_THRESHOLD_FACTOR &&
        current > next * PEAK_PICKING_THRESHOLD_FACTOR;
    // Additional validation for stronger peaks
    if (isLocalMaximum && centerIndex >= 2 && centerIndex < values.length - 2) {
        const prevPrev = values[centerIndex - 2];
        const nextNext = values[centerIndex + 2];
        // Ensure it's a clear peak in a wider window
        isLocalMaximum = current > prevPrev && current > nextNext;
    }
    return isLocalMaximum;
}
function decideNoteType(br, mr, tr, centroid, flux, hfc, thresholds) {
    const { BASS_THRESHOLD, MID_THRESHOLD, TREBLE_THRESHOLD, CENTROID_BASS_THRESHOLD, CENTROID_TREBLE_THRESHOLD, HFC_TREBLE_THRESHOLD, } = thresholds;
    const fluxFactor = Math.min(MAX_FLUX_FACTOR, 1 + flux * FLUX_FACTOR_MULTIPLIER);
    const centroidNorm = Math.min(1, centroid / CENTROID_NORMALIZATION_FACTOR);
    // Enhanced note type classification
    if (tr > TREBLE_THRESHOLD * fluxFactor && hfc > HFC_TREBLE_THRESHOLD)
        return "treble";
    if (br > BASS_THRESHOLD * fluxFactor &&
        centroidNorm < CENTROID_BASS_THRESHOLD)
        return "bass";
    if (tr > TREBLE_THRESHOLD * fluxFactor &&
        centroidNorm > CENTROID_TREBLE_THRESHOLD)
        return "treble";
    // More balanced classification
    const dominantBand = Math.max(br, mr, tr);
    if (dominantBand === br && br > mr * 1.2 && br > tr * 1.2)
        return "bass";
    if (dominantBand === tr && tr > mr * 1.2 && tr > br * 1.2)
        return "treble";
    if (dominantBand === mr && mr > br * 1.1 && mr > tr * 1.1)
        return "mid";
    return "full";
}
// Enhanced merging with better onset preservation
function mergeCloseOnsets(onsets, minInterval) {
    if (onsets.length === 0)
        return [];
    const merged = [];
    function getDominantType(types) {
        const counts = { bass: 0, mid: 0, treble: 0, full: 0 };
        types.forEach(type => counts[type]++);
        return Object.entries(counts).reduce((a, b) => counts[a[0]] > counts[b[0]] ? a : b)[0];
    }
    let groupStart = 0;
    const n = onsets.length;
    while (groupStart < n) {
        let groupEnd = groupStart + 1;
        while (groupEnd < n &&
            onsets[groupEnd].time - onsets[groupEnd - 1].time < minInterval) {
            groupEnd++;
        }
        if (groupEnd - groupStart === 1) {
            merged.push(onsets[groupStart]);
        }
        else {
            // Enhanced merging preserving the strongest onset
            let strongestIndex = groupStart;
            let maxStrength = onsets[groupStart].strength;
            let sumTime = 0;
            let sumFlux = 0;
            const types = [];
            for (let i = groupStart; i < groupEnd; i++) {
                const onset = onsets[i];
                sumTime += onset.time;
                sumFlux += onset.flux || 0;
                types.push(onset.type);
                if (onset.strength > maxStrength) {
                    maxStrength = onset.strength;
                    strongestIndex = i;
                }
            }
            const len = groupEnd - groupStart;
            merged.push({
                ...onsets[strongestIndex], // Preserve characteristics of strongest onset
                time: sumTime / len, // But use average time
                strength: maxStrength,
                type: getDominantType(types),
                flux: sumFlux / len,
            });
        }
        groupStart = groupEnd;
    }
    return merged;
}
function analyzeFullAudio(audio, sr) {
    const fft = new fft_js_1.default(FRAME_SIZE);
    const prevSpectrum = new Float32Array(FRAME_SIZE / 2);
    const fluxes = [];
    const centroids = [];
    const hfcs = [];
    const bassVals = [];
    const midVals = [];
    const trebleVals = [];
    const energies = [];
    const spectralData = [];
    // Analyze entire audio to understand its characteristics
    for (let i = 0; i + FRAME_SIZE <= audio.length; i += HOP_SIZE) {
        const frame = audio.subarray(i, i + FRAME_SIZE);
        const windowedFrame = applyWindow(frame);
        const spectrum = getMagnitudeSpectrum(fft, windowedFrame);
        spectralData.push(new Float32Array(spectrum));
        const flux = getSpectralFlux(spectrum, prevSpectrum);
        const centroid = getSpectralCentroid(spectrum);
        const hfc = getHighFrequencyContent(spectrum);
        // Calculate energy
        let energy = 0;
        for (let j = 0; j < frame.length; j++) {
            energy += frame[j] * frame[j];
        }
        energy = Math.sqrt(energy / frame.length);
        fluxes.push(flux);
        centroids.push(centroid / CENTROID_NORMALIZATION_FACTOR);
        hfcs.push(hfc);
        energies.push(energy);
        prevSpectrum.set(spectrum);
    }
    // Analyze spectral content to determine optimal frequency bands
    const allSpectra = spectralData;
    const freqPerBin = sr / FRAME_SIZE;
    const maxFreqBin = Math.floor(allSpectra[0].length);
    // Find energy distribution across frequency spectrum
    const frequencyEnergy = new Float32Array(maxFreqBin);
    for (const spectrum of allSpectra) {
        for (let i = 0; i < maxFreqBin; i++) {
            frequencyEnergy[i] += spectrum[i];
        }
    }
    // Normalize frequency energy
    const totalEnergy = frequencyEnergy.reduce((sum, val) => sum + val, 0);
    for (let i = 0; i < maxFreqBin; i++) {
        frequencyEnergy[i] /= totalEnergy;
    }
    // Find optimal frequency band boundaries based on energy distribution
    let cumulativeEnergy = 0;
    let bassEndBin = 0;
    let midEndBin = 0;
    // Find where 25% of energy is accumulated (bass boundary)
    for (let i = 0; i < maxFreqBin; i++) {
        cumulativeEnergy += frequencyEnergy[i];
        if (cumulativeEnergy >= 0.25 && bassEndBin === 0) {
            bassEndBin = i;
        }
        if (cumulativeEnergy >= 0.75 && midEndBin === 0) {
            midEndBin = i;
            break;
        }
    }
    // Convert bins back to frequencies with reasonable limits
    const bassMaxFreq = Math.max(200, Math.min(500, bassEndBin * freqPerBin));
    const midMaxFreq = Math.max(2000, Math.min(8000, midEndBin * freqPerBin));
    const trebleMaxFreq = Math.min(sr / 2, Math.max(8000, 15000));
    // Now calculate band ratios with the determined frequencies
    for (let i = 0; i < allSpectra.length; i++) {
        const { bass: br, mid: mr, treble: tr } = getBandRatios(allSpectra[i], sr, bassMaxFreq, midMaxFreq, trebleMaxFreq);
        bassVals.push(br);
        midVals.push(mr);
        trebleVals.push(tr);
    }
    const calcStats = (arr) => {
        if (arr.length === 0)
            return { mean: 0, median: 0, std: 0, q75: 0, q90: 0 };
        const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
        const sorted = [...arr].sort((a, b) => a - b);
        const median = sorted[Math.floor(sorted.length / 2)];
        const q75 = sorted[Math.floor(sorted.length * 0.75)];
        const q90 = sorted[Math.floor(sorted.length * 0.9)];
        const std = Math.sqrt(arr.map((x) => Math.pow(x - mean, 2)).reduce((a, b) => a + b, 0) /
            arr.length);
        return { mean, median, std, q75, q90 };
    };
    return {
        flux: calcStats(fluxes),
        centroid: calcStats(centroids),
        hfc: calcStats(hfcs),
        bass: calcStats(bassVals),
        mid: calcStats(midVals),
        treble: calcStats(trebleVals),
        energy: calcStats(energies),
        frequencyBands: {
            bassMaxFreq,
            midMaxFreq,
            trebleMaxFreq
        }
    };
}
const detectOnsets = (audio, sr) => {
    if (!audio || audio.length < FRAME_SIZE || sr <= 0) {
        console.warn("[OnsetDetector] Invalid audio or sample rate.");
        return [];
    }
    // Analyze the entire audio first to determine optimal parameters
    const stats = analyzeFullAudio(audio, sr);
    const { bassMaxFreq, midMaxFreq, trebleMaxFreq } = stats.frequencyBands;
    // Enhanced threshold calculation with more conservative values (adjusted by sensitivity)
    const FLUX_THRESHOLD_OFFSET = Math.max(0.018, stats.flux.std * ADAPTIVE_THRESHOLD_FACTOR) / SENSITIVITY;
    const DEFAULT_FLUX_THRESHOLD = Math.max(0.030, stats.flux.median * 1.4) * SENSITIVITY;
    const MIN_ONSET_INTERVAL_SEC = 0.035; // Tighter minimum interval
    const MIN_HUMAN_ONSET_INTERVAL_SEC = 0.075; // Better human-playable merging
    const MIN_STRENGTH_FILTER = Math.max(MINIMUM_ONSET_STRENGTH, stats.flux.mean * 0.18) * SENSITIVITY;
    // More conservative thresholds for better accuracy (adjusted by sensitivity)
    const BASS_THRESHOLD = Math.max(0.25, stats.bass.mean + stats.bass.q75 * 0.6) * SENSITIVITY;
    const MID_THRESHOLD = Math.max(0.25, stats.mid.mean + stats.mid.q75 * 0.6) * SENSITIVITY;
    const TREBLE_THRESHOLD = Math.max(0.20, stats.treble.mean + stats.treble.q75 * 0.6) * SENSITIVITY;
    const CENTROID_BASS_THRESHOLD = Math.max(0.15, stats.centroid.mean * 0.8);
    const CENTROID_TREBLE_THRESHOLD = Math.max(0.60, stats.centroid.mean * 1.2);
    const HFC_TREBLE_THRESHOLD = (stats.hfc.mean + stats.hfc.std * 0.9) * SENSITIVITY;
    const dynamicParams = {
        FLUX_THRESHOLD_OFFSET,
        DEFAULT_FLUX_THRESHOLD,
        MIN_ONSET_INTERVAL_SEC,
        BASS_THRESHOLD,
        MID_THRESHOLD,
        TREBLE_THRESHOLD,
        CENTROID_BASS_THRESHOLD,
        CENTROID_TREBLE_THRESHOLD,
        HFC_TREBLE_THRESHOLD,
    };
    const onsets = [];
    const fft = new fft_js_1.default(FRAME_SIZE);
    const fluxHist = new Float32Array(FLUX_WINDOW);
    const frameHist = new Array(FLUX_WINDOW);
    let histLen = 0, histIdx = 0;
    const prevSpectrum = new Float32Array(FRAME_SIZE / 2);
    let lastOnsetTime = -1;
    for (let i = 0; i + FRAME_SIZE <= audio.length; i += HOP_SIZE) {
        const frame = audio.subarray(i, i + FRAME_SIZE);
        const windowedFrame = applyWindow(frame);
        const spectrum = getMagnitudeSpectrum(fft, windowedFrame);
        const flux = getSpectralFlux(spectrum, prevSpectrum);
        const centroid = getSpectralCentroid(spectrum);
        const hfc = getHighFrequencyContent(spectrum);
        const { bass: br, mid: mr, treble: tr } = getBandRatios(spectrum, sr, bassMaxFreq, midMaxFreq, trebleMaxFreq);
        // Enhanced timing calculation with better precision
        const baseTime = (i + HOP_SIZE / 2) / sr;
        const timeOffset = (HOP_SIZE / sr) * TIMING_PRECISION_FACTOR;
        const time = baseTime - timeOffset;
        let strengthSum = 0;
        for (let j = 0; j < frame.length; j++) {
            strengthSum += frame[j] * frame[j];
        }
        const strength = Math.sqrt(strengthSum / frame.length);
        fluxHist[histIdx] = flux;
        frameHist[histIdx] = { flux, time, br, mr, tr, centroid, hfc, strength };
        histLen = Math.min(histLen + 1, FLUX_WINDOW);
        const prevIdx = (histIdx - 1 + FLUX_WINDOW) % FLUX_WINDOW;
        const nextIdx = (histIdx + 1) % FLUX_WINDOW;
        if (histLen >= FLUX_WINDOW) {
            const threshold = calculateAdaptiveThreshold(Array.from(fluxHist), histLen, dynamicParams.FLUX_THRESHOLD_OFFSET, dynamicParams.DEFAULT_FLUX_THRESHOLD);
            // Enhanced peak detection with validation window
            const fluxArray = Array.from(fluxHist);
            const currentIdx = (histIdx - Math.floor(FLUX_WINDOW / 2) + FLUX_WINDOW) % FLUX_WINDOW;
            if (isPeakValid(fluxArray, currentIdx, threshold)) {
                const currentFrame = frameHist[currentIdx];
                if (currentFrame.time - lastOnsetTime > dynamicParams.MIN_ONSET_INTERVAL_SEC &&
                    currentFrame.strength > MIN_STRENGTH_FILTER) {
                    const noteType = decideNoteType(currentFrame.br, currentFrame.mr, currentFrame.tr, currentFrame.centroid, currentFrame.flux, currentFrame.hfc, dynamicParams);
                    const onset = {
                        time: Math.max(MIN_TIME, currentFrame.time),
                        frequency: {
                            bass: Math.max(0, currentFrame.br),
                            mid: Math.max(0, currentFrame.mr),
                            treble: Math.max(0, currentFrame.tr),
                            energy: Math.max(0, currentFrame.strength),
                        },
                        strength: Math.min(MAX_STRENGTH, Math.max(0, currentFrame.strength * STRENGTH_FLUX_MULTIPLIER + currentFrame.flux * 0.3)),
                        type: noteType,
                        flux: Math.min(MAX_FLUX, Math.max(0, currentFrame.flux)),
                    };
                    onsets.push(onset);
                    lastOnsetTime = currentFrame.time;
                }
            }
        }
        histIdx = (histIdx + 1) % FLUX_WINDOW;
        prevSpectrum.set(spectrum);
    }
    // Enhanced merging for human-playable intervals
    const mergedOnsets = mergeCloseOnsets(onsets, MIN_HUMAN_ONSET_INTERVAL_SEC);
    return mergedOnsets.sort((a, b) => a.time - b.time);
};
exports.detectOnsets = detectOnsets;

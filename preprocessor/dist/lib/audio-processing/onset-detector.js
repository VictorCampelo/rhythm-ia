"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectOnsets = void 0;
const band_energy_1 = require("./band-energy");
/**
 * Onset Detector (auto-ajuste)
 *
 * Antes de detectar onsets, analisa a música para extrair estatísticas
 * e auto-ajustar os principais parâmetros de detecção de acordo com o perfil do áudio.
 */
// Parâmetros base (podem ser ajustados dinamicamente)
const FRAME_SIZE = 1024;
const HOP_SIZE = 512;
const FLUX_WINDOW = 5;
const MIN_FLUX_HISTORY_LENGTH = 3;
const BASS_BAND_END_RATIO = 0.15;
const MID_BAND_END_RATIO = 0.5;
const TREBLE_BAND_END_RATIO = 0.8;
const CENTROID_NORMALIZATION_FACTOR = 0.5;
const MAX_FLUX_FACTOR = 1.18;
const FLUX_FACTOR_MULTIPLIER = 0.18;
const MAX_STRENGTH = 1;
const STRENGTH_FLUX_MULTIPLIER = 0.22;
const MAX_FLUX = 1;
const BASE_DENSITY = 1.15;
const FLUX_DENSITY_MULTIPLIER = 0.7;
const MIN_TIME = 0;
function getRMS(frame) {
    let sum = 0, i = 0, l = frame.length;
    for (; i < l; ++i)
        sum += frame[i] * frame[i];
    return Math.sqrt(sum / l);
}
function getSpectralFlux(current, previous) {
    let flux = 0, i = 0, l = Math.min(current.length, previous.length);
    for (; i < l; ++i) {
        const diff = current[i] - previous[i];
        if (diff > 0)
            flux += diff;
    }
    return flux / l;
}
function getSpectralCentroid(frame) {
    let weightedSum = 0, magnitudeSum = 0, i = 1, l = frame.length;
    for (; i < l; ++i) {
        const mag = Math.abs(frame[i]);
        weightedSum += i * mag;
        magnitudeSum += mag;
    }
    return magnitudeSum > 0 ? weightedSum / magnitudeSum : 0;
}
function getBandRatios(frame) {
    const bassEnd = Math.floor(FRAME_SIZE * BASS_BAND_END_RATIO);
    const midEnd = Math.floor(FRAME_SIZE * MID_BAND_END_RATIO);
    const trebleEnd = Math.floor(FRAME_SIZE * TREBLE_BAND_END_RATIO);
    const bass = (0, band_energy_1.calculateBandEnergy)(frame, 0, bassEnd);
    const mid = (0, band_energy_1.calculateBandEnergy)(frame, bassEnd, midEnd);
    const treble = (0, band_energy_1.calculateBandEnergy)(frame, midEnd, trebleEnd);
    const total = bass + mid + treble;
    if (total === 0)
        return { bass: 0, mid: 0, treble: 0 };
    return { bass: bass / total, mid: mid / total, treble: treble / total };
}
function calculateFluxThreshold(fluxHist, len, FLUX_THRESHOLD_OFFSET, DEFAULT_FLUX_THRESHOLD) {
    if (len < MIN_FLUX_HISTORY_LENGTH)
        return DEFAULT_FLUX_THRESHOLD;
    // Mediana rápida (histórico pequeno)
    const sorted = fluxHist.slice(0, len).sort((a, b) => a - b);
    const median = sorted[Math.floor(len / 2)];
    return median + FLUX_THRESHOLD_OFFSET;
}
function decideNoteType(br, mr, tr, centroid, flux, thresholds) {
    const { BASS_THRESHOLD, MID_THRESHOLD, TREBLE_THRESHOLD, CENTROID_BASS_THRESHOLD, CENTROID_TREBLE_THRESHOLD, CENTROID_MID_LOW_THRESHOLD, CENTROID_MID_HIGH_THRESHOLD, } = thresholds;
    const fluxFactor = Math.min(MAX_FLUX_FACTOR, 1 + flux * FLUX_FACTOR_MULTIPLIER);
    const centroidNorm = Math.min(1, centroid / (FRAME_SIZE * CENTROID_NORMALIZATION_FACTOR));
    if (br > BASS_THRESHOLD * fluxFactor &&
        centroidNorm < CENTROID_BASS_THRESHOLD)
        return "bass";
    if (tr > TREBLE_THRESHOLD * fluxFactor &&
        centroidNorm > CENTROID_TREBLE_THRESHOLD)
        return "treble";
    if (mr > MID_THRESHOLD * fluxFactor &&
        centroidNorm > CENTROID_MID_LOW_THRESHOLD &&
        centroidNorm < CENTROID_MID_HIGH_THRESHOLD)
        return "mid";
    if (br > mr && br > tr)
        return "bass";
    if (tr > mr && tr > br)
        return "treble";
    if (mr > br && mr > tr)
        return "mid";
    return "full";
}
// Merge otimizado: menos objetos temporários, sem reduce
function mergeCloseOnsets(onsets, minInterval) {
    if (onsets.length === 0)
        return [];
    const merged = [];
    let groupStart = 0, groupEnd = 0, n = onsets.length;
    function getDominantType(types) {
        if (types.includes("full"))
            return "full";
        if (types.includes("bass"))
            return "bass";
        if (types.includes("mid"))
            return "mid";
        if (types.includes("treble"))
            return "treble";
        return types[0];
    }
    while (groupStart < n) {
        groupEnd = groupStart + 1;
        while (groupEnd < n &&
            onsets[groupEnd].time - onsets[groupEnd - 1].time < minInterval) {
            groupEnd++;
        }
        if (groupEnd - groupStart === 1) {
            merged.push(onsets[groupStart]);
        }
        else {
            // Média e máximo sem reduce
            let sumTime = 0, maxStrength = 0, sumFlux = 0, sumBass = 0, sumMid = 0, sumTreble = 0, sumEnergy = 0;
            const types = [];
            for (let i = groupStart; i < groupEnd; ++i) {
                const o = onsets[i];
                sumTime += o.time;
                maxStrength = Math.max(maxStrength, o.strength);
                sumFlux += o.flux || 0;
                sumBass += o.frequency?.bass || 0;
                sumMid += o.frequency?.mid || 0;
                sumTreble += o.frequency?.treble || 0;
                sumEnergy += o.frequency?.energy || 0;
                types.push(o.type);
            }
            const len = groupEnd - groupStart;
            merged.push({
                time: sumTime / len,
                frequency: {
                    bass: sumBass / len,
                    mid: sumMid / len,
                    treble: sumTreble / len,
                    energy: sumEnergy / len,
                },
                strength: maxStrength,
                type: getDominantType(types),
                flux: sumFlux / len,
            });
        }
        groupStart = groupEnd;
    }
    return merged;
}
// Analisa a música para extrair estatísticas relevantes
function analyzeAudioStats(audio, sr) {
    const step = Math.max(1, Math.floor(audio.length / (sr * 10)));
    const fluxes = [];
    const rmsVals = [];
    const centroids = [];
    const bassVals = [];
    const midVals = [];
    const trebleVals = [];
    const prevFrame = new Float32Array(FRAME_SIZE);
    for (let i = 0; i + FRAME_SIZE <= audio.length; i += HOP_SIZE * step) {
        const frame = audio.subarray(i, i + FRAME_SIZE);
        const rms = getRMS(frame);
        const flux = getSpectralFlux(frame, prevFrame);
        const centroid = getSpectralCentroid(frame);
        const { bass: br, mid: mr, treble: tr } = getBandRatios(frame);
        rmsVals.push(rms);
        fluxes.push(flux);
        centroids.push(centroid / (FRAME_SIZE * CENTROID_NORMALIZATION_FACTOR));
        bassVals.push(br);
        midVals.push(mr);
        trebleVals.push(tr);
        prevFrame.set(frame);
    }
    function median(arr) {
        const sorted = arr.slice().sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        return sorted.length % 2 === 0
            ? (sorted[mid - 1] + sorted[mid]) / 2
            : sorted[mid];
    }
    function mean(arr) {
        return arr.reduce((a, b) => a + b, 0) / arr.length;
    }
    return {
        flux: {
            min: Math.min(...fluxes),
            max: Math.max(...fluxes),
            mean: mean(fluxes),
            median: median(fluxes),
            std: Math.sqrt(mean(fluxes.map((f) => (f - mean(fluxes)) ** 2))),
        },
        rms: {
            min: Math.min(...rmsVals),
            max: Math.max(...rmsVals),
            mean: mean(rmsVals),
            median: median(rmsVals),
            std: Math.sqrt(mean(rmsVals.map((f) => (f - mean(rmsVals)) ** 2))),
        },
        centroid: {
            min: Math.min(...centroids),
            max: Math.max(...centroids),
            mean: mean(centroids),
            median: median(centroids),
            std: Math.sqrt(mean(centroids.map((f) => (f - mean(centroids)) ** 2))),
        },
        bass: {
            min: Math.min(...bassVals),
            max: Math.max(...bassVals),
            mean: mean(bassVals),
            median: median(bassVals),
        },
        mid: {
            min: Math.min(...midVals),
            max: Math.max(...midVals),
            mean: mean(midVals),
            median: median(midVals),
        },
        treble: {
            min: Math.min(...trebleVals),
            max: Math.max(...trebleVals),
            mean: mean(trebleVals),
            median: median(trebleVals),
        },
        frameCount: fluxes.length,
    };
}
const difficultyMultipliers = {
    easy: { onsetSensitivity: 0.7, minHumanIntervalMultiplier: 1.2 },
    medium: { onsetSensitivity: 1.0, minHumanIntervalMultiplier: 1.0 },
    hard: { onsetSensitivity: 1.2, minHumanIntervalMultiplier: 0.8 },
};
// Algoritmo principal com auto-ajuste
const detectOnsets = (audio, sr, difficulty = "medium") => {
    if (!audio || audio.length < FRAME_SIZE || sr <= 0)
        return [];
    const { onsetSensitivity, minHumanIntervalMultiplier } = difficultyMultipliers[difficulty];
    const stats = analyzeAudioStats(audio, sr);
    // Aplicar multiplicadores de dificuldade nas constantes
    const FLUX_THRESHOLD_OFFSET = Math.max(0.01, Math.min(0.06, stats.flux.std * 0.5)) / onsetSensitivity;
    const DEFAULT_FLUX_THRESHOLD = Math.max(0.01, Math.min(0.08, stats.flux.median + stats.flux.std * 0.25)) /
        onsetSensitivity;
    const MIN_ONSET_INTERVAL_SEC = Math.max(0.04, Math.min(0.15, 0.08 + (stats.rms.std < 0.05 ? 0.03 : 0))) *
        onsetSensitivity;
    const MIN_HUMAN_ONSET_INTERVAL_SEC = (Math.max(0.09, Math.min(0.18, 0.13 + (stats.rms.mean < 0.08 ? 0.03 : 0))) * onsetSensitivity) * minHumanIntervalMultiplier;
    const MIN_STRENGTH_FILTER = Math.max(0.001, Math.min(0.01, stats.rms.mean * 0.1)) / onsetSensitivity;
    const DEFAULT_AVG_STRENGTH = Math.max(0.1, Math.min(0.7, stats.rms.mean));
    const DEFAULT_AVG_FLUX = Math.max(0.1, Math.min(0.7, stats.flux.mean));
    // Ajustar thresholds de frequência baseado na dificuldade
    const BASS_THRESHOLD = Math.max(0.18, Math.min(0.6, stats.bass.mean * 0.9)) / onsetSensitivity;
    const MID_THRESHOLD = Math.max(0.18, Math.min(0.6, stats.mid.mean * 0.9)) / onsetSensitivity;
    const TREBLE_THRESHOLD = Math.max(0.12, Math.min(0.6, stats.treble.mean * 0.9)) / onsetSensitivity;
    const CENTROID_BASS_THRESHOLD = Math.max(0.15, Math.min(0.45, stats.centroid.mean * 0.7));
    const CENTROID_TREBLE_THRESHOLD = Math.max(0.45, Math.min(0.85, stats.centroid.mean * 1.1));
    const CENTROID_MID_LOW_THRESHOLD = Math.max(0.12, Math.min(0.45, stats.centroid.mean * 0.6));
    const CENTROID_MID_HIGH_THRESHOLD = Math.max(0.45, Math.min(0.95, stats.centroid.mean * 1.2));
    // Ajustar densidade baseado na dificuldade
    const MIN_TARGET_DENSITY = 1.1 * onsetSensitivity;
    const MAX_TARGET_DENSITY = 2.5 * onsetSensitivity;
    const HIGH_STRENGTH_THRESHOLD = Math.max(0.4, Math.min(0.8, stats.rms.mean * 1.5)) / onsetSensitivity;
    const LOW_STRENGTH_THRESHOLD = Math.max(0.1, Math.min(0.5, stats.rms.mean * 0.7)) / onsetSensitivity;
    const HIGH_STRENGTH_MULTIPLIER = 1.08;
    const LOW_STRENGTH_MULTIPLIER = 0.97;
    const onsets = [];
    const fluxHist = new Float32Array(FLUX_WINDOW);
    const frameHist = new Array(FLUX_WINDOW);
    let histLen = 0, histIdx = 0;
    const prevFrame = new Float32Array(FRAME_SIZE);
    let lastOnsetTime = -1;
    for (let i = 0, frameIdx = 0; i + FRAME_SIZE <= audio.length; i += HOP_SIZE, ++frameIdx) {
        const frame = audio.subarray(i, i + FRAME_SIZE);
        const rms = getRMS(frame);
        const flux = getSpectralFlux(frame, prevFrame);
        const centroid = getSpectralCentroid(frame);
        const { bass: br, mid: mr, treble: tr } = getBandRatios(frame);
        const time = (i + (FRAME_SIZE >> 1)) / sr;
        prevFrame.set(frame);
        fluxHist[histIdx] = flux;
        frameHist[histIdx] = { flux, time, rms, br, mr, tr, centroid };
        histLen = Math.min(histLen + 1, FLUX_WINDOW);
        const prevIdx = (histIdx - 1 + FLUX_WINDOW) % FLUX_WINDOW;
        const prev2Idx = (histIdx - 2 + FLUX_WINDOW) % FLUX_WINDOW;
        if (histLen >= MIN_FLUX_HISTORY_LENGTH) {
            const p1 = frameHist[prevIdx];
            const p0 = frameHist[prev2Idx];
            const isPeak = p1.flux > p0.flux && p1.flux > flux;
            if (isPeak) {
                const histForThresh = [];
                for (let k = 0, count = 0; count < histLen - 2; ++k) {
                    if (k === prev2Idx || k === prevIdx)
                        continue;
                    histForThresh.push(fluxHist[k]);
                    if (histForThresh.length >= histLen - 2)
                        break;
                }
                const threshold = calculateFluxThreshold(histForThresh, histForThresh.length, FLUX_THRESHOLD_OFFSET, DEFAULT_FLUX_THRESHOLD);
                if (p1.flux > threshold &&
                    p1.time - lastOnsetTime > MIN_ONSET_INTERVAL_SEC) {
                    const type = decideNoteType(p1.br, p1.mr, p1.tr, p1.centroid, p1.flux, {
                        BASS_THRESHOLD,
                        MID_THRESHOLD,
                        TREBLE_THRESHOLD,
                        CENTROID_BASS_THRESHOLD,
                        CENTROID_TREBLE_THRESHOLD,
                        CENTROID_MID_LOW_THRESHOLD,
                        CENTROID_MID_HIGH_THRESHOLD,
                    });
                    const strength = Math.min(MAX_STRENGTH, p1.rms * (1 + p1.flux * STRENGTH_FLUX_MULTIPLIER));
                    onsets.push({
                        time: p1.time,
                        frequency: {
                            bass: p1.br,
                            mid: p1.mr,
                            treble: p1.tr,
                            energy: Math.min(MAX_STRENGTH, p1.rms),
                        },
                        strength,
                        type,
                        flux: Math.min(MAX_FLUX, p1.flux),
                    });
                    lastOnsetTime = p1.time;
                }
            }
        }
        histIdx = (histIdx + 1) % FLUX_WINDOW;
    }
    const duration = audio.length / sr;
    if (duration <= 0)
        return onsets;
    if (onsets.length > 1)
        onsets.sort((a, b) => a.time - b.time);
    const mergedOnsets = mergeCloseOnsets(onsets, MIN_HUMAN_ONSET_INTERVAL_SEC);
    let avgStrength = DEFAULT_AVG_STRENGTH, avgFlux = DEFAULT_AVG_FLUX;
    if (mergedOnsets.length > 0) {
        let sumStrength = 0, sumFlux = 0;
        for (let i = 0; i < mergedOnsets.length; ++i) {
            sumStrength += mergedOnsets[i].strength;
            sumFlux += mergedOnsets[i].flux || 0;
        }
        avgStrength = sumStrength / mergedOnsets.length;
        avgFlux = sumFlux / mergedOnsets.length;
    }
    const baseDensity = BASE_DENSITY + avgFlux * FLUX_DENSITY_MULTIPLIER;
    let targetDensity = Math.max(MIN_TARGET_DENSITY, Math.min(MAX_TARGET_DENSITY, baseDensity));
    if (avgStrength > HIGH_STRENGTH_THRESHOLD)
        targetDensity *= HIGH_STRENGTH_MULTIPLIER;
    else if (avgStrength < LOW_STRENGTH_THRESHOLD)
        targetDensity *= LOW_STRENGTH_MULTIPLIER;
    const finalOnsets = [];
    for (let i = 0, l = mergedOnsets.length; i < l; ++i) {
        const o = mergedOnsets[i];
        if (o.time >= MIN_TIME &&
            o.time <= duration &&
            o.strength > MIN_STRENGTH_FILTER) {
            finalOnsets.push(o);
        }
    }
    return finalOnsets;
};
exports.detectOnsets = detectOnsets;

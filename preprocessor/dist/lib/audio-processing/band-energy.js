"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateBandEnergy = void 0;
const ZERO_ENERGY = 0;
const MIN_INDEX = 0;
const MIN_BAND_SIZE = 1;
const FREQUENCY_WEIGHT_BASE = 1;
const FREQUENCY_WEIGHT_MULTIPLIER = 0.3;
const ENERGY_SMOOTHING_FACTOR = 0.1;
const MIN_ENERGY_THRESHOLD = 1e-10;
const calculateBandEnergy = (frame, start, end) => {
    if (start >= end || start < MIN_INDEX || end < MIN_INDEX)
        return ZERO_ENERGY;
    if (start >= frame.length)
        return ZERO_ENERGY;
    const safeStart = Math.max(start, MIN_INDEX);
    const safeEnd = Math.min(end, frame.length);
    const bandSize = safeEnd - safeStart;
    if (bandSize < MIN_BAND_SIZE)
        return ZERO_ENERGY;
    let energy = ZERO_ENERGY;
    let maxSample = ZERO_ENERGY;
    const frameLength = frame.length;
    const invFrameLength = 1 / frameLength;
    for (let i = safeStart; i < safeEnd; i++) {
        const sample = Math.abs(frame[i]);
        const frequencyWeight = FREQUENCY_WEIGHT_BASE + i * invFrameLength * FREQUENCY_WEIGHT_MULTIPLIER;
        const weightedSample = sample * sample * frequencyWeight;
        energy += weightedSample;
        maxSample = Math.max(maxSample, sample);
    }
    const normalizedEnergy = energy / bandSize;
    const smoothedEnergy = normalizedEnergy * (1 - ENERGY_SMOOTHING_FACTOR) +
        maxSample * maxSample * ENERGY_SMOOTHING_FACTOR;
    return smoothedEnergy < MIN_ENERGY_THRESHOLD ? ZERO_ENERGY : smoothedEnergy;
};
exports.calculateBandEnergy = calculateBandEnergy;

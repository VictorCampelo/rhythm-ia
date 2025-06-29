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
    const frameSize = 1024;
    const hopSize = 256;
    const onsets: OnsetData[] = [];
    const baseMinInterval = 0.25;

    const energyHistory: number[] = [];
    const windowSize = 6;

    for (let i = 0; i + frameSize <= audio.length; i += hopSize) {
        const frame = audio.subarray(i, i + frameSize);

        let rms = 0;
        for (let j = 0; j < frameSize; j++) {
            rms += frame[j] * frame[j];
        }
        rms = Math.sqrt(rms / frameSize);

        const bassEnergy = calculateBandEnergy(frame, 0, Math.floor(frameSize * 0.1));
        const midEnergy = calculateBandEnergy(frame, Math.floor(frameSize * 0.1), Math.floor(frameSize * 0.4));
        const trebleEnergy = calculateBandEnergy(frame, Math.floor(frameSize * 0.4), Math.floor(frameSize * 0.8));

        const totalEnergy = bassEnergy + midEnergy + trebleEnergy;

        let bassRatio = 0, midRatio = 0, trebleRatio = 0;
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
            const avgPastEnergy = energyHistory.slice(0, -1).reduce((a, b) => a + b, 0) / (windowSize - 1);
            const currentEnergy = energyHistory[energyHistory.length - 1];

            let threshold = Math.max(0.012, avgPastEnergy * 1.25);

            // Bass boost: se os graves forem dominantes, aumenta a sensibilidade
            if (bassRatio > 0.4) {
                threshold *= 0.85; // Diminui o limiar em 15%
            }

            if (currentEnergy > threshold && currentEnergy > 0.018) {
                let type: OnsetData['type'] = "full";
                // Prioriza a detecção de graves
                if (bassRatio > 0.38 && bassEnergy > midEnergy) {
                    type = "bass";
                } else if (trebleRatio > 0.4) {
                    type = "treble";
                } else if (midRatio > 0.45) {
                    type = "mid";
                }

                // Permite notas de baixo mais rápidas (ex: batidas de bateria)
                const minInterval = (type === "bass" && bassRatio > 0.5) ? baseMinInterval * 0.7 : baseMinInterval;

                if (!onsets.length || time - onsets[onsets.length - 1].time >= minInterval) {
                    onsets.push({
                        time,
                        frequency: { bass: bassRatio, mid: midRatio, treble: trebleRatio, energy: currentEnergy },
                        strength: currentEnergy,
                        type,
                    });
                }
            }
        }
    }

    const duration = audio.length / sr;
    const avgIntensity = onsets.length > 0 ? onsets.reduce((sum, onset) => sum + onset.strength, 0) / onsets.length : 0.3;

    let targetNotesPerSecond = 2.5;
    if (avgIntensity > 0.6) targetNotesPerSecond = 4.5;
    else if (avgIntensity > 0.4) targetNotesPerSecond = 3.5;
    else if (avgIntensity < 0.3) targetNotesPerSecond = 2.8;

    const targetTotalNotes = Math.floor(duration * targetNotesPerSecond);
    const currentNotes = onsets.length;

    if (currentNotes < targetTotalNotes) {
        const additionalNotes = generateAdditionalNotes(onsets, duration, targetTotalNotes - currentNotes, avgIntensity);
        onsets.push(...additionalNotes);
        onsets.sort((a, b) => a.time - b.time);
    }

    // This log can be noisy, let's keep it but be aware.
    // console.log(`Generated ${onsets.length} notes (${(onsets.length / duration).toFixed(1)} notes/sec avg)`);
    return onsets;
}

export function calculateBandEnergy(frame: Float32Array, startIdx: number, endIdx: number): number {
    let energy = 0;
    for (let i = startIdx; i < Math.min(endIdx, frame.length); i++) {
        energy += frame[i] * frame[i];
    }
    return energy / (endIdx - startIdx);
}

export function generateAdditionalNotes(existingOnsets: OnsetData[], duration: number, count: number, avgIntensity = 0.3): OnsetData[] {
    const additionalNotes: OnsetData[] = [];
    // Aumenta a probabilidade de gerar notas de baixo
    const noteTypes: OnsetData['type'][] = ["bass", "bass", "bass", "mid", "treble", "full"];
    const minGap = 0.25;

    for (let i = 0; i < count; i++) {
        let time: number;
        let attempts = 0;
        const maxAttempts = 100;

        do {
            time = Math.random() * duration;
            attempts++;
        } while (attempts < maxAttempts && existingOnsets.some(onset => Math.abs(onset.time - time) < minGap));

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

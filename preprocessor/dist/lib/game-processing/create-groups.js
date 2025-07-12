"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createGroups = void 0;
const TIME_WEIGHT = 0.7;
const STRENGTH_WEIGHT = 0.3;
const PATTERN_WEIGHT = 0.1;
const TIME_SCALE_FACTOR = 1000;
const TIME_NORMALIZATION_FACTOR = 500;
const STREAM_TIME_GAP_MS = 150;
const MIN_STREAM_SIZE = 3;
const STRENGTH_THRESHOLD = 0.35;
const ADAPTIVE_GAP_MULTIPLIER = 1.3;
const GROUP_MERGE_THRESHOLD = 1.5;
const OPTIMAL_SHAPE_SIZES = {
    triangle: 3,
    square: 4,
    pentagon: 5,
    hexagon: 6,
};
function calculateDistance(a, b) {
    const timeDiff = Math.abs(a.time - b.time) * TIME_SCALE_FACTOR;
    const strengthDiff = Math.abs(a.strength - b.strength);
    const patternDiff = a.patternId === b.patternId ? 0 : 1;
    return (TIME_WEIGHT * (timeDiff / TIME_NORMALIZATION_FACTOR) +
        STRENGTH_WEIGHT * strengthDiff +
        PATTERN_WEIGHT * patternDiff);
}
function calculateAdaptiveGap(onsets, settings) {
    if (onsets.length < 2)
        return settings.maxTimeGapMs;
    const intervals = [];
    for (let i = 1; i < onsets.length; i++) {
        intervals.push((onsets[i].time - onsets[i - 1].time) * 1000);
    }
    intervals.sort((a, b) => a - b);
    const q3 = intervals[Math.floor(intervals.length * 0.75)];
    // Aplicar multiplicador baseado na dificuldade
    const difficultyMultiplier = settings.maxTimeGapMs / 500; // 500 é o valor base (medium)
    return Math.min(settings.maxTimeGapMs, q3 * ADAPTIVE_GAP_MULTIPLIER * difficultyMultiplier);
}
function detectStreams(onsets, settings) {
    const result = [];
    let i = 0;
    // Ajustar constantes baseado na dificuldade
    const streamTimeGap = STREAM_TIME_GAP_MS * (settings.maxTimeGapMs / 500);
    const minStreamSize = Math.max(2, Math.round(MIN_STREAM_SIZE * (settings.minGroupSize / 3)));
    const strengthThreshold = STRENGTH_THRESHOLD * (settings.maxTimeGapMs / 500);
    while (i < onsets.length) {
        const streamGroup = [onsets[i]];
        let j = i + 1;
        while (j < onsets.length &&
            (onsets[j].time - onsets[j - 1].time) * 1000 <= streamTimeGap &&
            Math.abs(onsets[j].strength - onsets[j - 1].strength) < 0.4) {
            streamGroup.push(onsets[j]);
            j++;
        }
        if (streamGroup.length >= minStreamSize) {
            const avgStrength = streamGroup.reduce((sum, o) => sum + o.strength, 0) /
                streamGroup.length;
            result.push({
                ...streamGroup[0],
                noteStyle: "stream",
                strength: Math.max(avgStrength, strengthThreshold),
                subOnsets: streamGroup,
            });
        }
        else {
            result.push(...streamGroup);
        }
        i = j;
    }
    return result;
}
function optimizeForGeometricShapes(groups, maxSize) {
    const optimized = [];
    for (let i = 0; i < groups.length; i++) {
        const currentGroup = groups[i];
        if (currentGroup.length === 0)
            continue;
        if (Object.values(OPTIMAL_SHAPE_SIZES).includes(currentGroup.length)) {
            optimized.push(currentGroup);
            continue;
        }
        if (currentGroup.length > Math.max(...Object.values(OPTIMAL_SHAPE_SIZES))) {
            let remaining = [...currentGroup];
            while (remaining.length >= 3) {
                let optimalSize;
                if (remaining.length >= 6) {
                    optimalSize = 6; // hexagon
                }
                else if (remaining.length >= 5) {
                    optimalSize = 5; // pentagon
                }
                else if (remaining.length >= 4) {
                    optimalSize = 4; // square
                }
                else {
                    optimalSize = 3; // triangle
                }
                optimized.push(remaining.slice(0, optimalSize));
                remaining = remaining.slice(optimalSize);
            }
            if (remaining.length > 0) {
                if (optimized.length > 0 &&
                    optimized[optimized.length - 1].length + remaining.length <= maxSize) {
                    optimized[optimized.length - 1].push(...remaining);
                }
                else {
                    optimized.push(remaining);
                }
            }
        }
        else {
            const optimalSizes = Object.values(OPTIMAL_SHAPE_SIZES).filter((size) => size <= maxSize);
            const closest = optimalSizes.reduce((prev, curr) => Math.abs(curr - currentGroup.length) <
                Math.abs(prev - currentGroup.length)
                ? curr
                : prev);
            if (closest > currentGroup.length && i + 1 < groups.length) {
                const needed = closest - currentGroup.length;
                const nextGroup = groups[i + 1];
                if (nextGroup.length > needed) {
                    const newGroup = [...currentGroup, ...nextGroup.slice(0, needed)];
                    const remainingNext = nextGroup.slice(needed);
                    optimized.push(newGroup);
                    groups[i + 1] = remainingNext;
                }
                else {
                    optimized.push(currentGroup);
                }
            }
            else if (closest < currentGroup.length && closest >= 3) {
                optimized.push(currentGroup.slice(0, closest));
                const remaining = currentGroup.slice(closest);
                if (remaining.length > 0) {
                    groups.splice(i + 1, 0, remaining);
                }
            }
            else {
                optimized.push(currentGroup);
            }
        }
    }
    return optimized;
}
function balanceGroups(groups, minSize, maxSize) {
    const balanced = [];
    let i = 0;
    while (i < groups.length) {
        let currentGroup = groups[i];
        if (currentGroup.length < minSize) {
            const prevGroup = balanced[balanced.length - 1];
            const nextGroup = groups[i + 1];
            const mergeWithPrevCost = prevGroup
                ? calculateDistance(prevGroup[prevGroup.length - 1], currentGroup[0])
                : Infinity;
            const mergeWithNextCost = nextGroup
                ? calculateDistance(currentGroup[currentGroup.length - 1], nextGroup[0])
                : Infinity;
            if (prevGroup &&
                prevGroup.length + currentGroup.length <= maxSize &&
                mergeWithPrevCost < mergeWithNextCost &&
                mergeWithPrevCost < GROUP_MERGE_THRESHOLD) {
                prevGroup.push(...currentGroup);
            }
            else if (nextGroup &&
                currentGroup.length + nextGroup.length <= maxSize &&
                mergeWithNextCost < GROUP_MERGE_THRESHOLD) {
                currentGroup.push(...nextGroup);
                groups.splice(i + 1, 1);
                balanced.push(currentGroup);
            }
            else {
                balanced.push(currentGroup);
            }
        }
        else {
            while (currentGroup.length > maxSize) {
                const chunk = currentGroup.slice(0, maxSize);
                balanced.push(chunk);
                currentGroup = currentGroup.slice(maxSize);
            }
            if (currentGroup.length > 0) {
                balanced.push(currentGroup);
            }
        }
        i++;
    }
    return balanced.filter((g) => g.length > 0);
}
const createGroups = (onsets, isMobile, settings) => {
    if (onsets.length === 0)
        return [];
    const { minGroupSize, maxGroupSize } = settings;
    const sortedOnsets = [...onsets].sort((a, b) => a.time - b.time);
    if (sortedOnsets.length < minGroupSize) {
        return [sortedOnsets];
    }
    const processedOnsets = detectStreams(sortedOnsets, settings);
    const adaptiveGap = calculateAdaptiveGap(processedOnsets, settings);
    const initialGroups = [];
    let currentGroup = [];
    for (const onset of processedOnsets) {
        if (currentGroup.length === 0) {
            currentGroup.push(onset);
        }
        else {
            const lastOnset = currentGroup[currentGroup.length - 1];
            const timeDiff = (onset.time - lastOnset.time) * 1000;
            const strengthFactor = (onset.strength + lastOnset.strength) / 2 > STRENGTH_THRESHOLD
                ? 1.2
                : 1.0;
            const effectiveGap = adaptiveGap * strengthFactor;
            if ((timeDiff <= effectiveGap || onset.noteStyle === "stream") &&
                currentGroup.length < maxGroupSize) {
                currentGroup.push(onset);
            }
            else {
                if (currentGroup.length > 0) {
                    initialGroups.push(currentGroup);
                }
                currentGroup = [onset];
            }
        }
    }
    if (currentGroup.length > 0) {
        initialGroups.push(currentGroup);
    }
    const balancedGroups = balanceGroups(initialGroups, minGroupSize, maxGroupSize);
    return optimizeForGeometricShapes(balancedGroups, maxGroupSize);
};
exports.createGroups = createGroups;

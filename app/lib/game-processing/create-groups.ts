import { OnsetData } from "@/lib/shared/types";

const MIN_MOBILE_GROUP_SIZE = 3;
const MAX_MOBILE_GROUP_SIZE = 6;
const MIN_DESKTOP_GROUP_SIZE = 3;
const MAX_DESKTOP_GROUP_SIZE = 8;

const TIME_WEIGHT = 0.7;
const STRENGTH_WEIGHT = 0.3;
const PATTERN_WEIGHT = 0.1;
const TIME_SCALE_FACTOR = 1000;
const TIME_NORMALIZATION_FACTOR = 500;
const MAX_TIME_GAP_MS = 500;
const STREAM_TIME_GAP_MS = 200;
const MIN_STREAM_SIZE = 3;
const STRENGTH_THRESHOLD = 0.35;
const ADAPTIVE_GAP_MULTIPLIER = 1.1;
const GROUP_MERGE_THRESHOLD = 1.2;

const MIN_REACTION_TIME_MS = 60;
const MERGE_THRESHOLD_MS = 40;
const MERGE_STRENGTH_BOOST = 0.05;
const FLOW_GROUP_MAX_SIZE = 5;
const FLOW_CONTINUITY_BONUS = 0.025;
const DIFFICULTY_REDUCTION_FACTOR = 1;
const MOBILE_COMPLEXITY_REDUCTION = 0.6;
const CONTINUITY_TIME_THRESHOLD = 300;

const getMinMax = (isMobile: boolean) => ({
  min: isMobile ? MIN_MOBILE_GROUP_SIZE : MIN_DESKTOP_GROUP_SIZE,
  max: isMobile ? MAX_MOBILE_GROUP_SIZE : MAX_DESKTOP_GROUP_SIZE,
});

function calculateDistance(a: OnsetData, b: OnsetData): number {
  const timeDiff = Math.abs(a.time - b.time) * TIME_SCALE_FACTOR;
  const strengthDiff = Math.abs(a.strength - b.strength);
  const patternDiff = a.patternId === b.patternId ? 0 : 1;
  return (
    TIME_WEIGHT * (timeDiff / TIME_NORMALIZATION_FACTOR) +
    STRENGTH_WEIGHT * strengthDiff +
    PATTERN_WEIGHT * patternDiff
  );
}

function mergeCloseNotes(onsets: OnsetData[]): OnsetData[] {
  if (onsets.length < 2) return onsets;
  
  const merged: OnsetData[] = [];
  let i = 0;
  
  while (i < onsets.length) {
    const currentNote = onsets[i];
    const closeNotes: OnsetData[] = [currentNote];
    let j = i + 1;
    
    while (
      j < onsets.length && 
      (onsets[j].time - currentNote.time) * 1000 < MERGE_THRESHOLD_MS
    ) {
      closeNotes.push(onsets[j]);
      j++;
    }
    
    if (closeNotes.length > 1) {
      const avgTime = closeNotes.reduce((sum, note) => sum + note.time, 0) / closeNotes.length;
      const maxStrength = Math.max(...closeNotes.map(note => note.strength));
      const mergedStrength = Math.min(1.0, maxStrength + MERGE_STRENGTH_BOOST);
      
      const mergedNote: OnsetData = {
        ...currentNote,
        time: avgTime,
        strength: mergedStrength,
        noteStyle: "single",
        subOnsets: closeNotes,
      };
      
      merged.push(mergedNote);
    } else {
      merged.push(currentNote);
    }
    
    i = j;
  }
  
  return merged;
}

function calculateAdaptiveGap(onsets: OnsetData[]): number {
  if (onsets.length < 2) return MAX_TIME_GAP_MS;
  
  const totalMusicDuration = onsets.length > 0 ? 
    (onsets[onsets.length - 1].time - onsets[0].time) * 1000 : 180000;
  
  const intervals: number[] = [];
  for (let i = 1; i < onsets.length; i++) {
    intervals.push((onsets[i].time - onsets[i - 1].time) * 1000);
  }
  intervals.sort((a, b) => a - b);
  
  const median = intervals[Math.floor(intervals.length * 0.5)];
  const q25 = intervals[Math.floor(intervals.length * 0.25)];
  const q75 = intervals[Math.floor(intervals.length * 0.75)];
  
  const durationScale = Math.min(1.5, Math.max(0.6, totalMusicDuration / 180000));
  
  const baseGap = (median * 0.5 + q25 * 0.3 + q75 * 0.2) * ADAPTIVE_GAP_MULTIPLIER;
  const scaledGap = baseGap * durationScale;
  
  const maxGapForDuration = Math.min(MAX_TIME_GAP_MS, totalMusicDuration * 0.02);
  const adaptiveGap = Math.min(maxGapForDuration, scaledGap);
  
  return Math.max(MIN_REACTION_TIME_MS, adaptiveGap);
}

function detectStreams(onsets: OnsetData[]): OnsetData[] {
  const result: OnsetData[] = [];
  let i = 0;
  
  while (i < onsets.length) {
    const streamGroup = [onsets[i]];
    let j = i + 1;
    
    while (
      j < onsets.length &&
      (onsets[j].time - onsets[j - 1].time) * 1000 <= STREAM_TIME_GAP_MS &&
      Math.abs(onsets[j].strength - onsets[j - 1].strength) < 0.35 &&
      streamGroup.length < 6
    ) {
      streamGroup.push(onsets[j]);
      j++;
    }
    
    if (streamGroup.length >= MIN_STREAM_SIZE) {
      const avgStrength = streamGroup.reduce((sum, o) => sum + o.strength, 0) / streamGroup.length;
      result.push({
        ...streamGroup[0],
        noteStyle: "stream",
        strength: Math.max(avgStrength, STRENGTH_THRESHOLD),
        subOnsets: streamGroup,
      });
    } else {
      result.push(...streamGroup);
    }
    i = j;
  }
  return result;
}

function optimizeForFlow(groups: OnsetData[][], maxSize: number): OnsetData[][] {
  const optimized: OnsetData[][] = [];
  
  for (let i = 0; i < groups.length; i++) {
    const currentGroup = groups[i];
    
    if (currentGroup.length === 0) continue;
    
    if (currentGroup.length > maxSize) {
      const targetChunks = Math.ceil(currentGroup.length / FLOW_GROUP_MAX_SIZE);
      const chunkSize = Math.ceil(currentGroup.length / targetChunks);
      
      for (let j = 0; j < currentGroup.length; j += chunkSize) {
        const chunk = currentGroup.slice(j, j + chunkSize);
        if (chunk.length > 0) {
          optimized.push(chunk);
        }
      }
      continue;
    }
    
    if (currentGroup.length > FLOW_GROUP_MAX_SIZE && currentGroup.length <= maxSize) {
      const shouldSplit = currentGroup.length > 5 || hasComplexTiming(currentGroup);
      
      if (shouldSplit) {
        const midPoint = Math.ceil(currentGroup.length / 2);
        optimized.push(currentGroup.slice(0, midPoint));
        if (currentGroup.length - midPoint > 0) {
          optimized.push(currentGroup.slice(midPoint));
        }
      } else {
        optimized.push(currentGroup);
      }
      continue;
    }
    
    optimized.push(currentGroup);
  }
  
  return optimized;
}

function optimizeForFlowWithDuration(groups: OnsetData[][], maxSize: number, totalMusicDuration: number): OnsetData[][] {
  const optimized: OnsetData[][] = [];
  
  const durationScale = Math.min(1.4, Math.max(0.6, totalMusicDuration / 180000));
  const adaptiveMaxSize = Math.floor(maxSize * durationScale);
  const adaptiveFlowGroupMaxSize = Math.floor(FLOW_GROUP_MAX_SIZE * durationScale);
  
  for (let i = 0; i < groups.length; i++) {
    const currentGroup = groups[i];
    
    if (currentGroup.length === 0) continue;
    
    const groupTimeSpan = currentGroup.length > 1 ? 
      (currentGroup[currentGroup.length - 1].time - currentGroup[0].time) * 1000 : 0;
    const normalizedGroupSpan = groupTimeSpan / totalMusicDuration;
    
    if (currentGroup.length > adaptiveMaxSize || normalizedGroupSpan > 0.05) {
      const targetChunks = Math.ceil(currentGroup.length / adaptiveFlowGroupMaxSize);
      const chunkSize = Math.ceil(currentGroup.length / targetChunks);
      
      for (let j = 0; j < currentGroup.length; j += chunkSize) {
        const chunk = currentGroup.slice(j, j + chunkSize);
        if (chunk.length > 0) {
          optimized.push(chunk);
        }
      }
      continue;
    }
    
    if (currentGroup.length > adaptiveFlowGroupMaxSize && currentGroup.length <= adaptiveMaxSize) {
      const shouldSplit = currentGroup.length > 5 || 
                         hasComplexTiming(currentGroup) || 
                         normalizedGroupSpan > 0.03;
      
      if (shouldSplit) {
        const midPoint = Math.ceil(currentGroup.length / 2);
        optimized.push(currentGroup.slice(0, midPoint));
        if (currentGroup.length - midPoint > 0) {
          optimized.push(currentGroup.slice(midPoint));
        }
      } else {
        optimized.push(currentGroup);
      }
      continue;
    }
    
    optimized.push(currentGroup);
  }
  
  return optimized;
}

function hasComplexTiming(group: OnsetData[]): boolean {
  if (group.length < 3) return false;
  
  const intervals = [];
  for (let i = 1; i < group.length; i++) {
    intervals.push((group[i].time - group[i - 1].time) * 1000);
  }
  
  const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  const variance = intervals.reduce((sum, interval) => sum + Math.pow(interval - avgInterval, 2), 0) / intervals.length;
  const stdDev = Math.sqrt(variance);
  
  return stdDev > avgInterval * 0.5;
}

function balanceGroups(
  groups: OnsetData[][],
  minSize: number,
  maxSize: number
): OnsetData[][] {
  const balanced: OnsetData[][] = [];
  let i = 0;

  while (i < groups.length) {
    let currentGroup = groups[i];

    if (currentGroup.length < minSize) {
      let mergedGroup = [...currentGroup];
      let j = i + 1;
      
      while (j < groups.length && mergedGroup.length < minSize) {
        const nextGroup = groups[j];
        
        if (mergedGroup.length + nextGroup.length <= maxSize) {
          const timeDiff = nextGroup.length > 0 && mergedGroup.length > 0 ? 
            (nextGroup[0].time - mergedGroup[mergedGroup.length - 1].time) * 1000 : 0;
          
          if (timeDiff < MAX_TIME_GAP_MS * 2) {
            mergedGroup.push(...nextGroup);
            j++;
          } else {
            break;
          }
        } else {
          break;
        }
      }
      
      if (mergedGroup.length >= minSize) {
        balanced.push(mergedGroup);
        i = j;
      } else {
        if (i + 1 < groups.length) {
          const nextGroup = groups[i + 1];
          if (currentGroup.length + nextGroup.length <= maxSize) {
            balanced.push([...currentGroup, ...nextGroup]);
            i += 2;
          } else {
            balanced.push(currentGroup);
            i++;
          }
        } else {
          if (balanced.length > 0) {
            const lastGroup = balanced[balanced.length - 1];
            if (lastGroup.length + currentGroup.length <= maxSize) {
              lastGroup.push(...currentGroup);
            } else {
              balanced.push(currentGroup);
            }
          } else {
            balanced.push(currentGroup);
          }
          i++;
        }
      }
    } else {
      while (currentGroup.length > maxSize) {
        const optimalSize = Math.min(maxSize, FLOW_GROUP_MAX_SIZE);
        const chunk = currentGroup.slice(0, optimalSize);
        balanced.push(chunk);
        currentGroup = currentGroup.slice(optimalSize);
      }
      if (currentGroup.length > 0) {
        balanced.push(currentGroup);
      }
      i++;
    }
  }
  
  return balanced.filter((g) => g.length >= minSize);
}

function calculateFlowScore(group1: OnsetData[], group2: OnsetData[]): number {
  if (group1.length === 0 || group2.length === 0) return 0;
  
  const timeDiff = (group2[0].time - group1[group1.length - 1].time) * 1000;
  const strengthDiff = Math.abs(group1[group1.length - 1].strength - group2[0].strength);
  
  const timeScore = Math.max(0, 1 - timeDiff / (MAX_TIME_GAP_MS * 2));
  const strengthScore = Math.max(0, 1 - strengthDiff * 2);
  
  return (timeScore + strengthScore) / 2;
}

function applyDifficultyScaling(groups: OnsetData[][], isMobile: boolean): OnsetData[][] {
  const scaledGroups: OnsetData[][] = [];
  
  for (const group of groups) {
    if (group.length <= 2) {
      scaledGroups.push(group);
      continue;
    }
    
    const complexityFactor = isMobile ? MOBILE_COMPLEXITY_REDUCTION : DIFFICULTY_REDUCTION_FACTOR;
    const shouldReduce = group.length > 4 || (isMobile && group.length > 3);
    
    if (shouldReduce) {
      const reducedGroup = selectNotesForReduction(group, complexityFactor);
      scaledGroups.push(reducedGroup);
    } else {
      scaledGroups.push(group);
    }
  }
  
  return scaledGroups;
}

function selectNotesForReduction(group: OnsetData[], reductionFactor: number): OnsetData[] {
  const targetSize = Math.max(2, Math.floor(group.length * reductionFactor));
  
  if (targetSize >= group.length) return group;
  
  const selected: OnsetData[] = [];
  
  selected.push(group[0]);
  
  if (group.length > 1) {
    selected.push(group[group.length - 1]);
  }
  
  const remaining = group.slice(1, -1);
  const needed = targetSize - selected.length;
  
  if (needed > 0 && remaining.length > 0) {
    const sortedByStrength = remaining
      .map((note, index) => ({ note, index }))
      .sort((a, b) => b.note.strength - a.note.strength)
      .slice(0, needed);
    
    sortedByStrength.sort((a, b) => a.index - b.index);
    
    for (const { note } of sortedByStrength) {
      const insertIndex = selected.findIndex(s => s.time > note.time);
      if (insertIndex === -1) {
        selected.push(note);
      } else {
        selected.splice(insertIndex, 0, note);
      }
    }
  }
  
  return selected;
}

function ensureContinuityWithDuration(groups: OnsetData[][], totalMusicDuration: number): OnsetData[][] {
  const result: OnsetData[][] = [];
  
  const baseContinuityThreshold = CONTINUITY_TIME_THRESHOLD;
  const durationScale = Math.min(1.5, Math.max(0.5, totalMusicDuration / 180000));
  const adaptiveContinuityThreshold = baseContinuityThreshold * durationScale;
  
  const maxNormalizedGap = 0.025;
  
  for (let i = 0; i < groups.length; i++) {
    const currentGroup = groups[i];
    result.push(currentGroup);
    
    if (i < groups.length - 1) {
      const nextGroup = groups[i + 1];
      
      if (currentGroup.length > 0 && nextGroup.length > 0) {
        const timeDiff = (nextGroup[0].time - currentGroup[currentGroup.length - 1].time) * 1000;
        const normalizedGap = timeDiff / totalMusicDuration;
        
        if (timeDiff > adaptiveContinuityThreshold || normalizedGap > maxNormalizedGap) {
          const transitionTime = currentGroup[currentGroup.length - 1].time + (timeDiff / 1000) * 0.4;
          const transitionNote: OnsetData = {
            ...currentGroup[currentGroup.length - 1],
            time: transitionTime,
            strength: Math.min(
              currentGroup[currentGroup.length - 1].strength, 
              nextGroup[0].strength
            ) * 0.7,
            type: "mid"
          };
          
          result.push([transitionNote]);
        }
      }
    }
  }
  
  return result;
}

export const createGroups = (
  onsets: OnsetData[],
  isMobile: boolean
): OnsetData[][] => {
  if (onsets.length === 0) return [];
  
  const { min: MIN_GROUP_SIZE, max: MAX_GROUP_SIZE } = getMinMax(isMobile);
  const sortedOnsets = [...onsets].sort((a, b) => a.time - b.time);
  
  if (sortedOnsets.length < MIN_GROUP_SIZE) {
    return [sortedOnsets];
  }

  const totalMusicDuration = sortedOnsets.length > 0 ? 
    (sortedOnsets[sortedOnsets.length - 1].time - sortedOnsets[0].time) * 1000 : 180000;

  const processedOnsets = detectStreams(sortedOnsets);
  const adaptiveGap = calculateAdaptiveGap(processedOnsets);

  const initialGroups: OnsetData[][] = [];
  let currentGroup: OnsetData[] = [];
  
  for (const onset of processedOnsets) {
    if (currentGroup.length === 0) {
      currentGroup.push(onset);
    } else {
      const lastOnset = currentGroup[currentGroup.length - 1];
      const timeDiff = (onset.time - lastOnset.time) * 1000;
      
      const durationScale = Math.min(1.3, Math.max(0.7, totalMusicDuration / 180000));
      const complexityReduction = isMobile ? MOBILE_COMPLEXITY_REDUCTION : DIFFICULTY_REDUCTION_FACTOR;
      const effectiveGap = adaptiveGap * complexityReduction * durationScale;
      
      const normalizedTimeDiff = timeDiff / totalMusicDuration;
      const maxNormalizedGap = 0.015;
      
      if (
        timeDiff <= effectiveGap &&
        normalizedTimeDiff <= maxNormalizedGap &&
        currentGroup.length < MAX_GROUP_SIZE &&
        onset.noteStyle !== "stream" &&
        !wouldCreateComplexPattern(currentGroup, onset)
      ) {
        currentGroup.push(onset);
      } else {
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

  const flowOptimized = optimizeForFlowWithDuration(initialGroups, MAX_GROUP_SIZE, totalMusicDuration);
  const balancedGroups = balanceGroups(flowOptimized, MIN_GROUP_SIZE, MAX_GROUP_SIZE);
  const scaledGroups = applyDifficultyScaling(balancedGroups, isMobile);
  const continuousGroups = ensureContinuityWithDuration(scaledGroups, totalMusicDuration);

  return continuousGroups.filter(group => group.length >= MIN_GROUP_SIZE);
};

function wouldCreateComplexPattern(currentGroup: OnsetData[], newOnset: OnsetData): boolean {
  if (currentGroup.length < 2) return false;
  
  const lastInterval = (currentGroup[currentGroup.length - 1].time - currentGroup[currentGroup.length - 2].time) * 1000;
  const newInterval = (newOnset.time - currentGroup[currentGroup.length - 1].time) * 1000;
  
  const intervalRatio = Math.max(lastInterval, newInterval) / Math.min(lastInterval, newInterval);
  
  return intervalRatio > 2.5 && Math.min(lastInterval, newInterval) < 150;
}

import { OnsetData } from "../shared/types";

// Enhanced group size constraints for better playability
const MIN_MOBILE_GROUP_SIZE = 3;
const MAX_MOBILE_GROUP_SIZE = 6;
const MIN_DESKTOP_GROUP_SIZE = 3;
const MAX_DESKTOP_GROUP_SIZE = 8;

// Enhanced timing parameters for better flow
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

// Enhanced flow-based grouping parameters
const FLOW_GROUP_MAX_SIZE = 10
const FLOW_CONTINUITY_BONUS = 0.3;
const DIFFICULTY_REDUCTION_FACTOR = 0.8;
const MOBILE_COMPLEXITY_REDUCTION = 0.6;
const CONTINUITY_TIME_THRESHOLD = 1000;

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

function calculateAdaptiveGap(onsets: OnsetData[]): number {
  if (onsets.length < 2) return MAX_TIME_GAP_MS;
  const intervals: number[] = [];
  for (let i = 1; i < onsets.length; i++) {
    intervals.push((onsets[i].time - onsets[i - 1].time) * 1000);
  }
  intervals.sort((a, b) => a - b);
  
  // Use median for more stable gap calculation
  const median = intervals[Math.floor(intervals.length * 0.5)];
  const q25 = intervals[Math.floor(intervals.length * 0.25)];
  
  // More conservative gap calculation
  const adaptiveGap = Math.min(MAX_TIME_GAP_MS, (median + q25) / 2 * ADAPTIVE_GAP_MULTIPLIER);
  return Math.max(120, adaptiveGap);
}

function detectStreams(onsets: OnsetData[]): OnsetData[] {
  const result: OnsetData[] = [];
  let i = 0;
  
  while (i < onsets.length) {
    const streamGroup = [onsets[i]];
    let j = i + 1;
    
    // Enhanced stream detection with better criteria
    while (
      j < onsets.length &&
      (onsets[j].time - onsets[j - 1].time) * 1000 <= STREAM_TIME_GAP_MS &&
      Math.abs(onsets[j].strength - onsets[j - 1].strength) < 0.35 &&
      streamGroup.length < 6 // Limit stream size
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
    
    // Enhanced size optimization for better playability
    if (currentGroup.length > maxSize) {
      // Split large groups more intelligently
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
    
    // For medium groups, check if splitting improves playability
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
    
    // Small groups are kept as-is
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
  
  // Check for highly variable timing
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
      const nextGroup = groups[i + 1];
      
      // Enhanced merging logic with flow consideration
      if (
        nextGroup &&
        currentGroup.length + nextGroup.length <= maxSize &&
        nextGroup.length <= maxSize * 0.6 // More conservative merging
      ) {
        const timeDiff = (nextGroup[0].time - currentGroup[currentGroup.length - 1].time) * 1000;
        const flowScore = calculateFlowScore(currentGroup, nextGroup);
        
        if (timeDiff < MAX_TIME_GAP_MS * 1.3 && flowScore > 0.3) {
          currentGroup.push(...nextGroup);
          groups.splice(i + 1, 1);
          balanced.push(currentGroup);
        } else {
          balanced.push(currentGroup);
        }
      } else {
        balanced.push(currentGroup);
      }
    } else {
      // Enhanced splitting for overly large groups
      while (currentGroup.length > maxSize) {
        const optimalSize = Math.min(maxSize, FLOW_GROUP_MAX_SIZE);
        const chunk = currentGroup.slice(0, optimalSize);
        balanced.push(chunk);
        currentGroup = currentGroup.slice(optimalSize);
      }
      if (currentGroup.length > 0) {
        balanced.push(currentGroup);
      }
    }
    i++;
  }
  
  return balanced.filter((g) => g.length > 0);
}

function calculateFlowScore(group1: OnsetData[], group2: OnsetData[]): number {
  if (group1.length === 0 || group2.length === 0) return 0;
  
  const timeDiff = (group2[0].time - group1[group1.length - 1].time) * 1000;
  const strengthDiff = Math.abs(group1[group1.length - 1].strength - group2[0].strength);
  
  // Better flow = smaller time gap and similar strength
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
    
    // Enhanced difficulty scaling
    const complexityFactor = isMobile ? MOBILE_COMPLEXITY_REDUCTION : DIFFICULTY_REDUCTION_FACTOR;
    const shouldReduce = group.length > 4 || (isMobile && group.length > 3);
    
    if (shouldReduce) {
      // Smarter note selection that preserves rhythm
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
  
  // Always keep first and last notes
  selected.push(group[0]);
  
  if (group.length > 1) {
    selected.push(group[group.length - 1]);
  }
  
  // Select intermediate notes based on strength and timing
  const remaining = group.slice(1, -1);
  const needed = targetSize - selected.length;
  
  if (needed > 0 && remaining.length > 0) {
    // Sort by strength and select strongest notes
    const sortedByStrength = remaining
      .map((note, index) => ({ note, index }))
      .sort((a, b) => b.note.strength - a.note.strength)
      .slice(0, needed);
    
    // Sort back by original order
    sortedByStrength.sort((a, b) => a.index - b.index);
    
    // Insert in correct positions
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

function ensureContinuity(groups: OnsetData[][]): OnsetData[][] {
  const result: OnsetData[][] = [];
  
  for (let i = 0; i < groups.length; i++) {
    const currentGroup = groups[i];
    result.push(currentGroup);
    
    // Check for large gaps between groups
    if (i < groups.length - 1) {
      const nextGroup = groups[i + 1];
      
      if (currentGroup.length > 0 && nextGroup.length > 0) {
        const timeDiff = (nextGroup[0].time - currentGroup[currentGroup.length - 1].time) * 1000;
        
        // Add transitional notes for very large gaps
        if (timeDiff > CONTINUITY_TIME_THRESHOLD) {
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

  // 1. Enhanced stream detection
  const processedOnsets = detectStreams(sortedOnsets);

  // 2. Calculate more conservative adaptive gap
  const adaptiveGap = calculateAdaptiveGap(processedOnsets);

  // 3. Create initial groups with enhanced flow-optimized timing
  const initialGroups: OnsetData[][] = [];
  let currentGroup: OnsetData[] = [];
  
  for (const onset of processedOnsets) {
    if (currentGroup.length === 0) {
      currentGroup.push(onset);
    } else {
      const lastOnset = currentGroup[currentGroup.length - 1];
      const timeDiff = (onset.time - lastOnset.time) * 1000;
      
      // Enhanced grouping criteria for better flow
      const effectiveGap = adaptiveGap * (isMobile ? MOBILE_COMPLEXITY_REDUCTION : DIFFICULTY_REDUCTION_FACTOR);
      
      if (
        timeDiff <= effectiveGap &&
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

  // 4. Enhanced flow optimization
  const flowOptimized = optimizeForFlow(initialGroups, MAX_GROUP_SIZE);
  
  // 5. Enhanced group balancing
  const balancedGroups = balanceGroups(flowOptimized, MIN_GROUP_SIZE, MAX_GROUP_SIZE);
  
  // 6. Enhanced difficulty scaling
  const scaledGroups = applyDifficultyScaling(balancedGroups, isMobile);
  
  // 7. Enhanced continuity management
  const continuousGroups = ensureContinuity(scaledGroups);

  return continuousGroups;
};

function wouldCreateComplexPattern(currentGroup: OnsetData[], newOnset: OnsetData): boolean {
  if (currentGroup.length < 2) return false;
  
  // Check if adding this note would create a complex timing pattern
  const lastInterval = (currentGroup[currentGroup.length - 1].time - currentGroup[currentGroup.length - 2].time) * 1000;
  const newInterval = (newOnset.time - currentGroup[currentGroup.length - 1].time) * 1000;
  
  // Avoid rapid timing changes
  const intervalRatio = Math.max(lastInterval, newInterval) / Math.min(lastInterval, newInterval);
  
  return intervalRatio > 2.5 && Math.min(lastInterval, newInterval) < 150;
}

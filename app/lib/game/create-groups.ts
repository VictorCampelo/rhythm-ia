import { OnsetData } from "../shared/types";

const MIN_MOBILE_GROUP_SIZE = 2;
const MAX_MOBILE_GROUP_SIZE = 3;
const MIN_DESKTOP_GROUP_SIZE = 3;
const MAX_DESKTOP_GROUP_SIZE = 10;
const TIME_WEIGHT = 0.8;
const STRENGTH_WEIGHT = 0.15;
const PATTERN_WEIGHT = 0.05;
const TIME_SCALE_FACTOR = 1000;
const TIME_NORMALIZATION_FACTOR = 800;
const MAX_CLUSTERING_ITERATIONS = 100;
const CENTROID_CHANGE_THRESHOLD = 0.001;
const AVERAGE_GROUP_SIZE_DIVISOR = 2;
const MAX_TIME_GAP_MS = 350;
const STREAM_TIME_GAP_MS = 110;

const getMinMax = (isMobile: boolean) => ({
  min: isMobile ? MIN_MOBILE_GROUP_SIZE : MIN_DESKTOP_GROUP_SIZE,
  max: isMobile ? MAX_MOBILE_GROUP_SIZE : MAX_DESKTOP_GROUP_SIZE,
});

const calculateDistance = (a: OnsetData, b: OnsetData): number => {
  const timeDiff = Math.abs(a.time - b.time) * TIME_SCALE_FACTOR;
  const strengthDiff = Math.abs(a.strength - b.strength);
  const patternDiff = a.patternId === b.patternId ? 0 : 1;

  return (
    TIME_WEIGHT * (timeDiff / TIME_NORMALIZATION_FACTOR) +
    STRENGTH_WEIGHT * strengthDiff +
    PATTERN_WEIGHT * patternDiff
  );
};

const kMeansClustering = (onsets: OnsetData[], k: number): OnsetData[][] => {
  if (onsets.length === 0) return [];
  if (onsets.length <= k) return onsets.map((onset) => [onset]);

  let centroids = onsets.slice(0, k);
  let clusters: OnsetData[][] = Array(k).fill([]);
  let changed = true;
  let iterations = 0;

  while (changed && iterations < MAX_CLUSTERING_ITERATIONS) {
    changed = false;
    clusters = Array(k)
      .fill([])
      .map(() => []);

    for (const onset of onsets) {
      let minDistance = Infinity;
      let clusterIndex = 0;

      for (let i = 0; i < centroids.length; i++) {
        const distance = calculateDistance(onset, centroids[i]);
        if (distance < minDistance) {
          minDistance = distance;
          clusterIndex = i;
        }
      }

      clusters[clusterIndex].push(onset);
    }

    for (let i = 0; i < k; i++) {
      if (clusters[i].length === 0) continue;

      const newCentroid = clusters[i].reduce(
        (acc, onset) => ({
          time: acc.time + onset.time,
          strength: acc.strength + onset.strength,
          patternId: onset.patternId,
        }),
        { time: 0, strength: 0, patternId: clusters[i][0].patternId }
      );

      newCentroid.time /= clusters[i].length;
      newCentroid.strength /= clusters[i].length;

      if (
        calculateDistance(newCentroid as OnsetData, centroids[i]) >
        CENTROID_CHANGE_THRESHOLD
      ) {
        centroids[i] = newCentroid as OnsetData;
        changed = true;
      }
    }

    iterations++;
  }

  return clusters.filter((cluster) => cluster.length > 0);
};

export const createGroups = (onsets: OnsetData[], isMobile: boolean): OnsetData[][] => {
  if (onsets.length === 0) return [];

  const MAX_GROUP_SIZE = isMobile ? MAX_MOBILE_GROUP_SIZE : MAX_DESKTOP_GROUP_SIZE;
  const sortedOnsets = [...onsets].sort((a, b) => a.time - b.time);

  const condensedOnsets: OnsetData[] = [];
  let i = 0;
  while (i < sortedOnsets.length) {
    const streamCandidateGroup = [sortedOnsets[i]];
    let j = i + 1;
    while (j < sortedOnsets.length && (sortedOnsets[j].time - sortedOnsets[j - 1].time) * 1000 <= STREAM_TIME_GAP_MS) {
      streamCandidateGroup.push(sortedOnsets[j]);
      j++;
    }

    if (streamCandidateGroup.length > 1) {
      const firstOnset = streamCandidateGroup[0];
      condensedOnsets.push({
        ...firstOnset,
        noteStyle: 'stream',
        subOnsets: streamCandidateGroup,
      });
      i = j;
    } else {
      condensedOnsets.push(sortedOnsets[i]);
      i++;
    }
  }

  const groups: OnsetData[][] = [];
  let currentGroup: OnsetData[] = [];

  for (const onset of condensedOnsets) {
    if (currentGroup.length === 0) {
      currentGroup.push(onset);
    } else {
      const lastOnset = currentGroup[currentGroup.length - 1];
      const timeDiff = (onset.time - lastOnset.time) * 1000;

      if (timeDiff <= MAX_TIME_GAP_MS && currentGroup.length < MAX_GROUP_SIZE) {
        currentGroup.push(onset);
      } else {
        groups.push(currentGroup);
        currentGroup = [onset];
      }
    }
  }

  if (currentGroup.length > 0) {
    groups.push(currentGroup);
  }

  return groups;
};

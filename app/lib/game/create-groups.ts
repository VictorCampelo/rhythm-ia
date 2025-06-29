import { OnsetData } from "../shared/types";

const getMinMax = (isMobile: boolean) => ({
  min: isMobile ? 2 : 3,
  max: isMobile ? 4 : 6,
});

const calculateDistance = (a: OnsetData, b: OnsetData): number => {
  const timeWeight = 0.65;
  const strengthWeight = 0.25;
  const patternWeight = 0.1;

  const timeDiff = Math.abs(a.time - b.time) * 1000;
  const strengthDiff = Math.abs(a.strength - b.strength);
  const patternDiff = a.patternId === b.patternId ? 0 : 1;

  return (
    timeWeight * (timeDiff / 1200) +
    strengthWeight * strengthDiff +
    patternWeight * patternDiff
  );
};

const kMeansClustering = (onsets: OnsetData[], k: number): OnsetData[][] => {
  if (onsets.length === 0) return [];
  if (onsets.length <= k) return onsets.map((onset) => [onset]);

  let centroids = onsets.slice(0, k);
  let clusters: OnsetData[][] = Array(k).fill([]);
  let changed = true;
  let iterations = 0;

  while (changed && iterations < 100) {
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

      if (calculateDistance(newCentroid as OnsetData, centroids[i]) > 0.001) {
        centroids[i] = newCentroid as OnsetData;
        changed = true;
      }
    }

    iterations++;
  }

  return clusters.filter((cluster) => cluster.length > 0);
};

export const createGroups = (onsets: OnsetData[], isMobile: boolean) => {
  const { min, max } = getMinMax(isMobile);

  const estimatedGroups = Math.ceil(onsets.length / ((min + max) / 2));
  const clusters = kMeansClustering(onsets, estimatedGroups);

  return clusters
    .map((cluster) => cluster.sort((a, b) => a.time - b.time))
    .sort((a, b) => a[0].time - b[0].time)
    .filter((group) => group.length >= min && group.length <= max);
};

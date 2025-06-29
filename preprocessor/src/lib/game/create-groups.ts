import { OnsetData } from "../shared/types";

const MIN_MOBILE_GROUP_SIZE = 3;
const MAX_MOBILE_GROUP_SIZE = 5;
const MIN_DESKTOP_GROUP_SIZE = 3;
const MAX_DESKTOP_GROUP_SIZE = 5;
const MAX_TIME_GAP_MS = 350;
const STREAM_TIME_GAP_MS = 110;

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

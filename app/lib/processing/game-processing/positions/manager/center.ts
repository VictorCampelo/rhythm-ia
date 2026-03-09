import { GenerationSettings, NoteType } from '@/lib/types/game-canvas-types';

export const SECTORS = [
  { x: 0.2, y: 0.2 },
  { x: 0.5, y: 0.2 },
  { x: 0.8, y: 0.2 },
  { x: 0.2, y: 0.5 },
  { x: 0.5, y: 0.5 },
  { x: 0.8, y: 0.5 },
  { x: 0.2, y: 0.8 },
  { x: 0.5, y: 0.8 },
  { x: 0.8, y: 0.8 },
];

export const SECTOR_VARIATION = 0.06;
const TYPE_TO_SECTORS: Record<NoteType, number[]> = {
  bass: [6, 3, 7, 0],
  mid: [4, 1, 7, 3, 5],
  treble: [2, 5, 1, 8],
  full: [4, 3, 5, 1, 7],
};

interface FindGroupCenterParams {
  groupId: number;
  groupSize: number;
  dominantType: NoteType;
  currentSector: number;
  usedPositions: { x: number; y: number; groupId: number; time: number }[];
  rng: () => number;
  settings: GenerationSettings;
}

export function findGroupCenter({
  groupId,
  groupSize,
  dominantType,
  currentSector,
  usedPositions,
  rng,
  settings,
}: FindGroupCenterParams): {
  center: { x: number; y: number };
  nextSector: number;
} {
  const footprintPadding = Math.min(
    0.18,
    Math.max(
      settings.minSpacing * (1 + Math.max(0, groupSize - 1) * 0.18),
      settings.minDist * 0.6
    )
  );
  const minDistanceBetweenGroups = settings.groupSpacing + footprintPadding;
  const preferredSectors = TYPE_TO_SECTORS[dominantType];
  const sectorOrder = [
    ...preferredSectors,
    ...SECTORS.map((_, index) => index).filter(
      index => !preferredSectors.includes(index)
    ),
  ];

  for (let attempt = 0; attempt < sectorOrder.length; attempt++) {
    const preferredIndex = (currentSector + attempt) % sectorOrder.length;
    const sectorIndex = sectorOrder[preferredIndex];
    const sector = SECTORS[sectorIndex];

    const angle = rng() * Math.PI * 2;
    const distance = rng() * SECTOR_VARIATION;

    const x = Math.max(
      0.1,
      Math.min(0.9, sector.x + Math.cos(angle) * distance)
    );
    const y = Math.max(
      0.1,
      Math.min(0.9, sector.y + Math.sin(angle) * distance)
    );

    let validPosition = true;
    for (const existing of usedPositions) {
      if (existing.groupId !== groupId) {
        const distance = Math.hypot(x - existing.x, y - existing.y);
        if (distance < minDistanceBetweenGroups) {
          validPosition = false;
          break;
        }
      }
    }

    if (validPosition) {
      return {
        center: { x, y },
        nextSector: (preferredIndex + 1) % sectorOrder.length,
      };
    }
  }

  for (let i = 0; i < 50; i++) {
    const x = 0.15 + rng() * 0.7;
    const y = 0.15 + rng() * 0.7;

    let validPosition = true;
    for (const existing of usedPositions) {
      if (existing.groupId !== groupId) {
        const distance = Math.hypot(x - existing.x, y - existing.y);
        if (distance < minDistanceBetweenGroups) {
          validPosition = false;
          break;
        }
      }
    }

    if (validPosition) {
      return { center: { x, y }, nextSector: currentSector };
    }
  }

  const sector = SECTORS[currentSector];
  return {
    center: { x: sector.x, y: sector.y },
    nextSector: (currentSector + 1) % SECTORS.length,
  };
}

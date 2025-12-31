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

export const MIN_DISTANCE_BETWEEN_GROUPS = 0.3;
export const SECTOR_VARIATION = 0.06;

export function findGroupCenter(
  groupId: number,
  currentSector: number,
  usedPositions: { x: number; y: number; groupId: number; time: number }[],
  rng: () => number
): { center: { x: number; y: number }; nextSector: number } {
  for (let attempt = 0; attempt < SECTORS.length; attempt++) {
    const sectorIndex = (currentSector + attempt) % SECTORS.length;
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
        if (distance < MIN_DISTANCE_BETWEEN_GROUPS) {
          validPosition = false;
          break;
        }
      }
    }

    if (validPosition) {
      return {
        center: { x, y },
        nextSector: (sectorIndex + 1) % SECTORS.length,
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
        if (distance < MIN_DISTANCE_BETWEEN_GROUPS) {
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

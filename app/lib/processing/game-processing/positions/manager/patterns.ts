export function selectPatternForGroup(
  totalNotes: number,
  rng: () => number
): string {
  const useRandomLine = rng() < 0.3;

  if (useRandomLine) {
    return 'line';
  }

  if (totalNotes === 1) {
    return 'single';
  } else if (totalNotes === 2) {
    return 'line';
  } else if (totalNotes === 3) {
    return 'triangle';
  } else if (totalNotes === 4) {
    return 'square';
  } else if (totalNotes === 5) {
    return 'pentagon';
  } else if (totalNotes === 6) {
    return 'hexagon';
  } else if (totalNotes === 7) {
    return 'heptagon';
  } else if (totalNotes === 8) {
    return 'octagon';
  } else if (totalNotes <= 12) {
    return 'double-circle';
  } else {
    return 'circle';
  }
}

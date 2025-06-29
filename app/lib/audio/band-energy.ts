export const calculateBandEnergy = (frame: Float32Array, start: number, end: number): number => {
  if (start >= end || start < 0 || end < 0) return 0;
  if (start >= frame.length) return 0;

  const safeEnd = Math.min(end, frame.length);
  const bandSize = safeEnd - start;
  if (bandSize <= 0) return 0;

  let energy = 0;
  for (let i = start; i < safeEnd; i++) {
    const sample = frame[i];
    energy += sample * sample * (1 + i / frame.length * 0.5);
  }

  return energy / bandSize;
};

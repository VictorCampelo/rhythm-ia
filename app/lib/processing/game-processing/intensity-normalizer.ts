export function normalizeIntensity(rawIntensity: number): number {
  const minInput = 0.2;
  const maxInput = 1.0;
  const minOutput = 0.7;
  const maxOutput = 1.0;

  const clamped = Math.max(minInput, Math.min(maxInput, rawIntensity));

  return (
    minOutput +
    ((clamped - minInput) * (maxOutput - minOutput)) / (maxInput - minInput)
  );
}

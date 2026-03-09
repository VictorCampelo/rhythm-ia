/**
 * Normaliza o áudio para um nível alvo (pico ou RMS) para que a análise
 * e a detecção de onsets funcionem de forma mais uniforme em toda a faixa.
 * Reduz a diferença entre trechos muito altos e muito baixos.
 */

const DEFAULT_TARGET_PEAK = 0.95;
const MIN_PEAK_FOR_NORMALIZE = 1e-6;

/**
 * Normaliza o buffer por pico: escala de forma que o valor absoluto máximo
 * seja targetPeak. Assim músicas muito baixas ganham ganho e muito altas
 * são atenuadas, deixando a detecção mais estável.
 */
export function normalizeAudioByPeak(
  buffer: Float32Array,
  targetPeak: number = DEFAULT_TARGET_PEAK
): Float32Array {
  let peak = 0;
  for (let i = 0; i < buffer.length; i++) {
    const abs = Math.abs(buffer[i]);
    if (abs > peak) peak = abs;
  }
  if (peak < MIN_PEAK_FOR_NORMALIZE) return buffer;
  const gain = targetPeak / peak;
  const out = new Float32Array(buffer.length);
  for (let i = 0; i < buffer.length; i++) {
    out[i] = buffer[i] * gain;
  }
  return out;
}

/**
 * Normaliza por RMS (energia média). Melhor para “volume percebido” que pico.
 */
export function normalizeAudioByRMS(
  buffer: Float32Array,
  targetRMS: number = 0.25
): Float32Array {
  let sum = 0;
  for (let i = 0; i < buffer.length; i++) {
    sum += buffer[i] * buffer[i];
  }
  const rms = Math.sqrt(sum / buffer.length);
  if (rms < MIN_PEAK_FOR_NORMALIZE) return buffer;
  const gain = targetRMS / rms;
  const out = new Float32Array(buffer.length);
  for (let i = 0; i < buffer.length; i++) {
    out[i] = buffer[i] * gain;
  }
  return out;
}

/**
 * Aplica normalização por pico (padrão) e retorna o buffer normalizado.
 * Modifica in-place se inPlace === true e evita alocação extra.
 */
export function normalizeAudio(
  buffer: Float32Array,
  options?: { targetPeak?: number; inPlace?: boolean }
): Float32Array {
  const targetPeak = options?.targetPeak ?? DEFAULT_TARGET_PEAK;
  const inPlace = options?.inPlace ?? true;

  let peak = 0;
  for (let i = 0; i < buffer.length; i++) {
    const abs = Math.abs(buffer[i]);
    if (abs > peak) peak = abs;
  }
  if (peak < MIN_PEAK_FOR_NORMALIZE) return buffer;

  const gain = targetPeak / peak;
  if (inPlace) {
    for (let i = 0; i < buffer.length; i++) {
      buffer[i] *= gain;
    }
    return buffer;
  }
  const out = new Float32Array(buffer.length);
  for (let i = 0; i < buffer.length; i++) {
    out[i] = buffer[i] * gain;
  }
  return out;
}

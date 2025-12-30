// Audio synchronization settings
export const DEFAULT_AUDIO_SYNC_OFFSET_MS = 50; // Default offset in milliseconds
export const MIN_AUDIO_SYNC_OFFSET_MS = -100; // Minimum offset (negative = stricter timing)
export const MAX_AUDIO_SYNC_OFFSET_MS = 200; // Maximum offset (positive = more forgiving)
export const AUDIO_SYNC_STEP_MS = 10; // Step size for offset adjustments

// Audio processing constants
export const AUDIO_LATENCY_BUFFER_MS = 20; // Additional buffer for audio latency

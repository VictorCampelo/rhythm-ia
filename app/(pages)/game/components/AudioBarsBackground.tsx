'use client';

import { useCallback, useEffect, useRef } from 'react';

/**
 * Props for the AudioBarsBackground component
 */
interface AudioBarsBackgroundProps {
  /** Whether audio is currently playing */
  isPlaying: boolean;
  /** Array of audio peaks with time and strength values */
  peaks: Array<{ time: number; strength: number }>;
  /** Current playback time in seconds */
  currentTime: number;
  /** Enable performance mode for reduced visual quality but better performance */
  performanceMode?: boolean;
  /** Audio element reference for real-time frequency analysis */
  audioRef?: React.RefObject<HTMLAudioElement>;
}

/** Number of bars to display in normal mode */
const BAR_COUNT_NORMAL = 24;
/** Number of bars to display in performance mode */
const BAR_COUNT_PERFORMANCE = 12;

/** Frame rate limit in milliseconds for normal mode */
const FRAME_INTERVAL_NORMAL = 16;
/** Frame rate limit in milliseconds for performance mode */
const FRAME_INTERVAL_PERFORMANCE = 24;

/** Maximum device pixel ratio to use */
const MAX_DPR = 6;

/** FFT size for audio analysis */
const FFT_SIZE = 256;

/** Time window in seconds to consider peaks as "nearby" */
const PEAK_TIME_WINDOW = 0.8;

/** Divisor for calculating intensity from nearby peaks */
const INTENSITY_DIVISOR = 9;

/** Minimum bar height as fraction of canvas height */
const BAR_MIN_HEIGHT_RATIO = 0.05;

/** Maximum bar height as fraction of canvas height */
const BAR_MAX_HEIGHT_RATIO = 0.7;

/** Initial random bar height minimum */
const INITIAL_BAR_MIN = 0.02;

/** Initial random bar height range */
const INITIAL_BAR_RANGE = 0.1;

/** Gradient start opacity (hex) - brighter for glow effect */
const GRADIENT_START_OPACITY = 'FF';

/** Gradient end opacity (hex) - more transparent for depth */
const GRADIENT_END_OPACITY = '20';

/** Canvas opacity - more transparent for subtle effect */
const CANVAS_OPACITY = 0.6;

/** Number of floating particles */
const PARTICLE_COUNT = 20;

/** Particle opacity */
const PARTICLE_OPACITY = 0.6;

/** Particle size range */
const PARTICLE_SIZE_MIN = 1;
const PARTICLE_SIZE_MAX = 3;

/** Gradient color stop positions */
const GRADIENT_STOP_START = 0;
const GRADIENT_STOP_END = 1;

/** Gradient divisor for gap calculation */
const GAP_DIVISOR = 2;

/** Gap ratio between bars */
const BAR_GAP_RATIO = 0.15;

/** Smoothing factor for bar transitions - even smoother */
const BAR_SMOOTHING_FACTOR = 0.06;

/** Gradient colors for the audio bars (subdued blues and purples) */
const BAR_COLORS = [
  '#3b82f6', // Blue 500
  '#6366f1', // Indigo 500
  '#8b5cf6', // Violet 500
  '#a855f7', // Purple 500
  '#c084fc', // Fuchsia 400
  '#d946ef', // Pink 500
  '#ec4899', // Rose 500
  '#f43f5e', // Red 500
];

/**
 * Calculates the intensity from nearby audio peaks
 * @param peaks - Array of audio peaks
 * @param currentTime - Current playback time
 * @returns Calculated intensity value
 */
const calculateIntensity = (
  peaks: Array<{ time: number; strength: number }>,
  currentTime: number
): number => {
  const nearbyPeaks = peaks.filter(
    p => Math.abs(p.time - currentTime) < PEAK_TIME_WINDOW
  );
  return (
    nearbyPeaks.reduce((sum, p) => sum + p.strength, 0) / INTENSITY_DIVISOR
  );
};

/**
 * AudioBarsBackground - A canvas-based audio visualizer component
 *
 * Renders animated vertical bars that respond to real-time audio frequency data,
 * creating an accurate frequency spectrum visualization.
 * Supports performance mode for lower-end devices.
 */
export default function AudioBarsBackground({
  isPlaying,
  peaks,
  currentTime,
  performanceMode = false,
  audioRef,
}: AudioBarsBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number | null>(null);
  const barsRef = useRef<number[]>([]);
  const lastUpdateRef = useRef<number>(0);
  const particlesRef = useRef<
    Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      life: number;
      maxLife: number;
      color: string;
    }>
  >([]);

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const dataArrayRef = useRef<Uint8Array<ArrayBuffer> | null>(null);

  const barCount = performanceMode ? BAR_COUNT_PERFORMANCE : BAR_COUNT_NORMAL;
  const frameInterval = performanceMode
    ? FRAME_INTERVAL_PERFORMANCE
    : FRAME_INTERVAL_NORMAL;

  // Initialize Web Audio API for real-time frequency analysis
  useEffect(() => {
    const audioElement = audioRef?.current;
    if (!audioElement) return;

    // Create audio context and analyser only once
    if (!audioContextRef.current) {
      const audioContext = new (window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext)();
      audioContextRef.current = audioContext;

      const analyser = audioContext.createAnalyser();
      analyser.fftSize = FFT_SIZE;
      analyser.smoothingTimeConstant = 0.8;
      analyserRef.current = analyser;

      const bufferLength = analyser.frequencyBinCount;
      dataArrayRef.current = new Uint8Array(bufferLength);

      // Connect audio element to analyser
      const source = audioContext.createMediaElementSource(audioElement);
      source.connect(analyser);
      analyser.connect(audioContext.destination);
      sourceRef.current = source;
    }

    return () => {
      // Don't disconnect on cleanup to avoid issues with re-renders
    };
  }, [audioRef]);

  // Resume audio context when playing
  useEffect(() => {
    if (isPlaying && audioContextRef.current?.state === 'suspended') {
      audioContextRef.current.resume();
    }
  }, [isPlaying]);

  /**
   * Get waveform data from the analyser for classic wave visualization
   */
  const getWaveformData = useCallback((): number[] => {
    const analyser = analyserRef.current;
    const dataArray = dataArrayRef.current;

    if (!analyser || !dataArray) {
      return [];
    }

    // Get time-domain data (waveform) instead of frequency data
    analyser.getByteTimeDomainData(dataArray);

    // Map waveform samples to bar count
    const result: number[] = [];
    const sampleCount = dataArray.length;
    const samplesPerBar = Math.floor(sampleCount / barCount);

    for (let i = 0; i < barCount; i++) {
      let sum = 0;
      let count = 0;

      const startSample = i * samplesPerBar;
      const endSample =
        i === barCount - 1 ? sampleCount : (i + 1) * samplesPerBar;

      for (let j = startSample; j < endSample; j++) {
        // Convert from 0-255 range to -1 to 1 range, then take absolute amplitude
        // Multiply by 3 to amplify the waveform for better visibility
        const amplitude = Math.abs((dataArray[j] - 128) / 128) * 3;
        sum += amplitude;
        count++;
      }

      // If this is the last bar, include any remaining samples
      if (i === barCount - 1 && endSample < sampleCount) {
        for (let j = endSample; j < sampleCount; j++) {
          const amplitude = Math.abs((dataArray[j] - 128) / 128) * 3;
          sum += amplitude;
          count++;
        }
      }

      // Average amplitude for this bar
      const average = count > 0 ? sum / count : 0;
      result.push(average);
    }

    return result;
  }, [barCount]);

  /**
   * Main draw function that renders the audio bars on the canvas
   */
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    // Throttle frame rate
    const now = performance.now();
    if (now - lastUpdateRef.current < frameInterval) return;
    lastUpdateRef.current = now;

    // Handle high DPI displays
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    const width = canvas.clientWidth * dpr;
    const height = canvas.clientHeight * dpr;

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    ctx.resetTransform();
    ctx.scale(dpr, dpr);

    const w = canvas.clientWidth;
    const h = canvas.clientHeight;

    ctx.clearRect(0, 0, w, h);

    // Initialize bars if needed
    if (barsRef.current.length !== barCount) {
      barsRef.current = Array(barCount)
        .fill(0)
        .map(() => Math.random() * INITIAL_BAR_RANGE + INITIAL_BAR_MIN);
    }

    // Get waveform data for classic wave visualization
    const waveformData = getWaveformData();
    const hasRealData = waveformData.length > 0 && isPlaying;

    // Calculate overall intensity for particles
    const intensity = hasRealData
      ? waveformData.reduce((a: number, b: number) => a + b, 0) /
        waveformData.length
      : calculateIntensity(peaks, currentTime);

    // Create new particles when audio intensity is high
    if (isPlaying && intensity > 0.15 && Math.random() < intensity * 0.4) {
      const barIndex = Math.floor(Math.random() * barCount);
      const barX = (barIndex * w) / barCount + w / barCount / 2;
      const barH = Math.max(
        h * BAR_MIN_HEIGHT_RATIO,
        barsRef.current[barIndex] * h * BAR_MAX_HEIGHT_RATIO
      );

      particlesRef.current.push({
        x: barX + (Math.random() - 0.5) * 20,
        y: h - barH,
        vx: (Math.random() - 0.5) * 2,
        vy: -Math.random() * 2 - 1,
        size:
          PARTICLE_SIZE_MIN +
          Math.random() * (PARTICLE_SIZE_MAX - PARTICLE_SIZE_MIN),
        life: 0,
        maxLife: 60 + Math.random() * 60,
        color: BAR_COLORS[Math.floor(Math.random() * BAR_COLORS.length)],
      });
    }

    // Update particles
    particlesRef.current = particlesRef.current.filter(
      (particle: {
        x: number;
        y: number;
        vx: number;
        vy: number;
        life: number;
        maxLife: number;
      }) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.1; // gravity
        particle.life++;

        return particle.life < particle.maxLife && particle.y < h + 50;
      }
    );

    // Limit particle count
    if (particlesRef.current.length > PARTICLE_COUNT) {
      particlesRef.current = particlesRef.current.slice(-PARTICLE_COUNT);
    }

    // Update bar heights based on waveform data
    for (let i = 0; i < barCount; i++) {
      let target: number;

      if (hasRealData) {
        // Use waveform data directly - classic wave visualization
        target = waveformData[i] || 0;
      } else if (isPlaying) {
        // Fallback: use peaks-based intensity with natural variation
        const naturalVariation =
          Math.sin(i * 0.8 + currentTime * 8) * 0.2 + 0.8;
        target = intensity * naturalVariation;
      } else {
        // Not playing: minimal ambient animation
        target = INITIAL_BAR_MIN + Math.sin(i * 0.2 + now * 0.0005) * 0.03;
      }

      // Smooth transition for natural feel
      barsRef.current[i] +=
        (target - barsRef.current[i]) * BAR_SMOOTHING_FACTOR;
    }

    // Draw bars with glow effect
    const barWidth = w / barCount;
    const gap = barWidth * BAR_GAP_RATIO;

    for (let i = 0; i < barCount; i++) {
      const x = i * barWidth;
      const barH = Math.max(
        h * BAR_MIN_HEIGHT_RATIO,
        barsRef.current[i] * h * BAR_MAX_HEIGHT_RATIO
      );
      const colorIdx = Math.floor((i / barCount) * BAR_COLORS.length);

      // Draw glow/shadow effect first (skip in performance mode)
      if (!performanceMode) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 0.3;

        const glowGradient = ctx.createLinearGradient(0, h, 0, h - barH * 1.2);
        glowGradient.addColorStop(
          GRADIENT_STOP_START,
          BAR_COLORS[colorIdx] + '60'
        );
        glowGradient.addColorStop(
          GRADIENT_STOP_END,
          BAR_COLORS[colorIdx] + '00'
        );

        ctx.fillStyle = glowGradient;
        ctx.fillRect(
          x + gap / GAP_DIVISOR - 2,
          h - barH * 1.2,
          barWidth - gap + 4,
          barH * 1.2
        );
        ctx.restore();
      }

      // Draw main bar
      const gradient = ctx.createLinearGradient(0, h, 0, h - barH);
      gradient.addColorStop(
        GRADIENT_STOP_START,
        BAR_COLORS[colorIdx] + GRADIENT_START_OPACITY
      );
      gradient.addColorStop(
        GRADIENT_STOP_END,
        BAR_COLORS[colorIdx] + GRADIENT_END_OPACITY
      );

      ctx.fillStyle = gradient;
      ctx.fillRect(x + gap / GAP_DIVISOR, h - barH, barWidth - gap, barH);
    }

    // Draw particles (skip in performance mode)
    if (!performanceMode) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = PARTICLE_OPACITY;

      for (const particle of particlesRef.current) {
        const alpha = 1 - particle.life / particle.maxLife;
        ctx.globalAlpha = PARTICLE_OPACITY * alpha;

        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();

        // Add subtle glow
        ctx.shadowColor = particle.color;
        ctx.shadowBlur = particle.size * 2;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }, [barCount, currentTime, frameInterval, isPlaying, peaks, getWaveformData]);

  /**
   * Animation loop that continuously calls draw when playing
   */
  const animate = useCallback(() => {
    draw();
    if (isPlaying) {
      frameRef.current = requestAnimationFrame(animate);
    }
  }, [draw, isPlaying]);

  // Setup and cleanup animation loop
  useEffect(() => {
    draw();
    if (isPlaying) {
      frameRef.current = requestAnimationFrame(animate);
    }
    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [animate, draw, isPlaying]);

  return (
    <canvas
      ref={canvasRef}
      className='absolute inset-0 w-full h-full pointer-events-none'
      style={{ mixBlendMode: 'screen', opacity: CANVAS_OPACITY }}
    />
  );
}

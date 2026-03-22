/**
 * useAudioControls — manages audio file state and manual timestamp recording.
 * Extracted from useStudioState to satisfy Single Responsibility Principle (P4-QA-001).
 */
import { useCallback, useRef, useState } from 'react';
import { OnsetData, GenerationSettings } from '@/lib/types/game-canvas-types';

export function useAudioControls(
  rawOnsetData: OnsetData[] | null,
  settings: Pick<GenerationSettings, 'autoSnapManualNotes'>
) {
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [timestamps, setTimestamps] = useState<number[]>([]);
  const currentFileRef = useRef<File | null>(null);

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        currentFileRef.current = file;
        setAudioSrc(URL.createObjectURL(file));
        setFileName(file.name.replace(/\.[^/.]+$/, ''));
        setTimestamps([]);
      }
    },
    []
  );

  const recordTimestamp = useCallback(
    (audioRef: React.RefObject<HTMLAudioElement | null>) => {
      const audio = audioRef.current;
      if (!audio) return;
      if (!audio.duration || audio.duration === 0) return;

      const currentTime = audio.currentTime;
      let finalTime = currentTime;

      // Auto-Snap: find nearest peak in rawOnsetData
      if (settings.autoSnapManualNotes && rawOnsetData && rawOnsetData.length > 0) {
        const SNAP_WINDOW = 0.15;
        let closestPeak = -1;
        let minDiff = Infinity;
        for (const onset of rawOnsetData) {
          const diff = Math.abs(onset.time - currentTime);
          if (diff < SNAP_WINDOW && diff < minDiff) {
            minDiff = diff;
            closestPeak = onset.time;
          }
        }
        if (closestPeak !== -1) finalTime = closestPeak;
      }

      const DUPLICATE_THRESHOLD = 0.1;
      const isDuplicate = timestamps.some(
        t => Math.abs(t - finalTime) < DUPLICATE_THRESHOLD
      );
      if (isDuplicate) return;

      setTimestamps(prev => [...prev, finalTime].sort((a, b) => a - b));
    },
    [timestamps, settings.autoSnapManualNotes, rawOnsetData]
  );

  const removeTimestamp = useCallback((index: number) => {
    setTimestamps(prev => prev.filter((_, i) => i !== index));
  }, []);

  return {
    audioSrc,
    setAudioSrc,
    fileName,
    setFileName,
    timestamps,
    setTimestamps,
    currentFileRef,
    handleFileChange,
    recordTimestamp,
    removeTimestamp,
  };
}

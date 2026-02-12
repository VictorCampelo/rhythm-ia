import {
  GameState,
  defaultSettings,
} from '@/lib/processing/game-processing/game-state';
import { improvePointPositions } from '@/lib/processing/game-processing/positions/';
import {
  ClickablePoint,
  Difficulty,
  GenerationResult,
  GenerationSettings,
  OnsetData,
} from '@/lib/types/game-canvas-types';
import { applyDifficultyToSettings } from '@/lib/utils/difficulty-settings';
import { SetStateAction, useCallback, useMemo, useRef, useState } from 'react';

const AUDIO_ANALYSIS_KEYS = new Set<keyof GenerationSettings>([
  'onsetSensitivity',
  'bassThreshold',
  'midThreshold',
  'trebleThreshold',
  'minOnsetInterval',
  'energyWeight',
  'centroidWeight',
  'fluxBoost',
  'bassEnd',
  'midEnd',
  'trebleEnd',
  'fluxWindow',
  'smoothFactor',
  'peakWeight',
]);

function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

type EditMode = 'view' | 'add' | 'remove';
type ViewMode = 'all' | 'group';

interface StudioState {
  // Audio state
  audioSrc: string | null;
  fileName: string;
  currentFileRef: React.MutableRefObject<File | null>;

  // Generation state
  timestamps: number[];
  rawOnsetData: OnsetData[] | null;
  generationResult: GenerationResult | null;
  generationResults: {
    easy: GenerationResult | null;
    medium: GenerationResult | null;
    hard: GenerationResult | null;
  };
  isMobile: boolean;
  highQualityPreview: boolean;
  showGrid: boolean;
  isProcessing: boolean;
  processingProgress: number;
  isRegenerating: boolean;
  editMode: EditMode;
  selectedGroupIndex: number | null;
  selectedPointId: string | null;
  viewMode: ViewMode;
  settings: GenerationSettings;
  difficulty: Difficulty;
  isSaveModalOpen: boolean;
  backgroundImageUrl: string | null;
}

interface StudioActions {
  // Audio actions
  handleFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  recordTimestamp: (audioRef: React.RefObject<HTMLAudioElement | null>) => void;
  removeTimestamp: (index: number) => void;

  // Generation actions
  autoGeneratePoints: () => Promise<void>;
  generateGroups: () => void;
  clearAll: () => void;
  improveLayout: () => void;

  // Point manipulation
  handlePointPositionChange: (pointId: string, x: number, y: number) => void;
  handlePointDurationChange: (pointId: string, duration: number) => void;
  handlePointIntensityChange: (pointId: string, intensity: number) => void;
  setSelectedPointId: (pointId: string | null) => void;
  addPoint: (x: number, y: number, time: number) => void;
  removePoint: (pointId: string) => void;

  // Group navigation
  selectGroup: (groupIndex: number) => void;
  showAllGroups: () => void;
  navigateGroup: (direction: 'prev' | 'next') => void;
  playGroup: () => void;

  // Settings
  handleSettingsChange: (key: keyof GenerationSettings, value: number) => void;
  shiftGroupTime: (groupId: string, offsetMs: number) => void;
  deleteSelectedGroup: () => void;

  // Download
  downloadJson: () => void;

  // Load existing music
  loadExistingMusic: (
    musicUrl: string,
    jsonUrls: { easy: string; medium: string; hard: string }
  ) => Promise<void>;

  // UI actions
  setEditMode: (mode: 'view' | 'add' | 'remove') => void;
  setViewMode: (mode: 'all' | 'group') => void;
  setIsMobile: (mobile: boolean) => void;
  setHighQualityPreview: (hq: boolean) => void;
  setShowGrid: (grid: boolean) => void;
  setIsSaveModalOpen: (open: boolean) => void;
  setBackgroundImageUrl: (url: string | null) => void;
  setDifficulty: (difficulty: Difficulty) => void;
}

export function useStudioState(
  audioProcessorRef: React.MutableRefObject<any>
): StudioState & StudioActions {
  // Audio state
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const currentFileRef = useRef<File | null>(null);

  // Generation state
  const [timestamps, setTimestamps] = useState<number[]>([]);
  const [rawOnsetData, setRawOnsetData] = useState<OnsetData[] | null>(null);
  const [generationResult, setGenerationResult] =
    useState<GenerationResult | null>(null);
  const [generationResults, setGenerationResults] = useState<{
    easy: GenerationResult | null;
    medium: GenerationResult | null;
    hard: GenerationResult | null;
  }>({
    easy: null,
    medium: null,
    hard: null,
  });
  const [isMobile, setIsMobile] = useState(false);
  const [highQualityPreview, setHighQualityPreview] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [editMode, setEditMode] = useState<'view' | 'add' | 'remove'>('view');
  const [selectedGroupIndex, setSelectedGroupIndex] = useState<number | null>(
    null
  );
  const [selectedPointId, setSelectedPointId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'all' | 'group'>('all');
  const [settings, setSettings] = useState<GenerationSettings>(defaultSettings);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [backgroundImageUrl, setBackgroundImageUrl] = useState<string | null>(
    null
  );

  // Actions
  const clearAll = useCallback(() => {
    setTimestamps([]);
    setGenerationResult(null);
  }, []);

  const autoGeneratePoints = useCallback(async () => {
    if (!currentFileRef.current || !audioProcessorRef.current) return;
    setIsProcessing(true);
    setProcessingProgress(0);
    try {
      const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];
      const results: {
        easy: GenerationResult | null;
        medium: GenerationResult | null;
        hard: GenerationResult | null;
      } = {
        easy: null,
        medium: null,
        hard: null,
      };

      for (let i = 0; i < difficulties.length; i++) {
        const diff = difficulties[i];
        setProcessingProgress((i / difficulties.length) * 100);

        const { onsets: onsetData, stats } =
          await audioProcessorRef.current.processAudio(
            currentFileRef.current,
            (progress: SetStateAction<number>) => {
              const baseProgress = (i / difficulties.length) * 100;
              const diffProgress =
                (typeof progress === 'number' ? progress : 0) /
                difficulties.length;
              setProcessingProgress(baseProgress + diffProgress);
            },
            diff,
            settings
          );

        if (i === 0) {
          const newTimestamps = onsetData.map(
            (onset: { time: any }) => onset.time
          );
          setTimestamps(newTimestamps);
          setRawOnsetData(onsetData);
        }

        const difficultySettings = applyDifficultyToSettings(settings, diff);
        const gameState = new GameState(
          onsetData,
          isMobile,
          diff,
          difficultySettings
        );
        results[diff] = {
          points: gameState.getPoints(),
          groups: gameState.getGroups(),
          settings: gameState.getSettings(),
          audioStats: stats,
        };
      }

      setGenerationResults(results);
      setGenerationResult(results[difficulty]);

      console.log('🎵 Note generation complete:');
      console.log(
        `  Easy: ${results.easy?.points.length || 0} notes (${results.easy?.groups.length || 0} groups)`
      );
      console.log(`    Settings:`, results.easy?.settings);
      console.log(
        `  Medium: ${results.medium?.points.length || 0} notes (${results.medium?.groups.length || 0} groups)`
      );
      console.log(`    Settings:`, results.medium?.settings);
      console.log(
        `  Hard: ${results.hard?.points.length || 0} notes (${results.hard?.groups.length || 0} groups)`
      );
      console.log(`    Settings:`, results.hard?.settings);
    } catch (error) {
      console.error('Auto-generation error:', error);
    } finally {
      setIsProcessing(false);
      setProcessingProgress(0);
    }
  }, [audioProcessorRef, difficulty, isMobile, settings]);

  const generateGroups = useCallback(() => {
    if (timestamps.length === 0) return;
    const onsetData: OnsetData[] = timestamps.map(time => ({
      time,
      strength: 1,
      type: 'mid',
      frequency: { bass: 0, mid: 0, treble: 0, energy: 0 },
      flux: 0,
    }));
    const gameState = new GameState(onsetData, isMobile, difficulty, settings);
    setGenerationResult({
      points: gameState.getPoints(),
      groups: gameState.getGroups(),
      settings: gameState.getSettings(),
    });
  }, [timestamps, isMobile, difficulty, settings]);

  const handlePointPositionChange = useCallback(
    (pointId: string, x: number, y: number) => {
      setGenerationResult(prev => {
        if (!prev) return null;

        const updatePoint = (p: ClickablePoint) =>
          p.id === pointId ? { ...p, x, y } : p;

        const newPoints = prev.points.map(updatePoint);
        const newGroups = prev.groups.map(g => g.map(updatePoint));

        const newResult = { ...prev, points: newPoints, groups: newGroups };

        // Sync changes to generationResults
        setGenerationResults(prevResults => ({
          ...prevResults,
          [difficulty]: newResult,
        }));

        return newResult;
      });
    },
    [difficulty]
  );

  const handlePointDurationChange = useCallback(
    (pointId: string, duration: number) => {
      setGenerationResult(prev => {
        if (!prev) return null;

        const updatePoint = (p: ClickablePoint) => {
          if (p.id === pointId) {
            const newDuration = Math.max(0, duration);
            return {
              ...p,
              duration: newDuration,
              endTime:
                newDuration > 0 ? p.time + newDuration * 1000 : undefined,
              noteStyle:
                newDuration > 0 ? ('stream' as const) : ('single' as const),
            };
          }
          return p;
        };

        const newPoints = prev.points.map(updatePoint);
        const newGroups = prev.groups.map(g => g.map(updatePoint));

        const newResult = { ...prev, points: newPoints, groups: newGroups };

        setGenerationResults(prevResults => ({
          ...prevResults,
          [difficulty]: newResult,
        }));

        return newResult;
      });
    },
    [difficulty]
  );

  const handlePointIntensityChange = useCallback(
    (pointId: string, intensity: number) => {
      setGenerationResult(prev => {
        if (!prev) return null;

        const updatePoint = (p: ClickablePoint) =>
          p.id === pointId ? { ...p, intensity } : p;

        const newPoints = prev.points.map(updatePoint);
        const newGroups = prev.groups.map(g => g.map(updatePoint));

        const newResult = { ...prev, points: newPoints, groups: newGroups };

        setGenerationResults(prevResults => ({
          ...prevResults,
          [difficulty]: newResult,
        }));

        return newResult;
      });
    },
    [difficulty]
  );

  const addPoint = useCallback(
    (x: number, y: number, time: number) => {
      setGenerationResult(prev => {
        const result = prev || { points: [], groups: [], settings: settings };
        let targetGroup: ClickablePoint[] | undefined;
        let targetGroupIndex = -1;

        if (
          viewMode === 'group' &&
          selectedGroupIndex !== null &&
          result.groups[selectedGroupIndex]
        ) {
          targetGroupIndex = selectedGroupIndex;
          targetGroup = result.groups[targetGroupIndex];
        }

        // Calculate proper timestamp
        let calculatedTime = time;
        if (calculatedTime === 0 && targetGroup && targetGroup.length > 0) {
          // If adding to existing group and time is 0, use the time of the last point in the group + small offset
          const lastPointTime = Math.max(...targetGroup.map(p => p.time));
          calculatedTime = lastPointTime / 1000 + 0.1; // Convert back to seconds and add 100ms
        } else if (calculatedTime === 0) {
          // If no valid time and no group, use a default time based on existing points
          const allTimes = result.points
            .map(p => p.time / 1000)
            .sort((a, b) => b - a);
          calculatedTime = allTimes.length > 0 ? allTimes[0] + 0.1 : 1.0;
        }

        // Auto-Snap logic for manually placed points
        if (
          settings.autoSnapManualNotes &&
          rawOnsetData &&
          rawOnsetData.length > 0
        ) {
          const SNAP_WINDOW = 0.2; // slightly larger window for clicks
          let closestPeak = -1;
          let minDiff = Infinity;

          for (const onset of rawOnsetData) {
            const diff = Math.abs(onset.time - calculatedTime);
            if (diff < SNAP_WINDOW && diff < minDiff) {
              minDiff = diff;
              closestPeak = onset.time;
            }
          }

          if (closestPeak !== -1) {
            calculatedTime = closestPeak;
          }
        }

        const newPointData = {
          id: `manual-${Date.now()}`,
          time: calculatedTime * 1000, // Convert back to milliseconds
          x,
          y,
          isActive: false,
          wasClicked: false,
          type: 'circle' as const,
          noteStyle: 'single' as const,
          intensity: 1,
          spawnTime: performance.now(),
          isGroupComplete: false,
          isClickable: false,
          isNextInSequence: false,
        };

        if (targetGroup?.length) {
          const newPoint = {
            ...newPointData,
            number: targetGroup.length + 1,
            groupNumber: targetGroup[0].groupNumber,
            groupId: targetGroup[0].groupId,
            noteType: targetGroup[0].noteType,
            color: targetGroup[0].color,
          };
          const updatedGroup = [...targetGroup, newPoint].sort(
            (a, b) => a.time - b.time
          );
          const newGroups = [...result.groups];
          newGroups[targetGroupIndex] = updatedGroup;
          const newPoints = [...result.points, newPoint].sort(
            (a, b) => a.time - b.time
          );
          const newResult = { ...result, points: newPoints, groups: newGroups };

          // Sync changes to generationResults
          setGenerationResults(prevResults => ({
            ...prevResults,
            [difficulty]: newResult,
          }));

          return newResult;
        } else {
          const newGroupNumber =
            (result.groups.length
              ? Math.max(...result.groups.map(g => g[0]?.groupNumber || 0))
              : 0) + 1;
          const newPoint = {
            ...newPointData,
            number: 1,
            groupNumber: newGroupNumber,
            groupId: `group-${newGroupNumber}`,
            noteType: 'mid' as const,
            color: '#3b82f6',
          };
          const newGroups = [...result.groups, [newPoint]];
          const newPoints = [...result.points, newPoint].sort(
            (a, b) => a.time - b.time
          );
          const newResult = { ...result, points: newPoints, groups: newGroups };

          // Sync changes to generationResults
          setGenerationResults(prevResults => ({
            ...prevResults,
            [difficulty]: newResult,
          }));

          return newResult;
        }
      });
      setTimestamps(prev => [...prev, time].sort((a, b) => a - b));
    },
    [viewMode, selectedGroupIndex, settings, difficulty]
  );

  const removePoint = useCallback(
    (pointId: string) => {
      setGenerationResult(prev => {
        if (!prev) return null;

        const pointToRemove = prev.points.find(p => p.id === pointId);
        if (!pointToRemove) return prev;

        const newPoints = prev.points.filter(p => p.id !== pointId);
        const filteredGroups = prev.groups.map(g =>
          g.filter(p => p.id !== pointId)
        );
        const newGroups = filteredGroups.filter(g => g.length > 0);

        const pointTime = pointToRemove.time / 1000;
        setTimestamps(prev => {
          const threshold = 0.01;
          return prev.filter(t => Math.abs(t - pointTime) > threshold);
        });

        const newResult = { ...prev, points: newPoints, groups: newGroups };

        // Sync changes to generationResults
        setGenerationResults(prevResults => ({
          ...prevResults,
          [difficulty]: newResult,
        }));

        return newResult;
      });
    },
    [difficulty]
  );

  const selectGroup = useCallback((groupIndex: number) => {
    setSelectedGroupIndex(groupIndex);
    setViewMode('group');
  }, []);

  const showAllGroups = useCallback(() => {
    setViewMode('all');
    setSelectedGroupIndex(null);
  }, []);

  const navigateGroup = useCallback(
    (direction: 'prev' | 'next') => {
      if (!generationResult) return;
      const totalGroups = generationResult.groups.length;
      if (totalGroups === 0) return;
      let newIndex = selectedGroupIndex ?? -1;
      if (direction === 'prev')
        newIndex = newIndex > 0 ? newIndex - 1 : totalGroups - 1;
      else newIndex = newIndex < totalGroups - 1 ? newIndex + 1 : 0;
      setSelectedGroupIndex(newIndex);
      setViewMode('group');
    },
    [generationResult, selectedGroupIndex]
  );

  const playGroup = useCallback(() => {
    if (!generationResult || selectedGroupIndex === null) return;
    const group = generationResult.groups[selectedGroupIndex];
    if (group?.length) {
      // Find the first and last points in the group
      const firstPoint = group[0];
      const lastPoint = group[group.length - 1];
      if (firstPoint && lastPoint) {
        const event = new CustomEvent('playGroup', {
          detail: {
            startTime: firstPoint.time / 1000,
            endTime: lastPoint.time / 1000,
          },
        });
        window.dispatchEvent(event);
      }
    }
  }, [generationResult, selectedGroupIndex]);

  const shiftGroupTime = useCallback(
    (groupId: string, offsetMs: number) => {
      setGenerationResult(prev => {
        if (!prev) return null;
        const newResult = {
          ...prev,
          points: prev.points.map(p =>
            p.groupId === groupId ? { ...p, time: p.time + offsetMs } : p
          ),
          groups: prev.groups.map(g =>
            g.length > 0 && g[0].groupId === groupId
              ? g.map(p => ({ ...p, time: p.time + offsetMs }))
              : g
          ),
        };
        setGenerationResults(prevResults => ({
          ...prevResults,
          [difficulty]: newResult,
        }));
        return newResult;
      });
    },
    [difficulty]
  );

  const deleteSelectedGroup = useCallback(() => {
    if (selectedGroupIndex === null || !generationResult) return;
    const group = generationResult.groups[selectedGroupIndex];
    if (!group?.length) return;
    const groupId = group[0].groupId;

    setGenerationResult(prev => {
      if (!prev) return null;
      const newPoints = prev.points.filter(p => p.groupId !== groupId);
      const newGroups = prev.groups.filter((_, i) => i !== selectedGroupIndex);
      const newResult = { ...prev, points: newPoints, groups: newGroups };

      setGenerationResults(prevResults => ({
        ...prevResults,
        [difficulty]: newResult,
      }));
      return newResult;
    });
    setSelectedGroupIndex(null);
    setViewMode('all');
  }, [generationResult, selectedGroupIndex, difficulty]);

  const improveLayout = useCallback(() => {
    if (!generationResult) return;
    const improvedGroups = improvePointPositions(
      generationResult.groups,
      1,
      1,
      0.08
    );
    const allImprovedPoints = improvedGroups.flat();
    const newResult = {
      ...generationResult,
      groups: improvedGroups,
      points: allImprovedPoints.sort(
        (a: ClickablePoint, b: ClickablePoint) => a.time - b.time
      ),
    };

    setGenerationResult(newResult);

    // Sync changes to generationResults
    setGenerationResults(prevResults => ({
      ...prevResults,
      [difficulty]: newResult,
    }));
  }, [generationResult, difficulty]);

  const recordTimestamp = useCallback(
    (audioRef: React.RefObject<HTMLAudioElement | null>) => {
      const audio = audioRef.current;
      if (!audio) {
        console.warn('⚠️ Cannot record timestamp: no audio element');
        return;
      }

      if (!audio.duration || audio.duration === 0) {
        console.warn('⚠️ Cannot record timestamp: audio not loaded');
        return;
      }

      const currentTime = audio.currentTime;
      let finalTime = currentTime;

      // Auto-Snap logic: Find closest peak in rawOnsetData if available
      if (
        settings.autoSnapManualNotes &&
        rawOnsetData &&
        rawOnsetData.length > 0
      ) {
        const SNAP_WINDOW = 0.15; // 150ms window
        let closestPeak = -1;
        let minDiff = Infinity;

        for (const onset of rawOnsetData) {
          const diff = Math.abs(onset.time - currentTime);
          if (diff < SNAP_WINDOW && diff < minDiff) {
            minDiff = diff;
            closestPeak = onset.time;
          }
        }

        if (closestPeak !== -1) {
          console.log(
            `🎯 Auto-snapped ${currentTime.toFixed(3)}s to peak ${closestPeak.toFixed(
              3
            )}s (diff: ${(minDiff * 1000).toFixed(1)}ms)`
          );
          finalTime = closestPeak;
        }
      }

      const DUPLICATE_THRESHOLD = 0.1;

      const isDuplicate = timestamps.some(
        t => Math.abs(t - finalTime) < DUPLICATE_THRESHOLD
      );

      if (isDuplicate) {
        console.log('⏭️ Skipping duplicate timestamp:', finalTime);
        return;
      }

      setTimestamps(prev => [...prev, finalTime].sort((a, b) => a - b));
      console.log('✅ Recorded timestamp:', finalTime);
    },
    [timestamps, settings.autoSnapManualNotes, rawOnsetData]
  );

  const removeTimestamp = useCallback((index: number) => {
    setTimestamps(prev => prev.filter((_, i) => i !== index));
  }, []);

  const regenerateFromSettings = useCallback(
    (newSettings: GenerationSettings) => {
      if (!rawOnsetData) {
        console.warn('⚠️ No onset data available for regeneration');
        return;
      }

      setIsRegenerating(true);
      try {
        const gameState = new GameState(
          rawOnsetData,
          isMobile,
          difficulty,
          newSettings
        );
        const newResult = {
          points: gameState.getPoints(),
          groups: gameState.getGroups(),
          settings: newSettings,
        };

        setGenerationResult(newResult);
        setGenerationResults(prev => ({
          ...prev,
          [difficulty]: newResult,
        }));
        setSettings(newSettings);
      } finally {
        setIsRegenerating(false);
      }
    },
    [rawOnsetData, isMobile, difficulty]
  );

  const regenerateAudioAnalysis = useCallback(
    async (newSettings: GenerationSettings) => {
      if (!currentFileRef.current || !audioProcessorRef.current) return;

      setIsRegenerating(true);
      try {
        const { onsets: onsetData, stats } =
          await audioProcessorRef.current.processAudio(
            currentFileRef.current,
            () => {},
            difficulty,
            newSettings
          );

        const newTimestamps = onsetData.map((onset: any) => onset.time);
        setTimestamps(newTimestamps);
        setRawOnsetData(onsetData);

        const difficultySettings = applyDifficultyToSettings(
          newSettings,
          difficulty
        );
        const gameState = new GameState(
          onsetData,
          isMobile,
          difficulty,
          difficultySettings
        );

        const newResult = {
          points: gameState.getPoints(),
          groups: gameState.getGroups(),
          settings: newSettings,
          audioStats: stats,
        };

        setGenerationResult(newResult);
        setGenerationResults(prev => ({
          ...prev,
          [difficulty]: newResult,
        }));
      } catch (error) {
        console.error('Audio re-analysis error:', error);
      } finally {
        setIsRegenerating(false);
      }
    },
    [audioProcessorRef, difficulty, isMobile]
  );

  const debouncedRegenerate = useMemo(
    () => debounce(regenerateFromSettings, 300),
    [regenerateFromSettings]
  );

  const debouncedAudioRegenerate = useMemo(
    () => debounce(regenerateAudioAnalysis, 500),
    [regenerateAudioAnalysis]
  );

  const handleSettingsChange = useCallback(
    (key: keyof GenerationSettings, value: number) => {
      const newSettings = { ...settings, [key]: value };
      setSettings(newSettings);

      if (AUDIO_ANALYSIS_KEYS.has(key)) {
        debouncedAudioRegenerate(newSettings);
      } else {
        debouncedRegenerate(newSettings);
      }
    },
    [settings, debouncedRegenerate, debouncedAudioRegenerate]
  );

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        currentFileRef.current = file;
        setAudioSrc(URL.createObjectURL(file));
        setFileName(file.name.replace(/\.[^/.]+$/, ''));
        setTimestamps([]);
        setGenerationResult(null);
      }
    },
    []
  );

  const downloadJson = useCallback(() => {
    const dataToDownload = generationResult
      ? {
          settings: generationResult.settings,
          points: generationResult.points,
          groups: generationResult.groups,
          metadata: {
            fileName,
            totalPoints: generationResult.points.length,
            totalGroups: generationResult.groups.length,
            exportDate: new Date().toISOString(),
          },
        }
      : {
          settings,
          timestamps,
          metadata: {
            fileName,
            totalTimestamps: timestamps.length,
            exportDate: new Date().toISOString(),
          },
        };
    const jsonString = JSON.stringify(dataToDownload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName || 'rhythm-data'}${generationResult ? '-processed' : '-timestamps'}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, [generationResult, settings, timestamps, fileName]);

  const handleDifficultyChange = useCallback(
    (newDifficulty: Difficulty) => {
      setGenerationResults(prev => ({
        ...prev,
        [difficulty]: generationResult,
      }));
      setDifficulty(newDifficulty);
      setGenerationResult(generationResults[newDifficulty]);
    },
    [difficulty, generationResult, generationResults]
  );

  const loadExistingMusic = useCallback(
    async (
      musicUrl: string,
      jsonUrls: { easy: string; medium: string; hard: string }
    ) => {
      // Helper to convert R2 URLs to proxy URLs for CORS
      const getProxyUrl = (url: string, format: 'json' | 'audio') => {
        if (url.includes('data.rhyffy.com')) {
          return `/api/r2-proxy?url=${encodeURIComponent(url)}&format=${format}`;
        }
        return url;
      };

      try {
        // Load audio file if URL is provided
        if (musicUrl && musicUrl.trim() !== '') {
          console.log('🎵 Loading music from URL:', musicUrl);
          try {
            // Use proxy for R2 URLs to avoid CORS issues
            const audioFetchUrl = getProxyUrl(musicUrl, 'audio');
            console.log('🔗 Fetching audio from:', audioFetchUrl);

            const response = await fetch(audioFetchUrl);
            if (!response.ok) {
              console.error(
                `❌ Failed to fetch audio: ${response.status} ${response.statusText}`
              );
              throw new Error(`Audio fetch failed: ${response.status}`);
            }
            const blob = await response.blob();
            const file = new File([blob], 'music.mp3', { type: 'audio/mpeg' });

            currentFileRef.current = file;
            const audioUrl = URL.createObjectURL(file);
            setAudioSrc(audioUrl);
            setFileName('Loaded Music');
            console.log('✅ Audio loaded:', audioUrl);
          } catch (audioError) {
            console.error('❌ Failed to load audio file:', audioError);
            console.warn(
              '⚠️ Continuing without audio - you may need to re-upload the audio file'
            );
            // Continue loading JSON data even if audio fails
          }
        } else {
          console.warn(
            '⚠️ No audio URL provided - you will need to upload an audio file'
          );
        }

        // Load JSON data for all difficulties
        const results: {
          easy: GenerationResult | null;
          medium: GenerationResult | null;
          hard: GenerationResult | null;
        } = {
          easy: null,
          medium: null,
          hard: null,
        };

        for (const diff of ['easy', 'medium', 'hard'] as Difficulty[]) {
          console.log(`📥 Loading JSON for ${diff}:`, jsonUrls[diff]);
          try {
            // Use proxy for R2 URLs
            const jsonFetchUrl = getProxyUrl(jsonUrls[diff], 'json');
            const jsonResponse = await fetch(jsonFetchUrl);
            if (!jsonResponse.ok) {
              console.error(
                `❌ Failed to fetch JSON for ${diff}: ${jsonResponse.status}`
              );
              continue;
            }
            const jsonResponseData = await jsonResponse.json();
            // The proxy wraps the response in { success: true, data: ... }
            const jsonData = jsonResponseData.data || jsonResponseData;

            const points = jsonData.mobile || jsonData.desktop || [];
            const loadedSettings = jsonData.settings || defaultSettings;

            const gameState = new GameState(
              points,
              isMobile,
              diff,
              loadedSettings
            );

            results[diff] = {
              points: gameState.getPoints(),
              groups: gameState.getGroups(),
              settings: loadedSettings,
            };
          } catch (jsonError) {
            console.error(`❌ Failed to load JSON for ${diff}:`, jsonError);
          }
        }

        setGenerationResults(results);
        setGenerationResult(results[difficulty]);

        console.log('✅ Loaded existing music for editing');
      } catch (error) {
        console.error('Failed to load existing music:', error);
      }
    },
    [difficulty, isMobile]
  );

  return {
    // State
    audioSrc,
    fileName,
    currentFileRef,
    timestamps,
    rawOnsetData,
    generationResult,
    generationResults,
    isMobile,
    highQualityPreview,
    showGrid,
    isProcessing,
    processingProgress,
    isRegenerating,
    editMode,
    selectedGroupIndex,
    selectedPointId,
    viewMode,
    settings,
    difficulty,
    isSaveModalOpen,
    backgroundImageUrl,

    // Actions
    handleFileChange,
    recordTimestamp,
    removeTimestamp,
    autoGeneratePoints,
    generateGroups,
    clearAll,
    improveLayout,
    handlePointPositionChange,
    handlePointDurationChange,
    handlePointIntensityChange,
    setSelectedPointId,
    addPoint,
    removePoint,
    selectGroup,
    showAllGroups,
    navigateGroup,
    playGroup,
    handleSettingsChange,
    shiftGroupTime,
    deleteSelectedGroup,
    downloadJson,
    loadExistingMusic,
    setEditMode,
    setViewMode,
    setIsMobile,
    setHighQualityPreview,
    setShowGrid,
    setIsSaveModalOpen,
    setBackgroundImageUrl,
    setDifficulty: handleDifficultyChange,
  };
}

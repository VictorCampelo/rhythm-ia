import { GenerationResult } from '@/lib/types/game-canvas-types';
import { useEffect } from 'react';

interface UseKeyboardShortcutsProps {
  recordTimestamp: () => void;
  generationResult: GenerationResult | null;
  viewMode: 'all' | 'group';
  showAllGroups: () => void;
  navigateGroup: (direction: 'prev' | 'next') => void;
  playGroup: () => void;
}

export function useKeyboardShortcuts({
  recordTimestamp,
  generationResult,
  viewMode,
  showAllGroups,
  navigateGroup,
  playGroup,
}: UseKeyboardShortcutsProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      switch (e.key) {
        case ' ':
          e.preventDefault();
          if (e.repeat) return;
          recordTimestamp();
          break;
        case 'a':
        case 'A':
          if (generationResult) {
            showAllGroups();
          }
          break;
        case 'g':
        case 'G':
          if (generationResult && viewMode === 'all') {
            navigateGroup('next');
          }
          break;
        case 'ArrowLeft':
          if (generationResult && viewMode === 'group') {
            navigateGroup('prev');
          }
          break;
        case 'ArrowRight':
          if (generationResult && viewMode === 'group') {
            navigateGroup('next');
          }
          break;
        case 'Enter':
          if (generationResult && viewMode === 'group') {
            playGroup();
          }
          break;
      }
    };

    globalThis.addEventListener('keydown', handleKeyDown);
    return () => globalThis.removeEventListener('keydown', handleKeyDown);
  }, [
    recordTimestamp,
    generationResult,
    viewMode,
    showAllGroups,
    navigateGroup,
    playGroup,
  ]);
}

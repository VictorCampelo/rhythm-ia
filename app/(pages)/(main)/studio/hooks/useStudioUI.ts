/**
 * useStudioUI — manages all purely presentational / modal UI state for the Studio.
 * Extracted from useStudioState to satisfy Single Responsibility Principle (P4-QA-001).
 */
import { useState } from 'react';
import { Difficulty } from '@/lib/types/game-canvas-types';

type EditMode = 'view' | 'add' | 'remove';
type ViewMode = 'all' | 'group';

export function useStudioUI() {
  const [isMobile, setIsMobile] = useState(false);
  const [highQualityPreview, setHighQualityPreview] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [editMode, setEditMode] = useState<EditMode>('view');
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [selectedGroupIndex, setSelectedGroupIndex] = useState<number | null>(null);
  const [selectedPointId, setSelectedPointId] = useState<string | null>(null);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [backgroundImageUrl, setBackgroundImageUrl] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');

  const selectGroup = (groupIndex: number) => {
    setSelectedGroupIndex(groupIndex);
    setViewMode('group');
  };

  const showAllGroups = () => {
    setViewMode('all');
    setSelectedGroupIndex(null);
  };

  return {
    // State
    isMobile,
    highQualityPreview,
    showGrid,
    editMode,
    viewMode,
    selectedGroupIndex,
    selectedPointId,
    isSaveModalOpen,
    backgroundImageUrl,
    difficulty,
    // Setters
    setIsMobile,
    setHighQualityPreview,
    setShowGrid,
    setEditMode,
    setViewMode,
    setSelectedGroupIndex,
    setSelectedPointId,
    setIsSaveModalOpen,
    setBackgroundImageUrl,
    setDifficulty,
    // Helpers
    selectGroup,
    showAllGroups,
  };
}

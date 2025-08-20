'use client';

import StudioCanvas from '@/components/studio/StudioCanvas';
import { GenerationResult } from '@/lib/types/game-canvas-types';

interface Props {
  generationResult: GenerationResult;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  isMobile: boolean;
  highQuality?: boolean;
  showGrid?: boolean;
  editMode?: 'view' | 'add' | 'remove';
  viewMode?: 'all' | 'group';
  selectedGroupIndex?: number | null;
  onPointPositionChange: (pointId: string, x: number, y: number) => void;
  onPointAdd?: (x: number, y: number, time: number) => void;
  onPointRemove?: (pointId: string) => void;
}

export default function StudioPreviewCanvas({
  generationResult,
  audioRef,
  isMobile,
  showGrid = true,
  editMode = 'view',
  viewMode = 'all',
  selectedGroupIndex = null,
  onPointPositionChange,
  onPointAdd,
  onPointRemove,
}: Props) {
  return (
    <div className='w-full h-full max-h-[600px] min-h-[400px] flex flex-col'>
      <StudioCanvas
        generationResult={generationResult}
        audioRef={audioRef}
        isMobile={isMobile}
        showGrid={showGrid}
        editMode={editMode}
        viewMode={viewMode}
        selectedGroupIndex={selectedGroupIndex}
        onPointPositionChange={onPointPositionChange}
        onPointAdd={onPointAdd}
        onPointRemove={onPointRemove}
      />
    </div>
  );
}

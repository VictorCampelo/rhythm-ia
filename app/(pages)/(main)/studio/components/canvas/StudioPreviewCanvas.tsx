'use client';

import { GenerationResult } from '@/lib/types/game-canvas-types';
import StudioCanvas from './StudioCanvas';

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
  backgroundImageUrl?: string;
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
  backgroundImageUrl,
}: Props) {
  return (
    <div
      className='w-full h-full max-h-[600px] min-h-[400px] flex flex-col relative overflow-hidden'
      style={
        backgroundImageUrl
          ? {
              backgroundImage: `url(${backgroundImageUrl})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }
          : {}
      }
    >
      {backgroundImageUrl && (
        <div className='absolute inset-0 bg-black/40 backdrop-blur-sm' />
      )}
      <div className='relative z-10 w-full h-full'>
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
    </div>
  );
}

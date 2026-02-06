'use client';

import { GenerationResult } from '@/lib/types/game-canvas-types';
import { useEffect, useRef, useState } from 'react';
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
  selectedPointId?: string | null;
  onPointPositionChange: (pointId: string, x: number, y: number) => void;
  onPointDurationChange: (pointId: string, duration: number) => void;
  onPointIntensityChange: (pointId: string, intensity: number) => void;
  onPointSelect?: (pointId: string | null) => void;
  onPointAdd?: (x: number, y: number, time: number) => void;
  onPointRemove?: (pointId: string) => void;
  backgroundImageUrl?: string;
  isRegenerating?: boolean;
}

export default function StudioPreviewCanvas({
  generationResult,
  audioRef,
  isMobile,
  showGrid = true,
  editMode = 'view',
  viewMode = 'all',
  selectedGroupIndex = null,
  selectedPointId = null,
  onPointPositionChange,
  onPointDurationChange,
  onPointIntensityChange,
  onPointSelect,
  onPointAdd,
  onPointRemove,
  backgroundImageUrl,
  isRegenerating = false,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [canvasDimensions, setCanvasDimensions] = useState({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    const updateCanvasDimensions = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const availableWidth = rect.width;
        const availableHeight = rect.height;

        // Maintain aspect ratio (16:9)
        const aspectRatio = 16 / 9;
        let width = availableWidth;
        let height = availableWidth / aspectRatio;

        // If height exceeds available height, scale down based on height
        if (height > availableHeight) {
          height = availableHeight;
          width = availableHeight * aspectRatio;
        }

        setCanvasDimensions({
          width: Math.max(width, 300),
          height: Math.max(height, 200),
        });
      }
    };

    // Initial calculation
    updateCanvasDimensions();

    // ResizeObserver for dynamic recalculation
    const resizeObserver = new ResizeObserver(() => {
      updateCanvasDimensions();
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className='w-full h-full flex flex-col relative overflow-hidden'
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
      <div className='relative z-10 flex items-center justify-center flex-1 w-full h-full p-2 sm:p-3 md:p-4'>
        <div
          className='w-full h-full max-w-full max-h-full'
          style={{
            width: canvasDimensions.width > 0 ? canvasDimensions.width : '100%',
            height:
              canvasDimensions.height > 0 ? canvasDimensions.height : '100%',
            maxWidth: '100%',
            maxHeight: '100%',
          }}
        >
          <StudioCanvas
            generationResult={generationResult}
            audioRef={audioRef}
            isMobile={isMobile}
            showGrid={showGrid}
            editMode={editMode}
            viewMode={viewMode}
            selectedGroupIndex={selectedGroupIndex}
            selectedPointId={selectedPointId}
            onPointPositionChange={onPointPositionChange}
            onPointDurationChange={onPointDurationChange}
            onPointIntensityChange={onPointIntensityChange}
            onPointSelect={onPointSelect}
            onPointAdd={onPointAdd}
            onPointRemove={onPointRemove}
            isRegenerating={isRegenerating}
          />
        </div>
      </div>
    </div>
  );
}

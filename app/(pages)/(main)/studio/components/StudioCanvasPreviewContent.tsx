import { Music2 } from 'lucide-react';

import StudioPreviewCanvas from './canvas/StudioPreviewCanvas';
import { StudioToolbar } from './StudioToolbar';

export default function CanvasPreviewContent(props: {
  t: (key: string, namespace?: string) => string;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  audioSrc: string | null;
  generationResult: any;
  isMobile: boolean;
  highQualityPreview: boolean;
  showGrid: boolean;
  editMode: 'add' | 'view' | 'remove';
  setEditMode: (mode: 'add' | 'view' | 'remove') => void;
  selectedGroupIndex: number | null;
  selectedPointId: string | null;
  viewMode: 'all' | 'group';
  showAllGroups: () => void;
  navigateGroup: (direction: 'prev' | 'next') => void;
  playGroup: () => void;
  backgroundImageUrl: string | null;
  handlePointPositionChange: (pointId: string, x: number, y: number) => void;
  handlePointDurationChange: (pointId: string, duration: number) => void;
  handlePointIntensityChange: (pointId: string, intensity: number) => void;
  setSelectedPointId: (pointId: string | null) => void;
  addPoint: (x: number, y: number, time: number) => void;
  removePoint: (pointId: string) => void;
  isRegenerating?: boolean;
}) {
  return (
    <div className='h-full flex flex-col relative'>
      {props.audioSrc && props.generationResult && (
        <div className='flex-shrink-0 p-4 flex justify-center pointer-events-none'>
          <StudioToolbar
            t={props.t}
            editMode={props.editMode}
            setEditMode={props.setEditMode}
            viewMode={props.viewMode}
            showAllGroups={props.showAllGroups}
            navigateGroup={props.navigateGroup}
            playGroup={props.playGroup}
            selectedGroupIndex={props.selectedGroupIndex}
            totalGroups={props.generationResult.groups.length}
          />
        </div>
      )}

      <div className='flex-1 relative min-h-0'>
        {props.audioSrc ? (
          <>
            {props.generationResult ? (
              <StudioPreviewCanvas
                generationResult={props.generationResult}
                audioRef={props.audioRef}
                isMobile={props.isMobile}
                highQuality={props.highQualityPreview}
                showGrid={props.showGrid}
                editMode={props.editMode}
                viewMode={props.viewMode}
                selectedGroupIndex={props.selectedGroupIndex}
                selectedPointId={props.selectedPointId}
                backgroundImageUrl={props.backgroundImageUrl ?? undefined}
                onPointPositionChange={props.handlePointPositionChange}
                onPointDurationChange={props.handlePointDurationChange}
                onPointIntensityChange={props.handlePointIntensityChange}
                onPointSelect={props.setSelectedPointId}
                onPointAdd={props.addPoint}
                onPointRemove={props.removePoint}
                isRegenerating={props.isRegenerating}
              />
            ) : (
              <div className='absolute inset-0 flex items-center justify-center bg-slate-900/50 rounded-xl border border-slate-800 border-dashed m-4'>
                <div className='text-center p-4'>
                  <p className='font-semibold text-sm md:text-base text-white'>
                    {props.t('noPointsGenerated', 'studio')}
                  </p>
                  <p className='text-xs md:text-sm text-slate-400'>
                    {props.t('noPointsDesc', 'studio')}
                  </p>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className='absolute inset-0 flex items-center justify-center border-2 border-dashed border-slate-800 rounded-xl m-4'>
            <div className='text-center'>
              <Music2 className='mx-auto h-8 w-8 md:h-12 md:w-12 text-slate-600' />
              <h3 className='mt-4 text-base md:text-lg font-medium text-white'>
                {props.t('noAudioFile', 'studio')}
              </h3>
              <p className='mt-1 text-xs md:text-sm text-slate-400'>
                {props.t('noAudioFileDesc', 'studio')}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

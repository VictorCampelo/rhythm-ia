import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { GenerationResult } from '@/lib/types/game-canvas-types';
import { useIntl } from '@/providers/IntlProvider';
import { Music2 } from 'lucide-react';
import { RefObject } from 'react';
import StudioPreviewCanvas from './canvas/StudioPreviewCanvas';

interface PreviewSectionProps {
  audioSrc: string | null;
  generationResult: GenerationResult | null;
  audioRef: RefObject<HTMLAudioElement>;
  isMobile: boolean;
  highQualityPreview: boolean;
  showGrid: boolean;
  editMode: 'view' | 'add' | 'remove';
  viewMode: 'all' | 'group';
  selectedGroupIndex: number | null;
  onPointPositionChange: (pointId: string, x: number, y: number) => void;
  onPointDurationChange: (pointId: string, duration: number) => void;
  onPointIntensityChange: (pointId: string, intensity: number) => void;
  onPointAdd: (x: number, y: number, time: number) => void;
  onPointRemove: (pointId: string) => void;
}

export function PreviewSection({
  audioSrc,
  generationResult,
  audioRef,
  isMobile,
  highQualityPreview,
  showGrid,
  editMode,
  viewMode,
  selectedGroupIndex,
  onPointPositionChange,
  onPointDurationChange,
  onPointIntensityChange,
  onPointAdd,
  onPointRemove,
}: PreviewSectionProps) {
  const { t } = useIntl();

  return (
    <div className='flex flex-col'>
      <Card className='h-full flex flex-col min-h-[500px]'>
        <CardHeader className='flex-shrink-0'>
          <CardTitle>{t('interactivePreview', 'studio')}</CardTitle>
          <CardDescription>{t('previewDescription', 'studio')}</CardDescription>
          <div className='text-xs text-muted-foreground mt-2'>
            <strong>{t('shortcuts', 'studio')}</strong>{' '}
            {t('shortcutsList', 'studio')}
          </div>
        </CardHeader>
        <CardContent className='flex-grow relative min-h-0'>
          {audioSrc ? (
            <>
              {generationResult ? (
                <div className='w-full h-full max-h-[600px] min-h-[400px]'>
                  <StudioPreviewCanvas
                    generationResult={generationResult}
                    audioRef={audioRef}
                    isMobile={isMobile}
                    highQuality={highQualityPreview}
                    showGrid={showGrid}
                    editMode={editMode}
                    viewMode={viewMode}
                    selectedGroupIndex={selectedGroupIndex}
                    onPointPositionChange={onPointPositionChange}
                    onPointDurationChange={onPointDurationChange}
                    onPointIntensityChange={onPointIntensityChange}
                    onPointAdd={onPointAdd}
                    onPointRemove={onPointRemove}
                  />
                </div>
              ) : (
                <div className='absolute inset-0 flex items-center justify-center bg-background/50 rounded-lg'>
                  <div className='text-center p-4'>
                    <p className='font-semibold'>
                      {t('noPointsGenerated', 'studio')}
                    </p>
                    <p className='text-sm text-muted-foreground'>
                      {t('noPointsDesc', 'studio')}
                    </p>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className='absolute inset-0 flex items-center justify-center border-2 border-dashed rounded-lg'>
              <div className='text-center'>
                <Music2 className='mx-auto h-12 w-12 text-muted-foreground' />
                <h3 className='mt-4 text-lg font-medium'>
                  {t('noAudioFile', 'studio')}
                </h3>
                <p className='mt-1 text-sm text-muted-foreground'>
                  {t('noAudioFileDesc', 'studio')}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

import { Music2 } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../../../components/ui/card';
import StudioPreviewCanvas from './canvas/StudioPreviewCanvas';

export default function CanvasPreviewContent(props: {
  t: (key: string, defaultValue?: string) => string;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  audioSrc: string | null;
  generationResult: any;
  isMobile: boolean;
  highQualityPreview: boolean;
  showGrid: boolean;
  editMode?: 'add' | 'view' | 'remove';
  selectedGroupIndex: number | null;
  viewMode?: 'all' | 'group';
  backgroundImageUrl: string | null;
  handlePointPositionChange: (pointId: string, x: number, y: number) => void;
  addPoint: (x: number, y: number, time: number) => void;
  removePoint: (pointId: string) => void;
}) {
  return (
    <Card className='h-full flex flex-col min-h-[500px]'>
      <CardHeader className='flex-shrink-0'>
        <CardTitle>{props.t('studio.interactivePreview', 'studio')}</CardTitle>
        <CardDescription>
          {props.t('studio.previewDescription', 'studio')}
        </CardDescription>
        <div className='text-xs text-muted-foreground mt-2'>
          <strong>{props.t('studio.shortcuts', 'studio')}</strong>{' '}
          {props.t('studio.shortcutsList', 'studio')}
        </div>
      </CardHeader>
      <CardContent className='flex-grow relative min-h-0'>
        {props.audioSrc ? (
          <>
            {props.generationResult ? (
              <div className='w-full h-full max-h-[600px] min-h-[400px]'>
                <StudioPreviewCanvas
                  generationResult={props.generationResult}
                  audioRef={props.audioRef}
                  isMobile={props.isMobile}
                  highQuality={props.highQualityPreview}
                  showGrid={props.showGrid}
                  editMode={props.editMode}
                  viewMode={props.viewMode}
                  selectedGroupIndex={props.selectedGroupIndex}
                  backgroundImageUrl={props.backgroundImageUrl ?? undefined}
                  onPointPositionChange={props.handlePointPositionChange}
                  onPointAdd={props.addPoint}
                  onPointRemove={props.removePoint}
                />
              </div>
            ) : (
              <div className='absolute inset-0 flex items-center justify-center bg-background/50 rounded-lg'>
                <div className='text-center p-4'>
                  <p className='font-semibold'>
                    {props.t('studio.noPointsGenerated', 'studio')}
                  </p>
                  <p className='text-sm text-muted-foreground'>
                    {' '}
                    {props.t('studio.noPointsDesc', 'studio')}{' '}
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
                {props.t('studio.noAudioFile', 'studio')}
              </h3>
              <p className='mt-1 text-sm text-muted-foreground'>
                {' '}
                {props.t('studio.noAudioFileDesc', 'studio')}{' '}
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

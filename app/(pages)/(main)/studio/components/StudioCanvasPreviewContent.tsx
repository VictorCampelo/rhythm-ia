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
    <Card className='h-full flex flex-col min-h-[300px] md:min-h-[500px]'>
      <CardHeader className='flex-shrink-0 p-3 md:p-6'>
        <CardTitle className='text-base md:text-lg'>
          {props.t('studio.interactivePreview', 'studio')}
        </CardTitle>
        <CardDescription className='text-xs md:text-sm'>
          {props.t('studio.previewDescription', 'studio')}
        </CardDescription>
        <div className='text-xs text-muted-foreground mt-2 hidden md:block'>
          <strong>{props.t('studio.shortcuts', 'studio')}</strong>{' '}
          {props.t('studio.shortcutsList', 'studio')}
        </div>
      </CardHeader>
      <CardContent className='flex-grow relative min-h-0 p-2 md:p-6'>
        {props.audioSrc ? (
          <>
            {props.generationResult ? (
              <div className='w-full h-full max-h-[600px] min-h-[250px] md:min-h-[400px]'>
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
                  <p className='font-semibold text-sm md:text-base'>
                    {props.t('studio.noPointsGenerated', 'studio')}
                  </p>
                  <p className='text-xs md:text-sm text-muted-foreground'>
                    {props.t('studio.noPointsDesc', 'studio')}
                  </p>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className='absolute inset-0 flex items-center justify-center border-2 border-dashed rounded-lg'>
            <div className='text-center'>
              <Music2 className='mx-auto h-8 w-8 md:h-12 md:w-12 text-muted-foreground' />
              <h3 className='mt-4 text-base md:text-lg font-medium'>
                {props.t('studio.noAudioFile', 'studio')}
              </h3>
              <p className='mt-1 text-xs md:text-sm text-muted-foreground'>
                {props.t('studio.noAudioFileDesc', 'studio')}
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

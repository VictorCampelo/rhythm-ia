'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { Layout, Wand2 } from 'lucide-react';

export default function StudioFileConfig(props: {
  t: (key: string, defaultValue?: string) => string;
  editMusicId: string | null;
  editingMusicData: any | null;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  setIsSettingsModalOpen: (value: boolean) => void;
  audioSrc: string | null;
  generationResult: any | null;
  isProcessing: boolean;
  processingProgress: number;
  difficulty: Difficulty;
  timestamps: number[];
  generateGroups: () => void;
  improveLayout: () => void;
  setDifficulty: (value: Difficulty) => void;
  recordTimestamp: () => void;
  handleFileChangeWithTracking: (
    event: React.ChangeEvent<HTMLInputElement>
  ) => void;
}) {
  const isEditingMode = !!props.editMusicId;

  return (
    <Card>
      <CardHeader className='p-3 md:p-6'>
        <CardTitle className='text-base md:text-lg'>
          {isEditingMode
            ? props.t('studio.editMusic', 'Edit Music')
            : props.t('studio.title', 'studio')}
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-3 md:space-y-4 p-3 md:p-6'>
        <div className='space-y-2'>
          <div className='flex items-center justify-between'>
            <Label htmlFor='audio-file'>
              {props.t('studio.audioFile', 'studio')}
            </Label>
            {isEditingMode && (
              <span className='text-xs text-muted-foreground'>
                (Editing - Original music locked)
              </span>
            )}
          </div>
          <Input
            id='audio-file'
            type='file'
            accept='audio/*'
            onChange={props.handleFileChangeWithTracking}
            disabled={!!props.editingMusicData || !!props.editMusicId}
            onClick={(e: { preventDefault: () => void }) => {
              if (props.editingMusicData || props.editMusicId) {
                e.preventDefault();
                console.log('🚫 File selection blocked - editing mode');
              }
            }}
          />
          {props.audioSrc && (
            <audio
              ref={props.audioRef}
              src={props.audioSrc}
              controls
              className='w-full'
            />
          )}
          {isEditingMode && (
            <div className='text-xs text-muted-foreground bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-md p-2'>
              {
                'You are editing an existing music. The original audio file is locked and cannot be changed. You can only modify the note patterns.'
              }
            </div>
          )}
        </div>
        <div className='space-y-2'>
          <Label>{props.t('studio.timestampRecording', 'studio')}</Label>
          <Button
            onClick={props.recordTimestamp}
            className='w-full'
            variant='outline'
          >
            {' '}
            {props.t('studio.recordTimestamp', 'studio')}{' '}
          </Button>
        </div>
        {props.audioSrc && (
          <div className='space-y-2 pt-2'>
            <div className='space-y-2'>
              <Label>{props.t('studio.difficulty', 'studio')}</Label>
              <RadioGroup
                value={props.difficulty}
                onValueChange={value =>
                  props.setDifficulty(value as Difficulty)
                }
                className='grid grid-cols-3 gap-2'
              >
                <div>
                  <RadioGroupItem
                    value='easy'
                    id='easy'
                    className='peer sr-only'
                  />
                  <Label
                    htmlFor='easy'
                    className='flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary text-xs'
                  >
                    {props.t('studio.easy', 'studio')}
                  </Label>
                </div>
                <div>
                  <RadioGroupItem
                    value='medium'
                    id='medium'
                    className='peer sr-only'
                  />
                  <Label
                    htmlFor='medium'
                    className='flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary text-xs'
                  >
                    {props.t('studio.medium', 'studio')}
                  </Label>
                </div>
                <div>
                  <RadioGroupItem
                    value='hard'
                    id='hard'
                    className='peer sr-only'
                  />
                  <Label
                    htmlFor='hard'
                    className='flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary text-xs'
                  >
                    {props.t('studio.hard', 'studio')}
                  </Label>
                </div>
              </RadioGroup>
            </div>
            <div className='grid grid-cols-2 gap-2'>
              <div className='w-full space-y-2'>
                <Button
                  onClick={() => props.setIsSettingsModalOpen(true)}
                  disabled={!props.audioSrc || props.isProcessing}
                  className='w-full h-9 md:h-10 text-xs md:text-sm'
                >
                  <Wand2 className='h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2' />
                  {props.isProcessing
                    ? props.t('studio.processing', 'studio')
                    : props.t('studio.autoGenerate', 'studio')}
                </Button>
                {props.isProcessing && (
                  <Progress
                    value={props.processingProgress}
                    className='w-full h-1.5 md:h-2'
                  />
                )}
              </div>
              <Button
                onClick={props.generateGroups}
                disabled={props.timestamps.length === 0}
                className='w-full h-9 md:h-10 text-xs md:text-sm'
                variant='outline'
              >
                {props.t('studio.manualGenerate', 'studio')}
              </Button>
            </div>
            {props.generationResult && (
              <Button
                onClick={props.improveLayout}
                className='w-full h-9 md:h-10 text-xs md:text-sm'
                variant='outline'
              >
                <Layout className='w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2' />
                {props.t('studio.fixLayout', 'studio')}
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

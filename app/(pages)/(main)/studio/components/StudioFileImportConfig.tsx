'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { Layout, Mic2, Music, Settings2, Wand2 } from 'lucide-react';

export default function StudioFileConfig(props: {
  t: (key: string, namespace?: string) => string;
  editMusicId: string | null;
  editingMusicData: any | null;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  autoGeneratePoints: () => Promise<void>;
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
    <div className='space-y-4'>
      {/* Audio Section */}
      <Card className='bg-slate-900/40 border-slate-800 backdrop-blur-sm overflow-hidden'>
        <div className='p-4 border-b border-slate-800 bg-slate-800/20 flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <Music className='w-4 h-4 text-indigo-400' />
            <h3 className='text-sm font-bold text-white uppercase tracking-wider'>
              {isEditingMode
                ? props.t('editMusic', 'studio')
                : props.t('audioFile', 'studio')}
            </h3>
          </div>
          {isEditingMode && (
            <span className='text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-500/30'>
              LOCKED
            </span>
          )}
        </div>
        <CardContent className='p-4 space-y-4'>
          <div className='space-y-3'>
            {!props.audioSrc && (
              <div className='relative'>
                <Input
                  id='audio-file'
                  type='file'
                  accept='audio/*'
                  onChange={props.handleFileChangeWithTracking}
                  disabled={!!props.editingMusicData || !!props.editMusicId}
                  className='bg-slate-950/50 border-slate-800 focus:border-indigo-500/50 transition-colors'
                />
              </div>
            )}

            {props.audioSrc && (
              <div className='space-y-3'>
                <audio
                  ref={props.audioRef}
                  src={props.audioSrc}
                  controls
                  className='w-full h-8'
                />

                <div className='flex flex-col gap-2'>
                  <Label className='text-[10px] text-slate-500 uppercase font-black tracking-tighter'>
                    {props.t('timestampRecording', 'studio')}
                  </Label>
                  <Button
                    onClick={props.recordTimestamp}
                    className='w-full h-9 bg-indigo-600/10 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-600/20 transition-all'
                    variant='outline'
                  >
                    <Mic2 className='w-4 h-4 mr-2' />
                    {props.t('recordTimestamp', 'studio')}
                  </Button>
                </div>
              </div>
            )}

            {isEditingMode && (
              <p className='text-[10px] text-slate-500 leading-relaxed italic'>
                Editing existing music. Original audio is locked.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Preview Options */}
      {props.audioSrc && (
        <Card className='bg-slate-900/40 border-slate-800 backdrop-blur-sm overflow-hidden'>
          <div className='p-4 border-b border-slate-800 bg-slate-800/20 flex items-center gap-2'>
            <Settings2 className='w-4 h-4 text-indigo-400' />
            <h3 className='text-sm font-bold text-white uppercase tracking-wider'>
              {props.t('preview', 'studio')}
            </h3>
          </div>
          <CardContent className='p-4 space-y-4'>
            <div className='space-y-2'>
              <Label className='text-[10px] text-slate-500 uppercase font-black tracking-tighter'>
                {props.t('difficulty', 'studio')}
              </Label>
              <RadioGroup
                value={props.difficulty}
                onValueChange={value =>
                  props.setDifficulty(value as Difficulty)
                }
                className='grid grid-cols-3 gap-2'
              >
                {['easy', 'medium', 'hard'].map(diff => (
                  <div key={diff}>
                    <RadioGroupItem
                      value={diff}
                      id={diff}
                      className='peer sr-only'
                    />
                    <Label
                      htmlFor={diff}
                      className='flex items-center justify-center rounded-lg border border-slate-800 bg-slate-950/30 p-2 hover:bg-slate-800/50 peer-data-[state=checked]:border-indigo-500 peer-data-[state=checked]:bg-indigo-500/10 transition-all cursor-pointer text-[10px] font-bold uppercase tracking-widest text-slate-400 peer-data-[state=checked]:text-indigo-300'
                    >
                      {props.t(diff, 'studio')}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Generation Section */}
      {props.audioSrc && (
        <Card className='bg-slate-900/40 border-slate-800 backdrop-blur-sm overflow-hidden'>
          <div className='p-4 border-b border-slate-800 bg-slate-800/20 flex items-center gap-2'>
            <Settings2 className='w-4 h-4 text-indigo-400' />
            <h3 className='text-sm font-bold text-white uppercase tracking-wider'>
              {props.t('generation', 'studio')}
            </h3>
          </div>
          <CardContent className='p-4 space-y-4'>
            <div className='space-y-3'>
              <div className='grid grid-cols-1 gap-2'>
                <div className='space-y-2'>
                  <Button
                    onClick={props.autoGeneratePoints}
                    disabled={!props.audioSrc || props.isProcessing}
                    className='w-full h-10 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white border-0 shadow-lg shadow-indigo-500/20 transition-all font-bold uppercase tracking-widest text-[10px]'
                  >
                    <Wand2 className='h-4 w-4 mr-2' />
                    {props.isProcessing
                      ? props.t('processing', 'studio')
                      : props.t('autoGenerate', 'studio')}
                  </Button>
                  {props.isProcessing && (
                    <Progress
                      value={props.processingProgress}
                      className='w-full h-1 bg-slate-800'
                    />
                  )}
                </div>

                <div className='grid grid-cols-2 gap-2'>
                  <Button
                    onClick={props.generateGroups}
                    disabled={props.timestamps.length === 0}
                    className='h-9 bg-slate-800/50 border-slate-700 text-slate-300 hover:bg-slate-700/50 text-xs'
                    variant='outline'
                  >
                    {props.t('manual', 'studio')}
                  </Button>

                  {props.generationResult && (
                    <Button
                      onClick={props.improveLayout}
                      className='h-9 bg-slate-800/50 border-slate-700 text-slate-300 hover:bg-slate-700/50 text-xs'
                      variant='outline'
                    >
                      <Layout className='w-3 h-3 mr-1.5' />
                      {props.t('fixLayout', 'studio')}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

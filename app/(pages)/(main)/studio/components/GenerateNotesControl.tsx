import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { Minus, Plus, Wand2 } from 'lucide-react';

interface GenerateNotesControlProps {
  t: (key: string, namespace?: string) => string;
  difficulty: Difficulty;
  setDifficulty: (value: Difficulty) => void;
  isProcessing: boolean;
  processingProgress: number;
  editMode: 'view' | 'add' | 'remove';
  setEditMode: (mode: 'view' | 'add' | 'remove') => void;
  highQualityPreview: boolean;
  setHighQualityPreview: (value: boolean) => void;
  showGrid: boolean;
  setShowGrid: (value: boolean) => void;
}

export function GenerateNotesControl(props: GenerateNotesControlProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{props.t('generation', 'studio')}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className='flex flex-col gap-6'>
          <div className='space-y-3'>
            <Label className='text-xs font-semibold text-slate-400'>
              {props.t('preview', 'studio')}
            </Label>
            <div className='flex flex-col gap-2'>
              <Label>{props.t('difficulty', 'studio')}</Label>
              <RadioGroup
                value={props.difficulty}
                onValueChange={value =>
                  props.setDifficulty(value as Difficulty)
                }
              >
                <div className='flex items-center gap-2'>
                  <RadioGroupItem value='easy' id='easy' />
                  <Label htmlFor='easy'>{props.t('easy', 'studio')}</Label>
                </div>
                <div className='flex items-center gap-2'>
                  <RadioGroupItem value='medium' id='medium' />
                  <Label htmlFor='medium'>{props.t('medium', 'studio')}</Label>
                </div>
                <div className='flex items-center gap-2'>
                  <RadioGroupItem value='hard' id='hard' />
                  <Label htmlFor='hard'>{props.t('hard', 'studio')}</Label>
                </div>
              </RadioGroup>
            </div>

            <div className='flex items-center gap-2'>
              <Switch
                checked={props.highQualityPreview}
                onCheckedChange={props.setHighQualityPreview}
              />
              <Label>{props.t('highQuality', 'studio')}</Label>
            </div>

            <div className='flex items-center gap-2'>
              <Switch
                checked={props.showGrid}
                onCheckedChange={props.setShowGrid}
              />
              <Label>{props.t('showGrid', 'studio')}</Label>
            </div>
          </div>

          <Button
            onClick={() => {
              // This would be handled by parent component
            }}
            disabled={props.isProcessing}
            className='w-full'
          >
            <Wand2 className='w-4 h-4 mr-2' />
            {props.isProcessing
              ? `${Math.round(props.processingProgress)}%`
              : props.t('generate', 'studio')}
          </Button>

          <div className='flex gap-2'>
            <Button
              variant={props.editMode === 'add' ? 'default' : 'outline'}
              size='sm'
              onClick={() => props.setEditMode('add')}
            >
              <Plus className='w-4 h-4 mr-1' />
              {props.t('add', 'studio')}
            </Button>
            <Button
              variant={props.editMode === 'remove' ? 'default' : 'outline'}
              size='sm'
              onClick={() => props.setEditMode('remove')}
            >
              <Minus className='w-4 h-4 mr-1' />
              {props.t('remove', 'studio')}
            </Button>
            <Button
              variant={props.editMode === 'view' ? 'default' : 'outline'}
              size='sm'
              onClick={() => props.setEditMode('view')}
            >
              {props.t('view', 'studio')}
            </Button>
          </div>

          <div className='flex items-center gap-2'>
            <Switch
              checked={props.highQualityPreview}
              onCheckedChange={props.setHighQualityPreview}
            />
            <Label>{props.t('highQuality', 'studio')}</Label>
          </div>

          <div className='flex items-center gap-2'>
            <Switch
              checked={props.showGrid}
              onCheckedChange={props.setShowGrid}
            />
            <Label>{props.t('showGrid', 'studio')}</Label>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { XCircle, Wand2, Plus, Minus, ChevronLeft, ChevronRight } from 'lucide-react';
import { GenerationSettings } from '@/lib/types/game-canvas-types';
import { AccessGate } from '@/components/premium/AccessGate';
import { useIntl } from '@/providers/IntlProvider';

interface SettingsPanelProps {
  isProcessing: boolean;
  processingProgress: number;
  editMode: 'view' | 'add' | 'remove';
  setEditMode: (mode: 'view' | 'add' | 'remove') => void;
  highQualityPreview: boolean;
  setHighQualityPreview: (value: boolean) => void;
  showGrid: boolean;
  setShowGrid: (value: boolean) => void;
  settings: GenerationSettings;
  handleSettingsChange: (key: keyof GenerationSettings, value: any) => void;
  downloadJson: () => void;
  clearAll: () => void;
  timestamps: number[];
}

export function SettingsPanel({
  isProcessing,
  processingProgress,
  editMode,
  setEditMode,
  highQualityPreview,
  setHighQualityPreview,
  showGrid,
  setShowGrid,
  settings,
  handleSettingsChange,
  downloadJson,
  clearAll,
  timestamps,
}: SettingsPanelProps) {
  const { t } = useIntl();

  return (
    <div className='lg:col-span-1 flex flex-col gap-4'>
      <Card>
        <CardHeader>
          <CardTitle>{t('studio.audioFile', 'studio')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='flex flex-col gap-2'>
            <Label htmlFor='audio-upload'>
              {t('studio.selectAudio', 'studio')}
            </Label>
            <Input
              id='audio-upload'
              type='file'
              accept='audio/*'
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) {
                  // This would be handled by parent component
                }
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('studio.generation', 'studio')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='flex flex-col gap-4'>
            <div className='flex flex-col gap-2'>
              <Label>{t('studio.difficulty', 'studio')}</Label>
              <RadioGroup
                value={settings.difficulty}
                onValueChange={value =>
                  handleSettingsChange('difficulty', value)
                }
              >
                <div className='flex items-center gap-2'>
                  <RadioGroupItem value='easy' id='easy' />
                  <Label htmlFor='easy'>{t('studio.easy', 'studio')}</Label>
                </div>
                <div className='flex items-center gap-2'>
                  <RadioGroupItem value='medium' id='medium' />
                  <Label htmlFor='medium'>{t('studio.medium', 'studio')}</Label>
                </div>
                <div className='flex items-center gap-2'>
                  <RadioGroupItem value='hard' id='hard' />
                  <Label htmlFor='hard'>{t('studio.hard', 'studio')}</Label>
                </div>
              </RadioGroup>
            </div>

            <Button
              onClick={() => {
                // This would be handled by parent component
              }}
              disabled={isProcessing}
              className='w-full'
            >
              <Wand2 className='w-4 h-4 mr-2' />
              {isProcessing
                ? `${Math.round(processingProgress)}%`
                : t('studio.generate', 'studio')}
            </Button>

            <div className='flex gap-2'>
              <Button
                variant={editMode === 'add' ? 'default' : 'outline'}
                size='sm'
                onClick={() => setEditMode('add')}
              >
                <Plus className='w-4 h-4 mr-1' />
                {t('studio.add', 'studio')}
              </Button>
              <Button
                variant={editMode === 'remove' ? 'default' : 'outline'}
                size='sm'
                onClick={() => setEditMode('remove')}
              >
                <Minus className='w-4 h-4 mr-1' />
                {t('studio.remove', 'studio')}
              </Button>
              <Button
                variant={editMode === 'view' ? 'default' : 'outline'}
                size='sm'
                onClick={() => setEditMode('view')}
              >
                {t('studio.view', 'studio')}
              </Button>
            </div>

            <div className='flex items-center gap-2'>
              <Switch
                checked={highQualityPreview}
                onCheckedChange={setHighQualityPreview}
              />
              <Label>{t('studio.highQuality', 'studio')}</Label>
            </div>

            <div className='flex items-center gap-2'>
              <Switch checked={showGrid} onCheckedChange={setShowGrid} />
              <Label>{t('studio.showGrid', 'studio')}</Label>
            </div>
          </div>
        </CardContent>
      </Card>

      <Accordion type='multiple' className='w-full'>
        <AccordionItem value='advanced'>
          <AccordionTrigger>{t('studio.advancedSettings', 'studio')}</AccordionTrigger>
          <AccordionContent>
            <div className='grid grid-cols-1 gap-4'>
              <div>
                <Label>
                  {t('studio.groupSizeMin', 'studio').replace(
                    '{value}',
                    settings.groupSizeMin.toString()
                  )}
                </Label>
                <Slider
                  value={[settings.groupSizeMin]}
                  onValueChange={([val]) =>
                    handleSettingsChange('groupSizeMin', val)
                  }
                  min={2}
                  max={10}
                  step={1}
                />
              </div>
              <div>
                <Label>
                  {t('studio.groupSizeMax', 'studio').replace(
                    '{value}',
                    settings.groupSizeMax.toString()
                  )}
                </Label>
                <Slider
                  value={[settings.groupSizeMax]}
                  onValueChange={([val]) =>
                    handleSettingsChange('groupSizeMax', val)
                  }
                  min={2}
                  max={20}
                  step={1}
                />
              </div>
              <div>
                <Label>
                  {t('studio.groupSpacing', 'studio').replace(
                    '{value}',
                    settings.groupSpacing.toFixed(2)
                  )}
                </Label>
                <Slider
                  value={[settings.groupSpacing]}
                  onValueChange={([val]) =>
                    handleSettingsChange('groupSpacing', val)
                  }
                  min={0.1}
                  max={2.0}
                  step={0.1}
                />
              </div>
              <div>
                <Label>
                  {t('studio.flowDamping', 'studio').replace(
                    '{value}',
                    settings.flowDamping.toFixed(2)
                  )}
                </Label>
                <Slider
                  value={[settings.flowDamping]}
                  onValueChange={([val]) =>
                    handleSettingsChange('flowDamping', val)
                  }
                  min={0.7}
                  max={0.99}
                  step={0.01}
                />
              </div>
              <div>
                <Label>
                  {t('studio.angleMinDegrees', 'studio').replace(
                    '{value}',
                    settings.angleMinDegrees.toString()
                  )}
                </Label>
                <Slider
                  value={[settings.angleMinDegrees]}
                  onValueChange={([val]) =>
                    handleSettingsChange('angleMinDegrees', val)
                  }
                  min={10}
                  max={90}
                  step={1}
                />
              </div>
              <div>
                <Label>
                  {t('studio.groupAngleCosine', 'studio').replace(
                    '{value}',
                    settings.groupAngleCosineThreshold.toFixed(2)
                  )}
                </Label>
                <Slider
                  value={[settings.groupAngleCosineThreshold]}
                  onValueChange={([val]) =>
                    handleSettingsChange('groupAngleCosineThreshold', val)
                  }
                  min={-1.0}
                  max={1.0}
                  step={0.05}
                />
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div className='flex-grow'></div>

      <Card>
        <CardContent className='p-3'>
          <div className='flex flex-col gap-2'>
            <Button
              onClick={downloadJson}
              disabled={timestamps.length === 0}
              className='w-full'
              variant='secondary'
            >
              {' '}
              {t('studio.downloadJson', 'studio')}{' '}
            </Button>
            <Button
              onClick={clearAll}
              variant='destructive'
              className='w-full'
            >
              {' '}
              <XCircle className='w-4 h-4 mr-2' />{' '}
              {t('studio.clearAll', 'studio')}{' '}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
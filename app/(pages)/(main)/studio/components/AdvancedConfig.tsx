import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { GenerationSettings } from '@/lib/types/game-canvas-types';

export function AdvancedConfig(props: {
  t: (key: string, locale?: string) => string;
  settings: GenerationSettings;
  handleSettingsChange: (key: keyof GenerationSettings, value: any) => void;
}) {
  return (
    <Accordion type='multiple' className='w-full'>
      <AccordionItem value='advanced'>
        <AccordionTrigger>
          {props.t('studio.advancedSettings', 'studio')}
        </AccordionTrigger>
        <AccordionContent>
          <div className='grid grid-cols-1 gap-4'>
            <div>
              <Label>
                {props
                  .t('studio.groupSizeMin', 'studio')
                  .replace('{value}', props.settings.minGroupSize.toString())}
              </Label>
              <Slider
                value={[props.settings.minGroupSize]}
                onValueChange={([val]) =>
                  props.handleSettingsChange('minGroupSize', val)
                }
                min={2}
                max={10}
                step={1}
              />
            </div>
            <div>
              <Label>
                {props
                  .t('studio.groupSizeMax', 'studio')
                  .replace('{value}', props.settings.maxGroupSize.toString())}
              </Label>
              <Slider
                value={[props.settings.maxGroupSize]}
                onValueChange={([val]) =>
                  props.handleSettingsChange('maxGroupSize', val)
                }
                min={2}
                max={20}
                step={1}
              />
            </div>
            <div>
              <Label>
                {props
                  .t('studio.groupSpacing', 'studio')
                  .replace('{value}', props.settings.groupSpacing.toFixed(2))}
              </Label>
              <Slider
                value={[props.settings.groupSpacing]}
                onValueChange={([val]) =>
                  props.handleSettingsChange('groupSpacing', val)
                }
                min={0.1}
                max={2}
                step={0.1}
              />
            </div>
            <div>
              <Label>
                {props
                  .t('studio.flowDamping', 'studio')
                  .replace('{value}', props.settings.flowDamping.toFixed(2))}
              </Label>
              <Slider
                value={[props.settings.flowDamping]}
                onValueChange={([val]) =>
                  props.handleSettingsChange('flowDamping', val)
                }
                min={0.7}
                max={0.99}
                step={0.01}
              />
            </div>
            <div>
              <Label>
                {props
                  .t('studio.angleMinDegrees', 'studio')
                  .replace(
                    '{value}',
                    props.settings.angleMinDegrees.toString()
                  )}
              </Label>
              <Slider
                value={[props.settings.angleMinDegrees]}
                onValueChange={([val]) =>
                  props.handleSettingsChange('angleMinDegrees', val)
                }
                min={10}
                max={90}
                step={1}
              />
            </div>
            <div>
              <Label>
                {props
                  .t('studio.groupAngleCosine', 'studio')
                  .replace(
                    '{value}',
                    props.settings.groupAngleCosineThreshold.toFixed(2)
                  )}
              </Label>
              <Slider
                value={[props.settings.groupAngleCosineThreshold]}
                onValueChange={([val]) =>
                  props.handleSettingsChange('groupAngleCosineThreshold', val)
                }
                min={-1}
                max={1}
                step={0.05}
              />
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

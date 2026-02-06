'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { defaultSettings } from '@/lib/processing/game-processing/game-state';
import { GenerationSettings } from '@/lib/types/game-canvas-types';
import {
  ChevronDown,
  ChevronUp,
  Info,
  RotateCcw,
  Settings2,
} from 'lucide-react';
import { useState } from 'react';

interface AdvancedSettingsPanelProps {
  settings: GenerationSettings;
  onSettingChange: (key: keyof GenerationSettings, value: number) => void;
  isRegenerating: boolean;
  disabled?: boolean;
}

export function AdvancedSettingsPanel({
  settings,
  onSettingChange,
  isRegenerating,
  disabled = false,
}: AdvancedSettingsPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleReset = () => {
    Object.keys(defaultSettings).forEach(key => {
      const settingKey = key as keyof GenerationSettings;
      if (settings[settingKey] !== defaultSettings[settingKey]) {
        onSettingChange(settingKey, defaultSettings[settingKey]);
      }
    });
  };

  const settingsConfig = [
    {
      category: 'Group Settings',
      settings: [
        {
          key: 'minGroupSize' as keyof GenerationSettings,
          label: 'Min Group Size',
          description: 'Minimum number of notes in a single group.',
          min: 1,
          max: 10,
          step: 1,
        },
        {
          key: 'maxGroupSize' as keyof GenerationSettings,
          label: 'Max Group Size',
          description: 'Maximum number of notes in a single group.',
          min: 1,
          max: 20,
          step: 1,
        },
        {
          key: 'maxTimeGapMs' as keyof GenerationSettings,
          label: 'Max Time Gap (ms)',
          description:
            'Maximum time gap between notes to be considered part of the same group.',
          min: 100,
          max: 2000,
          step: 50,
        },
      ],
    },
    {
      category: 'Position Settings',
      settings: [
        {
          key: 'minSpacing' as keyof GenerationSettings,
          label: 'Min Spacing',
          description: 'Minimum distance between individual notes.',
          min: 0.01,
          max: 0.5,
          step: 0.01,
        },
        {
          key: 'groupSpacing' as keyof GenerationSettings,
          label: 'Group Spacing',
          description: 'Distance maintained between separate note groups.',
          min: 0.01,
          max: 0.5,
          step: 0.01,
        },
        {
          key: 'minDist' as keyof GenerationSettings,
          label: 'Min Distance',
          description:
            'Minimum spatial distance between notes to prevent overlap.',
          min: 0.01,
          max: 0.3,
          step: 0.01,
        },
        {
          key: 'radius' as keyof GenerationSettings,
          label: 'Radius',
          description: 'Base radius of the hit targets.',
          min: 0.01,
          max: 0.5,
          step: 0.01,
        },
      ],
    },
    {
      category: 'Flow Settings',
      settings: [
        {
          key: 'angleMinDegrees' as keyof GenerationSettings,
          label: 'Min Angle (°)',
          description:
            'Minimum angle difference between consecutive notes in a stream.',
          min: 0,
          max: 180,
          step: 5,
        },
        {
          key: 'flowStrength' as keyof GenerationSettings,
          label: 'Flow Strength',
          description: 'How strongly note placement follows a directional flow.',
          min: 0,
          max: 2,
          step: 0.1,
        },
        {
          key: 'flowDamping' as keyof GenerationSettings,
          label: 'Flow Damping',
          description: 'Resistance to sudden changes in flow direction.',
          min: 0,
          max: 1,
          step: 0.05,
        },
        {
          key: 'groupAngleCosineThreshold' as keyof GenerationSettings,
          label: 'Angle Threshold',
          description: 'Cosine threshold for determining sharp angles.',
          min: -1,
          max: 1,
          step: 0.05,
        },
      ],
    },
    {
      category: 'Audio Analysis',
      settings: [
        {
          key: 'onsetSensitivity' as keyof GenerationSettings,
          label: 'Onset Sensitivity',
          description:
            'Higher values detect more notes (more sensitive to volume changes).',
          min: 0.1,
          max: 3.0,
          step: 0.1,
        },
        {
          key: 'bassThreshold' as keyof GenerationSettings,
          label: 'Bass Focus',
          description:
            'Manual threshold for Bass notes. Lower values = more Bass notes.',
          min: 0.1,
          max: 0.8,
          step: 0.05,
        },
        {
          key: 'midThreshold' as keyof GenerationSettings,
          label: 'Mid Focus',
          description:
            'Manual threshold for Mid notes. Lower values = more Mid notes.',
          min: 0.1,
          max: 0.8,
          step: 0.05,
        },
        {
          key: 'trebleThreshold' as keyof GenerationSettings,
          label: 'Treble Focus',
          description:
            'Manual threshold for Treble notes. Lower values = more Treble notes.',
          min: 0.1,
          max: 0.8,
          step: 0.05,
        },
      ],
    },
    {
      category: 'Energy & Classification',
      settings: [
        {
          key: 'energyWeight' as keyof GenerationSettings,
          label: 'Energy Weight',
          description: 'Importance of raw volume for note detection.',
          min: 0,
          max: 2,
          step: 0.05,
        },
        {
          key: 'centroidWeight' as keyof GenerationSettings,
          label: 'Centroid Weight',
          description: 'Importance of timbre/brightness for note detection.',
          min: 0,
          max: 2,
          step: 0.05,
        },
        {
          key: 'fluxBoost' as keyof GenerationSettings,
          label: 'Flux Boost',
          description:
            'Amplification of sudden spectral changes (good for percussive onsets).',
          min: 1,
          max: 3,
          step: 0.05,
        },
      ],
    },
    {
      category: 'Frequency Bands',
      settings: [
        {
          key: 'bassEnd' as keyof GenerationSettings,
          label: 'Bass End Ratio',
          description: 'Upper frequency limit for the Bass band.',
          min: 0.05,
          max: 0.3,
          step: 0.01,
        },
        {
          key: 'midEnd' as keyof GenerationSettings,
          label: 'Mid End Ratio',
          description: 'Upper frequency limit for the Mid band.',
          min: 0.3,
          max: 0.7,
          step: 0.01,
        },
        {
          key: 'trebleEnd' as keyof GenerationSettings,
          label: 'Treble End Ratio',
          description: 'Upper frequency limit for the Treble band.',
          min: 0.7,
          max: 0.95,
          step: 0.01,
        },
      ],
    },
    {
      category: 'Analysis Technical',
      settings: [
        {
          key: 'fluxWindow' as keyof GenerationSettings,
          label: 'Flux Window',
          description:
            'Analysis window size. Smaller = faster/jittery, Larger = smoother/stable.',
          min: 1,
          max: 15,
          step: 1,
        },
        {
          key: 'smoothFactor' as keyof GenerationSettings,
          label: 'Smoothing',
          description:
            'Smoothing applied to energy levels. Higher = more stable notes.',
          min: 0,
          max: 1,
          step: 0.01,
        },
        {
          key: 'peakWeight' as keyof GenerationSettings,
          label: 'Peak Weight',
          description:
            'Emphasis on peak frequencies vs average band energy.',
          min: 0,
          max: 1,
          step: 0.05,
        },
      ],
    },
  ];

  return (
    <Card className='bg-slate-900/40 border-slate-800 backdrop-blur-sm overflow-hidden'>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className='w-full p-4 border-b border-slate-800 bg-slate-800/20 flex items-center justify-between hover:bg-slate-800/30 transition-colors'
        disabled={disabled}
      >
        <div className='flex items-center gap-2'>
          <Settings2 className='w-4 h-4 text-indigo-400' />
          <h3 className='text-sm font-bold text-white uppercase tracking-wider'>
            Advanced Settings
          </h3>
          {isRegenerating && (
            <span className='text-[10px] text-indigo-400 animate-pulse'>
              Updating...
            </span>
          )}
        </div>
        {isExpanded ? (
          <ChevronUp className='w-4 h-4 text-slate-400' />
        ) : (
          <ChevronDown className='w-4 h-4 text-slate-400' />
        )}
      </button>

      {isExpanded && (
        <CardContent className='p-4 space-y-6'>
          <div className='flex justify-end'>
            <Button
              onClick={handleReset}
              variant='outline'
              size='sm'
              className='h-8 text-xs bg-slate-800/50 border-slate-700 text-slate-300 hover:bg-slate-700/50'
              disabled={disabled || isRegenerating}
            >
              <RotateCcw className='w-3 h-3 mr-1.5' />
              Reset to Defaults
            </Button>
          </div>

          {settingsConfig.map(({ category, settings: categorySettings }) => (
            <div key={category} className='space-y-3'>
              <Label className='text-xs font-semibold text-slate-400 uppercase tracking-wider'>
                {category}
              </Label>
              <div className='space-y-4'>
                <div className='space-y-4'>
                  {categorySettings.map(
                    ({ key, label, description, min, max, step }) => (
                      <div key={key} className='space-y-2'>
                        <div className='flex items-center justify-between'>
                          <div className='flex items-center gap-1.5'>
                            <Label className='text-[11px] text-slate-300'>
                              {label}
                            </Label>
                            <TooltipProvider delayDuration={0}>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Info className='w-3 h-3 text-slate-500 hover:text-indigo-400 cursor-help transition-colors' />
                                </TooltipTrigger>
                                <TooltipContent
                                  side='left'
                                  className='max-w-[200px] text-[10px] bg-slate-900 border-slate-700 text-slate-300'
                                >
                                  {description}
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                          <span className='text-[11px] font-mono text-indigo-400'>
                            {settings[key]?.toFixed(step < 1 ? 2 : 0) || '0'}
                          </span>
                        </div>
                        <Slider
                          value={[settings[key] || 0]}
                          min={min}
                          max={max}
                          step={step}
                          onValueChange={([value]) => onSettingChange(key, value)}
                          disabled={disabled || isRegenerating}
                          className='py-1'
                        />
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      )}
    </Card>
  );
}

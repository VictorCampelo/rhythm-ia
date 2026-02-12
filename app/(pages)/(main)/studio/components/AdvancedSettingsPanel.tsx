'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { defaultSettings } from '@/lib/processing/game-processing/game-state';
import {
  GenerationResult,
  GenerationSettings,
} from '@/lib/types/game-canvas-types';
import { ChevronDown, ChevronUp, RotateCcw, Settings2 } from 'lucide-react';
import { useState } from 'react';
import { AudioSpectrumVisualizer } from './AudioSpectrumVisualizer';

interface AdvancedSettingsPanelProps {
  settings: GenerationSettings;
  generationResult: GenerationResult | null;
  onSettingChange: (key: keyof GenerationSettings, value: number) => void;
  onShiftGroupTime: (groupId: string, offsetMs: number) => void;
  onDeleteGroup: () => void;
  onPointClick: (pointId: string) => void;
  onRemovePoint: (pointId: string) => void;
  selectedPointId?: string | null;
  isRegenerating: boolean;
  disabled?: boolean;
  audioRef?: React.RefObject<HTMLAudioElement | null>;
  selectedGroupIndex?: number | null;
}

export function AdvancedSettingsPanel({
  settings,
  generationResult,
  onSettingChange,
  onShiftGroupTime,
  onDeleteGroup,
  onPointClick,
  onRemovePoint,
  selectedPointId = null,
  isRegenerating,
  disabled = false,
  audioRef,
  selectedGroupIndex = null,
}: AdvancedSettingsPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleReset = () => {
    Object.keys(defaultSettings).forEach(key => {
      const settingKey = key as keyof GenerationSettings;
      if (settings[settingKey] !== defaultSettings[settingKey]) {
        onSettingChange(settingKey, defaultSettings[settingKey] as number);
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
          description:
            'How strongly note placement follows a directional flow.',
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
      category: 'Focus & Selective Detection',
      settings: [
        {
          key: 'bassThreshold' as keyof GenerationSettings,
          label: 'Bass Focus (Red)',
          description:
            'Filter notes by Bass energy. Higher = only very strong bass kicks become bass notes.',
          min: 0.0,
          max: 1.0,
          step: 0.02,
        },
        {
          key: 'midThreshold' as keyof GenerationSettings,
          label: 'Mid Focus (Green)',
          description:
            'Filter notes by Mid energy. High values help ignore vocals/guitars noise.',
          min: 0.0,
          max: 1.0,
          step: 0.02,
        },
        {
          key: 'trebleThreshold' as keyof GenerationSettings,
          label: 'Treble Focus (Yellow)',
          description:
            'Filter notes by Treble energy. Good for focusing on hi-hats or synths.',
          min: 0.0,
          max: 1.0,
          step: 0.02,
        },
        {
          key: 'onsetSensitivity' as keyof GenerationSettings,
          label: 'Global Sensitivity',
          description:
            'Main sensitivity. Adjust this first, then fine-tune bands above.',
          min: 0.1,
          max: 3.0,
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
          description: 'Emphasis on peak frequencies vs average band energy.',
          min: 0,
          max: 1,
          step: 0.05,
        },
      ],
    },
    {
      category: 'Correction & Recording',
      settings: [
        {
          key: 'autoSnapManualNotes' as keyof GenerationSettings,
          label: 'Auto-Snap (Quantize)',
          description:
            'Automatically aligns manual timestamps (Spacebar/Click) to detected audio peaks.',
          type: 'switch' as const,
        },
      ],
    },
  ];

  return (
    <Card className='bg-slate-900/60 border-slate-800 backdrop-blur-md overflow-hidden'>
      {/* 1. LARGE VISUALIZER VIEWPORT */}
      {generationResult?.audioStats && (
        <div className='p-4 bg-black/40 border-b border-slate-800'>
          <AudioSpectrumVisualizer
            stats={generationResult.audioStats}
            settings={settings}
            points={generationResult.points}
            groups={generationResult.groups}
            selectedGroupIndex={selectedGroupIndex}
            onSettingChange={onSettingChange}
            onDeleteGroup={onDeleteGroup}
            onShiftGroupTime={onShiftGroupTime}
            onPointClick={onPointClick}
            onRemovePoint={onRemovePoint}
            selectedPointId={selectedPointId}
            audioRef={audioRef}
            isRegenerating={isRegenerating}
          />
        </div>
      )}

      {/* 2. PRIMARY CONTROL PODS */}
      <div className='p-4 bg-slate-900/40 border-b border-slate-800/50'>
        <div className='flex items-center justify-between mb-4'>
          <div className='flex items-center gap-2'>
            <Settings2 className='w-4 h-4 text-indigo-400' />
            <span className='text-[11px] font-black text-slate-100 uppercase tracking-widest'>
              Frequency Analysis Tuner
            </span>
          </div>
          <Button
            onClick={handleReset}
            variant='ghost'
            size='sm'
            className='h-7 text-[10px] text-slate-500 hover:text-white'
            disabled={disabled || isRegenerating}
          >
            <RotateCcw className='w-3 h-3 mr-1.5' />
            RESET
          </Button>
        </div>

        <div className='grid grid-cols-2 gap-x-12 gap-y-6'>
          {[
            {
              key: 'onsetSensitivity',
              label: 'Global Sensitivity',
              color: 'bg-indigo-500',
            },
            { key: 'bassThreshold', label: 'Bass Filter', color: 'bg-red-500' },
            {
              key: 'midThreshold',
              label: 'Mid Filter',
              color: 'bg-emerald-500',
            },
            {
              key: 'trebleThreshold',
              label: 'Treble Filter',
              color: 'bg-amber-500',
            },
          ].map(item => (
            <div key={item.key} className='space-y-2'>
              <div className='flex items-center justify-between'>
                <Label className='text-[10px] font-bold text-slate-400 uppercase'>
                  {item.label}
                </Label>
                <span className='text-[10px] font-mono text-indigo-400'>
                  {(
                    settings[item.key as keyof GenerationSettings] as number
                  )?.toFixed(2)}
                </span>
              </div>
              <Slider
                value={[
                  (settings[item.key as keyof GenerationSettings] as number) ||
                    0,
                ]}
                min={item.key === 'onsetSensitivity' ? 0.1 : 0}
                max={item.key === 'onsetSensitivity' ? 3.0 : 1.0}
                step={0.02}
                onValueChange={([value]) =>
                  onSettingChange(item.key as keyof GenerationSettings, value)
                }
                disabled={disabled || isRegenerating}
                className={`py-1 [&_[role=slider]]:h-3.5 [&_[role=slider]]:w-3.5 ${item.color.replace('bg-', '[&_[role=slider]]:bg-')}`}
              />
            </div>
          ))}
        </div>
      </div>

      {/* 3. ADVANCED TOGGLE */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className='w-full p-2 text-[9px] font-bold text-slate-500 hover:text-slate-300 transition-colors uppercase tracking-[0.3em] flex items-center justify-center gap-2 bg-slate-900/20'
      >
        {isExpanded ? (
          <ChevronUp className='w-3 h-3' />
        ) : (
          <ChevronDown className='w-3 h-3' />
        )}
        {isExpanded ? 'Hide Technical Parameters' : 'Show Technical Parameters'}
      </button>

      {/* 4. EXPANDABLE TECHNICAL GRID */}
      {isExpanded && (
        <CardContent className='p-6 bg-slate-900/80 border-t border-slate-800'>
          <div className='grid grid-cols-2 gap-x-12 gap-y-8'>
            {settingsConfig
              .filter(c => c.category !== 'Focus & Selective Detection')
              .map(({ category, settings: categorySettings }) => (
                <div key={category} className='space-y-5'>
                  <Label className='text-[10px] font-black text-slate-500 uppercase tracking-widest block border-b border-slate-800 pb-2'>
                    {category}
                  </Label>
                  <div className='space-y-5'>
                    {categorySettings.map((item: any) => {
                      const { key, label, min, max, step, type } = item;
                      const settingKey = key as keyof GenerationSettings;
                      return (
                        <div key={key} className='space-y-2'>
                          {type === 'switch' ? (
                            <div className='flex items-center justify-between py-2'>
                              <div className='space-y-0.5'>
                                <Label className='text-[10px] text-slate-300'>
                                  {label}
                                </Label>
                                <p className='text-[8px] text-slate-500 max-w-[150px]'>
                                  Aligns notes to peaks
                                </p>
                              </div>
                              <Switch
                                checked={settings[settingKey] as boolean}
                                onCheckedChange={checked =>
                                  onSettingChange(settingKey, checked as any)
                                }
                                className='data-[state=checked]:bg-indigo-600 h-4 w-8 [&>span]:h-3 [&>span]:w-3'
                              />
                            </div>
                          ) : (
                            <>
                              <div className='flex items-center justify-between'>
                                <Label className='text-[10px] text-slate-300'>
                                  {label}
                                </Label>
                                <span className='text-[9px] font-mono text-slate-500'>
                                  {(settings[settingKey] as number)?.toFixed(
                                    (step || 0) < 1 ? 2 : 0
                                  )}
                                </span>
                              </div>
                              <Slider
                                value={[(settings[settingKey] as number) || 0]}
                                min={min}
                                max={max}
                                step={step}
                                onValueChange={([value]) =>
                                  onSettingChange(settingKey, value)
                                }
                                disabled={disabled || isRegenerating}
                                className='py-1 [&_[role=slider]]:h-3 [&_[role=slider]]:w-3'
                              />
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
}

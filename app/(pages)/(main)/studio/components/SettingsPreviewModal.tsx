'use client';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Difficulty, GenerationSettings } from '@/lib/types/game-canvas-types';
import { AlertCircle } from 'lucide-react';
import React from 'react';
import {
  ValidationError,
  settingsMetadata,
} from '../hooks/useSettingsManager';
import { SettingInput } from './SettingInput';

export interface SettingsPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  settings: GenerationSettings;
  difficulty: Difficulty;
  onSettingChange: (key: keyof GenerationSettings, value: number) => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
  validationErrors: ValidationError[];
}

export const SettingsPreviewModal = React.forwardRef<
  HTMLDivElement,
  SettingsPreviewModalProps
>(
  (
    {
      isOpen,
      onClose,
      onConfirm,
      settings,
      difficulty,
      onSettingChange,
      onDifficultyChange,
      validationErrors,
    },
    ref
  ) => {
    const hasErrors = validationErrors.some(e => e.severity === 'error');

    // Group settings by category
    const groupSettings = settingsMetadata.filter(m => m.category === 'group');
    const positionSettings = settingsMetadata.filter(
      m => m.category === 'position'
    );
    const flowSettings = settingsMetadata.filter(m => m.category === 'flow');

    // Get error for a specific field
    const getFieldError = (field: keyof GenerationSettings) => {
      const error = validationErrors.find(e => e.field === field);
      return error?.message;
    };

    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent
          ref={ref}
          className='max-w-2xl max-h-[90vh] overflow-y-auto'
        >
          <DialogHeader>
            <DialogTitle>Generation Settings</DialogTitle>
            <DialogDescription>
              Configure how notes and groups are generated from your audio
            </DialogDescription>
          </DialogHeader>

          <div className='space-y-6'>
            {/* Validation Errors */}
            {validationErrors.length > 0 && (
              <Alert variant={hasErrors ? 'destructive' : 'default'}>
                <AlertCircle className='h-4 w-4' />
                <AlertDescription>
                  <div className='space-y-1'>
                    {validationErrors.map((error, idx) => (
                      <div key={idx} className='text-sm'>
                        {error.message}
                      </div>
                    ))}
                  </div>
                </AlertDescription>
              </Alert>
            )}

            {/* Difficulty Preset Selector */}
            <div className='space-y-3'>
              <Label className='text-base font-semibold'>
                Difficulty Preset
              </Label>
              <RadioGroup
                value={difficulty}
                onValueChange={value => onDifficultyChange(value as Difficulty)}
                className='grid grid-cols-3 gap-3'
              >
                <div>
                  <RadioGroupItem
                    value='easy'
                    id='preset-easy'
                    className='peer sr-only'
                  />
                  <Label
                    htmlFor='preset-easy'
                    className='flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer'
                  >
                    <span className='font-medium'>Easy</span>
                    <span className='text-xs text-muted-foreground'>
                      Larger groups
                    </span>
                  </Label>
                </div>
                <div>
                  <RadioGroupItem
                    value='medium'
                    id='preset-medium'
                    className='peer sr-only'
                  />
                  <Label
                    htmlFor='preset-medium'
                    className='flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer'
                  >
                    <span className='font-medium'>Medium</span>
                    <span className='text-xs text-muted-foreground'>
                      Balanced
                    </span>
                  </Label>
                </div>
                <div>
                  <RadioGroupItem
                    value='hard'
                    id='preset-hard'
                    className='peer sr-only'
                  />
                  <Label
                    htmlFor='preset-hard'
                    className='flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer'
                  >
                    <span className='font-medium'>Hard</span>
                    <span className='text-xs text-muted-foreground'>
                      Smaller groups
                    </span>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Group Configuration Section */}
            <div className='space-y-4'>
              <h3 className='text-sm font-semibold text-foreground'>
                Group Configuration
              </h3>
              <div className='space-y-4 pl-2'>
                {groupSettings.map(metadata => (
                  <SettingInput
                    key={metadata.key}
                    label={metadata.label}
                    description={metadata.description}
                    value={settings[metadata.key]}
                    min={metadata.min}
                    max={metadata.max}
                    step={metadata.step}
                    onChange={value => onSettingChange(metadata.key, value)}
                    error={getFieldError(metadata.key)}
                    tooltip={metadata.tooltip}
                  />
                ))}
              </div>
            </div>

            {/* Position Configuration Section */}
            <div className='space-y-4'>
              <h3 className='text-sm font-semibold text-foreground'>
                Position Configuration
              </h3>
              <div className='space-y-4 pl-2'>
                {positionSettings.map(metadata => (
                  <SettingInput
                    key={metadata.key}
                    label={metadata.label}
                    description={metadata.description}
                    value={settings[metadata.key]}
                    min={metadata.min}
                    max={metadata.max}
                    step={metadata.step}
                    onChange={value => onSettingChange(metadata.key, value)}
                    error={getFieldError(metadata.key)}
                    tooltip={metadata.tooltip}
                  />
                ))}
              </div>
            </div>

            {/* Pattern Flow Section */}
            <div className='space-y-4'>
              <h3 className='text-sm font-semibold text-foreground'>
                Pattern Flow
              </h3>
              <div className='space-y-4 pl-2'>
                {flowSettings.map(metadata => (
                  <SettingInput
                    key={metadata.key}
                    label={metadata.label}
                    description={metadata.description}
                    value={settings[metadata.key]}
                    min={metadata.min}
                    max={metadata.max}
                    step={metadata.step}
                    onChange={value => onSettingChange(metadata.key, value)}
                    error={getFieldError(metadata.key)}
                    tooltip={metadata.tooltip}
                  />
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className='flex gap-3 justify-end pt-4'>
              <Button variant='outline' onClick={onClose}>
                Cancel
              </Button>
              <Button onClick={onConfirm} disabled={hasErrors}>
                Generate with These Settings
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }
);

SettingsPreviewModal.displayName = 'SettingsPreviewModal';

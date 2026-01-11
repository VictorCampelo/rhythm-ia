'use client';

import { Slider } from '@/components/ui/slider';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils/tw-merge';
import { HelpCircle } from 'lucide-react';
import React from 'react';

export interface SettingInputProps {
  label: string;
  description: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  error?: string;
  tooltip?: string;
}

export const SettingInput = React.forwardRef<HTMLDivElement, SettingInputProps>(
  (
    {
      label,
      description,
      value,
      min,
      max,
      step,
      onChange,
      error,
      tooltip,
    },
    ref
  ) => {
    const handleSliderChange = (values: number[]) => {
      onChange(values[0]);
    };

    const hasError = !!error;

    return (
      <div ref={ref} className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <label className="text-sm font-medium text-foreground">
              {label}
            </label>
            {tooltip && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      className="inline-flex items-center justify-center rounded-full p-0.5 hover:bg-secondary"
                      aria-label={`Help for ${label}`}
                    >
                      <HelpCircle className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="max-w-xs">
                    {tooltip}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
          <span
            className={cn(
              'text-sm font-semibold',
              hasError ? 'text-destructive' : 'text-primary'
            )}
          >
            {typeof value === 'number' && value.toFixed(step < 1 ? 2 : 0)}
          </span>
        </div>

        <p className="text-xs text-muted-foreground">{description}</p>

        <Slider
          value={[value]}
          onValueChange={handleSliderChange}
          min={min}
          max={max}
          step={step}
          className={cn(hasError && 'opacity-60')}
          aria-label={label}
        />

        {error && (
          <p className="text-xs font-medium text-destructive">{error}</p>
        )}
      </div>
    );
  }
);

SettingInput.displayName = 'SettingInput';

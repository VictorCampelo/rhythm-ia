import { defaultSettings } from '@/lib/processing/game-processing/game-state';
import { Difficulty, GenerationSettings } from '@/lib/types/game-canvas-types';
import { useCallback, useEffect, useState } from 'react';

export interface ValidationError {
  field: keyof GenerationSettings;
  message: string;
  severity: 'warning' | 'error';
}

export interface SettingMetadata {
  key: keyof GenerationSettings;
  label: string;
  description: string;
  category: 'group' | 'position' | 'flow';
  min: number;
  max: number;
  step: number;
  tooltip: string;
}

const SETTINGS_STORAGE_KEY = 'studio_settings_custom';
const DIFFICULTY_STORAGE_KEY = 'studio_settings_last_difficulty';
const STORAGE_VERSION_KEY = 'studio_settings_version';
const CURRENT_VERSION = 1;

const difficultyMultipliers: Record<
  Difficulty,
  Partial<Record<keyof GenerationSettings, number>>
> = {
  easy: {
    minGroupSize: 0.7,
    maxGroupSize: 0.7,
    maxTimeGapMs: 1.6,
    minSpacing: 1.2,
    groupSpacing: 1.1,
    minDist: 1.1,
    angleMinDegrees: 1.5,
    flowStrength: 0.8,
  },
  medium: {},
  hard: {
    minGroupSize: 1.3,
    maxGroupSize: 1.3,
    maxTimeGapMs: 0.7,
    minSpacing: 0.8,
    groupSpacing: 0.9,
    minDist: 0.9,
    angleMinDegrees: 0.8,
    flowStrength: 1.2,
  },
};

export const settingsMetadata: SettingMetadata[] = [
  {
    key: 'minGroupSize',
    label: 'Min Group Size',
    description: 'Minimum number of notes in a group',
    category: 'group',
    min: 2,
    max: 10,
    step: 1,
    tooltip:
      'Controls the smallest group size. Lower values create more varied patterns.',
  },
  {
    key: 'maxGroupSize',
    label: 'Max Group Size',
    description: 'Maximum number of notes in a group',
    category: 'group',
    min: 3,
    max: 15,
    step: 1,
    tooltip:
      'Controls the largest group size. Higher values create longer sequences.',
  },
  {
    key: 'maxTimeGapMs',
    label: 'Max Time Gap (ms)',
    description: 'Maximum time gap between notes in a group',
    category: 'group',
    min: 100,
    max: 2000,
    step: 50,
    tooltip: 'Notes further apart than this are placed in different groups.',
  },
  {
    key: 'minSpacing',
    label: 'Min Spacing',
    description: 'Minimum spacing between notes within a group',
    category: 'position',
    min: 0.05,
    max: 0.5,
    step: 0.01,
    tooltip: 'Controls how close notes can be to each other.',
  },
  {
    key: 'groupSpacing',
    label: 'Group Spacing',
    description: 'Spacing between different groups',
    category: 'position',
    min: 0.1,
    max: 1,
    step: 0.05,
    tooltip: 'Controls the distance between group centers.',
  },
  {
    key: 'minDist',
    label: 'Min Distance',
    description: 'Minimum distance from center for notes',
    category: 'position',
    min: 0.1,
    max: 0.5,
    step: 0.01,
    tooltip: 'Controls how far notes are placed from the group center.',
  },
  {
    key: 'radius',
    label: 'Radius',
    description: 'Radius of the play area',
    category: 'position',
    min: 0.1,
    max: 0.7,
    step: 0.01,
    tooltip: 'Controls the overall size of the play area.',
  },
  {
    key: 'angleMinDegrees',
    label: 'Angle Min (degrees)',
    description: 'Minimum angle between notes',
    category: 'flow',
    min: 10,
    max: 90,
    step: 1,
    tooltip: 'Controls the minimum angle between consecutive notes.',
  },
  {
    key: 'flowStrength',
    label: 'Flow Strength',
    description: 'Strength of directional flow',
    category: 'flow',
    min: 0.05,
    max: 1,
    step: 0.05,
    tooltip: 'Higher values create more directional patterns.',
  },
  {
    key: 'flowDamping',
    label: 'Flow Damping',
    description: 'Damping factor for flow momentum',
    category: 'flow',
    min: 0.7,
    max: 0.99,
    step: 0.01,
    tooltip: 'Controls how quickly flow direction changes.',
  },
  {
    key: 'groupAngleCosineThreshold',
    label: 'Group Angle Cosine',
    description: 'Threshold for grouping by angle',
    category: 'flow',
    min: -1,
    max: 1,
    step: 0.05,
    tooltip: 'Controls angle-based grouping of notes.',
  },
];

export function useSettingsManager() {
  const [settings, setSettings] = useState<GenerationSettings>(defaultSettings);
  const [customSettings, setCustomSettings] = useState<
    Partial<GenerationSettings>
  >({});
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>(
    []
  );

  // Load settings from localStorage on mount
  useEffect(() => {
    loadFromLocalStorage();
  }, []);

  const loadFromLocalStorage = useCallback(() => {
    try {
      const version = localStorage.getItem(STORAGE_VERSION_KEY);
      if (version !== CURRENT_VERSION.toString()) {
        localStorage.removeItem(SETTINGS_STORAGE_KEY);
        localStorage.removeItem(DIFFICULTY_STORAGE_KEY);
        localStorage.setItem(STORAGE_VERSION_KEY, CURRENT_VERSION.toString());
        return;
      }

      const savedCustomSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
      const savedDifficulty = localStorage.getItem(DIFFICULTY_STORAGE_KEY);

      if (savedCustomSettings) {
        const parsed = JSON.parse(savedCustomSettings);
        setCustomSettings(parsed);
      }

      if (
        savedDifficulty &&
        ['easy', 'medium', 'hard'].includes(savedDifficulty)
      ) {
        setDifficulty(savedDifficulty as Difficulty);
      }
    } catch (error) {
      console.error('Failed to load settings from localStorage:', error);
    }
  }, []);

  const saveToLocalStorage = useCallback(
    (
      customSettingsToSave: Partial<GenerationSettings>,
      difficultyToSave: Difficulty
    ) => {
      try {
        localStorage.setItem(
          SETTINGS_STORAGE_KEY,
          JSON.stringify(customSettingsToSave)
        );
        localStorage.setItem(DIFFICULTY_STORAGE_KEY, difficultyToSave);
        localStorage.setItem(STORAGE_VERSION_KEY, CURRENT_VERSION.toString());
      } catch (error) {
        console.error('Failed to save settings to localStorage:', error);
      }
    },
    []
  );

  const validateSettings = useCallback(
    (settingsToValidate: GenerationSettings): ValidationError[] => {
      const errors: ValidationError[] = [];

      // Group size validation
      if (settingsToValidate.minGroupSize < 2) {
        errors.push({
          field: 'minGroupSize',
          message: 'Min group size must be at least 2',
          severity: 'error',
        });
      }

      if (settingsToValidate.maxGroupSize < settingsToValidate.minGroupSize) {
        errors.push({
          field: 'maxGroupSize',
          message:
            'Max group size must be greater than or equal to min group size',
          severity: 'error',
        });
      }

      if (settingsToValidate.maxGroupSize > 20) {
        errors.push({
          field: 'maxGroupSize',
          message: 'Max group size must not exceed 20',
          severity: 'error',
        });
      }

      // Spacing validation
      if (settingsToValidate.minSpacing <= 0) {
        errors.push({
          field: 'minSpacing',
          message: 'Min spacing must be greater than 0',
          severity: 'error',
        });
      }

      if (settingsToValidate.groupSpacing <= 0) {
        errors.push({
          field: 'groupSpacing',
          message: 'Group spacing must be greater than 0',
          severity: 'error',
        });
      }

      if (settingsToValidate.minDist <= 0) {
        errors.push({
          field: 'minDist',
          message: 'Min distance must be greater than 0',
          severity: 'error',
        });
      }

      // Pattern validation
      if (
        settingsToValidate.angleMinDegrees < 10 ||
        settingsToValidate.angleMinDegrees > 90
      ) {
        errors.push({
          field: 'angleMinDegrees',
          message: 'Angle must be between 10 and 90 degrees',
          severity: 'error',
        });
      }

      if (
        settingsToValidate.flowDamping < 0.7 ||
        settingsToValidate.flowDamping > 0.99
      ) {
        errors.push({
          field: 'flowDamping',
          message: 'Flow damping must be between 0.7 and 0.99',
          severity: 'error',
        });
      }

      if (
        settingsToValidate.flowStrength < 0.05 ||
        settingsToValidate.flowStrength > 1
      ) {
        errors.push({
          field: 'flowStrength',
          message: 'Flow strength must be between 0.05 and 1',
          severity: 'error',
        });
      }

      return errors;
    },
    []
  );

  const applyDifficultyPreset = useCallback(
    (newDifficulty: Difficulty) => {
      const multipliers = difficultyMultipliers[newDifficulty] || {};
      const newSettings: GenerationSettings = { ...defaultSettings };

      // Apply multipliers to default settings
      for (const key in multipliers) {
        const settingKey = key as keyof GenerationSettings;
        const multiplier = multipliers[settingKey];
        if (multiplier !== undefined) {
          newSettings[settingKey] =
            Math.round(defaultSettings[settingKey] * multiplier * 100) / 100;
        }
      }

      // Merge with custom settings that don't have multipliers
      // This preserves user customizations that aren't affected by difficulty
      for (const key in customSettings) {
        const settingKey = key as keyof GenerationSettings;
        if (!(settingKey in multipliers)) {
          newSettings[settingKey] = customSettings[settingKey]!;
        }
      }

      setDifficulty(newDifficulty);
      setSettings(newSettings);
      saveToLocalStorage(customSettings, newDifficulty);

      const errors = validateSettings(newSettings);
      setValidationErrors(errors);
    },
    [customSettings, saveToLocalStorage, validateSettings]
  );

  const updateSetting = useCallback(
    (key: keyof GenerationSettings, value: number) => {
      const newSettings = { ...settings, [key]: value };
      const newCustomSettings = { ...customSettings, [key]: value };

      setSettings(newSettings);
      setCustomSettings(newCustomSettings);
      saveToLocalStorage(newCustomSettings, difficulty);

      const errors = validateSettings(newSettings);
      setValidationErrors(errors);
    },
    [settings, customSettings, difficulty, saveToLocalStorage, validateSettings]
  );

  const resetToDefaults = useCallback(() => {
    setSettings(defaultSettings);
    setCustomSettings({});
    setDifficulty('medium');
    setValidationErrors([]);
    localStorage.removeItem(SETTINGS_STORAGE_KEY);
    localStorage.removeItem(DIFFICULTY_STORAGE_KEY);
  }, []);

  return {
    settings,
    customSettings,
    difficulty,
    validationErrors,
    updateSetting,
    applyDifficultyPreset,
    resetToDefaults,
    validateSettings,
    saveToLocalStorage,
    loadFromLocalStorage,
  };
}

'use client';

import { AuthModal } from '@/components/auth/AuthModal';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { getAllShapes } from '@/constants/game-shapes';
import { getAllThemes } from '@/constants/game-themes';
import { useGameAccess } from '@/hooks/use-game-access';
import { NoteShapeTheme } from '@/lib/types/game-shape';
import { NoteColorTheme } from '@/lib/types/game-theme';
import { audioFeedback, ClickSoundType } from '@/lib/utils/audio-feedback';
import { useIntl } from '@/providers/IntlProvider';
import { Check, Lock, Palette, Play, Target, Volume2 } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { t } = useIntl();
  const { data: session } = useSession();
  const {
    theme: currentTheme,
    shape: currentShape,
    hasThemeAccess,
    hasShapeAccess,
    refreshPreferences,
    preferences,
  } = useGameAccess();
  const [isSaving, setIsSaving] = useState(false);
  const [clickVolume, setClickVolume] = useState(0.8);
  const [clickSoundType, setClickSoundType] = useState<ClickSoundType>('theme');

  const allThemes = getAllThemes();
  const allShapes = getAllShapes();
  const isLoggedIn = !!session?.user;

  // Load current audio settings on component mount
  useEffect(() => {
    if (preferences) {
      setClickVolume(preferences.clickVolume ?? audioFeedback.getClickVolume());
      setClickSoundType(
        preferences.clickSoundType ?? audioFeedback.getClickSoundType()
      );
    } else {
      setClickVolume(audioFeedback.getClickVolume());
      setClickSoundType(audioFeedback.getClickSoundType());
    }
  }, [preferences]);

  if (!isLoggedIn) {
    return <AuthModal type='login' />;
  }

  const getRarityColor = (
    rarity: NoteColorTheme['rarity'] | NoteShapeTheme['rarity']
  ) => {
    switch (rarity) {
      case 'common':
        return 'text-gray-400 border-gray-400/30';
      case 'rare':
        return 'text-blue-400 border-blue-400/30';
      case 'epic':
        return 'text-purple-400 border-purple-400/30';
      case 'legendary':
        return 'text-yellow-400 border-yellow-400/30';
    }
  };

  const handleClickVolumeChange = async (volume: number) => {
    setClickVolume(volume);
    audioFeedback.setClickVolume(volume);

    // Save to database
    try {
      const response = await fetch('/api/user/preferences', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clickVolume: volume }),
      });

      if (!response.ok) {
        console.warn('Failed to save click volume preference');
      }
    } catch (error) {
      console.warn('Error saving click volume preference:', error);
    }
  };

  const handleClickSoundTypeChange = async (soundType: ClickSoundType) => {
    setClickSoundType(soundType);
    audioFeedback.setClickSoundType(soundType);

    previewClickSound(soundType);

    // Save to database
    try {
      const response = await fetch('/api/user/preferences', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clickSoundType: soundType }),
      });

      if (!response.ok) {
        console.warn('Failed to save click sound type preference');
      }
    } catch (error) {
      console.warn('Error saving click sound type preference:', error);
    }
  };

  const previewClickSound = async (soundType: ClickSoundType) => {
    // Temporarily set the sound type to preview
    const originalSoundType = audioFeedback.getClickSoundType();
    audioFeedback.setClickSoundType(soundType);

    // Play the click sound
    await audioFeedback.playClickSound();

    // Restore original sound type
    audioFeedback.setClickSoundType(originalSoundType);
  };

  const clickSoundOptions = [
    {
      value: 'theme' as ClickSoundType,
      label: t('themeSound', 'settings') || 'Theme Sound',
      description:
        t('themeSoundDesc', 'settings') ||
        'Uses theme-based synthesized sounds',
    },
    {
      value: 'soft' as ClickSoundType,
      label: t('softClick', 'settings') || 'Soft Click',
      description:
        t('softClickDesc', 'settings') || 'Gentle, subtle click sound',
    },
    {
      value: 'hard' as ClickSoundType,
      label: t('hardClick', 'settings') || 'Hard Click',
      description:
        t('hardClickDesc', 'settings') || 'Strong, crisp click sound',
    },
    {
      value: 'electronic' as ClickSoundType,
      label: t('electronicBeep', 'settings') || 'Electronic',
      description: t('electronicBeepDesc', 'settings') || 'Digital beep sound',
    },
    {
      value: 'drum' as ClickSoundType,
      label: t('drumHit', 'settings') || 'Drum Hit',
      description: t('drumHitDesc', 'settings') || 'Percussive drum-like sound',
    },
  ];

  const handleThemeSelect = async (themeId: string) => {
    if (!hasThemeAccess(themeId)) {
      toast.error(t('notOwned', 'settings'));
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch('/api/user/preferences', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activeThemeId: themeId }),
      });

      if (response.ok) {
        toast.success(t('themeChanged', 'settings'));
        await refreshPreferences();
      } else {
        toast.error(t('themeChangeFailed', 'settings'));
      }
    } catch (error) {
      toast.error(t('themeChangeFailed', 'settings'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleShapeSelect = async (shapeId: string) => {
    if (!hasShapeAccess(shapeId)) {
      toast.error(t('notOwned', 'settings'));
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch('/api/user/preferences', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activeShapeId: shapeId }),
      });

      if (response.ok) {
        toast.success(t('shapeChanged', 'settings'));
        await refreshPreferences();
      } else {
        toast.error(t('shapeChangeFailed', 'settings'));
      }
    } catch (error) {
      toast.error(t('shapeChangeFailed', 'settings'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-950 via-purple-950/50 to-slate-950 text-white p-6'>
      <div className='max-w-6xl mx-auto space-y-8'>
        <div className='flex items-center gap-3'>
          <Palette className='w-8 h-8 text-purple-400' />
          <h1 className='text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent'>
            {t('title', 'settings')}
          </h1>
        </div>

        <Card className='bg-slate-900/60 backdrop-blur-xl border-purple-400/30'>
          <CardHeader>
            <CardTitle className='text-2xl'>
              {t('selectTheme', 'settings')}
            </CardTitle>
            <CardDescription>
              {t('selectThemeDesc', 'settings')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
              {allThemes.map(theme => {
                const isOwned = hasThemeAccess(theme.id);
                const isActive = currentTheme.id === theme.id;

                return (
                  <button
                    key={theme.id}
                    onClick={() => handleThemeSelect(theme.id)}
                    disabled={!isOwned || isSaving}
                    className={`relative group p-4 rounded-xl border-2 transition-all duration-300 ${
                      isActive
                        ? 'border-purple-400 bg-purple-500/20 scale-105'
                        : isOwned
                          ? 'border-slate-700 hover:border-purple-400/50 hover:bg-slate-800/50'
                          : 'border-slate-800 bg-slate-900/50 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    {isActive && (
                      <div className='absolute top-2 right-2 w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center'>
                        <Check className='w-4 h-4 text-white' />
                      </div>
                    )}
                    {!isOwned && (
                      <div className='absolute top-2 right-2 w-6 h-6 bg-slate-700 rounded-full flex items-center justify-center'>
                        <Lock className='w-4 h-4 text-slate-400' />
                      </div>
                    )}

                    <div className='space-y-3'>
                      <div className='flex items-center justify-between'>
                        <h3 className='text-lg font-bold'>{theme.name}</h3>
                        <span
                          className={`text-xs px-2 py-1 rounded-full border ${getRarityColor(theme.rarity)}`}
                        >
                          {theme.rarity}
                        </span>
                      </div>
                      <p className='text-sm text-slate-400'>
                        {theme.description}
                      </p>

                      <div className='flex gap-2 flex-wrap'>
                        {Object.entries(theme.colors).map(([type, color]) => (
                          <div
                            key={type}
                            className='w-10 h-10 rounded-full border-2 border-white/20 shadow-lg'
                            style={{ backgroundColor: color }}
                            title={type}
                          />
                        ))}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className='bg-slate-900/60 backdrop-blur-xl border-purple-400/30'>
          <CardHeader>
            <CardTitle className='text-2xl'>
              {t('selectShape', 'settings')}
            </CardTitle>
            <CardDescription>
              {t('selectShapeDesc', 'settings')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
              {allShapes.map(shape => {
                const isOwned = hasShapeAccess(shape.id);
                const isActive = currentShape.id === shape.id;

                return (
                  <button
                    key={shape.id}
                    onClick={() => handleShapeSelect(shape.id)}
                    disabled={!isOwned || isSaving}
                    className={`relative group p-4 rounded-xl border-2 transition-all duration-300 ${
                      isActive
                        ? 'border-purple-400 bg-purple-500/20 scale-105'
                        : isOwned
                          ? 'border-slate-700 hover:border-purple-400/50 hover:bg-slate-800/50'
                          : 'border-slate-800 bg-slate-900/50 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    {isActive && (
                      <div className='absolute top-2 right-2 w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center'>
                        <Check className='w-4 h-4 text-white' />
                      </div>
                    )}
                    {!isOwned && (
                      <div className='absolute top-2 right-2 w-6 h-6 bg-slate-700 rounded-full flex items-center justify-center'>
                        <Lock className='w-4 h-4 text-slate-400' />
                      </div>
                    )}

                    <div className='space-y-3'>
                      <div className='flex items-center justify-between'>
                        <h3 className='text-lg font-bold'>{shape.name}</h3>
                        <span
                          className={`text-xs px-2 py-1 rounded-full border ${getRarityColor(shape.rarity)}`}
                        >
                          {shape.rarity}
                        </span>
                      </div>
                      <p className='text-sm text-slate-400'>
                        {shape.description}
                      </p>

                      <div className='flex gap-2 justify-center'>
                        <div className='w-10 h-10 bg-purple-500/20 border-2 border-purple-400/30 shadow-lg flex items-center justify-center'>
                          <Target className='w-6 h-6 text-purple-400' />
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className='bg-slate-900/60 backdrop-blur-xl border-purple-400/30'>
          <CardHeader>
            <CardTitle className='text-2xl'>
              {t('currentTheme', 'settings')}
            </CardTitle>
            <CardDescription>
              {t('currentThemeDesc', 'settings')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='grid grid-cols-3 gap-4'>
              <div className='space-y-2'>
                <p className='text-sm text-slate-400 font-medium'>
                  {t('circle', 'settings')}
                </p>
                <div
                  className='h-14 w-14 rounded-full border-2 border-white/20 shadow-lg mx-auto'
                  style={{ backgroundColor: currentTheme.colors.circle }}
                />
              </div>
              <div className='space-y-2'>
                <p className='text-sm text-slate-400 font-medium'>
                  {t('diamond', 'settings')}
                </p>
                <div
                  className='h-14 w-14 border-2 border-white/20 shadow-lg mx-auto'
                  style={{
                    backgroundColor: currentTheme.colors.triangle,
                    clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
                  }}
                />
              </div>
              <div className='space-y-2'>
                <p className='text-sm text-slate-400 font-medium'>
                  {t('hexagon', 'settings')}
                </p>
                <div
                  className='h-14 w-14 border-2 border-white/20 shadow-lg mx-auto'
                  style={{
                    backgroundColor: currentTheme.colors.hexagon,
                    clipPath:
                      'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)',
                  }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className='bg-slate-900/60 backdrop-blur-xl border-purple-400/30'>
          <CardHeader>
            <CardTitle className='text-2xl'>
              {t('audioSettings', 'settings') || 'Audio Settings'}
            </CardTitle>
            <CardDescription>
              {t('audioSettingsDesc', 'settings') ||
                'Customize click sounds and volume'}
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-6'>
            {/* Click Volume */}
            <div className='space-y-3'>
              <div className='flex items-center gap-2'>
                <Volume2 className='w-5 h-5 text-purple-400' />
                <label className='text-lg font-medium'>
                  {t('clickVolume', 'settings') || 'Click Volume'}
                </label>
                <span className='text-sm text-slate-400 ml-auto'>
                  {Math.round(clickVolume * 100)}%
                </span>
              </div>
              <input
                type='range'
                min='0'
                max='1'
                step='0.1'
                value={clickVolume}
                onChange={e =>
                  handleClickVolumeChange(parseFloat(e.target.value))
                }
                className='w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer slider'
              />
            </div>

            {/* Click Sound Type */}
            <div className='space-y-3'>
              <label className='text-lg font-medium'>
                {t('clickSound', 'settings') || 'Click Sound'}
              </label>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
                {clickSoundOptions.map(option => (
                  <div
                    key={option.value}
                    className={`relative p-4 rounded-lg border-2 transition-all duration-300 text-left ${
                      clickSoundType === option.value
                        ? 'border-purple-400 bg-purple-500/20'
                        : 'border-slate-700 hover:border-purple-400/50 hover:bg-slate-800/50'
                    }`}
                  >
                    <div className='flex items-center justify-between mb-2'>
                      <div className='font-medium'>{option.label}</div>
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          previewClickSound(option.value);
                        }}
                        className='p-1 rounded-full hover:bg-slate-700 transition-colors z-10'
                        title={`Preview ${option.label}`}
                      >
                        <Play className='w-4 h-4 text-purple-400' />
                      </button>
                    </div>
                    <div className='text-sm text-slate-400 mt-1'>
                      {option.description}
                    </div>
                    <button
                      onClick={() => handleClickSoundTypeChange(option.value)}
                      className='absolute inset-0 w-full h-full opacity-0 z-0'
                      aria-label={`Select ${option.label}`}
                    />
                    {clickSoundType === option.value && (
                      <Check className='w-4 h-4 text-purple-400 absolute top-3 right-3' />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

'use client';

import { AuthModal } from '@/components/auth/AuthModal';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getAllShapes } from '@/constants/game-shapes';
import { getAllThemes } from '@/constants/game-themes';
import { useGameAccess } from '@/hooks/use-game-access';
import { NoteShapeTheme } from '@/lib/types/game-shape';
import { NoteColorTheme } from '@/lib/types/game-theme';
import { audioFeedback, ClickSoundType } from '@/lib/utils/audio-feedback';
import { cn } from '@/lib/utils/tw-merge';
import { useIntl } from '@/providers/IntlProvider';
import {
  Check,
  Eye,
  Lock,
  Music2,
  Palette,
  Play,
  Settings2,
  Target,
  Volume2,
} from 'lucide-react';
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
  const [masterVolume, setMasterVolume] = useState(0.5);
  const [clickGain, setClickGain] = useState(1.6);
  const [clickSoundType, setClickSoundType] = useState<ClickSoundType>('theme');

  const allThemes = getAllThemes();
  const allShapes = getAllShapes();
  const isLoggedIn = !!session?.user;

  useEffect(() => {
    if (preferences) {
      setClickVolume(preferences.clickVolume ?? audioFeedback.getClickVolume());
      setMasterVolume(audioFeedback.getMasterVolume());
      setClickGain(audioFeedback.getClickGainMultiplier());
      setClickSoundType(
        preferences.clickSoundType ?? audioFeedback.getClickSoundType()
      );
    } else {
      setClickVolume(audioFeedback.getClickVolume());
      setMasterVolume(audioFeedback.getMasterVolume());
      setClickGain(audioFeedback.getClickGainMultiplier());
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
        return 'text-slate-400 border-slate-400/20 bg-slate-400/5';
      case 'rare':
        return 'text-blue-400 border-blue-400/20 bg-blue-400/5';
      case 'epic':
        return 'text-purple-400 border-purple-400/20 bg-purple-400/5';
      case 'legendary':
        return 'text-amber-400 border-amber-400/20 bg-amber-400/5';
    }
  };

  const handleMasterVolumeChange = (value: number[]) => {
    const volume = value[0];
    setMasterVolume(volume);
    audioFeedback.setMasterVolume(volume);
  };

  const handleClickGainChange = (value: number[]) => {
    const gain = value[0];
    setClickGain(gain);
    audioFeedback.setClickGainMultiplier(gain);
  };

  const handleClickVolumeChange = async (value: number[]) => {
    const volume = value[0];
    setClickVolume(volume);
    audioFeedback.setClickVolume(volume);

    try {
      await fetch('/api/user/preferences', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clickVolume: volume }),
      });
    } catch (error) {
      console.warn('Error saving click volume preference:', error);
    }
  };

  const handleClickSoundTypeChange = async (soundType: ClickSoundType) => {
    setClickSoundType(soundType);
    audioFeedback.setClickSoundType(soundType);
    previewClickSound(soundType);

    try {
      await fetch('/api/user/preferences', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clickSoundType: soundType }),
      });
    } catch (error) {
      console.warn('Error saving click sound type preference:', error);
    }
  };

  const previewClickSound = async (soundType: ClickSoundType) => {
    const originalSoundType = audioFeedback.getClickSoundType();
    audioFeedback.setClickSoundType(soundType);
    await audioFeedback.playClickSound();
    audioFeedback.setClickSoundType(originalSoundType);
  };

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
    <div className='min-h-screen bg-background text-foreground p-4 md:p-8'>
      <div className='max-w-5xl mx-auto space-y-8'>
        <div className='flex flex-col gap-2'>
          <div className='flex items-center gap-3'>
            <div className='p-2 rounded-xl bg-primary/10'>
              <Settings2 className='w-6 h-6 text-primary' />
            </div>
            <h1 className='text-3xl font-bold tracking-tight'>
              {t('title', 'settings')}
            </h1>
          </div>
          <p className='text-muted-foreground'>
            Customize your experience and preferences.
          </p>
        </div>

        <Tabs defaultValue='appearance' className='w-full'>
          <TabsList className='grid w-full max-w-md grid-cols-3 mb-8'>
            <TabsTrigger value='appearance' className='gap-2'>
              <Palette className='w-4 h-4' />
              {t('tabs.appearance', 'settings')}
            </TabsTrigger>
            <TabsTrigger value='audio' className='gap-2'>
              <Music2 className='w-4 h-4' />
              {t('tabs.audio', 'settings')}
            </TabsTrigger>
            <TabsTrigger value='preview' className='gap-2'>
              <Eye className='w-4 h-4' />
              {t('tabs.preview', 'settings')}
            </TabsTrigger>
          </TabsList>

          <TabsContent
            value='appearance'
            className='space-y-8 animate-in fade-in slide-in-from-bottom-2'
          >
            <section className='space-y-4'>
              <div className='flex flex-col'>
                <h2 className='text-xl font-semibold'>
                  {t('selectTheme', 'settings')}
                </h2>
                <p className='text-sm text-muted-foreground'>
                  {t('selectThemeDesc', 'settings')}
                </p>
              </div>
              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                {allThemes.map(theme => {
                  const isOwned = hasThemeAccess(theme.id);
                  const isActive = currentTheme.id === theme.id;

                  return (
                    <Card
                      key={theme.id}
                      className={cn(
                        'relative cursor-pointer transition-all duration-200 hover:ring-2 hover:ring-primary/50',
                        isActive
                          ? 'ring-2 ring-primary bg-primary/5'
                          : 'bg-card',
                        !isOwned &&
                          'opacity-60 cursor-not-allowed grayscale-[0.5]'
                      )}
                      onClick={() => !isSaving && handleThemeSelect(theme.id)}
                    >
                      <CardHeader className='p-4 pb-2'>
                        <div className='flex items-center justify-between'>
                          <CardTitle className='text-base'>
                            {theme.name}
                          </CardTitle>
                          <span
                            className={cn(
                              'text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border',
                              getRarityColor(theme.rarity)
                            )}
                          >
                            {t(`rarity.${theme.rarity}`, 'settings')}
                          </span>
                        </div>
                      </CardHeader>
                      <CardContent className='p-4 pt-0 space-y-4'>
                        <p className='text-xs text-muted-foreground line-clamp-2 min-h-[2rem]'>
                          {theme.description}
                        </p>
                        <div className='flex gap-1.5'>
                          {Object.values(theme.colors).map((color, idx) => (
                            <div
                              key={idx}
                              className='w-6 h-6 rounded-full border border-border shadow-sm'
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                      </CardContent>
                      {isActive && (
                        <div className='absolute -top-2 -right-2 bg-primary text-primary-foreground rounded-full p-1 shadow-lg'>
                          <Check className='w-3 h-3' />
                        </div>
                      )}
                      {!isOwned && (
                        <div className='absolute top-2 right-2 text-muted-foreground'>
                          <Lock className='w-3 h-3' />
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            </section>

            <section className='space-y-4'>
              <div className='flex flex-col'>
                <h2 className='text-xl font-semibold'>
                  {t('selectShape', 'settings')}
                </h2>
                <p className='text-sm text-muted-foreground'>
                  {t('selectShapeDesc', 'settings')}
                </p>
              </div>
              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                {allShapes.map(shape => {
                  const isOwned = hasShapeAccess(shape.id);
                  const isActive = currentShape.id === shape.id;

                  return (
                    <Card
                      key={shape.id}
                      className={cn(
                        'relative cursor-pointer transition-all duration-200 hover:ring-2 hover:ring-primary/50',
                        isActive
                          ? 'ring-2 ring-primary bg-primary/5'
                          : 'bg-card',
                        !isOwned &&
                          'opacity-60 cursor-not-allowed grayscale-[0.5]'
                      )}
                      onClick={() => !isSaving && handleShapeSelect(shape.id)}
                    >
                      <CardHeader className='p-4 pb-2'>
                        <div className='flex items-center justify-between'>
                          <CardTitle className='text-base'>
                            {shape.name}
                          </CardTitle>
                          <span
                            className={cn(
                              'text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border',
                              getRarityColor(shape.rarity)
                            )}
                          >
                            {t(`rarity.${shape.rarity}`, 'settings')}
                          </span>
                        </div>
                      </CardHeader>
                      <CardContent className='p-4 pt-0 space-y-4 text-center'>
                        <p className='text-xs text-muted-foreground text-left line-clamp-2 min-h-[2rem]'>
                          {shape.description}
                        </p>
                        <div className='flex justify-center py-2'>
                          <div className='p-3 rounded-lg bg-muted border border-border'>
                            <Target className='w-8 h-8 text-primary' />
                          </div>
                        </div>
                      </CardContent>
                      {isActive && (
                        <div className='absolute -top-2 -right-2 bg-primary text-primary-foreground rounded-full p-1 shadow-lg'>
                          <Check className='w-3 h-3' />
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            </section>
          </TabsContent>

          <TabsContent
            value='audio'
            className='space-y-8 animate-in fade-in slide-in-from-bottom-2'
          >
            <Card className='bg-card'>
              <CardHeader>
                <CardTitle>{t('audioSettings', 'settings')}</CardTitle>
                <CardDescription>
                  {t('audioSettingsDesc', 'settings')}
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-8'>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
                  <div className='space-y-4'>
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center gap-2'>
                        <Volume2 className='w-5 h-5 text-primary' />
                        <label className='font-medium'>
                          {t('masterVolume', 'settings')}
                        </label>
                      </div>
                      <span className='text-sm font-mono text-muted-foreground'>
                        {Math.round(masterVolume * 100)}%
                      </span>
                    </div>
                    <Slider
                      value={[masterVolume]}
                      min={0}
                      max={1}
                      step={0.05}
                      onValueChange={handleMasterVolumeChange}
                      className='py-4'
                    />
                  </div>

                  <div className='space-y-4'>
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center gap-2'>
                        <Music2 className='w-5 h-5 text-primary' />
                        <label className='font-medium'>
                          {t('clickVolume', 'settings')}
                        </label>
                      </div>
                      <span className='text-sm font-mono text-muted-foreground'>
                        {Math.round(clickVolume * 100)}%
                      </span>
                    </div>
                    <Slider
                      value={[clickVolume]}
                      min={0}
                      max={1}
                      step={0.05}
                      onValueChange={handleClickVolumeChange}
                      className='py-4'
                    />
                  </div>

                  <div className='space-y-4'>
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center gap-2'>
                        <Target className='w-5 h-5 text-primary' />
                        <label className='font-medium'>
                          {t('clickGain', 'settings')}
                        </label>
                      </div>
                      <span className='text-sm font-mono text-muted-foreground'>
                        x{clickGain.toFixed(1)}
                      </span>
                    </div>
                    <Slider
                      value={[clickGain]}
                      min={0.5}
                      max={4}
                      step={0.1}
                      onValueChange={handleClickGainChange}
                      className='py-4'
                    />
                  </div>
                </div>

                <div className='space-y-4'>
                  <label className='font-medium block'>
                    {t('clickSound', 'settings')}
                  </label>
                  <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3'>
                    {[
                      {
                        id: 'theme',
                        label: t('themeSound', 'settings'),
                        desc: t('themeSoundDesc', 'settings'),
                      },
                      {
                        id: 'soft',
                        label: t('softClick', 'settings'),
                        desc: t('softClickDesc', 'settings'),
                      },
                      {
                        id: 'hard',
                        label: t('hardClick', 'settings'),
                        desc: t('hardClickDesc', 'settings'),
                      },
                      {
                        id: 'electronic',
                        label: t('electronicBeep', 'settings'),
                        desc: t('electronicBeepDesc', 'settings'),
                      },
                      {
                        id: 'drum',
                        label: t('drumHit', 'settings'),
                        desc: t('drumHitDesc', 'settings'),
                      },
                      {
                        id: 'wood',
                        label: t('wood', 'settings'),
                        desc: t('woodDesc', 'settings'),
                      },
                      {
                        id: 'glass',
                        label: t('glass', 'settings'),
                        desc: t('glassDesc', 'settings'),
                      },
                      {
                        id: 'metal',
                        label: t('metal', 'settings'),
                        desc: t('metalDesc', 'settings'),
                      },
                      {
                        id: 'sci-fi',
                        label: t('sci-fi', 'settings'),
                        desc: t('sci-fiDesc', 'settings'),
                      },
                      {
                        id: 'snare',
                        label: t('snare', 'settings'),
                        desc: t('snareDesc', 'settings'),
                      },
                      {
                        id: 'cowbell',
                        label: t('cowbell', 'settings'),
                        desc: t('cowbellDesc', 'settings'),
                      },
                      {
                        id: 'laser',
                        label: t('laser', 'settings'),
                        desc: t('laserDesc', 'settings'),
                      },
                      {
                        id: 'bubble',
                        label: t('bubble', 'settings'),
                        desc: t('bubbleDesc', 'settings'),
                      },
                    ].map(option => (
                      <div
                        key={option.id}
                        className={cn(
                          'group relative p-4 rounded-xl border-2 transition-all cursor-pointer',
                          clickSoundType === option.id
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        )}
                        onClick={() =>
                          handleClickSoundTypeChange(
                            option.id as ClickSoundType
                          )
                        }
                      >
                        <div className='flex items-start justify-between mb-1'>
                          <div className='font-semibold text-sm'>
                            {option.label}
                          </div>
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              previewClickSound(option.id as ClickSoundType);
                            }}
                            className='p-1.5 rounded-full bg-muted hover:bg-primary hover:text-primary-foreground transition-colors'
                          >
                            <Play className='w-3 h-3' />
                          </button>
                        </div>
                        <p className='text-xs text-muted-foreground pr-6'>
                          {option.desc}
                        </p>
                        {clickSoundType === option.id && (
                          <Check className='w-4 h-4 text-primary absolute bottom-4 right-4' />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent
            value='preview'
            className='space-y-4 animate-in fade-in slide-in-from-bottom-2'
          >
            <Card>
              <CardHeader>
                <CardTitle>{t('currentTheme', 'settings')}</CardTitle>
                <CardDescription>
                  {t('currentThemeDesc', 'settings')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='bg-slate-950/50 rounded-2xl p-8 md:p-12 border border-border/50'>
                  <div className='grid grid-cols-1 md:grid-cols-3 gap-8'>
                    <div className='flex flex-col items-center gap-4'>
                      <div
                        className='w-20 h-20 rounded-full shadow-[0_0_20px_rgba(0,0,0,0.3)] border-4 border-white/10'
                        style={{ backgroundColor: currentTheme.colors.circle }}
                      />
                      <span className='text-sm font-medium text-muted-foreground'>
                        {t('circle', 'settings')}
                      </span>
                    </div>
                    <div className='flex flex-col items-center gap-4'>
                      <div
                        className='w-20 h-20 shadow-[0_0_20px_rgba(0,0,0,0.3)] border-4 border-white/10'
                        style={{
                          backgroundColor: currentTheme.colors.triangle,
                          clipPath:
                            'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
                        }}
                      />
                      <span className='text-sm font-medium text-muted-foreground'>
                        {t('diamond', 'settings')}
                      </span>
                    </div>
                    <div className='flex flex-col items-center gap-4'>
                      <div
                        className='w-20 h-20 shadow-[0_0_20px_rgba(0,0,0,0.3)] border-4 border-white/10'
                        style={{
                          backgroundColor: currentTheme.colors.hexagon,
                          clipPath:
                            'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)',
                        }}
                      />
                      <span className='text-sm font-medium text-muted-foreground'>
                        {t('hexagon', 'settings')}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

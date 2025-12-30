'use client';

import StudioPreviewCanvas from '@/(pages)/(main)/studio/components/canvas/StudioPreviewCanvas';
import { AccessGate } from '@/components/premium/AccessGate';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import CoreAudioProcessor from '@/lib/processing/audio-processing';
import {
  GameState,
  defaultSettings,
} from '@/lib/processing/game-processing/game-state';
import { improvePointPositions } from '@/lib/processing/game-processing/improved-positions';
import {
  ClickablePoint,
  Difficulty,
  GenerationResult,
  GenerationSettings,
  OnsetData,
} from '@/lib/types/game-canvas-types';
import { useIntl } from '@/providers/IntlProvider';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Layout,
  Minus,
  Music2,
  Play,
  Plus,
  Wand2,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

export default function StudioClient() {
  const { t } = useIntl();
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [timestamps, setTimestamps] = useState<number[]>([]);
  const [generationResult, setGenerationResult] =
    useState<GenerationResult | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [highQualityPreview, setHighQualityPreview] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [editMode, setEditMode] = useState<'view' | 'add' | 'remove'>('view');
  const [selectedGroupIndex, setSelectedGroupIndex] = useState<number | null>(
    null
  );
  const [viewMode, setViewMode] = useState<'all' | 'group'>('all');
  const [settings, setSettings] = useState<GenerationSettings>(defaultSettings);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioProcessorRef = useRef<CoreAudioProcessor | null>(null);
  const currentFileRef = useRef<File | null>(null);

  useEffect(() => {
    audioProcessorRef.current = new CoreAudioProcessor();
    return () => {
      audioProcessorRef.current?.dispose();
    };
  }, []);

  const clearAll = () => {
    setTimestamps([]);
    setGenerationResult(null);
  };

  const autoGeneratePoints = async () => {
    if (!currentFileRef.current || !audioProcessorRef.current) return;
    setIsProcessing(true);
    setProcessingProgress(0);
    try {
      const onsetData = await audioProcessorRef.current.processAudio(
        currentFileRef.current,
        progress => setProcessingProgress(progress),
        difficulty
      );
      const timestamps = onsetData.map(onset => onset.time);
      setTimestamps(timestamps);
      const gameState = new GameState(onsetData, isMobile, difficulty);
      setGenerationResult({
        points: gameState.getPoints(),
        groups: gameState.getGroups(),
        settings: gameState.getSettings(),
      });
    } catch (error) {
      console.error('Auto-generation error:', error);
    } finally {
      setIsProcessing(false);
      setProcessingProgress(0);
    }
  };

  const generateGroups = () => {
    if (timestamps.length === 0) return;
    const onsetData: OnsetData[] = timestamps.map(time => ({
      time,
      strength: 1,
      type: 'mid',
      frequency: { bass: 0, mid: 0, treble: 0, energy: 0 },
      flux: 0,
    }));
    const gameState = new GameState(onsetData, isMobile, difficulty);
    setGenerationResult({
      points: gameState.getPoints(),
      groups: gameState.getGroups(),
      settings: gameState.getSettings(),
    });
  };

  const handlePointPositionChange = (pointId: string, x: number, y: number) => {
    setGenerationResult(prev => {
      if (!prev) return null;
      const newPoints = prev.points.map(p =>
        p.id === pointId ? { ...p, x, y } : p
      );
      const newGroups = prev.groups.map(g =>
        g.map(p => (p.id === pointId ? { ...p, x, y } : p))
      );
      return { ...prev, points: newPoints, groups: newGroups };
    });
  };

  const addPoint = (x: number, y: number, time: number) => {
    setGenerationResult(prev => {
      const result = prev || { points: [], groups: [], settings: settings };
      let targetGroup: ClickablePoint[] | undefined;
      let targetGroupIndex = -1;

      if (
        viewMode === 'group' &&
        selectedGroupIndex !== null &&
        result.groups[selectedGroupIndex]
      ) {
        targetGroupIndex = selectedGroupIndex;
        targetGroup = result.groups[targetGroupIndex];
      }

      const newPointData = {
        id: `manual-${Date.now()}`,
        time: time * 1000,
        x,
        y,
        isActive: false,
        wasClicked: false,
        type: 'circle' as const,
        noteStyle: 'single' as const,
        intensity: 1,
        spawnTime: performance.now(),
        isGroupComplete: false,
        isClickable: false,
        isNextInSequence: false,
      };

      if (targetGroup?.length) {
        const newPoint = {
          ...newPointData,
          number: targetGroup.length + 1,
          groupNumber: targetGroup[0].groupNumber,
          groupId: targetGroup[0].groupId,
          noteType: targetGroup[0].noteType,
          color: targetGroup[0].color,
        };
        const updatedGroup = [...targetGroup, newPoint].sort(
          (a, b) => a.time - b.time
        );
        const newGroups = [...result.groups];
        newGroups[targetGroupIndex] = updatedGroup;
        const newPoints = [...result.points, newPoint].sort(
          (a, b) => a.time - b.time
        );
        return { ...result, points: newPoints, groups: newGroups };
      } else {
        const newGroupNumber =
          (result.groups.length
            ? Math.max(...result.groups.map(g => g[0]?.groupNumber || 0))
            : 0) + 1;
        const newPoint = {
          ...newPointData,
          number: 1,
          groupNumber: newGroupNumber,
          groupId: `group-${newGroupNumber}`,
          noteType: 'mid' as const,
          color: '#3b82f6',
        };
        const newGroups = [...result.groups, [newPoint]];
        const newPoints = [...result.points, newPoint].sort(
          (a, b) => a.time - b.time
        );
        return { ...result, points: newPoints, groups: newGroups };
      }
    });
    setTimestamps(prev => [...prev, time].sort((a, b) => a - b));
  };

  const removePoint = (pointId: string) => {
    setGenerationResult(prev => {
      if (!prev) return null;
      const pointToRemove = prev.points.find(p => p.id === pointId);
      if (!pointToRemove) return prev;
      const newPoints = prev.points.filter(p => p.id !== pointId);
      const newGroups = prev.groups
        .map(g => g.filter(p => p.id !== pointId))
        .filter(g => g.length > 0);
      setTimestamps(ts =>
        ts.filter(t => Math.abs(t - pointToRemove.time / 1000) > 0.01)
      );
      return { ...prev, points: newPoints, groups: newGroups };
    });
  };

  const selectGroup = (groupIndex: number) => {
    setSelectedGroupIndex(groupIndex);
    setViewMode('group');
  };
  const showAllGroups = () => {
    setViewMode('all');
    setSelectedGroupIndex(null);
  };

  const navigateGroup = useCallback(
    (direction: 'prev' | 'next') => {
      if (!generationResult) return;
      const totalGroups = generationResult.groups.length;
      if (totalGroups === 0) return;
      let newIndex = selectedGroupIndex ?? -1;
      if (direction === 'prev')
        newIndex = newIndex > 0 ? newIndex - 1 : totalGroups - 1;
      else newIndex = newIndex < totalGroups - 1 ? newIndex + 1 : 0;
      setSelectedGroupIndex(newIndex);
      setViewMode('group');
    },
    [generationResult, selectedGroupIndex]
  );

  const playGroup = useCallback(() => {
    if (!audioRef.current || !generationResult || selectedGroupIndex === null)
      return;
    const group = generationResult.groups[selectedGroupIndex];
    if (group?.length) {
      const startTime = group[0].time / 1000 - 0.5;
      audioRef.current.currentTime = Math.max(0, startTime);
      audioRef.current.play();
    }
  }, [audioRef, generationResult, selectedGroupIndex]);

  const improveLayout = useCallback(() => {
    if (!generationResult) return;
    const improvedGroups = improvePointPositions(
      generationResult.groups,
      1,
      1,
      0.08
    );
    const allImprovedPoints = improvedGroups.flat();
    setGenerationResult({
      ...generationResult,
      groups: improvedGroups,
      points: allImprovedPoints.sort((a, b) => a.time - b.time),
    });
  }, [generationResult]);

  const handleSettingsChange = (
    key: keyof GenerationSettings,
    value: number
  ) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      currentFileRef.current = file;
      setAudioSrc(URL.createObjectURL(file));
      setFileName(file.name.replace(/\.[^/.]+$/, ''));
      setTimestamps([]);
      setGenerationResult(null);
    }
  };

  const recordTimestamp = () => {
    if (audioRef.current) {
      const currentTime = audioRef.current.currentTime;
      setTimestamps(prev => [...prev, currentTime].sort((a, b) => a - b));
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLButtonElement
      )
        return;
      const keyMap: { [key: string]: () => void } = {
        Space: recordTimestamp,
        ...(generationResult
          ? {
              KeyA: showAllGroups,
              KeyG: () => viewMode === 'all' && navigateGroup('next'),
              ...(viewMode === 'group'
                ? {
                    ArrowLeft: () => navigateGroup('prev'),
                    ArrowRight: () => navigateGroup('next'),
                    Enter: playGroup,
                  }
                : {}),
            }
          : {}),
      };
      if (keyMap[e.code]) {
        e.preventDefault();
        keyMap[e.code]();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    generationResult,
    viewMode,
    selectedGroupIndex,
    navigateGroup,
    playGroup,
  ]);

  const downloadJson = () => {
    const dataToDownload = generationResult
      ? {
          settings: generationResult.settings,
          points: generationResult.points,
          groups: generationResult.groups,
          metadata: {
            fileName,
            totalPoints: generationResult.points.length,
            totalGroups: generationResult.groups.length,
            exportDate: new Date().toISOString(),
          },
        }
      : {
          settings,
          timestamps,
          metadata: {
            fileName,
            totalTimestamps: timestamps.length,
            exportDate: new Date().toISOString(),
          },
        };
    const jsonString = JSON.stringify(dataToDownload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName || 'rhythm-data'}${generationResult ? '-processed' : '-timestamps'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className='container mx-auto p-4 h-[calc(100vh-80px)]'>
      <div className='grid grid-cols-1 lg:grid-cols-3 gap-4 h-full'>
        <div className='lg:col-span-1 space-y-4 flex flex-col'>
          <Card>
            <CardHeader>
              {' '}
              <CardTitle>{t('studio.title', 'studio')}</CardTitle>{' '}
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-2'>
                <Label htmlFor='audio-file'>
                  {t('studio.audioFile', 'studio')}
                </Label>
                <div className='flex items-center gap-2'>
                  <Input
                    id='audio-file'
                    type='file'
                    accept='audio/*'
                    onChange={handleFileChange}
                    className='flex-1'
                  />
                  {audioSrc && (
                    <audio
                      ref={audioRef}
                      src={audioSrc}
                      controls
                      className='max-w-[200px]'
                    />
                  )}
                </div>
              </div>
              <div className='space-y-2'>
                <Label>{t('studio.timestampRecording', 'studio')}</Label>
                <Button
                  onClick={recordTimestamp}
                  className='w-full'
                  variant='outline'
                >
                  {' '}
                  {t('studio.recordTimestamp', 'studio')}{' '}
                </Button>
              </div>
              {audioSrc && (
                <div className='space-y-2 pt-2'>
                  <div className='space-y-2'>
                    <Label>{t('studio.difficulty', 'studio')}</Label>
                    <RadioGroup
                      value={difficulty}
                      onValueChange={value =>
                        setDifficulty(value as Difficulty)
                      }
                      className='grid grid-cols-3 gap-2'
                    >
                      <div>
                        <RadioGroupItem
                          value='easy'
                          id='easy'
                          className='peer sr-only'
                        />
                        <Label
                          htmlFor='easy'
                          className='flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary text-xs'
                        >
                          {t('studio.easy', 'studio')}
                        </Label>
                      </div>
                      <div>
                        <RadioGroupItem
                          value='medium'
                          id='medium'
                          className='peer sr-only'
                        />
                        <Label
                          htmlFor='medium'
                          className='flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary text-xs'
                        >
                          {t('studio.medium', 'studio')}
                        </Label>
                      </div>
                      <div>
                        <RadioGroupItem
                          value='hard'
                          id='hard'
                          className='peer sr-only'
                        />
                        <Label
                          htmlFor='hard'
                          className='flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary text-xs'
                        >
                          {t('studio.hard', 'studio')}
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>
                  <div className='grid grid-cols-2 gap-2'>
                    <div className='w-full space-y-2'>
                      <Button
                        onClick={autoGeneratePoints}
                        disabled={!audioSrc || isProcessing}
                        className='w-full'
                      >
                        <Wand2 className='h-4 w-4 mr-2' />{' '}
                        {isProcessing
                          ? t('studio.processing', 'studio')
                          : t('studio.autoGenerate', 'studio')}
                      </Button>
                      {isProcessing && (
                        <Progress
                          value={processingProgress}
                          className='w-full'
                        />
                      )}
                    </div>
                    <Button
                      onClick={generateGroups}
                      disabled={timestamps.length === 0}
                      className='w-full'
                      variant='outline'
                    >
                      {' '}
                      {t('studio.manualGenerate', 'studio')}{' '}
                    </Button>
                  </div>
                  {generationResult && (
                    <Button
                      onClick={improveLayout}
                      className='w-full'
                      variant='outline'
                    >
                      {' '}
                      <Layout className='w-4 h-4 mr-2' />{' '}
                      {t('studio.fixLayout', 'studio')}{' '}
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {generationResult && (
            <Card>
              <CardContent className='p-3 space-y-2'>
                <div>
                  <Label>{t('studio.editTools', 'studio')}</Label>
                  <div className='flex gap-1 w-full'>
                    <Button
                      variant={editMode === 'view' ? 'default' : 'outline'}
                      size='sm'
                      onClick={() => setEditMode('view')}
                      className='flex-1'
                    >
                      {' '}
                      {t('studio.view', 'studio')}{' '}
                    </Button>
                    <Button
                      variant={editMode === 'add' ? 'default' : 'outline'}
                      size='sm'
                      onClick={() => setEditMode('add')}
                      className='flex-1'
                    >
                      {' '}
                      <Plus className='h-4 w-4' />{' '}
                      {t('studio.add', 'studio')}{' '}
                    </Button>
                    <Button
                      variant={editMode === 'remove' ? 'default' : 'outline'}
                      size='sm'
                      onClick={() => setEditMode('remove')}
                      className='flex-1'
                    >
                      {' '}
                      <Minus className='h-4 w-4' />{' '}
                      {t('studio.remove', 'studio')}{' '}
                    </Button>
                  </div>
                </div>
                <div>
                  <Label>{t('studio.viewOptions', 'studio')}</Label>
                  <div className='flex gap-1 w-full'>
                    <Button
                      variant={viewMode === 'all' ? 'default' : 'outline'}
                      size='sm'
                      onClick={showAllGroups}
                      className='flex-1'
                    >
                      {' '}
                      <Eye className='h-4 w-4 mr-1' />{' '}
                      {t('studio.allGroups', 'studio')}{' '}
                    </Button>
                    <Button
                      variant={viewMode === 'group' ? 'default' : 'outline'}
                      size='sm'
                      onClick={() => navigateGroup('next')}
                      className='flex-1'
                    >
                      {' '}
                      <EyeOff className='h-4 w-4 mr-1' />{' '}
                      {t('studio.singleGroup', 'studio')}{' '}
                    </Button>
                  </div>
                </div>
                {viewMode === 'group' && (
                  <div>
                    <Label>{t('studio.groupNavigation', 'studio')}</Label>
                    <div className='flex gap-1 w-full items-center'>
                      <Button
                        size='icon'
                        variant='outline'
                        onClick={() => navigateGroup('prev')}
                      >
                        {' '}
                        <ChevronLeft className='h-4 w-4' />{' '}
                      </Button>
                      <div className='flex-1 text-center text-sm font-medium p-2 bg-muted rounded-md'>
                        {' '}
                        {t('studio.group', 'studio')}{' '}
                        {(selectedGroupIndex ?? 0) + 1} /{' '}
                        {generationResult.groups.length}{' '}
                      </div>
                      <Button
                        size='icon'
                        variant='outline'
                        onClick={() => navigateGroup('next')}
                      >
                        {' '}
                        <ChevronRight className='h-4 w-4' />{' '}
                      </Button>
                      <Button
                        size='icon'
                        variant='secondary'
                        onClick={playGroup}
                      >
                        {' '}
                        <Play className='h-4 w-4' />{' '}
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          <Accordion type='single' collapsible className='w-full'>
            <AccordionItem value='item-1'>
              <AccordionTrigger className='text-base font-semibold px-4'>
                {t('studio.detailsAndData', 'studio')}
              </AccordionTrigger>
              <AccordionContent className='p-0'>
                <Accordion type='single' collapsible className='w-full'>
                  <AccordionItem value='sub-item-1'>
                    <AccordionTrigger className='text-sm px-4'>
                      {t('studio.recordedTimestamps', 'studio')} (
                      {timestamps.length})
                    </AccordionTrigger>
                    <AccordionContent className='p-2'>
                      <div className='h-48 overflow-y-auto rounded-md border p-2 space-y-1'>
                        {timestamps.map((time, index) => (
                          <li
                            key={index}
                            className='flex justify-between items-center text-sm'
                          >
                            {' '}
                            <span>#{index + 1}</span>{' '}
                            <span className='font-mono'>
                              {time.toFixed(3)}s
                            </span>{' '}
                          </li>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                  {generationResult && (
                    <AccordionItem value='sub-item-2'>
                      <AccordionTrigger className='text-sm px-4'>
                        {t('studio.generatedPoints', 'studio')} (
                        {generationResult.points.length})
                      </AccordionTrigger>
                      <AccordionContent className='p-2'>
                        <div className='h-48 overflow-y-auto rounded-md border p-2 space-y-1'>
                          {generationResult.groups.map((group, groupIndex) => (
                            <div
                              key={groupIndex}
                              onClick={() => selectGroup(groupIndex)}
                              className={`border-l-2 pl-2 text-xs cursor-pointer hover:bg-muted/50 rounded p-1 transition-colors ${selectedGroupIndex === groupIndex ? 'bg-muted' : ''}`}
                              style={{ borderColor: group[0]?.color }}
                            >
                              <div className='font-medium flex justify-between items-center'>
                                {' '}
                                <span>
                                  {t('studio.groupInfo', 'studio')
                                    .replace(
                                      '{index}',
                                      (groupIndex + 1).toString()
                                    )
                                    .replace(
                                      '{count}',
                                      group.length.toString()
                                    )}
                                </span>{' '}
                                <span className='text-xs text-muted-foreground'>
                                  {(group[0]?.time / 1000).toFixed(1)}s
                                </span>{' '}
                              </div>
                              {group.slice(0, 3).map(point => (
                                <div
                                  key={point.id}
                                  className='ml-2 text-muted-foreground'
                                >
                                  {' '}
                                  #{point.number} -{' '}
                                  {(point.time / 1000).toFixed(3)}s{' '}
                                </div>
                              ))}
                              {group.length > 3 && (
                                <div className='ml-2 text-muted-foreground'>
                                  {' '}
                                  {t('studio.andMore', 'studio').replace(
                                    '{count}',
                                    (group.length - 3).toString()
                                  )}{' '}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  )}
                </Accordion>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value='item-2'>
              <AccordionTrigger className='text-base font-semibold px-4'>
                {t('studio.generationSettings', 'studio')}
              </AccordionTrigger>
              <AccordionContent className='space-y-4 p-4'>
                <AccessGate feature='STUDIO_ADVANCED'>
                  <div className='space-y-4'>
                    <div className='flex items-center justify-between rounded-lg border p-3 shadow-sm'>
                      <div className='space-y-0.5'>
                        <Label>{t('studio.mobileLayout', 'studio')}</Label>
                        <CardDescription>
                          {' '}
                          {t('studio.mobileLayoutDesc', 'studio')}{' '}
                        </CardDescription>
                      </div>
                      <Switch
                        id='mobile-mode'
                        checked={isMobile}
                        onCheckedChange={setIsMobile}
                      />
                    </div>
                    <div className='flex items-center justify-between rounded-lg border p-3 shadow-sm'>
                      <div className='space-y-0.5'>
                        <Label>
                          {t('studio.highQualityPreview', 'studio')}
                        </Label>
                        <CardDescription>
                          {' '}
                          {t('studio.highQualityPreviewDesc', 'studio')}{' '}
                        </CardDescription>
                      </div>
                      <Switch
                        id='hq-preview'
                        checked={highQualityPreview}
                        onCheckedChange={setHighQualityPreview}
                      />
                    </div>
                    <div className='flex items-center justify-between rounded-lg border p-3 shadow-sm'>
                      <div className='space-y-0.5'>
                        <Label>{t('studio.showGrid', 'studio')}</Label>
                        <CardDescription>
                          {' '}
                          {t('studio.showGridDesc', 'studio')}{' '}
                        </CardDescription>
                      </div>
                      <Switch
                        id='show-grid'
                        checked={showGrid}
                        onCheckedChange={setShowGrid}
                      />
                    </div>
                  </div>
                </AccessGate>

                <AccessGate feature='STUDIO_CREATOR_TOOLS'>
                  <div className='space-y-4'>
                    <div>
                      <Label>
                        {t('studio.minGroupSize', 'studio').replace(
                          '{value}',
                          settings.minGroupSize.toString()
                        )}
                      </Label>
                      <Slider
                        value={[settings.minGroupSize]}
                        onValueChange={([val]) =>
                          handleSettingsChange('minGroupSize', val)
                        }
                        min={2}
                        max={10}
                        step={1}
                      />
                    </div>
                    <div>
                      <Label>
                        {t('studio.maxGroupSize', 'studio').replace(
                          '{value}',
                          settings.maxGroupSize.toString()
                        )}
                      </Label>
                      <Slider
                        value={[settings.maxGroupSize]}
                        onValueChange={([val]) =>
                          handleSettingsChange('maxGroupSize', val)
                        }
                        min={3}
                        max={15}
                        step={1}
                      />
                    </div>
                    <div>
                      <Label>
                        {t('studio.maxTimeGapMs', 'studio').replace(
                          '{value}',
                          settings.maxTimeGapMs.toString()
                        )}
                      </Label>
                      <Slider
                        value={[settings.maxTimeGapMs]}
                        onValueChange={([val]) =>
                          handleSettingsChange('maxTimeGapMs', val)
                        }
                        min={100}
                        max={2000}
                        step={50}
                      />
                    </div>
                    <div>
                      <Label>
                        {t('studio.minSpacing', 'studio').replace(
                          '{value}',
                          settings.minSpacing.toFixed(2)
                        )}
                      </Label>
                      <Slider
                        value={[settings.minSpacing]}
                        onValueChange={([val]) =>
                          handleSettingsChange('minSpacing', val)
                        }
                        min={0.05}
                        max={0.5}
                        step={0.01}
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
                        max={1.0}
                        step={0.05}
                      />
                    </div>
                    <div>
                      <Label>
                        {t('studio.minDist', 'studio').replace(
                          '{value}',
                          settings.minDist.toFixed(2)
                        )}
                      </Label>
                      <Slider
                        value={[settings.minDist]}
                        onValueChange={([val]) =>
                          handleSettingsChange('minDist', val)
                        }
                        min={0.1}
                        max={0.5}
                        step={0.01}
                      />
                    </div>
                    <div>
                      <Label>
                        {t('studio.radius', 'studio').replace(
                          '{value}',
                          settings.radius.toFixed(2)
                        )}
                      </Label>
                      <Slider
                        value={[settings.radius]}
                        onValueChange={([val]) =>
                          handleSettingsChange('radius', val)
                        }
                        min={0.1}
                        max={0.7}
                        step={0.01}
                      />
                    </div>
                    <div>
                      <Label>
                        {t('studio.flowStrength', 'studio').replace(
                          '{value}',
                          settings.flowStrength.toFixed(2)
                        )}
                      </Label>
                      <Slider
                        value={[settings.flowStrength]}
                        onValueChange={([val]) =>
                          handleSettingsChange('flowStrength', val)
                        }
                        min={0.05}
                        max={1.0}
                        step={0.05}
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
                </AccessGate>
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

        <div className='lg:col-span-2 flex flex-col'>
          <Card className='h-full flex flex-col min-h-[500px]'>
            <CardHeader className='flex-shrink-0'>
              <CardTitle>{t('studio.interactivePreview', 'studio')}</CardTitle>
              <CardDescription>
                {t('studio.previewDescription', 'studio')}
              </CardDescription>
              <div className='text-xs text-muted-foreground mt-2'>
                <strong>{t('studio.shortcuts', 'studio')}</strong>{' '}
                {t('studio.shortcutsList', 'studio')}
              </div>
            </CardHeader>
            <CardContent className='flex-grow relative min-h-0'>
              {audioSrc ? (
                <>
                  {generationResult ? (
                    <div className='w-full h-full max-h-[600px] min-h-[400px]'>
                      <StudioPreviewCanvas
                        generationResult={generationResult}
                        audioRef={audioRef}
                        isMobile={isMobile}
                        highQuality={highQualityPreview}
                        showGrid={showGrid}
                        editMode={editMode}
                        viewMode={viewMode}
                        selectedGroupIndex={selectedGroupIndex}
                        onPointPositionChange={handlePointPositionChange}
                        onPointAdd={addPoint}
                        onPointRemove={removePoint}
                      />
                    </div>
                  ) : (
                    <div className='absolute inset-0 flex items-center justify-center bg-background/50 rounded-lg'>
                      <div className='text-center p-4'>
                        <p className='font-semibold'>
                          {t('studio.noPointsGenerated', 'studio')}
                        </p>
                        <p className='text-sm text-muted-foreground'>
                          {' '}
                          {t('studio.noPointsDesc', 'studio')}{' '}
                        </p>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className='absolute inset-0 flex items-center justify-center border-2 border-dashed rounded-lg'>
                  <div className='text-center'>
                    <Music2 className='mx-auto h-12 w-12 text-muted-foreground' />
                    <h3 className='mt-4 text-lg font-medium'>
                      {t('studio.noAudioFile', 'studio')}
                    </h3>
                    <p className='mt-1 text-sm text-muted-foreground'>
                      {' '}
                      {t('studio.noAudioFileDesc', 'studio')}{' '}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

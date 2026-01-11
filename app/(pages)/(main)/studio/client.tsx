'use client';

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
import { Switch } from '@/components/ui/switch';
import { Difficulty } from '@/lib/types/game-canvas-types';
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
  Save,
  Wand2,
  XCircle,
} from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ResponsiveLayout } from './components/ResponsiveLayout';
import { SettingsPreviewModal } from './components/SettingsPreviewModal';
import StudioSaveModal from './components/StudioSaveModal';
import StudioPreviewCanvas from './components/canvas/StudioPreviewCanvas';
import { useAudioProcessor } from './hooks/useAudioProcessor';
import { useSettingsManager } from './hooks/useSettingsManager';
import { useStudioState } from './hooks/useStudioState';

export default function StudioClient() {
  const { t } = useIntl();
  const searchParams = useSearchParams();
  const editMusicId = searchParams.get('edit');

  // Debug: Log editMusicId
  useEffect(() => {
    console.log('📍 Current editMusicId:', editMusicId);
  }, [editMusicId]);

  const [isLoadingMusic, setIsLoadingMusic] = useState(false);
  const [editingMusicData, setEditingMusicData] = useState<any>(null);
  const [isViewportMobile, setIsViewportMobile] = useState(false);
  const [shouldGenerateAfterSync, setShouldGenerateAfterSync] = useState(false);
  const [fileUploadCount, setFileUploadCount] = useState(0);
  const loadedMusicIdRef = useRef<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioProcessorRef = useAudioProcessor();
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // Debug: Log editingMusicData
  useEffect(() => {
    console.log('🎵 editingMusicData:', editingMusicData);
  }, [editingMusicData]);

  // Settings manager for the modal
  const {
    settings: modalSettings,
    difficulty: modalDifficulty,
    validationErrors,
    updateSetting: updateModalSetting,
    applyDifficultyPreset,
  } = useSettingsManager();

  const {
    // State
    audioSrc,
    currentFileRef,
    timestamps,
    generationResult,
    generationResults,
    isMobile,
    highQualityPreview,
    showGrid,
    isProcessing,
    processingProgress,
    editMode,
    selectedGroupIndex,
    viewMode,
    settings,
    difficulty,
    isSaveModalOpen,
    backgroundImageUrl,

    // Actions
    handleFileChange,
    autoGeneratePoints,
    generateGroups,
    clearAll,
    improveLayout,
    handlePointPositionChange,
    addPoint,
    removePoint,
    selectGroup,
    showAllGroups,
    navigateGroup,
    playGroup,
    handleSettingsChange,
    setEditMode,
    setIsMobile,
    setHighQualityPreview,
    setShowGrid,
    setIsSaveModalOpen,
    setDifficulty,
    recordTimestamp,
    downloadJson,
    loadExistingMusic,
  } = useStudioState(audioProcessorRef);

  // Wrapper for handleFileChange to track file uploads
  const handleFileChangeWithTracking = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      handleFileChange(event);
      setFileUploadCount(prev => prev + 1);
    },
    [handleFileChange]
  );

  // Generate points after settings are synced
  useEffect(() => {
    if (shouldGenerateAfterSync) {
      autoGeneratePoints();
      setShouldGenerateAfterSync(false);
    }
  }, [shouldGenerateAfterSync, autoGeneratePoints]);

  useEffect(() => {
    let resizeTimeout: NodeJS.Timeout;

    const checkViewport = () => {
      setIsViewportMobile(window.innerWidth < 768);
    };

    checkViewport();

    // Debounce resize events to reduce re-renders
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(checkViewport, 150);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(resizeTimeout);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // When a new file is uploaded while editing, clear editingMusicData
  useEffect(() => {
    if (editingMusicData && fileUploadCount > 0) {
      // User uploaded a new file while editing, so clear editingMusicData
      setEditingMusicData(null);
    }
  }, [fileUploadCount, editingMusicData]);

  useEffect(() => {
    if (editMusicId && editMusicId !== loadedMusicIdRef.current) {
      console.log('🎵 Loading music for editing:', editMusicId);
      setIsLoadingMusic(true);
      loadedMusicIdRef.current = editMusicId;

      fetch(`/api/user/collection`)
        .then(res => res.json())
        .then(data => {
          console.log('📦 Collection data:', data);
          const music = data.data.musics.find(
            (m: any) => m.songId === editMusicId
          );
          if (music) {
            console.log('✅ Found music for editing:', music);
            setEditingMusicData(music);
            const jsonUrls = {
              easy: music.jsonUrl.replace('.json', '-easy.json'),
              medium: music.jsonUrl.replace('.json', '-medium.json'),
              hard: music.jsonUrl.replace('.json', '-hard.json'),
            };
            loadExistingMusic(music.musicUrl, jsonUrls);
          } else {
            console.warn('❌ Music not found for editing:', editMusicId);
            setIsLoadingMusic(false);
          }
        })
        .catch(error => {
          console.error('Failed to load music for editing:', error);
          setIsLoadingMusic(false);
        });
    }
  }, [editMusicId]);

  return (
    <>
      <ResponsiveLayout
        controlPanel={
          <div className='space-y-3 md:space-y-4 flex flex-col'>
            <Card>
              <CardHeader>
                {' '}
                <CardTitle>{t('studio.title', 'studio')}</CardTitle>{' '}
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='space-y-2'>
                  <div className='flex items-center justify-between'>
                    <Label htmlFor='audio-file'>
                      {t('studio.audioFile', 'studio')}
                    </Label>
                    {editingMusicData && (
                      <span className='text-xs text-muted-foreground'>
                        (Editing - Original music locked)
                      </span>
                    )}
                  </div>
                  <div className='flex items-center gap-2'>
                    <Input
                      id='audio-file'
                      type='file'
                      accept='audio/*'
                      onChange={handleFileChangeWithTracking}
                      disabled={!!editingMusicData || !!editMusicId}
                      onClick={(e) => {
                        if (editingMusicData || editMusicId) {
                          e.preventDefault();
                          console.log('🚫 File selection blocked - editing mode');
                        }
                      }}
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
                          onClick={() => setIsSettingsModalOpen(true)}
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

            <Accordion type='single' collapsible className='w-full' defaultValue={isViewportMobile ? undefined : 'item-1'}>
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
                              key={index + time}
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
                              <button
                                type='button'
                                key={groupIndex + group[0].groupId}
                                onClick={() => selectGroup(groupIndex)}
                                onKeyDown={e => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    selectGroup(groupIndex);
                                  }
                                }}
                                className={`w-full text-left border-l-2 pl-2 text-xs cursor-pointer hover:bg-muted/50 rounded p-1 transition-colors ${selectedGroupIndex === groupIndex ? 'bg-muted' : ''}`}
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
                              </button>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    )}
                  </Accordion>
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            <Card>
              <CardContent className='p-4 space-y-4'>
                <h3 className='font-semibold text-sm'>{t('studio.previewSettings', 'studio')}</h3>
                <AccessGate feature='STUDIO_ADVANCED'>
                  <div className='space-y-3'>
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
              </CardContent>
            </Card>

            <div className='flex-grow'></div>

            <Card>
              <CardContent className='p-3'>
                <div className='flex flex-col gap-2'>
                  <Button
                    onClick={() => setIsSaveModalOpen(true)}
                    disabled={!audioSrc && !generationResult}
                    className='w-full'
                    variant='default'
                  >
                    <Save className='w-4 h-4 mr-2' />
                    {t('studio.saveToCollection', 'studio')}
                  </Button>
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
        }
        canvas={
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
                        backgroundImageUrl={backgroundImageUrl ?? undefined}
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
          </Card >
        }
      />

      <StudioSaveModal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        generationResults={generationResults}
        generationSettings={settings}
        audioFile={currentFileRef.current}
        editingMusic={editingMusicData}
        onSaveSuccess={(musicId: string) => {
          console.log('Music saved successfully:', musicId);
        }}
      />

      <SettingsPreviewModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        onConfirm={() => {
          // Sync modal settings to studio state
          Object.keys(modalSettings).forEach(key => {
            const settingKey = key as keyof typeof modalSettings;
            if (modalSettings[settingKey] !== settings[settingKey]) {
              handleSettingsChange(settingKey, modalSettings[settingKey]);
            }
          });
          // Sync difficulty
          if (modalDifficulty !== difficulty) {
            setDifficulty(modalDifficulty);
          }
          setIsSettingsModalOpen(false);
          // Generate after settings are synced
          setShouldGenerateAfterSync(true);
        }}
        settings={modalSettings}
        difficulty={modalDifficulty}
        onSettingChange={updateModalSetting}
        onDifficultyChange={applyDifficultyPreset}
        validationErrors={validationErrors}
      />
    </>
  );
}

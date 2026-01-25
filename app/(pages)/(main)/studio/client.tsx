'use client';

import { AccessGate } from '@/components/premium/AccessGate';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useIntl } from '@/providers/IntlProvider';
import { Loader2, Save, XCircle } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ResponsiveLayout } from './components/ResponsiveLayout';
import { SettingsPreviewModal } from './components/SettingsPreviewModal';
import CanvasPreviewContent from './components/StudioCanvasPreviewContent';
import StudioFileConfig from './components/StudioFileImportConfig';
import StudioNotesGenerationResult from './components/StudioNotesGenerationResult';
import StudioSaveModal from './components/StudioSaveModal';
import StudioSetTimeStamp from './components/StudioSetTImestamp';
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
          }
        })
        .catch(error => {
          console.error('Failed to load music for editing:', error);
        })
        .finally(() => {
          setIsLoadingMusic(false);
        });
    }
  }, [editMusicId]);

  // Show loading state while loading music for editing
  if (isLoadingMusic) {
    return (
      <div className='flex items-center justify-center h-screen'>
        <div className='flex flex-col items-center gap-4'>
          <Loader2 className='w-8 h-8 animate-spin text-primary' />
          <p className='text-muted-foreground'>
            {t('studio.loadingMusic', 'studio') || 'Loading music...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <AccessGate feature='STUDIO_BASIC' className='m-4 md:m-8'>
      <ResponsiveLayout
        controlPanel={
          <div className='space-y-2 md:space-y-4 flex flex-col'>
            <StudioFileConfig
              t={t}
              editMusicId={editMusicId}
              editingMusicData={editingMusicData}
              audioRef={audioRef}
              setIsSettingsModalOpen={setIsSettingsModalOpen}
              audioSrc={audioSrc}
              generationResult={generationResult}
              isProcessing={isProcessing}
              processingProgress={processingProgress}
              difficulty={difficulty}
              generateGroups={generateGroups}
              improveLayout={improveLayout}
              setDifficulty={setDifficulty}
              recordTimestamp={recordTimestamp}
              handleFileChangeWithTracking={handleFileChangeWithTracking}
              timestamps={timestamps}
            ></StudioFileConfig>

            {generationResult && (
              <StudioNotesGenerationResult
                t={t}
                length={generationResult.groups.length}
                editMode={editMode}
                selectedGroupIndex={selectedGroupIndex}
                viewMode={viewMode}
                showAllGroups={showAllGroups}
                navigateGroup={navigateGroup}
                playGroup={playGroup}
                setEditMode={setEditMode}
              ></StudioNotesGenerationResult>
            )}

            <StudioSetTimeStamp
              t={t}
              isViewportMobile={isViewportMobile}
              timestamps={timestamps}
              generationResult={generationResult}
              selectedGroupIndex={selectedGroupIndex ?? 0}
              selectGroup={selectGroup}
            />

            <Card>
              <CardContent className='p-3 md:p-4 space-y-3 md:space-y-4'>
                <AccessGate feature='STUDIO_ADVANCED'>
                  <div className='space-y-2 md:space-y-3'>
                    <div className='flex items-center justify-between rounded-lg border p-2 md:p-3 shadow-sm'>
                      <div className='space-y-0.5'>
                        <Label className='text-sm'>
                          {t('studio.mobileLayout', 'studio')}
                        </Label>
                        <CardDescription className='text-xs hidden md:block'>
                          {t('studio.mobileLayoutDesc', 'studio')}
                        </CardDescription>
                      </div>
                      <Switch
                        id='mobile-mode'
                        checked={isMobile}
                        onCheckedChange={setIsMobile}
                      />
                    </div>
                    <div className='flex items-center justify-between rounded-lg border p-2 md:p-3 shadow-sm'>
                      <div className='space-y-0.5'>
                        <Label className='text-sm'>
                          {t('studio.highQualityPreview', 'studio')}
                        </Label>
                        <CardDescription className='text-xs hidden md:block'>
                          {t('studio.highQualityPreviewDesc', 'studio')}
                        </CardDescription>
                      </div>
                      <Switch
                        id='hq-preview'
                        checked={highQualityPreview}
                        onCheckedChange={setHighQualityPreview}
                      />
                    </div>
                    <div className='flex items-center justify-between rounded-lg border p-2 md:p-3 shadow-sm'>
                      <div className='space-y-0.5'>
                        <Label className='text-sm'>
                          {t('studio.showGrid', 'studio')}
                        </Label>
                        <CardDescription className='text-xs hidden md:block'>
                          {t('studio.showGridDesc', 'studio')}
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

            <div className='flex-grow hidden md:block'></div>

            <Card>
              <CardContent className='p-2 md:p-3'>
                <div className='flex flex-col gap-2'>
                  <Button
                    onClick={() => setIsSaveModalOpen(true)}
                    disabled={!audioSrc && !generationResult}
                    className='w-full h-9 md:h-10 text-sm'
                    variant='default'
                  >
                    <Save className='w-4 h-4 mr-2' />
                    {t('studio.saveToCollection', 'studio')}
                  </Button>
                  <Button
                    onClick={downloadJson}
                    disabled={timestamps.length === 0}
                    className='w-full h-9 md:h-10 text-sm'
                    variant='secondary'
                  >
                    {t('studio.downloadJson', 'studio')}
                  </Button>
                  <Button
                    onClick={clearAll}
                    variant='destructive'
                    className='w-full h-9 md:h-10 text-sm'
                  >
                    <XCircle className='w-4 h-4 mr-2' />
                    {t('studio.clearAll', 'studio')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        }
        canvas={
          <CanvasPreviewContent
            t={t}
            audioRef={audioRef}
            audioSrc={audioSrc}
            generationResult={generationResult}
            isMobile={isMobile}
            highQualityPreview={highQualityPreview}
            showGrid={showGrid}
            editMode={editMode}
            selectedGroupIndex={selectedGroupIndex}
            viewMode={viewMode}
            backgroundImageUrl={backgroundImageUrl}
            handlePointPositionChange={handlePointPositionChange}
            addPoint={addPoint}
            removePoint={removePoint}
          />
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
    </AccessGate>
  );
}

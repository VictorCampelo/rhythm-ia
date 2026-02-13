'use client';

import { AccessGate } from '@/components/premium/AccessGate';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { useIntl } from '@/providers/IntlProvider';
import {
  Clock,
  Loader2,
  Maximize2,
  Save,
  Settings2,
  Trash2,
  Volume2,
  XCircle,
  XCircle as XCircleIcon,
} from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ClickablePoint } from '../../../lib/types/game-canvas-types';
import { AdvancedSettingsPanel } from './components/AdvancedSettingsPanel';
import { ResponsiveLayout } from './components/ResponsiveLayout';
import CanvasPreviewContent from './components/StudioCanvasPreviewContent';
import StudioFileConfig from './components/StudioFileImportConfig';
import StudioSaveModal from './components/StudioSaveModal';
import StudioSetTimeStamp from './components/StudioSetTImestamp';
import { useAudioProcessor } from './hooks/useAudioProcessor';
import { useStudioState } from './hooks/useStudioState';

export default function StudioClient() {
  const { t } = useIntl();
  const searchParams = useSearchParams();
  const editMusicId = searchParams.get('edit');

  const [isLoadingMusic, setIsLoadingMusic] = useState(false);
  const [editingMusicData, setEditingMusicData] = useState<any>(null);
  const [isViewportMobile, setIsViewportMobile] = useState(false);
  const [fileUploadCount, setFileUploadCount] = useState(0);
  const loadedMusicIdRef = useRef<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioProcessorRef = useAudioProcessor();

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
    isRegenerating,
    editMode,
    selectedGroupIndex,
    selectedPointId,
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
    handlePointDurationChange,
    handlePointIntensityChange,
    setSelectedPointId,
    addPoint,
    removePoint,
    selectGroup,
    showAllGroups,
    navigateGroup,
    playGroup,
    handleSettingsChange,
    shiftGroupTime,
    deleteSelectedGroup,
    setEditMode,
    setIsMobile,
    setHighQualityPreview,
    setShowGrid,
    setIsSaveModalOpen,
    setDifficulty,
    recordTimestamp,
    removeTimestamp,
    downloadJson,
    loadExistingMusic,
  } = useStudioState(audioProcessorRef);

  const playbackTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const stopPlayback = useCallback(() => {
    if (playbackTimeoutRef.current) {
      clearTimeout(playbackTimeoutRef.current);
      playbackTimeoutRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
  }, []);

  const playNoteSound = useCallback(
    (point: ClickablePoint) => {
      const audio = audioRef.current;
      if (!audio) return;

      stopPlayback();
      audio.currentTime = point.time / 1000;
      audio.play();

      const duration =
        point.duration && point.duration > 0 ? point.duration * 1000 : 300;
      playbackTimeoutRef.current = setTimeout(() => {
        audio.pause();
        playbackTimeoutRef.current = null;
      }, duration);
    },
    [audioRef, stopPlayback]
  );

  const selectedPoint = useMemo(
    () => generationResult?.points.find(p => p.id === selectedPointId) || null,
    [generationResult?.points, selectedPointId]
  );

  const handleFileChangeWithTracking = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      handleFileChange(event);
      setFileUploadCount(prev => prev + 1);
    },
    [handleFileChange]
  );

  const handleRecordTimestamp = useCallback(() => {
    recordTimestamp(audioRef);
  }, [recordTimestamp]);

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

    const handleAddPointAtTime = (e: any) => {
      const { time } = e.detail;
      addPoint(0.5, 0.5, time);
    };

    window.addEventListener('addPointAtTime', handleAddPointAtTime);

    return () => {
      clearTimeout(resizeTimeout);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('addPointAtTime', handleAddPointAtTime);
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
  }, [editMusicId, loadExistingMusic]);

  // Handle playGroup custom event
  useEffect(() => {
    const handlePlayGroup = (event: Event) => {
      const customEvent = event as CustomEvent<{
        startTime: number;
        endTime: number;
      }>;
      const audio = audioRef.current;
      if (audio && customEvent.detail) {
        const { startTime, endTime } = customEvent.detail;

        stopPlayback();
        audio.currentTime = startTime;
        audio.play().catch(e => console.error('Play failed:', e));

        const duration = Math.max(0, (endTime - startTime) * 1000);
        playbackTimeoutRef.current = setTimeout(() => {
          audio.pause();
          playbackTimeoutRef.current = null;
        }, duration + 300);
      }
    };

    window.addEventListener('playGroup', handlePlayGroup);
    return () => {
      window.removeEventListener('playGroup', handlePlayGroup);
      if (playbackTimeoutRef.current) clearTimeout(playbackTimeoutRef.current);
    };
  }, [audioRef, stopPlayback]);

  // Show loading state while loading music for editing
  if (isLoadingMusic) {
    return (
      <div className='flex items-center justify-center h-screen'>
        <div className='flex flex-col items-center gap-4'>
          <Loader2 className='w-8 h-8 animate-spin text-primary' />
          <p className='text-muted-foreground'>{t('loadingMusic', 'studio')}</p>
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
              autoGeneratePoints={autoGeneratePoints}
              audioSrc={audioSrc}
              generationResult={generationResult}
              isProcessing={isProcessing}
              processingProgress={processingProgress}
              difficulty={difficulty}
              generateGroups={generateGroups}
              improveLayout={improveLayout}
              setDifficulty={setDifficulty}
              recordTimestamp={handleRecordTimestamp}
              handleFileChangeWithTracking={handleFileChangeWithTracking}
              timestamps={timestamps}
            ></StudioFileConfig>

            {selectedPoint && (
              <Card className='bg-slate-900/40 border-indigo-500/30 backdrop-blur-sm overflow-hidden animate-in slide-in-from-left duration-300'>
                <div className='p-4 border-b border-slate-800 bg-indigo-500/10 flex items-center justify-between'>
                  <div className='flex items-center gap-2'>
                    <Settings2 className='w-4 h-4 text-indigo-400' />
                    <h3 className='text-sm font-bold text-white uppercase tracking-wider'>
                      {t('editNote', 'studio')}
                    </h3>
                  </div>
                  <div className='flex gap-1'>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='h-6 w-6 text-red-400 hover:text-red-300 hover:bg-red-400/10'
                      onClick={() => {
                        removePoint(selectedPoint.id);
                        setSelectedPointId(null);
                      }}
                    >
                      <Trash2 className='h-3.5 w-3.5' />
                    </Button>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='h-6 w-6 text-slate-400 hover:text-white'
                      onClick={() => setSelectedPointId(null)}
                    >
                      <XCircleIcon className='h-3.5 w-3.5' />
                    </Button>
                  </div>
                </div>
                <CardContent className='p-4 space-y-4'>
                  <div className='space-y-3'>
                    <div className='flex items-center justify-between text-[10px] text-slate-500 font-bold uppercase'>
                      <div className='flex items-center gap-1.5'>
                        <Clock className='h-3 w-3' />
                        {t('duration', 'studio').replace(
                          '{value}',
                          (selectedPoint.duration || 0).toFixed(2)
                        )}
                      </div>
                    </div>
                    <Slider
                      value={[selectedPoint.duration || 0]}
                      min={0}
                      max={2}
                      step={0.05}
                      onValueChange={([val]) =>
                        handlePointDurationChange(selectedPoint.id, val)
                      }
                      className='py-2'
                    />
                  </div>

                  <div className='space-y-3'>
                    <div className='flex items-center justify-between text-[10px] text-slate-500 font-bold uppercase'>
                      <div className='flex items-center gap-1.5'>
                        <Maximize2 className='h-3 w-3' />
                        {t('size', 'studio').replace(
                          '{value}',
                          (selectedPoint.intensity || 1).toFixed(2)
                        )}
                      </div>
                    </div>
                    <Slider
                      value={[selectedPoint.intensity || 1]}
                      min={0.1}
                      max={3}
                      step={0.05}
                      onValueChange={([val]) =>
                        handlePointIntensityChange(selectedPoint.id, val)
                      }
                      className='py-2'
                    />
                  </div>

                  <Button
                    variant='secondary'
                    size='sm'
                    className='w-full h-9 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 hover:bg-indigo-500/20 text-[10px] font-bold uppercase tracking-widest'
                    onClick={() => playNoteSound(selectedPoint)}
                  >
                    <Volume2 className='h-3.5 w-3.5 mr-2' />
                    {t('listenNote', 'studio')}
                  </Button>
                </CardContent>
              </Card>
            )}

            <Card className='bg-slate-900/40 border-slate-800 backdrop-blur-sm overflow-hidden'>
              <div className='p-4 border-b border-slate-800 bg-slate-800/20 flex items-center gap-2'>
                <Settings2 className='w-4 h-4 text-indigo-400' />
                <h3 className='text-sm font-bold text-white uppercase tracking-wider'>
                  {t('previewOptions', 'studio')}
                </h3>
              </div>
              <CardContent className='p-4 space-y-3'>
                <AccessGate feature='STUDIO_ADVANCED'>
                  <div className='space-y-2'>
                    <div className='flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/30 p-2.5 transition-all hover:bg-slate-800/30'>
                      <div className='space-y-0.5'>
                        <Label className='text-[10px] font-black text-slate-400 uppercase tracking-tighter'>
                          {t('mobileLayout', 'studio')}
                        </Label>
                      </div>
                      <Switch
                        id='mobile-mode'
                        checked={isMobile}
                        onCheckedChange={setIsMobile}
                        className='data-[state=checked]:bg-indigo-600'
                      />
                    </div>
                    <div className='flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/30 p-2.5 transition-all hover:bg-slate-800/30'>
                      <div className='space-y-0.5'>
                        <Label className='text-[10px] font-black text-slate-400 uppercase tracking-tighter'>
                          {t('highQualityPreview', 'studio')}
                        </Label>
                      </div>
                      <Switch
                        id='hq-preview'
                        checked={highQualityPreview}
                        onCheckedChange={setHighQualityPreview}
                        className='data-[state=checked]:bg-indigo-600'
                      />
                    </div>
                    <div className='flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/30 p-2.5 transition-all hover:bg-slate-800/30'>
                      <div className='space-y-0.5'>
                        <Label className='text-[10px] font-black text-slate-400 uppercase tracking-tighter'>
                          {t('showGrid', 'studio')}
                        </Label>
                      </div>
                      <Switch
                        id='show-grid'
                        checked={showGrid}
                        onCheckedChange={setShowGrid}
                        className='data-[state=checked]:bg-indigo-600'
                      />
                    </div>
                  </div>
                </AccessGate>
              </CardContent>
            </Card>

            <AccessGate feature='STUDIO_ADVANCED'>
              <AdvancedSettingsPanel
                settings={settings}
                generationResult={generationResult}
                onSettingChange={handleSettingsChange}
                onShiftGroupTime={shiftGroupTime}
                onDeleteGroup={deleteSelectedGroup}
                onPointClick={setSelectedPointId}
                onRemovePoint={removePoint}
                selectedPointId={selectedPointId}
                isRegenerating={isRegenerating}
                disabled={!generationResult}
                audioRef={audioRef}
                selectedGroupIndex={selectedGroupIndex}
              />
            </AccessGate>

            <div className='flex-grow hidden md:block'></div>

            <Card className='bg-slate-900/40 border-slate-800 backdrop-blur-sm overflow-hidden mt-auto'>
              <CardContent className='p-3 space-y-2'>
                <Button
                  onClick={() => setIsSaveModalOpen(true)}
                  disabled={!audioSrc && !generationResult}
                  className='w-full h-10 bg-indigo-600 hover:bg-indigo-500 text-white border-0 shadow-lg shadow-indigo-500/20 transition-all font-bold uppercase tracking-widest text-[10px]'
                >
                  <Save className='w-4 h-4 mr-2' />
                  {t('save', 'studio')}
                </Button>
                <div className='grid grid-cols-2 gap-2'>
                  <Button
                    onClick={downloadJson}
                    disabled={timestamps.length === 0}
                    className='h-9 bg-slate-800/50 border-slate-700 text-slate-300 hover:bg-slate-700/50 text-[10px] font-bold uppercase tracking-widest'
                    variant='outline'
                  >
                    JSON
                  </Button>
                  <Button
                    onClick={clearAll}
                    variant='outline'
                    className='h-9 border-red-900/30 bg-red-950/10 text-red-400 hover:bg-red-950/20 text-[10px] font-bold uppercase tracking-widest'
                  >
                    <XCircle className='w-3.5 h-3.5 mr-1.5' />
                    {t('clear', 'studio')}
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
            selectedPointId={selectedPointId}
            viewMode={viewMode}
            backgroundImageUrl={backgroundImageUrl}
            handlePointPositionChange={handlePointPositionChange}
            handlePointDurationChange={handlePointDurationChange}
            handlePointIntensityChange={handlePointIntensityChange}
            setSelectedPointId={setSelectedPointId}
            addPoint={addPoint}
            removePoint={removePoint}
            setEditMode={setEditMode}
            showAllGroups={showAllGroups}
            navigateGroup={navigateGroup}
            playGroup={playGroup}
            isRegenerating={isRegenerating}
          />
        }
        bottomPanel={
          <StudioSetTimeStamp
            t={t}
            isViewportMobile={isViewportMobile}
            timestamps={timestamps}
            generationResult={generationResult}
            selectedGroupIndex={selectedGroupIndex}
            selectGroup={selectGroup}
            removeTimestamp={removeTimestamp}
            recordTimestamp={() => recordTimestamp(audioRef)}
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
    </AccessGate>
  );
}

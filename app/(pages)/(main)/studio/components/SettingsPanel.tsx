import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Difficulty, GenerationSettings } from '@/lib/types/game-canvas-types';
import { useIntl } from '@/providers/IntlProvider';
import { AdvancedConfig } from './AdvancedConfig';
import { DownloadContent } from './DownloadContent';
import { GenerateNotesControl } from './GenerateNotesControl';

interface SettingsPanelProps {
  isProcessing: boolean;
  processingProgress: number;
  editMode: 'view' | 'add' | 'remove';
  setEditMode: (mode: 'view' | 'add' | 'remove') => void;
  highQualityPreview: boolean;
  setHighQualityPreview: (value: boolean) => void;
  showGrid: boolean;
  setShowGrid: (value: boolean) => void;
  settings: GenerationSettings;
  difficulty: Difficulty;
  setDifficulty: (value: Difficulty) => void;
  handleSettingsChange: (key: keyof GenerationSettings, value: any) => void;
  downloadJson: () => void;
  clearAll: () => void;
  timestamps: number[];
}

export function SettingsPanel({
  isProcessing,
  processingProgress,
  editMode,
  setEditMode,
  highQualityPreview,
  setHighQualityPreview,
  showGrid,
  setShowGrid,
  settings,
  difficulty,
  setDifficulty,
  handleSettingsChange,
  downloadJson,
  clearAll,
  timestamps,
}: SettingsPanelProps) {
  const { t } = useIntl();

  return (
    <div className='lg:col-span-1 flex flex-col gap-4'>
      <Card>
        <CardHeader>
          <CardTitle>{t('studio.audioFile', 'studio')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='flex flex-col gap-2'>
            <Label htmlFor='audio-upload'>
              {t('studio.selectAudio', 'studio')}
            </Label>
            <Input
              id='audio-upload'
              type='file'
              accept='audio/*'
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) {
                  // This would be handled by parent component
                }
              }}
            />
          </div>
        </CardContent>
      </Card>

      <GenerateNotesControl
        isProcessing={isProcessing}
        processingProgress={processingProgress}
        editMode={editMode}
        setEditMode={setEditMode}
        highQualityPreview={highQualityPreview}
        setHighQualityPreview={setHighQualityPreview}
        showGrid={showGrid}
        setShowGrid={setShowGrid}
        difficulty={difficulty}
        setDifficulty={setDifficulty}
        t={t}
      />

      <AdvancedConfig
        settings={settings}
        handleSettingsChange={handleSettingsChange}
        t={t}
      ></AdvancedConfig>

      <div className='flex-grow'></div>

      <DownloadContent
        downloadJson={downloadJson}
        clearAll={clearAll}
        t={t}
        timestamps={timestamps}
      />
    </div>
  );
}

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, Music, Play, FileAudio, Zap, Lock, Crown } from 'lucide-react';
import { useIntl } from '@/providers/IntlProvider';
import type React from 'react';

interface Props {
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onStartUploadedGame: () => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  audioFile: File | null;
  isProcessing?: boolean;
  isLoggedIn?: boolean;
}

export default function GameSidebar({
  onFileUpload,
  onStartUploadedGame,
  fileInputRef,
  audioFile,
  isProcessing = false,
  isLoggedIn = true,
}: Props) {
  const { t } = useIntl();

  if (!isLoggedIn) {
    return (
      <Card className='p-6 bg-gradient-to-br from-yellow-900/80 to-orange-900/80 border-yellow-700/50 rounded-2xl shadow-lg'>
        <div className='flex items-center gap-3 mb-6'>
          <div className='w-10 h-10 bg-yellow-600 rounded-xl flex items-center justify-center'>
            <Lock className='w-5 h-5 text-white' suppressHydrationWarning />
          </div>
          <div>
            <h3 className='font-bold text-yellow-300 text-lg'>
              {t('layout.gameSidebar.uploadBlocked')}
            </h3>
            <p className='text-xs text-gray-400'>
              {t('layout.gameSidebar.loginToUnlock')}
            </p>
          </div>
        </div>

        <div className='space-y-4'>
          <div className='p-4 bg-yellow-500/20 rounded-xl border border-yellow-500/30'>
            <h4 className='font-semibold text-yellow-300 mb-2'>
              {t('layout.gameSidebar.loginBenefits')}
            </h4>
            <ul className='text-xs text-gray-300 space-y-1'>
              <li>• {t('layout.gameSidebar.customMusicUpload')}</li>
              <li>• {t('layout.gameSidebar.automaticBeatAnalysis')}</li>
              <li>• {t('layout.gameSidebar.saveGameHistory')}</li>
              <li>• {t('layout.gameSidebar.participateInRankings')}</li>
              <li>• {t('layout.gameSidebar.accessAllMusic')}</li>
            </ul>
          </div>

          <Button
            onClick={() => (window.location.href = '/auth/signin')}
            className='w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 border-0 rounded-lg text-white font-semibold py-3 transition-all duration-300'
          >
            <div className='flex items-center justify-center gap-2'>
              <Crown className='w-4 h-4' suppressHydrationWarning />
              <span>{t('layout.gameSidebar.login')}</span>
            </div>
          </Button>
        </div>

        <div className='mt-4 text-center'>
          <p className='text-xs text-gray-500'>
            {t('layout.gameSidebar.guestMode')}
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className='p-6 bg-gray-900/80 border border-gray-700/50 rounded-2xl shadow-lg'>
      <div className='flex items-center gap-3 mb-6'>
        <div className='w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center'>
          <FileAudio className='w-5 h-5 text-white' suppressHydrationWarning />
        </div>
        <div>
          <h3 className='font-bold text-white text-lg'>
            {t('layout.gameSidebar.yourMusic')}
          </h3>
          <p className='text-xs text-gray-400'>
            {t('layout.gameSidebar.uploadFile')}
          </p>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type='file'
        accept='audio/mp3,audio/mpeg,audio/wav,audio/ogg,audio/flac'
        onChange={onFileUpload}
        className='hidden'
        disabled={isProcessing}
      />

      <Button
        onClick={() => fileInputRef.current?.click()}
        disabled={isProcessing}
        className='w-full bg-purple-600 hover:bg-purple-700 border-0 rounded-lg text-white font-semibold py-3 transition-all duration-300 disabled:opacity-50'
      >
        <div className='flex items-center justify-center gap-2'>
          <Upload className='w-4 h-4' suppressHydrationWarning />
          <span>
            {isProcessing
              ? t('layout.gameSidebar.processing')
              : t('layout.gameSidebar.chooseFile')}
          </span>
        </div>
      </Button>

      {audioFile && (
        <div className='mt-6 p-4 bg-gray-800/80 rounded-xl border border-gray-600/50'>
          <div className='flex items-center gap-3 mb-4'>
            <div className='w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center flex-shrink-0'>
              <Music className='w-6 h-6 text-white' suppressHydrationWarning />
            </div>
            <div className='flex-1 min-w-0'>
              <p className='text-sm font-semibold text-white truncate'>
                {audioFile.name}
              </p>
              <span className='text-xs text-green-400 font-medium'>
                {t('layout.gameSidebar.readyForAnalysis')}
              </span>
            </div>
          </div>

          <Button
            onClick={onStartUploadedGame}
            disabled={isProcessing}
            className='w-full bg-green-600 hover:bg-green-700 border-0 rounded-lg text-white font-semibold py-3 transition-all duration-300 disabled:opacity-50'
          >
            <div className='flex items-center justify-center gap-2'>
              {isProcessing ? (
                <Zap
                  className='w-4 h-4 animate-spin'
                  suppressHydrationWarning
                />
              ) : (
                <Play className='w-4 h-4' suppressHydrationWarning />
              )}
              <span>{t('layout.gameSidebar.analyzeAndPlay')}</span>
            </div>
          </Button>
        </div>
      )}

      <div className='mt-4 text-center'>
        <p className='text-xs text-gray-500'>
          {t('layout.gameSidebar.support')}
        </p>
      </div>
    </Card>
  );
}

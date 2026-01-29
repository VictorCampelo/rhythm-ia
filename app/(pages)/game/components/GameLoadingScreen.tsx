import { Headphones, Music } from 'lucide-react';
import { useEffect } from 'react';
import { preloadBackgroundImage } from '@/(pages)/game/utils/draw-utils/draw-background';
import { useIntl } from '@/providers/IntlProvider';

interface GameLoadingScreenProps {
  analysis: string;
  progress: number;
  artworkUrl?: string | null;
}

/**
 * Renders the loading screen displayed while a song is being processed.
 * It shows a visualizer animation, the current analysis step, and a progress bar.
 * @param analysis - The current analysis step text (e.g., "Analisando áudio...").
 * @param progress - The current loading progress percentage (0-100).
 */
export default function GameLoadingScreen({
  analysis,
  progress,
  artworkUrl,
}: GameLoadingScreenProps) {
  const { t } = useIntl();
  // Pré-carrega a imagem de fundo se disponível
  useEffect(() => {
    if (artworkUrl) {
      const loadImage = async () => {
        try {
          // Define um timeout de 10 segundos para não bloquear indefinidamente
          const timeoutPromise = new Promise((_, reject) => {
            setTimeout(() => {
              reject(new Error('Image loading timed out after 10s'));
            }, 10000);
          });

          // Tenta carregar a imagem com timeout
          await Promise.race([
            preloadBackgroundImage(artworkUrl),
            timeoutPromise,
          ]);

          if (process.env.NODE_ENV === 'development') {
            console.log(
              `[GameLoadingScreen] Successfully preloaded image: ${artworkUrl}`
            );
          }
        } catch (error) {
          if (process.env.NODE_ENV === 'development') {
            console.error(
              `[GameLoadingScreen] Error preloading image: ${error instanceof Error ? error.message : 'Unknown error'}`
            );
          }
          // Não bloqueamos o jogo mesmo que a imagem falhe no carregamento
        }
      };

      loadImage();
    }
  }, [artworkUrl]);

  return (
    <div className='h-full bg-gradient-to-br from-slate-900 to-gray-900 text-white flex items-center justify-center relative overflow-hidden'>
      <div className='absolute inset-0 bg-gradient-to-br from-purple-900/20 via-pink-900/10 to-blue-900/20 animate-pulse'></div>
      <div className='absolute top-16 left-16 w-36 h-36 bg-pink-500/20 rounded-full blur-3xl animate-bounce'></div>
      <div
        className='absolute bottom-16 right-16 w-44 h-44 bg-purple-500/20 rounded-full blur-3xl animate-pulse'
        style={{ animationDelay: '1s' }}
      ></div>
      <div
        className='absolute top-32 right-32 w-24 h-24 bg-blue-500/20 rounded-full blur-2xl animate-ping'
        style={{ animationDelay: '2s' }}
      ></div>

      <div className='relative z-10 flex flex-col items-center justify-center space-y-8 p-8'>
        <div className='flex items-end justify-center gap-2 h-20 mb-8'>
          {[0, 1, 2, 3, 4, 5, 6].map(i => (
            <div
              key={i}
              className='w-3 bg-gradient-to-t from-purple-600 via-pink-500 to-blue-400 animate-wave rounded-full shadow-lg'
              style={{
                animationDelay: `${i * 0.15}s`,
                height: `${20 + (i % 3) * 20}px`,
              }}
            ></div>
          ))}
        </div>

        <div className='text-center space-y-4'>
          <div className='flex items-center justify-center gap-4 mb-4'>
            <Headphones
              className='w-7 h-7 text-pink-400 animate-bounce'
              suppressHydrationWarning
            />
            <p className='text-3xl font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 bg-clip-text text-transparent'>
              {analysis || t('gameLoadingScreen.analyzingMusic', 'rhythmGame')}
            </p>
            <Music
              className='w-7 h-7 text-purple-400 animate-spin'
              suppressHydrationWarning
            />
          </div>
          <p className='text-lg text-gray-300 animate-pulse font-medium'>
            {t('gameLoadingScreen.preparingStage', 'rhythmGame')}
          </p>
        </div>

        <div className='w-full max-w-md'>
          <div className='relative h-4 bg-gray-800/50 rounded-full overflow-hidden shadow-inner border border-gray-700/50 mb-4'>
            <div
              className='h-full bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 transition-all duration-500 ease-out rounded-full shadow-lg relative'
              style={{ width: `${progress}%` }}
            >
              <div className='absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse rounded-full'></div>
              <div className='absolute inset-0 bg-gradient-to-r from-purple-400/50 via-pink-400/50 to-blue-400/50 blur-sm rounded-full'></div>
            </div>
          </div>

          <div className='flex justify-between items-center text-sm mb-4'>
            <div className='flex items-center gap-3'>
              <div className='w-2.5 h-2.5 bg-purple-400 rounded-full animate-pulse'></div>
              <span className='text-purple-300 font-semibold text-base'>
                {progress}%
              </span>
            </div>
            <span className='text-gray-300 font-medium'>
              {progress < 50
                ? t('gameLoadingScreen.processingAudio', 'rhythmGame')
                : t('gameLoadingScreen.almostReady', 'rhythmGame')}
            </span>
          </div>

          <div className='flex justify-center gap-3'>
            {[0, 1, 2, 3].map(stage => (
              <div
                key={stage}
                className={`w-3 h-3 rounded-full transition-all duration-500 ${
                  progress > stage * 25
                    ? 'bg-gradient-to-r from-purple-400 to-pink-400 scale-110 shadow-lg'
                    : 'bg-gray-600 scale-100'
                }`}
              ></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

import { Button } from '@/components/ui/button';
import GameCanvas from '@/(pages)/game/components/GameCanvas';
import { GameState } from '@/lib/processing/game-processing/game-state';
import { MusicPlayer } from '../../../lib/music-player';
import { Music, Pause, Play, RotateCcw, Zap, ZapOff } from 'lucide-react';
import { useIntl } from '@/providers/IntlProvider';

interface MobileLayoutProps {
  gameState: GameState | null;
  musicPlayer: MusicPlayer | null;
  state: 'playing' | 'paused' | 'finished';
  isMobile: boolean;
  combo: number;
  performanceMode: boolean;
  score: number;
  maxCombo: number;
  accuracy: number;
  togglePause: () => void;
  handleRestart: () => void;
  resetGame: () => void;
  setPerformanceMode: (value: boolean) => void;
  artworkUrl: string | null;
}

export default function GameLayout({
  gameState,
  musicPlayer,
  state,
  isMobile,
  combo,
  performanceMode,
  score,
  maxCombo,
  accuracy,
  togglePause,
  handleRestart,
  resetGame,
  setPerformanceMode,
  artworkUrl,
}: MobileLayoutProps) {
  const { t } = useIntl();
  const backgroundStyle = artworkUrl
    ? {
        backgroundImage: `url(${artworkUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundColor: '#000',
      }
    : {};

  // Adicionar overlay escuro se estiver em modo performance
  const overlayStyle = performanceMode
    ? {
        backgroundColor: 'rgba(26, 13, 26, 0.6)',
      }
    : {
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
      };

  return (
    <div
      className='flex flex-col h-full overflow-hidden bg-gray-900 relative'
      style={backgroundStyle}
    >
      {/* Overlay para escurecer a imagem */}
      <div
        className='absolute inset-0 z-0 backdrop-blur-sm'
        style={overlayStyle}
      ></div>
      {/* Conteúdo do jogo */}
      <div className='flex flex-col h-full z-10 relative'>
        <div className='shrink-0 py-3 px-4 bg-black/80 backdrop-blur-xl'>
          <div className='grid grid-cols-4 gap-1 sm:gap-4 max-w-3xl mx-auto'>
            {/* SCORE */}
            <div className='relative text-center overflow-hidden rounded-xl bg-gradient-to-br from-purple-900/30 to-purple-800/10 border-t border-purple-400/30'>
              <div className='absolute -top-4 -left-4 w-16 h-16 bg-purple-500/10 rounded-full blur-xl'></div>
              <div className='px-2 py-2 sm:px-3 sm:py-3 relative z-10'>
                <div className='text-purple-300 font-bold tracking-wider text-[10px] sm:text-xs uppercase mb-0.5'>
                  {t('gameLayout.score', 'rhythmGame')}
                </div>
                <div className='text-white font-bold text-lg sm:text-xl lg:text-2xl leading-none drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]'>
                  {score.toLocaleString()}
                </div>
              </div>
            </div>

            {/* COMBO */}
            <div className='relative text-center overflow-hidden rounded-xl bg-gradient-to-br from-orange-900/30 to-orange-800/10 border-t border-orange-400/30'>
              <div className='absolute -top-4 -left-4 w-16 h-16 bg-orange-500/10 rounded-full blur-xl'></div>
              <div className='px-2 py-2 sm:px-3 sm:py-3 relative z-10'>
                <div className='text-orange-300 font-bold tracking-wider text-[10px] sm:text-xs uppercase mb-0.5'>
                  {t('gameLayout.combo', 'rhythmGame')}
                </div>
                <div className='text-white font-bold text-lg sm:text-xl lg:text-2xl leading-none drop-shadow-[0_0_8px_rgba(249,115,22,0.5)]'>
                  {combo}x
                </div>
              </div>
            </div>

            {/* MAX COMBO */}
            <div className='relative text-center overflow-hidden rounded-xl bg-gradient-to-br from-pink-900/30 to-pink-800/10 border-t border-pink-400/30'>
              <div className='absolute -top-4 -left-4 w-16 h-16 bg-pink-500/10 rounded-full blur-xl'></div>
              <div className='px-2 py-2 sm:px-3 sm:py-3 relative z-10'>
                <div className='text-pink-300 font-bold tracking-wider text-[10px] sm:text-xs uppercase mb-0.5'>
                  {t('gameLayout.max', 'rhythmGame')}
                </div>
                <div className='text-white font-bold text-lg sm:text-xl lg:text-2xl leading-none drop-shadow-[0_0_8px_rgba(236,72,153,0.5)]'>
                  {maxCombo}x
                </div>
              </div>
            </div>

            {/* ACCURACY */}
            <div className='relative text-center overflow-hidden rounded-xl bg-gradient-to-br from-green-900/30 to-green-800/10 border-t border-green-400/30'>
              <div className='absolute -top-4 -left-4 w-16 h-16 bg-green-500/10 rounded-full blur-xl'></div>
              <div className='px-2 py-2 sm:px-3 sm:py-3 relative z-10'>
                <div className='text-green-300 font-bold tracking-wider text-[10px] sm:text-xs uppercase mb-0.5'>
                  {t('gameLayout.acc', 'rhythmGame')}
                </div>
                <div className='text-white font-bold text-lg sm:text-xl lg:text-2xl leading-none drop-shadow-[0_0_8px_rgba(74,222,128,0.5)]'>
                  {accuracy.toFixed(1)}%
                </div>
              </div>
            </div>
          </div>
        </div>

        {isMobile ? (
          <div className='flex-1 min-h-0 relative m-4'>
            <div className='absolute inset-0 w-full h-full overflow-hidden shadow-lg bg-black/35 backdrop-blur-sm rounded-lg border border-white/10'>
              <GameCanvas
                gameState={gameState}
                musicPlayer={musicPlayer}
                isPlaying={state === 'playing'}
                isMobile={isMobile}
                combo={combo}
                performanceMode={performanceMode}
                artworkUrl={artworkUrl}
              />
            </div>
          </div>
        ) : (
          <div className='flex-1 min-h-0 flex items-center justify-center p-2 sm:p-4 m-4'>
            <div className='w-[80vw] max-w-[1024px] h-full relative rounded-lg overflow-hidden shadow-lg bg-black/35 backdrop-blur-sm border border-white/10'>
              <GameCanvas
                gameState={gameState}
                musicPlayer={musicPlayer}
                isPlaying={state === 'playing'}
                isMobile={isMobile}
                combo={combo}
                performanceMode={performanceMode}
                artworkUrl={artworkUrl}
              />
            </div>
          </div>
        )}

        <div className='shrink-0 px-2 py-3 bg-gradient-to-r from-black/70 via-purple-900/20 to-black/70 backdrop-blur-xl border-t border-purple-500/30 shadow-inner'>
          <div className='flex justify-center items-center gap-3 max-w-xl mx-auto'>
            <Button
              onClick={togglePause}
              className='flex-1 bg-gradient-to-br from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0 rounded-xl h-14 shadow-lg hover:shadow-purple-700/30 transition-all hover:scale-105'
              disabled={!['playing', 'paused'].includes(state)}
            >
              <div className='flex items-center justify-center gap-2'>
                {state === 'playing' ? (
                  <>
                    <Pause className='h-6 w-6' />
                    <span className='hidden sm:inline font-medium'>
                      {t('gameLayout.pause', 'rhythmGame')}
                    </span>
                  </>
                ) : (
                  <>
                    <Play className='h-6 w-6' />
                    <span className='hidden sm:inline font-medium'>
                      {t('gameLayout.play', 'rhythmGame')}
                    </span>
                  </>
                )}
              </div>
            </Button>
            <Button
              onClick={handleRestart}
              className='flex-1 bg-gradient-to-br from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 border-0 rounded-xl h-14 shadow-lg hover:shadow-blue-700/30 transition-all hover:scale-105'
            >
              <div className='flex items-center justify-center gap-2'>
                <RotateCcw className='h-6 w-6' />
                <span className='hidden sm:inline font-medium'>
                  {t('gameLayout.restart', 'rhythmGame')}
                </span>
              </div>
            </Button>
            <Button
              onClick={resetGame}
              className='flex-1 bg-gradient-to-br from-indigo-600 to-blue-700 hover:from-indigo-700 hover:to-blue-800 border-0 rounded-xl h-14 shadow-lg hover:shadow-indigo-700/30 transition-all hover:scale-105'
            >
              <div className='flex items-center justify-center gap-2'>
                <Music className='h-6 w-6' />
                <span className='hidden sm:inline font-medium'>
                  {t('gameLayout.music', 'rhythmGame')}
                </span>
              </div>
            </Button>
            {/* <Button
              onClick={() => setPerformanceMode(!performanceMode)}
              className='flex-1 bg-gradient-to-br from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 border-0 rounded-xl h-14 shadow-lg hover:shadow-amber-700/30 transition-all hover:scale-105'
              title={
                performanceMode
                  ? t('gameLayout.performanceModeOn', 'rhythmGame')
                  : t('gameLayout.performanceModeOff', 'rhythmGame')
              }
            >
              <div className='flex items-center justify-center gap-2'>
                {performanceMode ? (
                  <>
                    <ZapOff className='h-6 w-6' />
                    <span className='hidden sm:inline font-medium'>
                      {t('gameLayout.quality', 'rhythmGame')}
                    </span>
                  </>
                ) : (
                  <>
                    <Zap className='h-6 w-6' />
                    <span className='hidden sm:inline font-medium'>
                      {t('gameLayout.performance', 'rhythmGame')}
                    </span>
                  </>
                )}
              </div>
            </Button> */}
          </div>
        </div>
      </div>
    </div>
  );
}

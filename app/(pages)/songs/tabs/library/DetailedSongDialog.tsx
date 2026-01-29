import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Play, User, Music, Target, Trophy, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';
import { Music as MusicType } from '@/lib/types/collections';
import type { GameResultWithUser } from '@/lib/types/collections';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { useIntl } from '@/providers/IntlProvider';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { DEBUG_MODE } from '@/constants/debug';

interface DetailedSongDialogProps {
  detailedSong: MusicType | null;
  open: boolean;
  onClose: () => void;
  isLoggedIn: boolean;
  selectedGameDifficulty: Difficulty;
  setSelectedGameDifficulty: (value: Difficulty) => void;
  onStartPreloaded: (music: MusicType, difficulty: Difficulty) => void;
  handleImageError: (songId: string) => void;
  imageErrors: Set<string>;
}

export function DetailedSongDialog({
  detailedSong,
  open,
  onClose,
  isLoggedIn,
  selectedGameDifficulty,
  setSelectedGameDifficulty,
  onStartPreloaded,
  handleImageError,
  imageErrors,
}: DetailedSongDialogProps) {
  const { t } = useIntl();
  const router = useRouter();
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [leaderboardData, setLeaderboardData] = useState<GameResultWithUser[]>(
    []
  );
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);

  useEffect(() => {
    if (!showLeaderboard || !detailedSong?.songId) return;
    setLeaderboardLoading(true);
    fetch(`/api/leaderboard/${detailedSong.songId}?limit=10`)
      .then(res => res.json())
      .then(data => {
        setLeaderboardData(data.leaderboard || []);
      })
      .catch(() => setLeaderboardData([]))
      .finally(() => setLeaderboardLoading(false));
  }, [showLeaderboard, detailedSong?.songId]);

  const handleViewFullResults = useCallback(() => {
    if (detailedSong?.songId) {
      setShowLeaderboard(false);
      onClose();
      router.push(`/songs/${detailedSong.songId}/results`);
    }
  }, [detailedSong?.songId, onClose, router]);

  if (!detailedSong) return null;

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 1)
      return 'bg-emerald-500/30 text-emerald-200 border-emerald-400/50';
    if (difficulty <= 2)
      return 'bg-blue-500/30 text-blue-200 border-blue-400/50';
    if (difficulty <= 3)
      return 'bg-amber-500/30 text-amber-200 border-amber-400/50';
    if (difficulty <= 4) return 'bg-red-500/30 text-red-200 border-red-400/50';
    return 'bg-purple-500/30 text-purple-200 border-purple-400/50';
  };

  const getDifficultyText = (difficulty: number) => {
    if (difficulty <= 1) return t('difficulty.easy', 'songs.tabs.library');
    if (difficulty <= 2) return t('difficulty.normal', 'songs.tabs.library');
    if (difficulty <= 3) return t('difficulty.hard', 'songs.tabs.library');
    if (difficulty <= 4) return t('difficulty.expert', 'songs.tabs.library');
    return t('difficulty.master', 'songs.tabs.library');
  };

  const dialogVariants = {
    hidden: {
      opacity: 0,
      scale: 0.85,
      y: 30,
      filter: 'blur(2px)',
    },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 30,
        mass: 0.8,
      },
    },
    exit: {
      opacity: 0,
      scale: 0.9,
      y: 20,
      filter: 'blur(2px)',
      transition: {
        duration: 0.2,
        ease: 'easeInOut',
      },
    },
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className='bg-transparent border-0 p-0 text-white max-w-[95vw] sm:max-w-sm md:max-w-md max-h-[85vh] mx-auto'>
        <motion.div
          variants={dialogVariants}
          initial='hidden'
          animate='visible'
          exit='exit'
          className='bg-slate-900/90 backdrop-blur-md border border-indigo-400/30 rounded-xl shadow-2xl will-change-transform max-h-full flex flex-col'
        >
          <div className='relative flex-shrink-0'>
            <div className='relative w-full aspect-[4/3]'>
              {imageErrors.has(detailedSong.songId) ||
              !detailedSong.imageUrl ? (
                <div className='w-full h-full bg-slate-700 flex items-center justify-center'>
                  <Music className='w-12 h-12 text-slate-400' />
                </div>
              ) : (
                <Image
                  src={detailedSong.imageUrl}
                  alt={detailedSong.title}
                  fill
                  className='object-cover'
                  onError={() =>
                    handleImageError(
                      detailedSong.songId || detailedSong._id?.toString() || ''
                    )
                  }
                />
              )}
              <div className='absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent' />
            </div>

            {isLoggedIn && detailedSong.userStats?.hasPlayed && (
              <div className='absolute top-2 left-2'>
                <div className='bg-gradient-to-r from-yellow-500/40 to-orange-500/40 backdrop-blur-sm border border-yellow-400/60 rounded-lg px-2 py-1'>
                  <div className='flex items-center gap-1 text-yellow-200'>
                    <Trophy className='w-3 h-3' />
                    <span className='text-xs font-bold'>
                      {detailedSong.userStats.bestRank}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className='absolute top-2 right-2'>
              <div
                className={`px-2 py-1 rounded-lg text-xs font-bold border backdrop-blur-sm ${getDifficultyColor(
                  detailedSong.difficulty
                )}`}
              >
                {getDifficultyText(detailedSong.difficulty)}
              </div>
            </div>
          </div>

          <div className='flex-1 min-h-0 overflow-y-auto'>
            <div className='p-2 sm:p-3 space-y-2 sm:space-y-3'>
              <div className='text-left space-y-0.5'>
                <DialogTitle className='text-sm font-bold bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 bg-clip-text text-transparent line-clamp-2'>
                  {detailedSong.title}
                </DialogTitle>
                <DialogDescription className='text-slate-300 text-xs flex items-center gap-1 line-clamp-1'>
                  <User className='w-3 h-3 flex-shrink-0' />{' '}
                  {detailedSong.artist}
                </DialogDescription>
              </div>

              <div className='px-1.5 py-0.5 bg-indigo-500/20 text-indigo-300 rounded text-xs border border-indigo-400/30 inline-flex items-center gap-1'>
                <Music className='w-3 h-3' />
                {detailedSong.genre}
              </div>

              <div className='space-y-1.5'>
                <Label className='text-xs font-bold text-white flex items-center gap-1'>
                  <Target className='w-3 h-3 text-indigo-400' />
                  {t('play.difficulty', 'songs.tabs.library')}
                </Label>
                <div className='grid grid-cols-3 gap-1'>
                  <Button
                    variant={
                      selectedGameDifficulty === 'easy' ? 'default' : 'outline'
                    }
                    size='sm'
                    onClick={() => setSelectedGameDifficulty('easy')}
                    className={`h-7 sm:h-8 text-xs font-medium transition-all duration-200 ${
                      selectedGameDifficulty === 'easy'
                        ? 'bg-gradient-to-br from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white border-0'
                        : 'bg-slate-800/50 border-slate-600/50 text-emerald-300 hover:bg-emerald-600/20'
                    }`}
                  >
                    {t('difficulty.easy', 'songs.tabs.library')}
                  </Button>
                  <Button
                    variant={
                      selectedGameDifficulty === 'medium'
                        ? 'default'
                        : 'outline'
                    }
                    size='sm'
                    onClick={() => setSelectedGameDifficulty('medium')}
                    className={`h-7 sm:h-8 text-xs font-medium transition-all duration-200 ${
                      selectedGameDifficulty === 'medium'
                        ? 'bg-gradient-to-br from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white border-0'
                        : 'bg-slate-800/50 border-slate-600/50 text-blue-300 hover:bg-blue-600/20'
                    }`}
                  >
                    {t('difficulty.medium', 'songs.tabs.library')}
                  </Button>
                  <Button
                    variant={
                      selectedGameDifficulty === 'hard' ? 'default' : 'outline'
                    }
                    size='sm'
                    onClick={() => setSelectedGameDifficulty('hard')}
                    className={`h-7 sm:h-8 text-xs font-medium transition-all duration-200 ${
                      selectedGameDifficulty === 'hard'
                        ? 'bg-gradient-to-br from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white border-0'
                        : 'bg-slate-800/50 border-slate-600/50 text-red-300 hover:bg-red-600/20'
                    }`}
                  >
                    {t('difficulty.hard', 'songs.tabs.library')}
                  </Button>
                </div>
              </div>

              {isLoggedIn && (
                <div className='bg-slate-800/50 rounded-lg p-2 space-y-2'>
                  <h3 className='text-xs font-bold text-white flex items-center gap-1'>
                    <Trophy className='w-3 h-3 text-yellow-400' />
                    {detailedSong.userStats?.hasPlayed
                      ? t('stats.yourResults', 'songs.tabs.library')
                      : t('play.loginRequired', 'songs.tabs.library')}
                  </h3>
                  <div className='space-y-2'>
                    <div className='text-center p-2 bg-slate-700/40 rounded'>
                      <div className='text-sm font-bold text-indigo-300'>
                        {(() => {
                          const stats =
                            detailedSong.userStats?.difficultyStats?.[
                              selectedGameDifficulty
                            ];
                          if (stats?.hasPlayed) {
                            return `${stats.bestScore.toLocaleString()} ${t('stats.points', 'songs.tabs.library')}`;
                          }
                          return t('stats.neverPlayed', 'songs.tabs.library');
                        })()}
                      </div>
                      <div className='text-xs text-slate-400'>
                        {selectedGameDifficulty === 'easy'
                          ? t('difficulty.easy', 'songs.tabs.library')
                          : selectedGameDifficulty === 'medium'
                            ? t('difficulty.medium', 'songs.tabs.library')
                            : t('difficulty.hard', 'songs.tabs.library')}
                      </div>
                    </div>

                    {(() => {
                      const stats =
                        detailedSong.userStats?.difficultyStats?.[
                          selectedGameDifficulty
                        ];
                      if (stats?.hasPlayed) {
                        return (
                          <div className='grid grid-cols-2 gap-1'>
                            <div className='text-center p-1 bg-slate-700/30 rounded'>
                              <div className='text-xs font-bold text-green-300'>
                                {stats.bestAccuracy.toFixed(1)}%
                              </div>
                              <div className='text-xs text-slate-400'>
                                {t('stats.accuracy', 'songs.tabs.library')}
                              </div>
                            </div>
                            <div className='text-center p-1 bg-slate-700/30 rounded'>
                              <div className='text-xs font-bold text-yellow-300'>
                                {stats.bestRank}
                              </div>
                              <div className='text-xs text-slate-400'>
                                {t('stats.rank', 'songs.tabs.library')}
                              </div>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    })()}
                  </div>

                  {detailedSong.userStats?.hasPlayed && (
                    <div className='mt-2 pt-2 border-t border-slate-600/30'>
                      <div className='text-xs text-slate-400 mb-1'>
                        {t('stats.allDifficulties', 'songs.tabs.library')}:
                      </div>
                      <div className='flex gap-1'>
                        {Object.entries(
                          detailedSong.userStats.difficultyStats
                        ).map(([difficulty, stats]) => (
                          <div
                            key={difficulty}
                            className={`text-xs px-1.5 py-0.5 rounded ${
                              stats.hasPlayed
                                ? 'bg-slate-700/50 text-slate-200'
                                : 'bg-slate-800/30 text-slate-500'
                            }`}
                          >
                            {difficulty === 'easy'
                              ? t('difficulty.easy', 'songs.tabs.library')
                              : difficulty === 'medium'
                                ? t('difficulty.medium', 'songs.tabs.library')
                                : t('difficulty.hard', 'songs.tabs.library')}
                            :{' '}
                            {stats.hasPlayed
                              ? stats.bestScore.toLocaleString()
                              : '0'}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {isLoggedIn && detailedSong.userStats?.hasPlayed && (
                <div className='text-xs text-slate-400 mt-2'>
                  {t('stats.totalPlays', 'songs.tabs.library')}:{' '}
                  {detailedSong.userStats.totalPlays}
                </div>
              )}

              <Button
                onClick={() => {
                  onStartPreloaded(detailedSong, selectedGameDifficulty);
                  onClose();
                }}
                disabled={!isLoggedIn && !DEBUG_MODE}
                size='lg'
                className='w-full h-8 sm:h-9 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-400 hover:via-purple-400 hover:to-pink-400 transition-all duration-300 text-sm font-bold rounded-lg'
              >
                <Play className='mr-2 h-4 w-4 fill-white' />
                {t('play.button', 'songs.tabs.library')}
              </Button>

              <Button
                variant='outline'
                size='sm'
                onClick={() => setShowLeaderboard(true)}
                className='w-full h-8 border-slate-600 text-slate-200 hover:bg-slate-700/50 hover:text-white'
              >
                <BarChart3 className='mr-2 h-4 w-4' />
                {t('viewLeaderboard', 'songs.tabs.library')}
              </Button>

              {!isLoggedIn && DEBUG_MODE && (
                <p className='text-center text-red-300 text-xs bg-red-500/10 border border-red-500/20 rounded-lg p-2'>
                  {t('play.loginRequired', 'songs.tabs.library')}
                </p>
              )}

              <div className='h-2'></div>
            </div>
          </div>
        </motion.div>
      </DialogContent>
      <Sheet open={showLeaderboard} onOpenChange={setShowLeaderboard}>
        <SheetContent
          side='right'
          className='w-full sm:max-w-md bg-slate-900 border-slate-700 text-white'
        >
          <SheetHeader>
            <SheetTitle className='text-left text-lg'>
              {t('leaderboardTitle', 'songs.tabs.library')} – {detailedSong.title}
            </SheetTitle>
          </SheetHeader>
          <div className='mt-4 flex flex-col h-[calc(100vh-8rem)]'>
            {leaderboardLoading ? (
              <div className='space-y-2'>
                {[...Array(5)].map((_, i) => (
                  <Skeleton
                    key={i}
                    className='h-14 w-full rounded-lg bg-slate-700/50'
                  />
                ))}
              </div>
            ) : leaderboardData.length === 0 ? (
              <p className='text-sm text-slate-400 py-4'>
                {t('stats.neverPlayed', 'songs.tabs.library')}
              </p>
            ) : (
              <ScrollArea className='flex-1 pr-2'>
                <div className='space-y-2'>
                  {leaderboardData.map((result, i) => (
                    <div
                      key={result.id}
                      className='flex items-center justify-between p-2 rounded-lg bg-slate-800/50 border border-slate-700/50'
                    >
                      <div className='flex items-center gap-2 min-w-0'>
                        <span className='text-sm font-bold text-slate-400 w-6'>
                          #{i + 1}
                        </span>
                        <span className='text-sm font-medium truncate'>
                          {result.user?.name || '—'}
                        </span>
                      </div>
                      <div className='flex items-center gap-3 flex-shrink-0'>
                        <span className='text-xs text-slate-400'>
                          {result.accuracy.toFixed(1)}%
                        </span>
                        <span className='text-sm font-bold text-indigo-300'>
                          {result.score.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
            <Button
              variant='outline'
              size='sm'
              onClick={handleViewFullResults}
              className='mt-4 w-full border-slate-600 text-slate-200 hover:bg-slate-700/50'
            >
              {t('viewFullResults', 'songs.tabs.library')}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </Dialog>
  );
}

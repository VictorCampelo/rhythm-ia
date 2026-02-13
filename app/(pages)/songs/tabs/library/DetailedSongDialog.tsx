import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { DEBUG_MODE } from '@/constants/debug';
import type { GameResultWithUser } from '@/lib/types/collections';
import { Music as MusicType } from '@/lib/types/collections';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { slugify } from '@/lib/utils/slugify';
import { useIntl } from '@/providers/IntlProvider';
import { AnimatePresence, motion } from 'framer-motion';
import { BarChart3, Play, Star, Trophy, User, X } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

interface MusicWithStats extends MusicType {
  userStats?: {
    hasPlayed: boolean;
    totalPlays: number;
    bestRank: string;
    difficultyStats: Record<
      string,
      {
        hasPlayed: boolean;
        bestScore: number;
        bestAccuracy: number;
        bestRank: string;
      }
    >;
  };
}

interface DetailedSongDialogProps {
  detailedSong: MusicWithStats | null;
  open: boolean;
  onClose: () => void;
  isLoggedIn: boolean;
  selectedGameDifficulty: Difficulty;
  setSelectedGameDifficulty: (value: Difficulty) => void;
  onStartPreloaded: (music: MusicType, difficulty: Difficulty) => void;
  handleImageError: (songId: string) => void;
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
      // Usamos o slugify para garantir que o redirecionamento bata com a URL canônica
      const targetSlug = slugify(detailedSong.title || detailedSong.songId);
      router.push(`/songs/${targetSlug}/results`);
    }
  }, [detailedSong?.songId, detailedSong?.title, onClose, router]);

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

  const getDifficultyButtonStyle = (diff: Difficulty) => {
    const isActive = selectedGameDifficulty === diff;
    if (!isActive)
      return 'bg-slate-800/20 border-white/5 grayscale hover:grayscale-0 hover:bg-slate-800/40 hover:border-white/10';

    switch (diff) {
      case 'easy':
        return 'bg-emerald-500/20 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.2)]';
      case 'medium':
        return 'bg-blue-500/20 border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.2)]';
      case 'hard':
        return 'bg-rose-500/20 border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.2)]';
      default:
        return 'bg-slate-800/20 border-white/5';
    }
  };

  const getDifficultyIconColor = (diff: Difficulty) => {
    const isActive = selectedGameDifficulty === diff;
    if (!isActive) return 'text-slate-500';
    switch (diff) {
      case 'easy':
        return 'text-emerald-400';
      case 'medium':
        return 'text-blue-400';
      case 'hard':
        return 'text-rose-400';
      default:
        return 'text-slate-500';
    }
  };

  const getDifficultyGlow = (diff: Difficulty) => {
    switch (diff) {
      case 'easy':
        return 'bg-emerald-500';
      case 'medium':
        return 'bg-blue-500';
      case 'hard':
        return 'bg-rose-500';
      default:
        return 'bg-transparent';
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={isOpen => !isOpen && onClose()}>
        <DialogContent className='max-w-[95vw] w-full mx-auto sm:max-w-2xl lg:max-w-3xl border-slate-700/50 bg-slate-950/90 backdrop-blur-xl p-0 gap-0 overflow-hidden shadow-2xl shadow-indigo-500/10'>
          {/* Fixed Close button for better UX */}
          <button
            onClick={onClose}
            className='absolute top-4 right-4 z-[60] p-2 rounded-full bg-slate-950/50 border border-white/10 text-white/70 hover:text-white hover:bg-slate-900 backdrop-blur-md transition-all'
          >
            <X className='w-5 h-5' />
          </button>

          <ScrollArea className='max-h-[90dvh]'>
            <AnimatePresence mode='wait'>
              {detailedSong && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className='relative'
                >
                  {/* Header Background Banner */}
                  <div className='absolute top-0 left-0 right-0 h-32 sm:h-40 overflow-hidden z-0'>
                    <Image
                      src={detailedSong.imageUrl}
                      alt=''
                      fill
                      className='object-cover blur-2xl opacity-40 scale-125'
                    />
                    <div className='absolute inset-0 bg-gradient-to-b from-transparent via-slate-950/80 to-slate-950' />
                  </div>

                  <div className='relative z-10 px-4 sm:px-8 pt-6 sm:pt-10 pb-8 space-y-8'>
                    {/* Top Header Section */}
                    <div className='flex flex-col sm:flex-row items-center sm:items-end gap-6 sm:gap-8'>
                      {/* Hero Image */}
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        className='relative w-32 h-32 sm:w-44 sm:h-44 rounded-2xl overflow-hidden border-2 border-white/10 shadow-2xl ring-4 ring-indigo-500/20 group'
                      >
                        <Image
                          src={detailedSong.imageUrl}
                          alt={detailedSong.title}
                          fill
                          className='object-cover transition-transform duration-500 group-hover:scale-110'
                          onError={() =>
                            handleImageError(
                              detailedSong.songId ||
                                detailedSong._id?.toString() ||
                                ''
                            )
                          }
                        />
                        <div className='absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent' />
                      </motion.div>

                      {/* Song Details Header */}
                      <div className='flex-1 text-center sm:text-left space-y-3'>
                        <div className='space-y-1'>
                          <div className='flex items-center justify-center sm:justify-start gap-2 flex-wrap'>
                            <Badge className='bg-indigo-500/20 text-indigo-400 border-indigo-500/30 px-3 py-0.5 rounded-full text-[10px] font-black tracking-widest uppercase'>
                              {detailedSong.genre}
                            </Badge>
                            <Badge
                              className={`px-3 py-0.5 rounded-full text-[10px] font-black tracking-widest uppercase border backdrop-blur-sm ${getDifficultyColor(
                                Number(detailedSong.difficulty)
                              )}`}
                            >
                              {getDifficultyText(
                                Number(detailedSong.difficulty)
                              )}
                            </Badge>
                          </div>
                          <DialogTitle className='text-2xl sm:text-4xl font-black text-white leading-tight drop-shadow-lg break-words'>
                            {detailedSong.title}
                          </DialogTitle>
                          <DialogDescription className='text-sm sm:text-lg text-slate-400 font-medium flex items-center justify-center sm:justify-start gap-1'>
                            <User className='w-4 h-4' /> {detailedSong.artist}
                          </DialogDescription>
                        </div>

                        {isLoggedIn && (
                          <div className='flex items-center justify-center sm:justify-start gap-6'>
                            {(() => {
                              const diffStats =
                                detailedSong.userStats?.difficultyStats?.[
                                  selectedGameDifficulty
                                ];
                              const hasPlayed = diffStats?.hasPlayed || false;

                              return (
                                <>
                                  <div className='flex flex-col'>
                                    <span className='text-[10px] text-slate-500 uppercase font-black tracking-tighter'>
                                      {t(
                                        'stats.accuracy',
                                        'songs.tabs.library'
                                      )}
                                    </span>
                                    <span className='text-lg font-bold text-white'>
                                      {hasPlayed
                                        ? `${diffStats?.bestAccuracy.toFixed(1)}%`
                                        : '--%'}
                                    </span>
                                  </div>
                                  <div className='w-px h-8 bg-slate-800' />
                                  <div className='flex flex-col'>
                                    <span className='text-[10px] text-slate-500 uppercase font-black tracking-tighter'>
                                      {t('stats.points', 'songs.tabs.library')}
                                    </span>
                                    <span className='text-lg font-bold text-yellow-400'>
                                      {hasPlayed
                                        ? `${diffStats?.bestScore.toLocaleString()} pts`
                                        : '0 pts'}
                                    </span>
                                  </div>
                                  <div className='w-px h-8 bg-slate-800' />
                                  <div className='flex flex-col'>
                                    <span className='text-[10px] text-slate-500 uppercase font-black tracking-tighter'>
                                      {t('stats.rank', 'songs.tabs.library')}
                                    </span>
                                    <div className='flex items-center gap-1'>
                                      <Star
                                        className={`w-4 h-4 ${
                                          hasPlayed
                                            ? 'text-yellow-400 fill-yellow-400'
                                            : 'text-slate-600 fill-slate-600'
                                        }`}
                                      />
                                      <span
                                        className={`text-lg font-bold ${
                                          hasPlayed
                                            ? 'text-white'
                                            : 'text-slate-600'
                                        }`}
                                      >
                                        {hasPlayed ? diffStats?.bestRank : '-'}
                                      </span>
                                    </div>
                                  </div>
                                </>
                              );
                            })()}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Difficulty Selection Segment */}
                    <div className='bg-slate-900/40 border border-white/5 rounded-2xl p-4 sm:p-6 space-y-4 shadow-inner'>
                      <div className='flex items-center justify-between px-1'>
                        <h3 className='text-xs sm:text-sm font-black text-slate-300 uppercase tracking-widest flex items-center gap-2'>
                          <Star className='w-3 h-3 text-indigo-400' />{' '}
                          {t('play.difficulty', 'songs.tabs.library')}
                        </h3>
                        <span className='text-xs font-bold text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20'>
                          LVL {Number(detailedSong.difficulty)}
                        </span>
                      </div>

                      <div className='grid grid-cols-3 gap-2 sm:gap-4'>
                        {(['easy', 'medium', 'hard'] as Difficulty[]).map(
                          diff => (
                            <motion.button
                              key={diff}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => setSelectedGameDifficulty(diff)}
                              className={`relative py-4 sm:py-6 px-2 rounded-xl border-2 transition-all duration-300 flex flex-col items-center gap-2 group overflow-hidden ${getDifficultyButtonStyle(
                                diff
                              )}`}
                            >
                              <span
                                className={`text-[10px] sm:text-xs font-black tracking-widest uppercase ${getDifficultyIconColor(
                                  diff
                                )}`}
                              >
                                {t(`difficulty.${diff}`, 'songs.tabs.library')}
                              </span>
                              <div
                                className={`text-xl sm:text-2xl font-black ${
                                  selectedGameDifficulty === diff
                                    ? 'text-white'
                                    : 'text-slate-600'
                                }`}
                              >
                                {diff === 'easy'
                                  ? 'I'
                                  : diff === 'medium'
                                    ? 'II'
                                    : 'III'}
                              </div>
                              {selectedGameDifficulty === diff && (
                                <motion.div
                                  layoutId='activeGlowLibrary'
                                  className={`absolute inset-0 blur-xl opacity-30 -z-10 ${getDifficultyGlow(
                                    diff
                                  )}`}
                                />
                              )}
                            </motion.button>
                          )
                        )}
                      </div>

                      <Button
                        size='lg'
                        onClick={() => {
                          onStartPreloaded(
                            detailedSong,
                            selectedGameDifficulty
                          );
                          onClose();
                        }}
                        disabled={!isLoggedIn && !DEBUG_MODE}
                        className='w-full h-14 sm:h-16 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-black text-lg sm:text-xl shadow-[0_0_30px_rgba(79,70,229,0.3)] hover:shadow-[0_0_40px_rgba(79,70,229,0.5)] transition-all rounded-xl mt-4 group'
                      >
                        <Play className='w-6 h-6 mr-3 fill-current transition-transform group-hover:scale-110' />
                        {t('play.button', 'songs.tabs.library')}
                      </Button>
                    </div>

                    {/* Actions Utility Grid */}
                    <div className='space-y-3'>
                      <h3 className='text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1'>
                        {t('viewLeaderboard', 'songs.tabs.library')}
                      </h3>
                      <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                        <Button
                          variant='outline'
                          onClick={() => setShowLeaderboard(true)}
                          className='h-12 justify-center gap-2 bg-slate-900/50 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white transition-all font-bold rounded-xl'
                        >
                          <BarChart3 className='w-4 h-4' />
                          {t('viewLeaderboard', 'songs.tabs.library')}
                        </Button>

                        <Button
                          variant='outline'
                          onClick={handleViewFullResults}
                          className='h-12 justify-center gap-2 bg-slate-900/50 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white transition-all font-bold rounded-xl'
                        >
                          <Trophy className='w-4 h-4' />
                          {t('viewFullResults', 'songs.tabs.library')}
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </ScrollArea>
        </DialogContent>
      </Dialog>
      <Sheet open={showLeaderboard} onOpenChange={setShowLeaderboard}>
        <SheetContent
          side='right'
          className='w-full sm:max-w-md bg-slate-900 border-slate-700 text-white'
        >
          <SheetHeader>
            <SheetTitle className='text-left text-lg'>
              {t('leaderboardTitle', 'songs.tabs.library')} –{' '}
              {detailedSong?.title ?? ''}
            </SheetTitle>
          </SheetHeader>
          <div className='mt-4 flex flex-col h-[calc(100vh-8rem)]'>
            {leaderboardLoading ? (
              <div className='space-y-2'>
                {new Array(5).fill(null).map((_, i) => (
                  <Skeleton
                    key={`skeleton-${i}`}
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
    </>
  );
}

'use client';

import { Music as MusicType } from '@/lib/types/collections';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { motion } from 'framer-motion';
import {
  Trophy,
  Play,
  Music,
  Target,
  Users,
  BarChart3,
  Clock,
  X,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { CascadingRankingList } from './CascadingRankingList';
import { FloatingElements } from './FloatingElements';
import { useAccessControl } from '@/hooks/use-access-control';
import { useIntl } from '@/providers/IntlProvider';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

interface SongStats {
  totalPlays: number;
  totalPlayers: number;
  averageScore: number;
  topScore: number;
  noteCount: number;
  userRank?: number;
  userBestScore?: number;
}

interface GameLikeRightPanelProps {
  song: MusicType | null;
  onStartGame: (music: MusicType, difficulty: Difficulty) => void;
  onClose?: () => void;
}

export function GameLikeRightPanel({
  song,
  onStartGame,
  onClose,
}: GameLikeRightPanelProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const { t } = useIntl();
  const { isPremium, isPremiumPlus } = useAccessControl();

  const isLoggedIn = !!session?.user;

  const canAccessSong = (song: MusicType | null): boolean => {
    if (!song) return false;
    if (!song.isPremium && !song.isExclusive) return true;

    if (song.accessLevel) {
      if (song.accessLevel === 'free') return true;
      if (song.accessLevel === 'premium' && (isPremium() || isPremiumPlus()))
        return true;
      if (song.accessLevel === 'premium_plus' && isPremiumPlus()) return true;
      return false;
    }

    if (song.premiumLevel) {
      if (song.premiumLevel === 'basic') return true;
      if (song.premiumLevel === 'premium' && (isPremium() || isPremiumPlus()))
        return true;
      if (song.premiumLevel === 'premium_plus' && isPremiumPlus()) return true;
      return false;
    }

    if (song.isExclusive) {
      return isPremium() || isPremiumPlus();
    }

    if (song.isPremium) {
      return isPremium() || isPremiumPlus();
    }

    return true;
  };

  const handleStartGameWithValidation = (difficulty: Difficulty) => {
    if (!song) return;

    // Check authentication
    if (!isLoggedIn) {
      toast.error(t('page.loginRequired', 'songs') || 'Please sign in to play');
      router.push('/auth/signin');
      return;
    }

    // Check access to song
    if (!canAccessSong(song)) {
      const isExclusive =
        song.isExclusive ||
        song.accessLevel === 'premium_plus' ||
        song.premiumLevel === 'premium_plus';

      if (isExclusive) {
        toast.error(
          t('premium.exclusiveRequired', 'songs') ||
            'Premium Plus subscription required'
        );
      } else {
        toast.error(
          t('premium.premiumRequired', 'songs') ||
            'Premium subscription required'
        );
      }
      router.push('/store');
      return;
    }

    onStartGame(song, difficulty);
  };
  const [loaded, setLoaded] = useState(false);
  const [stats, setStats] = useState<SongStats | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'ranking'>('ranking');
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<Difficulty>('medium');

  useEffect(() => {
    if (song?.imageUrl) {
      setLoaded(false);
      const timer = setTimeout(() => setLoaded(true), 300);
      return () => clearTimeout(timer);
    }
  }, [song?.imageUrl]);

  useEffect(() => {
    const fetchData = async () => {
      if (!song?.songId) {
        setStats(null);
        setLeaderboard([]);
        return;
      }

      setLoadingStats(true);
      setLoadingLeaderboard(true);
      try {
        // Fetch leaderboard
        const leaderboardRes = await fetch(
          `/api/leaderboard/${song.songId}?limit=50`
        );
        let totalPlays = 0;
        let topScore = 0;
        let averageScore = 0;
        let uniquePlayers = 0;
        let noteCount = 0;
        let userRank: number | undefined;
        let userBestScore: number | undefined;
        let leaderboardData: any[] = [];

        if (leaderboardRes.ok) {
          const response = await leaderboardRes.json();
          leaderboardData = response?.data || [];

          if (leaderboardData.length > 0) {
            totalPlays = leaderboardData.length;
            topScore = leaderboardData[0]?.score || 0;
            averageScore = Math.round(
              leaderboardData.reduce(
                (sum: number, r: any) => sum + r.score,
                0
              ) / leaderboardData.length
            );
            uniquePlayers = new Set(leaderboardData.map((r: any) => r.userId))
              .size;

            // Get note count from first result's notes.total
            if (leaderboardData[0]?.notes?.total) {
              noteCount = leaderboardData[0].notes.total;
            } else if (leaderboardData[0]?.notes) {
              const notes = leaderboardData[0].notes;
              noteCount =
                (notes.good || 0) +
                (notes.perfect || 0) +
                (notes.miss || 0) +
                (notes.ok || 0) +
                (notes.early || 0);
            }

            if (session?.user) {
              const userId = (session.user as any).id;
              if (userId) {
                const userResult = leaderboardData.find(
                  (r: any) => r.userId === userId
                );
                if (userResult) {
                  userRank =
                    leaderboardData.findIndex(
                      (r: any) => r.id === userResult.id
                    ) + 1;
                  userBestScore = userResult.score;
                }
              }
            }
          }
        }

        try {
          const statsRes = await fetch(`/api/songs-stats`);
          if (statsRes.ok) {
            const statsData = await statsRes.json();
            const songStats = statsData?.data?.find(
              (s: any) => s._id === song.songId
            );
            if (songStats) {
              totalPlays = songStats.totalPlays || totalPlays;
              averageScore = Math.round(songStats.avgScore || averageScore);
            }
          }
        } catch (e) {
          // Ignore
        }

        setStats({
          totalPlays,
          totalPlayers: uniquePlayers,
          averageScore,
          topScore,
          noteCount,
          userRank,
          userBestScore,
        });
        setLeaderboard(leaderboardData);
      } catch (error) {
        console.error('Failed to fetch song stats:', error);
        setStats({
          totalPlays: 0,
          totalPlayers: 0,
          averageScore: 0,
          topScore: 0,
          noteCount: 0,
        });
        setLeaderboard([]);
      } finally {
        setLoadingStats(false);
        setLoadingLeaderboard(false);
      }
    };

    fetchData();
  }, [song?.songId, song?.difficulty, session]);

  // Normalize difficulty
  const difficultyNumber =
    song && typeof song.difficulty === 'number'
      ? song.difficulty
      : song
        ? parseFloat(song.difficulty) || 0
        : 0;

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 1) return 'from-emerald-500 to-green-600';
    if (difficulty <= 2) return 'from-blue-500 to-indigo-600';
    if (difficulty <= 3) return 'from-amber-500 to-orange-600';
    if (difficulty <= 4) return 'from-red-500 to-pink-600';
    return 'from-purple-500 to-pink-600';
  };

  if (!song) {
    return (
      <div className='w-full h-full flex items-center justify-center bg-slate-900/30 backdrop-blur-sm rounded-xl'>
        <div className='text-center'>
          <p className='text-white/60 text-xl mb-2'>Select a song</p>
          <p className='text-white/40 text-sm'>
            Choose a song from the library
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full ${onClose ? 'flex flex-col overflow-hidden' : 'overflow-hidden'} bg-slate-900/30 backdrop-blur-sm rounded-xl`}
    >
      {/* Base Background with Song Image - More Visible */}
      {song?.imageUrl && (
        <motion.div
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: loaded ? 0.95 : 0.9, scale: 1 }}
          transition={{ duration: 0.8 }}
          className='absolute inset-0 z-0 pointer-events-none'
        >
          <Image
            src={song.imageUrl}
            alt={song.title || 'Background'}
            fill
            className='object-cover'
            priority
          />
          <div className='absolute inset-0 bg-gradient-to-br from-slate-900/10 via-slate-900/5 to-slate-900/10 pointer-events-none' />
        </motion.div>
      )}

      {/* Floating Elements - Subtle */}
      <div className='absolute inset-0 z-0 pointer-events-none'>
        <FloatingElements />
      </div>

      {/* Main Content Container */}
      {song && (
        <div
          className={`relative flex flex-col z-10 w-full h-full ${onClose ? 'flex-1 overflow-y-auto min-h-0' : 'overflow-y-auto'}`}
        >
          {/* Close Button - Mobile only */}
          {onClose && (
            <button
              onClick={onClose}
              className='absolute top-4 right-4 z-50 w-10 h-10 flex items-center justify-center bg-red-500/90 hover:bg-red-500 rounded-lg text-white shadow-lg'
            >
              <X className='w-5 h-5' />
            </button>
          )}

          {/* Left Side - Song Info and Ranking (50% of right panel on desktop, full on mobile) */}
          <div
            className={`${onClose ? 'flex-1 overflow-y-auto min-h-0 w-full' : 'absolute left-0 top-0 bottom-0 w-[50%]'} flex flex-col z-10`}
          >
            {/* Top Header - Song Info */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className={`flex-shrink-0 ${onClose ? 'p-4 sm:p-6 md:p-6' : 'p-6'} space-y-3 sm:space-y-4 bg-slate-900/0 backdrop-blur-sm border-b border-slate-700/0`}
            >
              {/* Song Title and Artist */}
              <div className={`space-y-2 ${onClose ? 'text-center' : ''}`}>
                <h1
                  className={`${onClose ? 'text-2xl sm:text-3xl md:text-3xl lg:text-4xl' : 'text-3xl lg:text-4xl'} font-bold text-white`}
                  style={{ lineHeight: '25px' }}
                >
                  {song.title}
                </h1>
                <p
                  className={`${onClose ? 'text-lg sm:text-xl md:text-xl' : 'text-xl'} text-slate-300 ${onClose ? 'flex items-center justify-center' : 'flex items-center'} gap-2`}
                >
                  {song.artist}
                </p>
              </div>

              {/* Badges */}
              <div
                className={`flex items-center gap-2 flex-wrap ${onClose ? 'justify-center' : ''}`}
              >
                {song.isPremium && (
                  <span className='px-3 py-1 bg-green-500/90 text-white text-sm font-semibold rounded'>
                    RANKED
                  </span>
                )}
                {song.genre && (
                  <span className='px-3 py-1 bg-blue-500/90 text-white text-sm font-semibold rounded'>
                    {song.genre}
                  </span>
                )}
              </div>

              {/* Stats Row - Real Data - Only show when logged in */}
              {isLoggedIn && (
                <div className='flex items-center gap-6 text-sm text-slate-300'>
                  <div className='flex items-center gap-1'>
                    <Play className='w-4 h-4' />
                    <span>{stats?.totalPlays.toLocaleString() || '0'}</span>
                  </div>
                  {song.duration && (
                    <div className='flex items-center gap-1'>
                      <Clock className='w-4 h-4' />
                      <span>
                        {Math.floor(song.duration / 60)}:
                        {String(Math.floor(song.duration % 60)).padStart(
                          2,
                          '0'
                        )}
                      </span>
                    </div>
                  )}
                  {song.bpm && (
                    <div className='flex items-center gap-1'>
                      <Music className='w-4 h-4' />
                      <span>{song.bpm} BPM</span>
                    </div>
                  )}
                </div>
              )}

              {/* Difficulty Bar */}
              {difficultyNumber > 0 && (
                <div
                  className={`h-14 rounded-lg bg-gradient-to-r ${getDifficultyColor(
                    difficultyNumber
                  )} p-1 flex items-center justify-between px-5`}
                >
                  <div className='flex items-center gap-3'>
                    <span className='text-3xl font-bold text-white'>
                      *{difficultyNumber.toFixed(2)}
                    </span>
                    <span className='text-base text-white/90'>
                      {song.genre || 'Music'}
                    </span>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Tabs */}
            <div className='flex-shrink-0 border-b border-slate-700/30 bg-slate-900/50 backdrop-blur-xl'>
              <div className='flex'>
                <button
                  onClick={() => setActiveTab('details')}
                  className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                    activeTab === 'details'
                      ? 'text-green-400 border-b-2 border-green-400'
                      : 'text-slate-400 hover:text-slate-300'
                  }`}
                >
                  Details
                </button>
                <button
                  onClick={() => setActiveTab('ranking')}
                  className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                    activeTab === 'ranking'
                      ? 'text-green-400 border-b-2 border-green-400'
                      : 'text-slate-400 hover:text-slate-300'
                  }`}
                >
                  Ranking
                </button>
              </div>
            </div>

            {/* Content Area - Ranking or Details */}
            <div className='flex-1 min-h-0 overflow-hidden bg-slate-900/40 backdrop-blur-lg flex flex-col'>
              {activeTab === 'ranking' && (
                <div className='flex-1 flex flex-col min-h-0'>
                  {/* Ranking Header */}
                  <div className='flex-shrink-0 p-4 border-b border-slate-700/50 bg-slate-900/50 backdrop-blur-xl'>
                    <h3 className='text-white font-semibold text-sm'>
                      Ranking Global
                    </h3>
                  </div>

                  {/* Cascading Ranking List */}
                  <div
                    className='flex-1 min-h-0 overflow-y-auto p-2'
                    style={{ backdropFilter: 'blur(2px)' }}
                  >
                    {loadingLeaderboard ? (
                      <div className='flex items-center justify-center h-full'>
                        <div className='text-center'>
                          <div className='w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto mb-2' />
                          <p className='text-white/60 text-sm'>
                            Loading ranking...
                          </p>
                        </div>
                      </div>
                    ) : leaderboard.length === 0 ? (
                      <div
                        className='flex items-center justify-center h-full'
                        style={{
                          backdropFilter: 'blur(8px)',
                          boxShadow: '0px 4px 5px 0px rgba(0, 0, 0, 0.05)',
                          border: 'none',
                        }}
                      >
                        <div className='text-center'>
                          <p className='text-white/60 text-sm'>
                            No ranking data available
                          </p>
                        </div>
                      </div>
                    ) : (
                      <CascadingRankingList
                        leaderboard={leaderboard}
                        loading={loadingLeaderboard}
                      />
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'details' && (
                <div className='flex-1 overflow-y-auto p-6 min-h-0'>
                  {loadingStats ? (
                    <div className='flex items-center justify-center h-full'>
                      <div className='text-center'>
                        <div className='w-8 h-8 border-2 border-green-400 border-t-transparent rounded-full animate-spin mx-auto mb-2' />
                        <p className='text-white/60 text-sm'>
                          Loading stats...
                        </p>
                      </div>
                    </div>
                  ) : !stats ? (
                    <div className='flex items-center justify-center h-full'>
                      <div className='text-center'>
                        <p className='text-white/60 text-sm'>
                          No statistics available
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className='space-y-4'>
                      <div>
                        <h3 className='text-lg font-semibold text-white mb-3'>
                          Estatísticas
                        </h3>
                        <div className='grid grid-cols-2 gap-3'>
                          <div className='p-3 bg-slate-900/60 backdrop-blur-xl rounded-lg border border-blue-500/30 shadow-lg'>
                            <div className='flex items-center gap-2 mb-1'>
                              <Play className='w-4 h-4 text-blue-400' />
                              <span className='text-slate-300 text-sm'>
                                Total de Jogadas
                              </span>
                            </div>
                            <span className='text-white font-bold text-lg'>
                              {stats?.totalPlays.toLocaleString() || '0'}
                            </span>
                          </div>
                          <div className='p-3 bg-slate-900/60 backdrop-blur-xl rounded-lg border border-blue-500/30 shadow-lg'>
                            <div className='flex items-center gap-2 mb-1'>
                              <Users className='w-4 h-4 text-green-400' />
                              <span className='text-slate-300 text-sm'>
                                Jogadores
                              </span>
                            </div>
                            <span className='text-white font-bold text-lg'>
                              {stats?.totalPlayers.toLocaleString() || '0'}
                            </span>
                          </div>
                          <div className='p-3 bg-slate-900/60 backdrop-blur-xl rounded-lg border border-blue-500/30 shadow-lg'>
                            <div className='flex items-center gap-2 mb-1'>
                              <Music className='w-4 h-4 text-purple-400' />
                              <span className='text-slate-300 text-sm'>
                                Número de Notas
                              </span>
                            </div>
                            <span className='text-white font-bold text-lg'>
                              {stats?.noteCount.toLocaleString() || '0'}
                            </span>
                          </div>
                          <div className='p-3 bg-slate-900/60 backdrop-blur-xl rounded-lg border border-yellow-500/30 shadow-lg'>
                            <div className='flex items-center gap-2 mb-1'>
                              <Trophy className='w-4 h-4 text-yellow-400' />
                              <span className='text-slate-300 text-sm'>
                                Melhor Pontuação
                              </span>
                            </div>
                            <span className='text-yellow-400 font-bold text-lg'>
                              {stats?.topScore.toLocaleString() || '0'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Navigation - Removed, moved to bottom right */}
          </div>

          {/* Right Side - Statistics Panel - Desktop only */}
          {!onClose && stats && (
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className='absolute right-8 top-[35%] w-72 z-20'
            >
              <div className='bg-slate-900/70 backdrop-blur-xl rounded-xl p-5 border border-blue-500/30 shadow-lg'>
                <h3 className='text-white text-lg font-bold mb-4 flex items-center gap-2'>
                  <BarChart3 className='w-5 h-5 text-blue-400' />
                  Estatísticas
                </h3>

                <div className='space-y-3'>
                  <div className='flex items-center justify-between p-2.5 bg-slate-900/60 backdrop-blur-xl rounded-lg border border-blue-500/30 shadow-lg'>
                    <div className='flex items-center gap-2'>
                      <Play className='w-4 h-4 text-blue-400' />
                      <span className='text-slate-300 text-sm'>Jogadas</span>
                    </div>
                    <span className='text-white font-bold'>
                      {stats.totalPlays.toLocaleString()}
                    </span>
                  </div>

                  <div className='flex items-center justify-between p-2.5 bg-slate-900/60 backdrop-blur-xl rounded-lg border border-blue-500/30 shadow-lg'>
                    <div className='flex items-center gap-2'>
                      <Users className='w-4 h-4 text-green-400' />
                      <span className='text-slate-300 text-sm'>Jogadores</span>
                    </div>
                    <span className='text-white font-bold'>
                      {stats.totalPlayers.toLocaleString()}
                    </span>
                  </div>

                  <div className='flex items-center justify-between p-2.5 bg-slate-900/60 backdrop-blur-xl rounded-lg border border-blue-500/30 shadow-lg'>
                    <div className='flex items-center gap-2'>
                      <Music className='w-4 h-4 text-purple-400' />
                      <span className='text-slate-300 text-sm'>Notas</span>
                    </div>
                    <span className='text-white font-bold'>
                      {stats.noteCount.toLocaleString()}
                    </span>
                  </div>

                  <div className='flex items-center justify-between p-2.5 bg-slate-900/60 backdrop-blur-xl rounded-lg border border-yellow-500/30 shadow-lg'>
                    <div className='flex items-center gap-2'>
                      <Trophy className='w-4 h-4 text-yellow-400' />
                      <span className='text-slate-300 text-sm'>Top Score</span>
                    </div>
                    <span className='text-yellow-400 font-bold'>
                      {stats.topScore.toLocaleString()}
                    </span>
                  </div>

                  <div className='flex items-center justify-between p-2.5 bg-slate-900/60 backdrop-blur-xl rounded-lg border border-blue-500/30 shadow-lg'>
                    <div className='flex items-center gap-2'>
                      <Target className='w-4 h-4 text-blue-400' />
                      <span className='text-slate-300 text-sm'>Média</span>
                    </div>
                    <span className='text-white font-bold'>
                      {stats.averageScore.toLocaleString()}
                    </span>
                  </div>

                  {stats.userRank && (
                    <>
                      <div className='flex items-center justify-between p-2.5 bg-slate-900/60 backdrop-blur-xl rounded-lg border border-yellow-500/30 shadow-lg'>
                        <div className='flex items-center gap-2'>
                          <Trophy className='w-4 h-4 text-yellow-400' />
                          <span className='text-slate-200 text-sm'>
                            Seu Ranking
                          </span>
                        </div>
                        <span className='text-yellow-400 font-bold'>
                          #{stats.userRank}
                        </span>
                      </div>
                      {stats.userBestScore && (
                        <div className='flex items-center justify-between p-2.5 bg-slate-900/60 backdrop-blur-xl rounded-lg border border-yellow-500/30 shadow-lg'>
                          <div className='flex items-center gap-2'>
                            <Target className='w-4 h-4 text-yellow-400' />
                            <span className='text-slate-200 text-sm'>
                              Sua Melhor
                            </span>
                          </div>
                          <span className='text-yellow-400 font-bold'>
                            {stats.userBestScore.toLocaleString()}
                          </span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!song && (
        <div className='absolute inset-0 flex items-center justify-center'>
          <div className='text-center'>
            <p className='text-white/60 text-xl mb-2'>Selecione uma música</p>
            <p className='text-white/40 text-sm'>
              Escolha uma música da lista para ver os detalhes
            </p>
          </div>
        </div>
      )}

      {/* Bottom Right - Play and Difficulty Controls */}
      {song && !onClose && (
        <motion.div
          initial={{ opacity: 0, x: 50, y: 50 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ delay: 0.7 }}
          className='fixed bottom-8 right-8 z-50 flex flex-col gap-3'
        >
          {/* Difficulty Selector */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className='bg-slate-900/80 backdrop-blur-2xl rounded-xl p-2 border-2 border-blue-500/40 shadow-xl'
          >
            <div className='flex items-center gap-2'>
              {(['easy', 'medium', 'hard'] as Difficulty[]).map(diff => (
                <motion.button
                  key={diff}
                  onClick={() => setSelectedDifficulty(diff)}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    selectedDifficulty === diff
                      ? diff === 'easy'
                        ? 'bg-green-500/90 text-white shadow-md shadow-green-500/50'
                        : diff === 'medium'
                          ? 'bg-yellow-500/90 text-white shadow-md shadow-yellow-500/50'
                          : 'bg-red-500/90 text-white shadow-md shadow-red-500/50'
                      : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                  }`}
                >
                  {diff.toUpperCase()}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Play Game Button */}
          <motion.button
            onClick={() => handleStartGameWithValidation(selectedDifficulty)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            disabled={!canAccessSong(song) || !isLoggedIn}
            className={`px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl text-base font-bold shadow-2xl shadow-green-500/50 hover:shadow-green-500/70 transition-all flex items-center justify-center gap-3 ${
              !canAccessSong(song) || !isLoggedIn
                ? 'opacity-50 cursor-not-allowed'
                : ''
            }`}
          >
            <Play className='w-5 h-5' />
            Jogar
          </motion.button>
        </motion.div>
      )}

      {/* Mobile: Inline Play and Difficulty Controls */}
      {song && onClose && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className='flex-shrink-0 p-4 bg-slate-900/95 backdrop-blur-2xl border-t border-slate-700/30 flex flex-col gap-3 z-20'
        >
          {/* Difficulty Selector */}
          <div className='bg-slate-800/50 rounded-lg p-2 border border-blue-500/40'>
            <div className='flex items-center justify-center gap-2'>
              {(['easy', 'medium', 'hard'] as Difficulty[]).map(diff => (
                <motion.button
                  key={diff}
                  onClick={() => setSelectedDifficulty(diff)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`flex-1 px-3 py-2 rounded-md text-xs font-bold transition-all ${
                    selectedDifficulty === diff
                      ? diff === 'easy'
                        ? 'bg-green-500/90 text-white shadow-md shadow-green-500/50'
                        : diff === 'medium'
                          ? 'bg-yellow-500/90 text-white shadow-md shadow-yellow-500/50'
                          : 'bg-red-500/90 text-white shadow-md shadow-red-500/50'
                      : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                  }`}
                >
                  {diff.toUpperCase()}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Play Game Button */}
          <motion.button
            onClick={() => {
              handleStartGameWithValidation(selectedDifficulty);
              if (onClose && canAccessSong(song) && isLoggedIn) {
                onClose();
              }
            }}
            whileHover={
              canAccessSong(song) && isLoggedIn ? { scale: 1.02 } : {}
            }
            whileTap={canAccessSong(song) && isLoggedIn ? { scale: 0.98 } : {}}
            disabled={!canAccessSong(song) || !isLoggedIn}
            className={`w-full px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl text-base font-bold shadow-2xl shadow-green-500/50 hover:shadow-green-500/70 transition-all flex items-center justify-center gap-3 ${
              !canAccessSong(song) || !isLoggedIn
                ? 'opacity-50 cursor-not-allowed'
                : ''
            }`}
          >
            <Play className='w-5 h-5' />
            Jogar
          </motion.button>
        </motion.div>
      )}
    </div>
  );
}

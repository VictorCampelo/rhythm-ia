'use client';

import { AnimatedBackground } from '@/components/layout/AnimatedBackground';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  GameResult,
  Music as MusicType,
  Season,
} from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';
import {
  ArrowRight,
  Award,
  Calendar,
  Crown,
  Flame,
  Lock,
  Music,
  Play,
  Sparkles,
  Star,
  Target,
  Trophy,
  Users,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface SeasonData extends Season {
  musics: MusicType[];
  userStats?: {
    completedSongs: number;
    totalSongs: number;
    progress: number;
    totalScore: number;
    avgAccuracy: number;
    totalPlays: number;
    results: GameResult[];
  };
}

interface SeasonSong {
  music: MusicType;
  isCompleted: boolean;
  bestScore?: number;
  bestAccuracy?: number;
  bestResult?: GameResult;
}

export default function SeasonPage() {
  const { t } = useIntl();
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [seasonData, setSeasonData] = useState<SeasonData | null>(null);
  const [loading, setLoading] = useState(true);
  const [seasonSongs, setSeasonSongs] = useState<SeasonSong[]>([]);

  const seasonId = params.seasonId as string;
  const isLoggedIn = !!session?.user;

  useEffect(() => {
    const fetchSeasonData = async () => {
      try {
        const response = await fetch(`/api/seasons/${seasonId}/stats`);
        if (response.ok) {
          const data = await response.json();
          console.log('Season data:', data);

          // Garantir que a season tenha todas as propriedades necessárias
          const seasonWithDefaults = {
            ...data,
            rewards: data.rewards || [],
            musics: data.musics || [],
            userStats: data.userStats || null,
          };

          setSeasonData(seasonWithDefaults);

          // Processar músicas da season com estatísticas do usuário
          const processedSongs = (seasonWithDefaults.musics || []).map(
            (music: MusicType) => {
              const userResults =
                seasonWithDefaults.userStats?.results.filter(
                  (result: GameResult) => result.songId === music.songId
                ) || [];

              const bestResult =
                userResults.length > 0
                  ? userResults.reduce(
                      (best: GameResult, current: GameResult) =>
                        current.score > best.score ? current : best
                    )
                  : null;

              return {
                music,
                isCompleted: userResults.length > 0,
                bestScore: bestResult?.score,
                bestAccuracy: bestResult?.accuracy,
                bestResult,
              };
            }
          );

          setSeasonSongs(processedSongs);
        } else {
          console.error('Erro ao buscar dados da temporada');
        }
      } catch (error) {
        console.error('Erro ao buscar dados da temporada:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSeasonData();
  }, [seasonId]);

  const startSong = (seasonSong: SeasonSong) => {
    if (!isLoggedIn) {
      alert('Faça login para jogar músicas da temporada!');
      return;
    }

    const { music } = seasonSong;
    const params = new URLSearchParams({
      songId: music.songId,
      title: music.title,
      artist: music.artist,
      musicUrl: music.musicUrl,
      imageUrl: music.imageUrl,
      jsonUrl: music.jsonUrl,
      difficulty: 'medium',
      seasonId: seasonId,
    });

    router.push(`/game?${params.toString()}`);
  };

  const canPlaySong = () => {
    if (!isLoggedIn) return false;
    return true; // Por enquanto, todas as músicas estão disponíveis
  };

  if (loading) {
    return (
      <div className='bg-gradient-to-br from-slate-900 to-gray-900 text-white p-2 sm:p-4 md:p-6 lg:p-8'>
        <div className='max-w-7xl mx-auto'>
          <div className='animate-pulse'>
            <div className='h-8 sm:h-10 md:h-12 bg-gray-700 rounded-lg mb-4 sm:mb-6'></div>
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6'>
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className='h-32 sm:h-40 md:h-48 bg-gray-700 rounded-lg'
                ></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!seasonData) {
    return (
      <div className='flex items-center justify-center p-4 sm:p-6 md:p-8 min-h-screen'>
        <div className='text-center max-w-md mx-auto'>
          <h1 className='text-2xl sm:text-3xl md:text-3xl font-bold text-red-400 mb-4'>
            {t('seasons.seasonNotFound', 'seasons')}
          </h1>
          <p className='text-sm sm:text-base text-gray-400 mb-6 sm:mb-8'>
            {t('seasons.seasonNotFoundDesc', 'seasons')}
          </p>
          <Button
            onClick={() => router.push('/songs')}
            className='w-full sm:w-auto'
          >
            {t('seasons.viewOtherSeasons', 'seasons')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-900 to-gray-900 text-white relative overflow-hidden'>
      <AnimatedBackground />
      <div className='relative z-10 p-2 sm:p-4 md:p-6 lg:p-8'>
        <div className='max-w-7xl mx-auto'>
          <header className='text-center mb-6 sm:mb-8 md:mb-12 rounded-xl bg-slate-900/50 p-4 sm:p-6 md:p-8 border border-slate-800 shadow-2xl shadow-purple-500/10 backdrop-blur-sm'>
            <div className='flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 mb-3 sm:mb-4'>
              <div className='text-2xl sm:text-3xl md:text-3xl animate-bounce'>
                🎸
              </div>
              <Crown
                className={`w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 ${
                  seasonData.isActive
                    ? 'text-yellow-400 animate-pulse'
                    : 'text-gray-500'
                }`}
              />
              <h1 className='text-2xl sm:text-3xl md:text-3xl lg:text-5xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent text-center'>
                {seasonData.name}
              </h1>
            </div>
            <p className='text-sm sm:text-base md:text-lg text-gray-400 mb-4 sm:mb-6 max-w-3xl mx-auto px-2'>
              {seasonData.theme}
            </p>
            <div className='flex flex-col sm:flex-row flex-wrap items-center justify-center gap-x-4 sm:gap-x-6 gap-y-2 text-xs sm:text-sm text-gray-400'>
              <div className='flex items-center gap-1 sm:gap-2'>
                <Target className='w-3 h-3 sm:w-4 sm:h-4 animate-pulse' />
                <span>
                  {t('seasons.theme', 'seasons')}: {seasonData.theme || 'N/A'}
                </span>
              </div>
              <div className='flex items-center gap-1 sm:gap-2'>
                <Calendar className='w-3 h-3 sm:w-4 sm:h-4' />
                <span className='hidden sm:inline'>
                  {seasonData.startDate
                    ? new Date(seasonData.startDate).toLocaleDateString()
                    : 'N/A'}{' '}
                  -{' '}
                  {seasonData.endDate
                    ? new Date(seasonData.endDate).toLocaleDateString()
                    : 'N/A'}
                </span>
                <span className='sm:hidden'>
                  {t('seasons.seasonPeriod', 'seasons')}
                </span>
              </div>
              <div className='flex items-center gap-1 sm:gap-2'>
                <Trophy className='w-3 h-3 sm:w-4 sm:h-4' />
                <span>
                  {seasonData.userStats?.completedSongs || 0}/
                  {seasonData.totalSongs || 0}{' '}
                  {t('seasons.completed', 'seasons')}
                </span>
              </div>
            </div>
          </header>

          {!isLoggedIn && (
            <Card className='mb-6 sm:mb-8 p-3 sm:p-4 md:p-6 bg-gradient-to-r from-yellow-900/20 to-orange-900/20 border-yellow-500/50 backdrop-blur-sm'>
              <CardContent className='flex flex-col sm:flex-row items-center gap-3 sm:gap-4 p-0'>
                <Lock className='w-6 h-6 sm:w-8 sm:h-8 text-yellow-400 animate-pulse flex-shrink-0' />
                <div className='flex-1 text-center sm:text-left'>
                  <h3 className='text-base sm:text-lg font-bold text-yellow-300 mb-1'>
                    {t('seasons.loginRequired', 'seasons')}
                  </h3>
                  <p className='text-gray-400 text-xs sm:text-sm'>
                    {t('seasons.loginRequiredDesc', 'seasons')}
                  </p>
                </div>
                <Button
                  onClick={() => router.push('/auth/signin')}
                  className='bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 w-full sm:w-auto'
                  size='sm'
                >
                  {t('seasons.login', 'seasons')}
                </Button>
              </CardContent>
            </Card>
          )}

          <div className='grid grid-cols-1 xl:grid-cols-3 gap-6 sm:gap-8 items-start'>
            <div className='xl:col-span-2 order-2 xl:order-1'>
              <div className='relative w-full'>
                <div className='hidden sm:block absolute left-6 md:left-8 top-0 h-full w-1 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full animate-pulse' />

                <div className='space-y-4 sm:space-y-6 md:space-y-8'>
                  {seasonSongs.length > 0 ? (
                    seasonSongs.map((seasonSong, index) => {
                      const { music } = seasonSong;
                      const isPlayable = canPlaySong();
                      return (
                        <div
                          key={music.songId}
                          className='relative flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 md:gap-6 group'
                        >
                          <div
                            className={`z-10 flex h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 flex-shrink-0 items-center justify-center rounded-full border-4 transition-all duration-300 self-center sm:self-auto ${
                              seasonSong.isCompleted
                                ? 'border-green-500 bg-green-900/50 shadow-lg shadow-green-500/20'
                                : isPlayable
                                  ? 'border-purple-500 bg-purple-900/50 group-hover:scale-110 shadow-lg shadow-purple-500/20'
                                  : 'border-gray-600 bg-gray-800/50'
                            }`}
                          >
                            {seasonSong.isCompleted ? (
                              <Trophy className='h-5 w-5 sm:h-6 sm:w-6 md:h-7 md:w-7 text-yellow-400 animate-bounce' />
                            ) : isPlayable ? (
                              <Play className='h-5 w-5 sm:h-6 sm:w-6 md:h-7 md:w-7 text-white group-hover:scale-110' />
                            ) : (
                              <Lock className='h-5 w-5 sm:h-6 sm:w-6 md:h-7 md:w-7 text-gray-400' />
                            )}
                          </div>
                          <Card
                            className={`w-full transition-all duration-300 backdrop-blur-sm ${
                              seasonSong.isCompleted
                                ? 'border-green-800/80 bg-slate-900/50 shadow-lg shadow-green-500/10'
                                : isPlayable
                                  ? 'border-purple-800/80 bg-slate-900/50 group-hover:border-purple-600 group-hover:shadow-lg group-hover:shadow-purple-500/20'
                                  : 'border-gray-800 bg-slate-900/30 opacity-60'
                            }`}
                          >
                            <CardContent className='p-3 sm:p-4 md:p-6'>
                              <div className='flex flex-col lg:flex-row items-start justify-between gap-3 lg:gap-4'>
                                <div className='flex-1 space-y-2 sm:space-y-3 w-full'>
                                  <div>
                                    <h3 className='font-bold text-white text-base sm:text-lg group-hover:text-purple-300 transition-colors'>
                                      {music.title}
                                    </h3>
                                    <p className='text-xs sm:text-sm text-gray-400'>
                                      {music.artist}
                                    </p>
                                    <p className='text-xs text-gray-500 mt-1 line-clamp-2'>
                                      {music.genre}
                                    </p>
                                  </div>

                                  <div className='space-y-2'>
                                    <div className='flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-400'>
                                      <div className='flex items-center gap-1 sm:gap-1.5'>
                                        <Star className='h-3 w-3 sm:h-4 sm:w-4 text-yellow-400' />
                                        <span>
                                          {t('seasons.difficulty', 'seasons')}{' '}
                                          {music.difficulty}
                                        </span>
                                      </div>
                                      <div className='flex items-center gap-1 sm:gap-1.5'>
                                        <Flame className='h-3 w-3 sm:h-4 sm:w-4 text-orange-400' />
                                        <span>#{index + 1}</span>
                                      </div>
                                    </div>

                                    {seasonSong.isCompleted &&
                                      seasonSong.bestScore && (
                                        <div className='flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-300'>
                                          <div className='flex items-center gap-1'>
                                            <Trophy className='h-3 w-3 text-yellow-400' />
                                            <span>
                                              {t('seasons.best', 'seasons')}:{' '}
                                              {seasonSong.bestScore.toLocaleString()}
                                            </span>
                                          </div>
                                          <div className='flex items-center gap-1'>
                                            <Target className='h-3 w-3 text-green-400' />
                                            <span>
                                              {seasonSong.bestAccuracy?.toFixed(
                                                1
                                              )}
                                              %
                                            </span>
                                          </div>
                                        </div>
                                      )}

                                    <div className='flex flex-wrap gap-1 sm:gap-2'>
                                      <Badge
                                        variant='outline'
                                        className='border-purple-500/30 bg-purple-950/50 text-purple-300 text-xs'
                                      >
                                        <Award className='mr-1 h-2 w-2 sm:h-3 sm:w-3' />
                                        <span className='truncate'>
                                          Temporada {seasonData.name}
                                        </span>
                                      </Badge>
                                    </div>
                                  </div>
                                </div>

                                <Button
                                  size={window.innerWidth < 640 ? 'sm' : 'lg'}
                                  className={`w-full lg:w-auto lg:ml-4 transition-all duration-300 ${
                                    seasonSong.isCompleted
                                      ? 'bg-green-600 hover:bg-green-500 hover:scale-105'
                                      : isPlayable
                                        ? 'bg-purple-600 hover:bg-purple-500 hover:scale-105'
                                        : 'bg-gray-700'
                                  }`}
                                  disabled={!isPlayable}
                                  onClick={() => startSong(seasonSong)}
                                >
                                  <span className='hidden sm:inline'>
                                    {seasonSong.isCompleted
                                      ? t('seasons.playAgain', 'seasons')
                                      : t('seasons.play', 'seasons')}
                                  </span>
                                  <span className='sm:hidden'>
                                    {seasonSong.isCompleted
                                      ? t('seasons.repeat', 'seasons')
                                      : t('seasons.play', 'seasons')}
                                  </span>
                                  <ArrowRight className='ml-1 sm:ml-2 h-3 w-3 sm:h-4 sm:w-4' />
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        </div>
                      );
                    })
                  ) : (
                    <div className='text-center py-12'>
                      <Music className='w-16 h-16 text-gray-500 mx-auto mb-4' />
                      <h3 className='text-lg font-semibold text-gray-400 mb-2'>
                        {t('seasons.noSongsFound', 'seasons')}
                      </h3>
                      <p className='text-sm text-gray-500'>
                        {t('seasons.noSongsDesc', 'seasons')}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className='xl:col-span-1 order-1 xl:order-2 space-y-4 sm:space-y-6 xl:sticky xl:top-8'>
              <Card className='bg-slate-900/50 border-slate-800 backdrop-blur-sm'>
                <CardHeader className='pb-3 sm:pb-4'>
                  <CardTitle className='flex items-center gap-2 text-sm sm:text-base'>
                    <Award className='text-yellow-400 animate-pulse w-4 h-4 sm:w-5 sm:h-5' />
                    {t('seasons.seasonRewards', 'seasons')}
                  </CardTitle>
                </CardHeader>
                <CardContent className='space-y-2 sm:space-y-3'>
                  {seasonData.rewards?.map((reward: string, index: number) => (
                    <div
                      key={index}
                      className='flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-slate-700/50 rounded-lg hover:bg-slate-600/50 transition-colors'
                    >
                      <div className='w-6 h-6 sm:w-8 sm:h-8 bg-yellow-500/20 rounded-lg flex items-center justify-center flex-shrink-0'>
                        <Trophy className='w-3 h-3 sm:w-4 sm:h-4 text-yellow-400' />
                      </div>
                      <span className='text-xs sm:text-sm font-medium text-white truncate'>
                        {reward}
                      </span>
                    </div>
                  )) || (
                    <div className='text-center text-gray-400 text-xs sm:text-sm py-4'>
                      {t('seasons.noRewards', 'seasons')}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className='bg-slate-900/50 border-slate-800 backdrop-blur-sm'>
                <CardHeader className='pb-3 sm:pb-4'>
                  <CardTitle className='flex items-center gap-2 text-sm sm:text-base'>
                    <Users className='text-blue-400 w-4 h-4 sm:w-5 sm:h-5' />
                    {t('seasons.seasonStats', 'seasons')}
                  </CardTitle>
                </CardHeader>
                <CardContent className='space-y-2 sm:space-y-3'>
                  <div className='flex justify-between'>
                    <span className='text-xs sm:text-sm text-gray-400'>
                      {t('seasons.completedSongs', 'seasons')}
                    </span>
                    <span className='text-xs sm:text-sm font-medium'>
                      {seasonData.userStats?.completedSongs || 0}/
                      {seasonData.totalSongs}
                    </span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-xs sm:text-sm text-gray-400'>
                      {t('seasons.progress', 'seasons')}
                    </span>
                    <span className='text-xs sm:text-sm font-medium'>
                      {seasonData.userStats?.progress || 0}%
                    </span>
                  </div>
                  <Progress
                    value={seasonData.userStats?.progress || 0}
                    className='h-2 w-full bg-slate-800'
                  />
                  {seasonData.userStats && (
                    <>
                      <div className='flex justify-between'>
                        <span className='text-xs sm:text-sm text-gray-400'>
                          {t('seasons.totalPlays', 'seasons')}
                        </span>
                        <span className='text-xs sm:text-sm font-medium'>
                          {seasonData.userStats.totalPlays}
                        </span>
                      </div>
                      <div className='flex justify-between'>
                        <span className='text-xs sm:text-sm text-gray-400'>
                          {t('seasons.totalScore', 'seasons')}
                        </span>
                        <span className='text-xs sm:text-sm font-medium'>
                          {seasonData.userStats.totalScore?.toLocaleString() ||
                            0}
                        </span>
                      </div>
                      <div className='flex justify-between'>
                        <span className='text-xs sm:text-sm text-gray-400'>
                          {t('seasons.avgAccuracy', 'seasons')}
                        </span>
                        <span className='text-xs sm:text-sm text-gray-400'>
                          {seasonData.userStats.avgAccuracy?.toFixed(1) || 0}%
                        </span>
                      </div>
                    </>
                  )}
                  <div className='flex justify-between'>
                    <span className='text-xs sm:text-sm text-gray-400'>
                      {t('seasons.status', 'seasons')}
                    </span>
                    <Badge
                      variant={seasonData.isActive ? 'default' : 'secondary'}
                      className='text-xs'
                    >
                      {seasonData.isActive
                        ? t('seasons.active', 'seasons')
                        : t('seasons.comingSoon', 'seasons')}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className='bg-slate-900/50 border-slate-800 backdrop-blur-sm'>
                <CardHeader className='pb-3 sm:pb-4'>
                  <CardTitle className='flex items-center gap-2 text-sm sm:text-base'>
                    <Sparkles className='text-purple-400 w-4 h-4 sm:w-5 sm:h-5' />
                    {t('seasons.nextSteps', 'seasons')}
                  </CardTitle>
                </CardHeader>
                <CardContent className='space-y-2'>
                  <p className='text-xs sm:text-sm text-gray-400'>
                    {t('seasons.nextStepsDesc', 'seasons')}
                  </p>
                  <Button
                    variant='outline'
                    className='w-full mt-3'
                    onClick={() => router.push('/songs')}
                    size='sm'
                  >
                    {t('seasons.viewOtherSeasons', 'seasons')}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

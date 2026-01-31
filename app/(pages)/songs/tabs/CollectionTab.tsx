'use client';

import { LoginButton } from '@/components/auth/LoginButton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { useUserData } from '@/contexts/UserDataContext';
import { Music as MusicType } from '@/lib/types/collections';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { useIntl } from '@/providers/IntlProvider';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Edit,
  Globe,
  Loader2,
  Lock,
  Music,
  Pause,
  Play,
  Send,
  Star,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SearchFilter } from '../../../components/ui/search-filter';
import { PublicationRequestForm } from '../components/PublicationRequestForm';
import { MusicCard } from './shared/MusicCard';
import { TabEmptyState } from './shared/TabEmptyState';
import { TabFilterHeader } from './shared/TabFilterHeader';
import { TabLayout } from './shared/TabLayout';
import { TabLoadingGrid } from './shared/TabLoadingGrid';
import { containerVariants } from './shared/tab-motion-variants';

// Helper to convert R2 URLs to proxy URLs for CORS
const getProxyUrl = (url: string): string => {
  if (url && url.includes('data.rhyffy.com')) {
    return `/api/r2-proxy?url=${encodeURIComponent(url)}&format=audio`;
  }
  return url;
};

interface SavedMusic {
  songId: string;
  title: string;
  artist: string;
  genre: string;
  difficulty: number;
  imageUrl: string;
  musicUrl: string;
  jsonUrl: string;
  isPublic: boolean;
  status: 'draft' | 'published';
  version: number;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
  rarity: string;
  pointPrice: number;
}

interface CollectionTabProps {
  onStartPreloaded: (music: MusicType, difficulty: Difficulty) => void;
}

const ITEMS_PER_PAGE = 12;

const POINT_VALUES = {
  common: 10,
  uncommon: 20,
  rare: 50,
  epic: 100,
  legendary: 200,
};

export function CollectionTab({ onStartPreloaded }: CollectionTabProps) {
  const { data: session } = useSession();
  const { hasActiveSubscription } = useUserData();
  const { t } = useIntl();
  const [musics, setMusics] = useState<SavedMusic[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [genresFromApi, setGenresFromApi] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const loadMoreSentinelRef = useRef<HTMLDivElement>(null);
  const [playingMusicId, setPlayingMusicId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedMusic, setSelectedMusic] = useState<SavedMusic | null>(null);
  const [isPublicationFormOpen, setIsPublicationFormOpen] = useState(false);
  const [selectedMusicForPublication, setSelectedMusicForPublication] =
    useState<SavedMusic | null>(null);
  const [isRemoving, setIsRemoving] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedDialogDifficulty, setSelectedDialogDifficulty] =
    useState<Difficulty>('medium');
  const [hoveredMusic, setHoveredMusic] = useState<SavedMusic | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearchQuery(searchQuery), 400);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const shouldReduceMotion = useReducedMotion();

  const fetchCollection = useCallback(
    async (overridePage?: number, append = false) => {
      if (append) setIsLoadingMore(true);
      else setIsLoading(true);
      try {
        const page = overridePage ?? currentPage;
        const params = new URLSearchParams();
        params.set('page', String(page));
        params.set('limit', String(ITEMS_PER_PAGE));
        if (debouncedSearchQuery) params.set('search', debouncedSearchQuery);
        if (genreFilter !== 'all') params.set('genre', genreFilter);
        if (statusFilter !== 'all') params.set('status', statusFilter);

        const response = await fetch(
          `/api/users/me/collection?${params.toString()}`,
          { credentials: 'include' }
        );

        if (response.status === 401) return;
        if (response.status === 403) return;

        const data = await response.json();

        if (data.success) {
          const newMusics = data.data?.musics || [];
          if (append) {
            setMusics(prev => [...prev, ...newMusics]);
            setCurrentPage(p => p + 1);
          } else {
            setMusics(newMusics);
            setTotal(data.data?.total ?? 0);
            setTotalPages(data.data?.totalPages ?? 0);
            setGenresFromApi(data.data?.genres || []);
          }
        }
      } catch (error) {
        console.error('Failed to fetch collection:', error);
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [currentPage, debouncedSearchQuery, genreFilter, statusFilter]
  );

  const loadMore = useCallback(() => {
    if (currentPage >= totalPages || isLoading || isLoadingMore) return;
    fetchCollection(currentPage + 1, true);
  }, [currentPage, totalPages, isLoading, isLoadingMore, fetchCollection]);

  useEffect(() => {
    const sentinel = loadMoreSentinelRef.current;
    if (!sentinel || currentPage >= totalPages || isLoading || isLoadingMore)
      return;
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) loadMore();
      },
      { rootMargin: '200px', threshold: 0.1 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [currentPage, totalPages, isLoading, isLoadingMore, loadMore]);

  useEffect(() => {
    if (session?.user && hasActiveSubscription) {
      fetchCollection(1);
    }
  }, [
    session,
    hasActiveSubscription,
    debouncedSearchQuery,
    genreFilter,
    statusFilter,
    fetchCollection,
  ]);

  if (!session?.user) {
    return (
      <div className='flex flex-col items-center justify-center h-full'>
        <p className='text-lg text-white mb-4'>
          {t('collection.loginRequired', 'songs')}
        </p>
        <LoginButton />
      </div>
    );
  }

  if (!hasActiveSubscription) {
    return (
      <div className='flex flex-col items-center justify-center h-full'>
        <p className='text-lg text-white mb-4'>
          {t('collection.subscriptionRequired', 'songs')}
        </p>
        <Link href='/premium'>
          <Button>{t('collection.upgrade', 'songs')}</Button>
        </Link>
      </div>
    );
  }

  const toggleAudioPreview = (music: SavedMusic) => {
    if (playingMusicId === music.songId) {
      audioRef.current?.pause();
      setPlayingMusicId(null);
    } else if (audioRef.current) {
      // Use proxy for R2 URLs to avoid CORS issues
      audioRef.current.src = getProxyUrl(music.musicUrl);
      audioRef.current.play();
      setPlayingMusicId(music.songId);
    }
  };

  const handleMusicClick = (music: SavedMusic) => {
    setSelectedMusic(music);
    setIsDialogOpen(true);
    setSelectedDialogDifficulty('medium');
  };

  const handleRequestPublication = (music: SavedMusic) => {
    setSelectedMusicForPublication(music);
    setIsPublicationFormOpen(true);
  };

  const handleRemoveFromCollection = async (musicId: string) => {
    setIsRemoving(musicId);
    try {
      const response = await fetch(
        '/api/community-gallery/remove-from-collection',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ musicId }),
        }
      );

      if (!response.ok) {
        return await response.json();
      }

      const wasLastOnPage = musics.length === 1;
      const pageToFetch = wasLastOnPage
        ? Math.max(1, currentPage - 1)
        : currentPage;
      if (wasLastOnPage) setCurrentPage(pageToFetch);
      await fetchCollection(pageToFetch);
    } catch (err) {
      console.error('Remove from collection error:', err);
    } finally {
      setIsRemoving(null);
    }
  };

  const handlePublicationSuccess = () => {
    // Optionally refresh the collection or show a success message
    setIsPublicationFormOpen(false);
    setSelectedMusicForPublication(null);
  };

  if (total === 0 && !isLoading) {
    return (
      <div className='relative h-full flex flex-col'>
        <div className='absolute inset-0 bg-slate-900/85 -z-20' />
        <div className='relative z-10 flex flex-col h-full'>
          <TabEmptyState
            icon={Music}
            title={t('tabs.collection.empty', 'songs')}
            description={t('tabs.collection.emptyDescription', 'songs')}
            action={{
              label: t('tabs.collection.createFirst', 'songs'),
              href: '/studio',
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className='relative h-full flex flex-col'>
      <TabLayout
        showBackground
        header={
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0.1 : 0.4,
              ease: 'easeOut',
            }}
          >
            <TabFilterHeader
              title={
                <>
                  {t('tabs.collection.title', 'songs')} ({total})
                </>
              }
            >
              <SearchFilter
                searchTerm={searchQuery}
                setSearchTerm={setSearchQuery}
                filters={[
                  {
                    name: 'genre',
                    value: genreFilter,
                    options: [
                      {
                        value: 'all',
                        label: t('tabs.collection.allGenres', 'songs'),
                      },
                      ...genresFromApi.map(genre => ({
                        value: genre,
                        label: genre,
                      })),
                    ],
                    onChange: value => {
                      setGenreFilter(value);
                      setCurrentPage(1);
                    },
                  },
                  {
                    name: 'status',
                    value: statusFilter,
                    options: [
                      {
                        value: 'all',
                        label: t('tabs.collection.allStatus', 'songs'),
                      },
                      {
                        value: 'draft',
                        label: t('tabs.collection.draft', 'songs'),
                      },
                      {
                        value: 'published',
                        label: t('tabs.collection.published', 'songs'),
                      },
                    ],
                    onChange: value => {
                      setStatusFilter(value);
                      setCurrentPage(1);
                    },
                  },
                ]}
                clearFilters={() => {
                  setGenreFilter('all');
                  setStatusFilter('all');
                  setCurrentPage(1);
                }}
                hasActiveFilters={
                  genreFilter !== 'all' || statusFilter !== 'all'
                }
                filteredCount={total}
              />
            </TabFilterHeader>
          </motion.div>
        }
      >
        <motion.div
          variants={containerVariants(!!shouldReduceMotion)}
          initial='hidden'
          animate='show'
          className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 pb-10 pt-10'
        >
          {isLoading ? (
            <TabLoadingGrid
              count={6}
              shouldReduceMotion={!!shouldReduceMotion}
            />
          ) : (
            musics.map(music => (
              <MusicCard
                key={music.songId}
                imageUrl={music.imageUrl}
                title={music.title}
                artist={music.artist}
                onClick={() => handleMusicClick(music as any)}
                onHoverStart={() => setHoveredMusic(music)}
                onHoverEnd={() => setHoveredMusic(null)}
                badgesLeft={
                  music.isPublic ? (
                    <div className='bg-gradient-to-r from-green-500/40 to-emerald-500/40 backdrop-blur-sm border border-green-400/60 rounded-full w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center shadow-lg'>
                      <Globe className='w-3 h-3 sm:w-4 sm:h-4 text-green-200' />
                    </div>
                  ) : (
                    <div className='bg-gradient-to-r from-yellow-500/40 to-orange-500/40 backdrop-blur-sm border border-yellow-400/60 rounded-full w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center shadow-lg'>
                      <Lock className='w-3 h-3 sm:w-4 sm:h-4 text-yellow-200' />
                    </div>
                  )
                }
                badgesRight={
                  <div className='text-xs px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full font-bold border backdrop-blur-sm bg-indigo-500/30 text-indigo-200 border-indigo-400/50'>
                    {music.difficulty}
                  </div>
                }
                subtitle={
                  <>
                    {music.genre ? (
                      <span className='text-slate-400'>{music.genre}</span>
                    ) : null}
                    <span className='font-semibold'>
                      {music.pointPrice > 0 ? (
                        <span className='text-yellow-300'>
                          {POINT_VALUES[
                            music.rarity as keyof typeof POINT_VALUES
                          ] || music.pointPrice}{' '}
                          points
                        </span>
                      ) : (
                        <span className='text-green-300'>FREE</span>
                      )}
                    </span>
                  </>
                }
                imagePriority
              />
            ))
          )}
          <div ref={loadMoreSentinelRef} className='h-4 w-full' aria-hidden />
        </motion.div>
        {totalPages > 1 && (
          <div className='flex flex-col sm:flex-row items-center justify-center gap-3 py-3'>
            <span className='text-sm text-slate-400'>
              {t('collection.showing', 'songs')} {musics.length}{' '}
              {t('collection.of', 'songs')} {total}
            </span>
            {currentPage < totalPages && (
              <Button
                variant='outline'
                size='sm'
                onClick={loadMore}
                disabled={isLoadingMore}
                className='min-w-[140px]'
              >
                {isLoadingMore ? (
                  <>
                    <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                    {t('collection.loading', 'songs')}
                  </>
                ) : (
                  t('collection.loadMore', 'songs')
                )}
              </Button>
            )}
          </div>
        )}
      </TabLayout>

      <audio ref={audioRef} className='hidden' />

      <AnimatePresence>
        {hoveredMusic && hoveredMusic.imageUrl && (
          <motion.div
            key={hoveredMusic.songId}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className='pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-2xl'
          >
            <Image
              src={hoveredMusic.imageUrl}
              alt={hoveredMusic.title}
              fill
              className='object-cover scale-110 blur-lg opacity-60'
            />
            <div className='absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/75 to-slate-900/50' />
          </motion.div>
        )}
      </AnimatePresence>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className='max-w-[95vw] w-full mx-auto sm:max-w-2xl lg:max-w-3xl max-h-[90dvh] overflow-y-auto border-slate-700/50 bg-slate-950/90 backdrop-blur-xl p-0 gap-0 overflow-hidden shadow-2xl shadow-purple-500/10'>
          <AnimatePresence mode='wait'>
            {selectedMusic && (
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
                    src={selectedMusic.imageUrl}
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
                      className='relative w-32 h-32 sm:w-44 sm:h-44 rounded-2xl overflow-hidden border-2 border-white/10 shadow-2xl ring-4 ring-purple-500/20 group'
                    >
                      <Image
                        src={selectedMusic.imageUrl}
                        alt={selectedMusic.title}
                        fill
                        className='object-cover transition-transform duration-500 group-hover:scale-110'
                      />
                      <div className='absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent' />
                      <button
                        onClick={() => toggleAudioPreview(selectedMusic)}
                        className='absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity'
                      >
                        {playingMusicId === selectedMusic.songId ? (
                          <Pause className='w-10 h-10 text-white fill-current' />
                        ) : (
                          <Play className='w-10 h-10 text-white fill-current translate-x-1' />
                        )}
                      </button>
                    </motion.div>

                    {/* Song Details Header */}
                    <div className='flex-1 text-center sm:text-left space-y-3'>
                      <div className='space-y-1'>
                        <div className='flex items-center justify-center sm:justify-start gap-2 flex-wrap'>
                          {selectedMusic.isPublic ? (
                            <Badge className='bg-emerald-500/20 text-emerald-400 border-emerald-500/30 px-3 py-0.5 rounded-full text-[10px] font-black tracking-widest uppercase'>
                              <Globe className='w-3 h-3 mr-1' />{' '}
                              {t('tabs.collection.published', 'songs')}
                            </Badge>
                          ) : (
                            <Badge className='bg-amber-500/20 text-amber-400 border-amber-500/30 px-3 py-0.5 rounded-full text-[10px] font-black tracking-widest uppercase'>
                              <Lock className='w-3 h-3 mr-1' />{' '}
                              {t('tabs.collection.draft', 'songs')}
                            </Badge>
                          )}
                          <Badge className='bg-purple-500/20 text-purple-400 border-purple-500/30 px-3 py-0.5 rounded-full text-[10px] font-black tracking-widest uppercase'>
                            {selectedMusic.genre}
                          </Badge>
                        </div>
                        <h2 className='text-2xl sm:text-4xl font-black text-white leading-tight drop-shadow-lg break-words'>
                          {selectedMusic.title}
                        </h2>
                        <p className='text-sm sm:text-lg text-slate-400 font-medium'>
                          {selectedMusic.artist}
                        </p>
                      </div>

                      <div className='flex items-center justify-center sm:justify-start gap-6'>
                        <div className='flex flex-col'>
                          <span className='text-[10px] text-slate-500 uppercase font-black tracking-tighter'>
                            {t('tabs.library.stats.accuracy', 'songs')}
                          </span>
                          <span className='text-lg font-bold text-white'>
                            --%
                          </span>
                        </div>
                        <div className='w-px h-8 bg-slate-800' />
                        <div className='flex flex-col'>
                          <span className='text-[10px] text-slate-500 uppercase font-black tracking-tighter'>
                            {t('tabs.library.stats.best', 'songs')}
                          </span>
                          <span className='text-lg font-bold text-yellow-400'>
                            0 pts
                          </span>
                        </div>
                        <div className='w-px h-8 bg-slate-800' />
                        <div className='flex flex-col'>
                          <span className='text-[10px] text-slate-500 uppercase font-black tracking-tighter'>
                            {t('tabs.library.stats.rank', 'songs')}
                          </span>
                          <div className='flex items-center gap-1'>
                            <Star className='w-4 h-4 text-slate-600 fill-slate-600' />
                            <span className='text-lg font-bold text-slate-600'>
                              -
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Difficulty Selection Segment */}
                  <div className='bg-slate-900/40 border border-white/5 rounded-2xl p-4 sm:p-6 space-y-4 shadow-inner'>
                    <div className='flex items-center justify-between px-1'>
                      <h3 className='text-xs sm:text-sm font-black text-slate-300 uppercase tracking-widest flex items-center gap-2'>
                        <Star className='w-3 h-3 text-purple-400' />{' '}
                        {
                          t('tabs.collection.difficultyLabel', 'songs').split(
                            ':'
                          )[0]
                        }
                      </h3>
                      <span className='text-xs font-bold text-purple-400 bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/20'>
                        LVL {selectedMusic.difficulty}
                      </span>
                    </div>

                    <div className='grid grid-cols-3 gap-2 sm:gap-4'>
                      {(['easy', 'medium', 'hard'] as Difficulty[]).map(
                        diff => (
                          <motion.button
                            key={diff}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setSelectedDialogDifficulty(diff)}
                            className={`relative py-4 sm:py-6 px-2 rounded-xl border-2 transition-all duration-300 flex flex-col items-center gap-2 group overflow-hidden ${
                              selectedDialogDifficulty === diff
                                ? diff === 'easy'
                                  ? 'bg-emerald-500/20 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                                  : diff === 'medium'
                                    ? 'bg-blue-500/20 border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.2)]'
                                    : 'bg-rose-500/20 border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.2)]'
                                : 'bg-slate-800/20 border-white/5 grayscale hover:grayscale-0 hover:bg-slate-800/40 hover:border-white/10'
                            }`}
                          >
                            <span
                              className={`text-[10px] sm:text-xs font-black tracking-widest uppercase ${
                                selectedDialogDifficulty === diff
                                  ? diff === 'easy'
                                    ? 'text-emerald-400'
                                    : diff === 'medium'
                                      ? 'text-blue-400'
                                      : 'text-rose-400'
                                  : 'text-slate-500'
                              }`}
                            >
                              {t(`tabs.collection.difficulty.${diff}`, 'songs')}
                            </span>
                            <div
                              className={`text-xl sm:text-2xl font-black ${
                                selectedDialogDifficulty === diff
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
                            {selectedDialogDifficulty === diff && (
                              <motion.div
                                layoutId='activeGlow'
                                className={`absolute inset-0 blur-xl opacity-30 -z-10 ${
                                  diff === 'easy'
                                    ? 'bg-emerald-500'
                                    : diff === 'medium'
                                      ? 'bg-blue-500'
                                      : 'bg-rose-500'
                                }`}
                              />
                            )}
                          </motion.button>
                        )
                      )}
                    </div>

                    <Button
                      size='lg'
                      onClick={() => {
                        if (!selectedMusic) return;
                        onStartPreloaded(
                          selectedMusic as any,
                          selectedDialogDifficulty
                        );
                        setIsDialogOpen(false);
                      }}
                      className='w-full h-14 sm:h-16 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-lg sm:text-xl shadow-[0_0_30px_rgba(79,70,229,0.3)] hover:shadow-[0_0_40px_rgba(79,70,229,0.5)] transition-all rounded-xl mt-4 group'
                    >
                      <Play className='w-6 h-6 mr-3 fill-current transition-transform group-hover:scale-110' />
                      {t('tabs.collection.play', 'songs')}
                    </Button>
                  </div>

                  {/* Actions Utility Grid */}
                  <div className='space-y-3'>
                    <h3 className='text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1'>
                      {t('tabs.collection.actionsLabel', 'songs')}
                    </h3>
                    <div className='grid grid-cols-2 sm:grid-cols-4 gap-3'>
                      <Button
                        variant='outline'
                        onClick={() => toggleAudioPreview(selectedMusic)}
                        className={`h-12 justify-center gap-2 border-slate-800 transition-all font-bold rounded-xl ${
                          playingMusicId === selectedMusic.songId
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                            : 'bg-slate-900/50 text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        {playingMusicId === selectedMusic.songId ? (
                          <Pause className='w-4 h-4' />
                        ) : (
                          <Volume2 className='w-4 h-4' />
                        )}
                        {t('tabs.collection.preview', 'songs')}
                      </Button>

                      <Button
                        variant='outline'
                        asChild
                        className='h-12 justify-center gap-2 bg-slate-900/50 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white transition-all font-bold rounded-xl'
                      >
                        <Link
                          href={`/studio?edit=${selectedMusic.songId}`}
                          onClick={() => setIsDialogOpen(false)}
                        >
                          <Edit className='w-4 h-4' />
                          {t('tabs.collection.edit', 'songs')}
                        </Link>
                      </Button>

                      <Button
                        variant='outline'
                        onClick={() => handleRequestPublication(selectedMusic)}
                        className='h-12 justify-center gap-2 bg-slate-900/50 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white transition-all font-bold rounded-xl'
                      >
                        <Send className='w-4 h-4' />
                        {t('tabs.collection.publish', 'songs')}
                      </Button>

                      <Button
                        variant='outline'
                        disabled={isRemoving === selectedMusic.songId}
                        onClick={() =>
                          handleRemoveFromCollection(selectedMusic.songId)
                        }
                        className='h-12 justify-center gap-2 bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20 hover:text-rose-300 hover:border-rose-500/40 transition-all font-bold rounded-xl'
                      >
                        {isRemoving === selectedMusic.songId ? (
                          <Loader2 className='w-4 h-4 animate-spin' />
                        ) : (
                          <Trash2 className='w-4 h-4' />
                        )}
                        {t('tabs.collection.remove', 'songs')}
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>

      <Dialog
        open={isPublicationFormOpen}
        onOpenChange={open => {
          setIsPublicationFormOpen(open);
          if (!open) setSelectedMusicForPublication(null);
        }}
      >
        <DialogContent className='max-w-2xl'>
          <DialogTitle className='text-2xl font-bold mb-2 flex items-center gap-2'>
            <Send className='w-5 h-5' />
            Publication Request
          </DialogTitle>
          <DialogDescription className='text-slate-500 mb-4'>
            Provide details to publish your song to the community gallery.
          </DialogDescription>
          {selectedMusicForPublication && (
            <PublicationRequestForm
              isOpen={isPublicationFormOpen}
              onClose={() => setIsPublicationFormOpen(false)}
              musicId={selectedMusicForPublication.songId}
              musicTitle={selectedMusicForPublication.title}
              onSuccess={handlePublicationSuccess}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

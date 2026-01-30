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
  Send,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SearchFilter } from '../../../components/ui/search-filter';
import { containerVariants } from './shared/tab-motion-variants';
import { MusicCard } from './shared/MusicCard';
import { TabEmptyState } from './shared/TabEmptyState';
import { TabFilterHeader } from './shared/TabFilterHeader';
import { TabLayout } from './shared/TabLayout';
import { TabLoadingGrid } from './shared/TabLoadingGrid';
import { PublicationRequestForm } from '../components/PublicationRequestForm';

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
        <DialogContent className='max-w-[95vw] w-full mx-auto sm:max-w-2xl lg:max-w-3xl max-h-[90dvh] overflow-y-auto border-slate-700/80 bg-slate-900/95 backdrop-blur-sm'>
          <div className='space-y-5'>
            <div className='text-center space-y-1'>
              <DialogTitle className='text-lg sm:text-xl font-bold flex items-center justify-center gap-2 text-white'>
                <Edit className='w-4 h-4 shrink-0 text-indigo-400' />
                {t('tabs.collection.editSongTitle', 'songs')}
              </DialogTitle>
              <DialogDescription className='text-xs sm:text-sm text-slate-400'>
                {t('tabs.collection.editSongDescription', 'songs')}
              </DialogDescription>
            </div>

            {selectedMusic && (
              <>
                <div className='rounded-xl border border-slate-700/60 bg-slate-800/40 p-4 sm:p-5 space-y-4'>
                  <div className='flex flex-col sm:flex-row gap-4 items-center sm:items-start text-center sm:text-left'>
                    <div className='relative w-28 h-28 sm:w-32 sm:h-32 rounded-xl overflow-hidden flex-shrink-0 border-2 border-slate-600/50 shadow-lg ring-1 ring-slate-500/20'>
                      <Image
                        src={selectedMusic.imageUrl}
                        alt={selectedMusic.title}
                        fill
                        className='object-cover'
                      />
                    </div>
                    <div className='flex-1 min-w-0 space-y-3'>
                      <div>
                        <h3 className='text-base sm:text-lg font-semibold text-white truncate'>
                          {selectedMusic.title}
                        </h3>
                        <p className='text-sm text-slate-400 truncate'>
                          {selectedMusic.artist}
                        </p>
                      </div>
                      <div className='flex flex-wrap gap-2'>
                        <Badge
                          variant='secondary'
                          className='text-xs bg-slate-700/80 text-slate-200 border-slate-600'
                        >
                          {selectedMusic.genre}
                        </Badge>
                        <Badge
                          variant='secondary'
                          className='text-xs bg-slate-700/80 text-slate-200 border-slate-600'
                        >
                          {t(
                            'tabs.collection.difficultyLabel',
                            'songs'
                          ).replace(
                            '{level}',
                            String(selectedMusic.difficulty)
                          )}
                        </Badge>
                      </div>
                      <div className='flex flex-wrap gap-2'>
                        {(['easy', 'medium', 'hard'] as Difficulty[]).map(
                          diff => (
                            <Button
                              key={diff}
                              variant={
                                selectedDialogDifficulty === diff
                                  ? 'default'
                                  : 'outline'
                              }
                              size='sm'
                              onClick={() => setSelectedDialogDifficulty(diff)}
                              className={`min-w-[72px] transition-colors ${
                                selectedDialogDifficulty === diff
                                  ? 'bg-indigo-600 hover:bg-indigo-700'
                                  : diff === 'easy'
                                    ? 'bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border-emerald-500/30'
                                    : diff === 'medium'
                                      ? 'bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border-blue-500/30'
                                      : 'bg-red-600/20 hover:bg-red-600/30 text-red-300 border-red-500/30'
                              }`}
                            >
                              {t(`tabs.collection.difficulty.${diff}`, 'songs')}
                            </Button>
                          )
                        )}
                      </div>
                      <Button
                        size='sm'
                        onClick={() => {
                          if (!selectedMusic) return;
                          onStartPreloaded(
                            selectedMusic as any,
                            selectedDialogDifficulty
                          );
                          setIsDialogOpen(false);
                        }}
                        className='w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 font-medium'
                      >
                        {t('tabs.collection.play', 'songs')}
                      </Button>
                    </div>
                  </div>
                </div>

                <div className='rounded-xl border border-slate-700/60 bg-slate-800/30 p-4'>
                  <p className='text-xs font-medium text-slate-400 uppercase tracking-wider mb-3'>
                    {t('tabs.collection.actionsLabel', 'songs')}
                  </p>
                  <div className='grid grid-cols-2 sm:grid-cols-4 gap-2'>
                    <Button
                      size='sm'
                      variant='outline'
                      onClick={() => toggleAudioPreview(selectedMusic)}
                      className='h-9 justify-center gap-1.5 border-slate-600 text-slate-200 hover:bg-slate-700/50 hover:text-white'
                    >
                      {playingMusicId === selectedMusic.songId ? (
                        <Pause className='w-4 h-4 shrink-0' />
                      ) : (
                        <Volume2 className='w-4 h-4 shrink-0' />
                      )}
                      <span className='truncate'>
                        {t('tabs.collection.preview', 'songs')}
                      </span>
                    </Button>

                    <Button
                      size='sm'
                      variant='outline'
                      className='h-9 justify-center gap-1.5 border-slate-600 text-slate-200 hover:bg-slate-700/50 hover:text-white'
                      asChild
                    >
                      <Link
                        href={`/studio?edit=${selectedMusic.songId}`}
                        onClick={() => setIsDialogOpen(false)}
                        className='flex items-center justify-center gap-1.5'
                      >
                        <Edit className='w-4 h-4 shrink-0' />
                        <span className='truncate'>
                          {t('tabs.collection.edit', 'songs')}
                        </span>
                      </Link>
                    </Button>

                    <Button
                      size='sm'
                      variant='outline'
                      className='h-9 justify-center gap-1.5 border-slate-600 text-slate-200 hover:bg-slate-700/50 hover:text-white'
                      onClick={() => handleRequestPublication(selectedMusic)}
                    >
                      <Send className='w-4 h-4 shrink-0' />
                      <span className='truncate'>
                        {t('tabs.collection.publish', 'songs')}
                      </span>
                    </Button>

                    <Button
                      size='sm'
                      variant='outline'
                      className='h-9 justify-center gap-1.5 border-red-500/40 text-red-300 hover:bg-red-500/20 hover:text-red-200 hover:border-red-400/50'
                      disabled={isRemoving === selectedMusic.songId}
                      onClick={() =>
                        handleRemoveFromCollection(selectedMusic.songId)
                      }
                    >
                      {isRemoving === selectedMusic.songId ? (
                        <Loader2 className='w-4 h-4 shrink-0 animate-spin' />
                      ) : (
                        <Trash2 className='w-4 h-4 shrink-0' />
                      )}
                      <span className='truncate'>
                        {t('tabs.collection.remove', 'songs')}
                      </span>
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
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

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
import { Skeleton } from '@/components/ui/skeleton';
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

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.05,
        delayChildren: shouldReduceMotion ? 0 : 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: {
      opacity: shouldReduceMotion ? 1 : 0,
      y: shouldReduceMotion ? 0 : 20,
      scale: shouldReduceMotion ? 1 : 0.95,
    },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: shouldReduceMotion
        ? {}
        : {
          type: 'spring',
          stiffness: 300,
          damping: 25,
        },
    },
  };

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
    [
      currentPage,
      debouncedSearchQuery,
      genreFilter,
      statusFilter,
    ]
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
  }, [session, hasActiveSubscription, debouncedSearchQuery, genreFilter, statusFilter, fetchCollection]);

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
        <div className='relative z-10 flex flex-col h-full items-center justify-center'>
          <Music className='w-16 h-16 text-slate-400 mb-4' />
          <h3 className='text-lg font-semibold text-white mb-2'>
            {t('profile.collection.empty', 'profile')}
          </h3>
          <p className='text-slate-400 text-center mb-4'>
            {t('profile.collection.emptyDescription', 'profile')}
          </p>
          <Link href='/studio'>
            <Button>
              <Music className='w-4 h-4 mr-2' />
              {t('profile.collection.createFirst', 'profile')}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className='relative h-full flex flex-col'>
      <div className='absolute inset-0 bg-slate-900/85 -z-20' />

      <div className='relative z-10 flex flex-col h-full mt-4 sm:mt-6 mb-4 sm:mb-6'>
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: shouldReduceMotion ? 0.1 : 0.4,
            ease: 'easeOut',
          }}
          className='flex-shrink-0 space-y-3 sm:space-y-4 mb-3 sm:mb-4 px-3 sm:px-6'
        >
          <div className='flex items-center justify-between gap-2'>
            <h2 className='text-2xl font-bold text-white'>
              {t('profile.collection.title', 'profile')} ({total})
            </h2>
          </div>

          <SearchFilter
            searchTerm={searchQuery}
            setSearchTerm={setSearchQuery}
            filters={[
              {
                name: 'genre',
                value: genreFilter,
                options: [
                  { value: 'all', label: 'All Genres' },
                  ...genresFromApi.map(genre => ({ value: genre, label: genre }))
                ],
                onChange: (value) => {
                  setGenreFilter(value);
                  setCurrentPage(1);
                }
              },
              {
                name: 'status',
                value: statusFilter,
                options: [
                  { value: 'all', label: 'All Status' },
                  { value: 'draft', label: 'Draft' },
                  { value: 'published', label: 'Published' }
                ],
                onChange: (value) => {
                  setStatusFilter(value);
                  setCurrentPage(1);
                }
              }
            ]}
            clearFilters={() => {
              setGenreFilter('all');
              setStatusFilter('all');
              setCurrentPage(1);
            }}
            hasActiveFilters={genreFilter !== 'all' || statusFilter !== 'all'}
            filteredCount={total}
          />

        </motion.div>

        <div className='flex-1 overflow-y-auto min-h-0 px-3 sm:px-6 mb-4 sm:mb-6'>
          <motion.div
            variants={containerVariants}
            initial='hidden'
            animate='show'
            className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 pb-10 pt-10'
          >
            {isLoading
              ? [...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  variants={itemVariants}
                  className='space-y-2'
                >
                  <Skeleton className='w-full aspect-square rounded-full' />
                  <Skeleton className='h-3 sm:h-4 w-3/4 mx-auto' />
                  <Skeleton className='h-3 sm:h-4 w-1/2 mx-auto' />
                </motion.div>
              ))
              : musics.map(music => (
                <RoundTile
                  key={music.songId}
                  music={music}
                  isPublic={music.isPublic}
                  onClick={() => handleMusicClick(music as any)}
                  onHover={setHoveredMusic}
                />
              ))}
            <div ref={loadMoreSentinelRef} className='h-4 w-full' aria-hidden />
          </motion.div>
        </div>

        {totalPages > 1 && (
          <div className='flex flex-col sm:flex-row items-center justify-center gap-3 px-3 sm:px-6 py-3'>
            <span className='text-sm text-slate-400'>
              {t('collection.showing', 'songs')} {musics.length} {t('collection.of', 'songs')} {total}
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
      </div>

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
        <DialogContent className='max-w-[95vw] w-full mx-auto sm:max-w-2xl lg:max-w-3xl max-h-[90dvh] overflow-y-auto'>
          <DialogTitle className='text-lg sm:text-xl font-bold mb-2 flex items-center justify-center gap-2'>
            <Edit className='w-4 h-4' />
            Edit Song
          </DialogTitle>
          <DialogDescription className='text-xs sm:text-sm text-slate-500 mb-3 text-center'>
            Update your song details and manage publication status.
          </DialogDescription>
          {selectedMusic && (
            <div className='space-y-4 p-3 sm:p-4 w-full'>
              <div className='flex flex-col gap-4 items-center text-center'>
                <div className='relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden flex-shrink-0 border border-slate-700'>
                  <Image
                    src={selectedMusic.imageUrl}
                    alt={selectedMusic.title}
                    fill
                    className='object-cover'
                  />
                </div>

                <div className='space-y-2'>
                  <div>
                    <h3 className='text-base sm:text-lg font-semibold'>
                      {selectedMusic.title}
                    </h3>
                    <p className='text-sm text-slate-400'>
                      {selectedMusic.artist}
                    </p>
                  </div>

                  <div className='flex flex-wrap gap-2 justify-center'>
                    <Badge variant='secondary' className='text-xs'>
                      {selectedMusic.genre}
                    </Badge>
                    <Badge variant='secondary' className='text-xs'>
                      Difficulty: {selectedMusic.difficulty}/5
                    </Badge>
                  </div>

                  <div className='flex gap-2 justify-center'>
                    {(['easy', 'medium', 'hard'] as Difficulty[]).map(diff => (
                      <Button
                        key={diff}
                        variant={selectedDialogDifficulty === diff ? 'default' : 'outline'}
                        size='sm'
                        onClick={() => setSelectedDialogDifficulty(diff)}
                        className={`min-w-[70px] ${selectedDialogDifficulty === diff ? '' :
                          diff === 'easy' ? 'bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300' :
                            diff === 'medium' ? 'bg-blue-600/20 hover:bg-blue-600/30 text-blue-300' :
                              'bg-red-600/20 hover:bg-red-600/30 text-red-300'
                          }`}
                      >
                        {t(`profile.collection.${diff}`, 'profile')}
                      </Button>
                    ))}
                  </div>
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
                  className='w-full sm:w-auto'
                >
                  {t('profile.collection.play', 'profile')}
                </Button>
              </div>

              <div className='pt-3 border-t border-slate-800/60'>
                <div className='grid grid-cols-2 gap-3 max-w-md mx-auto'>
                  <Button
                    size='sm'
                    variant='outline'
                    onClick={() => toggleAudioPreview(selectedMusic)}
                    className='h-10'
                  >
                    {playingMusicId === selectedMusic.songId ? (
                      <Pause className='w-4 h-4 mr-1' />
                    ) : (
                      <Volume2 className='w-4 h-4 mr-1' />
                    )}
                    Preview
                  </Button>

                  <Button
                    size='sm'
                    variant='outline'
                    className='h-10'
                    asChild
                  >
                    <Link
                      href={`/studio?edit=${selectedMusic.songId}`}
                      onClick={() => setIsDialogOpen(false)}
                      className='flex items-center justify-center gap-1'
                    >
                      <Edit className='w-4 h-4 mr-1' />
                      Edit
                    </Link>
                  </Button>

                  <Button
                    size='sm'
                    variant='outline'
                    className='h-10'
                    onClick={() => handleRequestPublication(selectedMusic)}
                  >
                    <Send className='w-4 h-4 mr-1' />
                    Publish
                  </Button>

                  <Button
                    size='sm'
                    variant='outline'
                    className='h-10'
                    disabled={isRemoving === selectedMusic.songId}
                    onClick={() =>
                      handleRemoveFromCollection(selectedMusic.songId)
                    }
                  >
                    {isRemoving === selectedMusic.songId ? (
                      <Loader2 className='w-4 h-4 mr-1 animate-spin' />
                    ) : (
                      <Trash2 className='w-4 h-4 mr-1' />
                    )}
                    Remove
                  </Button>
                </div>
              </div>
            </div>
          )}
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

function RoundTile({
  music,
  isPublic,
  onClick,
  onHover,
}: {
  music: SavedMusic;
  isPublic: boolean;
  onClick: () => void;
  onHover: (music: SavedMusic | null) => void;
}) {
  const hoverVariants = {
    hover: {
      y: -6,
      scale: 1.03,
      transition: {
        type: 'spring',
        stiffness: 400,
        damping: 20,
      },
    },
    tap: {
      scale: 0.97,
      transition: {
        type: 'spring',
        stiffness: 600,
        damping: 30,
      },
    },
  };

  return (
    <motion.div
      variants={hoverVariants}
      onClick={onClick}
      onHoverStart={() => onHover(music)}
      onHoverEnd={() => onHover(null)}
      className='cursor-pointer group relative'
    >
      <div className='relative w-full aspect-square max-w-[220px] mx-auto'>
        <div className='absolute inset-0 bg-gradient-to-br from-slate-300 to-slate-500 rounded-full shadow-2xl group-hover:shadow-indigo-500/30 transition-shadow duration-300'>
          {!music.imageUrl ? (
            <div className='w-full h-full rounded-full border-2 sm:border-4 border-slate-600/50 bg-slate-700 flex items-center justify-center'>
              <Music className='w-8 h-8 sm:w-12 sm:h-12 text-slate-400' />
            </div>
          ) : (
            <Image
              src={music.imageUrl}
              alt={music.title}
              fill
              priority={true}
              loading='eager'
              className='object-cover rounded-full border-2 sm:border-4 border-slate-600/50 group-hover:border-indigo-400/60 transition-all duration-300 group-hover:scale-105'
            />
          )}
          <div className='absolute inset-0 rounded-full bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300' />

          <div className='absolute top-1 left-1 sm:top-2 sm:left-2'>
            {isPublic ? (
              <div className='bg-gradient-to-r from-green-500/40 to-emerald-500/40 backdrop-blur-sm border border-green-400/60 rounded-full w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center shadow-lg'>
                <Globe className='w-3 h-3 sm:w-4 sm:h-4 text-green-200' />
              </div>
            ) : (
              <div className='bg-gradient-to-r from-yellow-500/40 to-orange-500/40 backdrop-blur-sm border border-yellow-400/60 rounded-full w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center shadow-lg'>
                <Lock className='w-3 h-3 sm:w-4 sm:h-4 text-yellow-200' />
              </div>
            )}
          </div>

          <div className='absolute top-1 right-1 sm:top-2 sm:right-2'>
            <div className='text-xs px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full font-bold border backdrop-blur-sm bg-indigo-500/30 text-indigo-200 border-indigo-400/50'>
              {music.difficulty}
            </div>
          </div>
        </div>
      </div>

      <div className='mt-1.5 sm:mt-2 text-center space-y-0.5 sm:space-y-1'>
        <h4 className='font-semibold text-white text-xs sm:text-sm truncate group-hover:text-indigo-300 transition-colors duration-200'>
          {music.title}
        </h4>
        <p className='text-xs text-slate-400 truncate'>
          {music.artist}
          {music.genre ? ` · ${music.genre}` : ''}
        </p>
        <p className='text-[11px] font-semibold'>
          {music.pointPrice > 0 ? (
            <span className='text-yellow-300'>
              {POINT_VALUES[music.rarity as keyof typeof POINT_VALUES] || music.pointPrice} points
            </span>
          ) : (
            <span className='text-green-300'>FREE</span>
          )}
        </p>
      </div>
    </motion.div>
  );
}

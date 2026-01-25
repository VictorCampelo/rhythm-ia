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
import { useEffect, useRef, useState } from 'react';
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
}

interface CollectionTabProps {
  onStartPreloaded: (music: MusicType, difficulty: Difficulty) => void;
}

const ITEMS_PER_PAGE = 12;

export function CollectionTab({ onStartPreloaded }: CollectionTabProps) {
  const { data: session } = useSession();
  const { hasActiveSubscription } = useUserData();
  const { t } = useIntl();
  const [allMusics, setAllMusics] = useState<SavedMusic[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [playingMusicId, setPlayingMusicId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedMusic, setSelectedMusic] = useState<SavedMusic | null>(null);
  const [isPublicationFormOpen, setIsPublicationFormOpen] = useState(false);
  const [selectedMusicForPublication, setSelectedMusicForPublication] =
    useState<SavedMusic | null>(null);
  const [isRemoving, setIsRemoving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedDialogDifficulty, setSelectedDialogDifficulty] =
    useState<Difficulty>('medium');
  const [hoveredMusic, setHoveredMusic] = useState<SavedMusic | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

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

  const fetchCollection = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/users/me/collection?limit=1000', {
        credentials: 'include',
      });

      if (response.status === 401) {
        // Não autenticado
        return;
      }

      if (response.status === 403) {
        // Assinatura necessária
        return;
      }

      const data = await response.json();

      if (data.success) {
        setAllMusics(data.data?.musics || []);
      }
    } catch (error) {
      console.error('Failed to fetch collection:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user && hasActiveSubscription) {
      fetchCollection();
    }
  }, [session, hasActiveSubscription]);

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

  const refreshCollection = () => {
    setIsInitialLoad(true);
  };

  // Filter and search logic
  const filteredMusics = allMusics.filter(music => {
    const matchesSearch =
      music.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      music.artist.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGenre = genreFilter === 'all' || music.genre === genreFilter;
    const matchesStatus =
      statusFilter === 'all' || music.status === statusFilter;
    return matchesSearch && matchesGenre && matchesStatus;
  });

  // Get unique genres for filter
  const genres = Array.from(
    new Set(allMusics.map(m => m.genre).filter(Boolean))
  ).sort();

  // Pagination
  const totalPages = Math.ceil(filteredMusics.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const musics = filteredMusics.slice(startIndex, startIndex + ITEMS_PER_PAGE);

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
    setError(null);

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
        const data = await response.json();
        setError(
          data.error?.message || 'Failed to remove music from collection'
        );
        return;
      }

      // Remove from local state
      setAllMusics(allMusics.filter(m => m.songId !== musicId));
    } catch (err) {
      setError('An error occurred while removing the music');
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

  if (musics.length === 0 && allMusics.length === 0 && !isLoading) {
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
            <h2 className='text-3xl font-bold text-white'>
              {t('profile.collection.title', 'profile')} ({allMusics.length})
            </h2>
            <Link href='/profile/collection'>
              <Button variant='outline' size='sm'>
                {t('profile.collection.viewAll', 'profile')}
              </Button>
            </Link>
          </div>

          <div className='flex flex-col sm:flex-row gap-3'>
            <input
              type='text'
              placeholder='Search by title or artist...'
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className='flex-1 px-3 py-2 rounded-lg border border-slate-700 bg-slate-800/70 text-sm text-white placeholder:text-slate-500'
            />
            <select
              value={genreFilter}
              onChange={e => {
                setGenreFilter(e.target.value);
                setCurrentPage(1);
              }}
              className='px-3 py-2 rounded-lg border border-slate-700 bg-slate-800/70 text-sm text-white'
            >
              <option value='all'>All Genres</option>
              {genres.map(genre => (
                <option key={genre} value={genre}>
                  {genre}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={e => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className='px-3 py-2 rounded-lg border border-slate-700 bg-slate-800/70 text-sm text-white'
            >
              <option value='all'>All Status</option>
              <option value='draft'>Draft</option>
              <option value='published'>Published</option>
            </select>
          </div>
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
          </motion.div>
        </div>

        {totalPages > 1 && (
          <div className='flex justify-center gap-2 px-3 sm:px-6'>
            <Button
              variant='outline'
              size='sm'
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <span className='text-sm text-slate-400 self-center'>
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant='outline'
              size='sm'
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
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
        <DialogContent className='max-w-3xl'>
          <DialogTitle className='text-2xl font-bold mb-2 flex items-center gap-2'>
            <Edit className='w-5 h-5' />
            Edit Song
          </DialogTitle>
          <DialogDescription className='text-slate-500 mb-4'>
            Update your song details and manage publication status.
          </DialogDescription>
          {selectedMusic && (
            <div className='space-y-4'>
              <div className='flex gap-4'>
                <div className='relative w-32 h-32 rounded-lg overflow-hidden flex-shrink-0'>
                  <Image
                    src={selectedMusic.imageUrl}
                    alt={selectedMusic.title}
                    fill
                    className='object-cover'
                  />
                </div>
                <div className='space-y-2 flex-1'>
                  <div>
                    <h3 className='text-lg font-semibold'>
                      {selectedMusic.title}
                    </h3>
                    <p className='text-sm text-slate-500'>
                      {selectedMusic.artist}
                    </p>
                  </div>
                  <div className='flex gap-2'>
                    <Badge variant='secondary'>{selectedMusic.genre}</Badge>
                    <Badge variant='secondary'>
                      Difficulty: {selectedMusic.difficulty}
                    </Badge>
                  </div>
                </div>
                <div className='grid grid-cols-3 gap-2'>
                  {(['easy', 'medium', 'hard'] as Difficulty[]).map(diff => {
                    const isActive = selectedDialogDifficulty === diff;
                    let buttonClass;
                    if (diff === 'easy') {
                      buttonClass =
                        'bg-emerald-600/20 border-emerald-500/50 text-emerald-300 hover:bg-emerald-600/30';
                    } else if (diff === 'medium') {
                      buttonClass =
                        'bg-blue-600/20 border-blue-500/50 text-blue-300 hover:bg-blue-600/30';
                    } else {
                      buttonClass =
                        'bg-red-600/20 border-red-500/50 text-red-300 hover:bg-red-600/30';
                    }

                    return (
                      <Button
                        key={diff}
                        variant={isActive ? 'default' : 'outline'}
                        size='sm'
                        onClick={() => setSelectedDialogDifficulty(diff)}
                        className={`h-8 text-sm font-medium transition-all duration-200 ${
                          isActive ? '' : buttonClass
                        }`}
                      >
                        {t(`profile.collection.${diff}`, 'profile')}
                      </Button>
                    );
                  })}
                </div>
                <div className='flex justify-end gap-2'>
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
                  >
                    {t('profile.collection.play', 'profile')}
                  </Button>
                </div>
              </div>

              <div className='pt-4 border-t border-slate-800/60 space-y-2'>
                <p className='text-xs uppercase tracking-wide text-slate-400'>
                  {t('profile.collection.manage', 'profile')}
                </p>
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-2'>
                  <Button
                    size='sm'
                    variant='outline'
                    onClick={() => toggleAudioPreview(selectedMusic)}
                    className='w-full'
                  >
                    {playingMusicId === selectedMusic.songId ? (
                      <Pause className='w-3 h-3 mr-1' />
                    ) : (
                      <Volume2 className='w-3 h-3 mr-1' />
                    )}
                    {t('profile.collection.preview', 'profile')}
                  </Button>
                  <Button
                    size='sm'
                    variant='outline'
                    className='w-full'
                    asChild
                  >
                    <Link
                      href={`/studio?edit=${selectedMusic.songId}`}
                      onClick={() => setIsDialogOpen(false)}
                      className='flex items-center justify-center gap-1'
                    >
                      <Edit className='w-3 h-3 mr-1' />
                      Editar
                    </Link>
                  </Button>
                  <Button
                    size='sm'
                    variant='outline'
                    className='w-full'
                    onClick={() => handleRequestPublication(selectedMusic)}
                  >
                    <Send className='w-3 h-3 mr-1' />
                    {t('profile.collection.publish', 'profile')}
                  </Button>
                  <Button
                    size='sm'
                    variant='outline'
                    className='w-full'
                    disabled={isRemoving === selectedMusic.songId}
                    onClick={() =>
                      handleRemoveFromCollection(selectedMusic.songId)
                    }
                  >
                    {isRemoving === selectedMusic.songId ? (
                      <Loader2 className='w-3 h-3 mr-1 animate-spin' />
                    ) : (
                      <Trash2 className='w-3 h-3 mr-1' />
                    )}
                    {t('profile.collection.remove', 'profile')}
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
              loading='lazy'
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
      </div>
    </motion.div>
  );
}

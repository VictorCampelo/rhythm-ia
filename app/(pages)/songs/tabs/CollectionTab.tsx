'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Music as MusicType } from '@/lib/types/collections';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { useIntl } from '@/providers/IntlProvider';
import {
  AlertCircle,
  Edit,
  Globe,
  Loader2,
  Lock,
  Music,
  Pause,
  Send,
  Target,
  Trash2,
  User,
  Volume2,
} from 'lucide-react';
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
  const { t } = useIntl();
  const [allMusics, setAllMusics] = useState<SavedMusic[]>([]);
  const [isLoading, setIsLoading] = useState(true);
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
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    fetchCollection();
  }, []);

  const fetchCollection = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/user/collection?limit=1000');
      const data = await response.json();

      if (response.ok && data.success) {
        setAllMusics(data.data?.musics || []);
        setCurrentPage(1);
      } else {
        console.error('Failed to fetch collection:', data.error);
      }
    } catch (error) {
      console.error('Failed to fetch collection:', error);
    } finally {
      setIsLoading(false);
    }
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

  if (isLoading) {
    return (
      <div className='flex items-center justify-center py-12'>
        <Loader2 className='w-8 h-8 animate-spin text-muted-foreground' />
      </div>
    );
  }

  if (musics.length === 0 && allMusics.length === 0) {
    return (
      <Card>
        <CardContent className='flex flex-col items-center justify-center py-12'>
          <Music className='w-16 h-16 text-muted-foreground mb-4' />
          <h3 className='text-lg font-semibold mb-2'>
            {t('profile.collection.empty', 'profile')}
          </h3>
          <p className='text-muted-foreground text-center mb-4'>
            {t('profile.collection.emptyDescription', 'profile')}
          </p>
          <Link href='/studio'>
            <Button>
              <Music className='w-4 h-4 mr-2' />
              {t('profile.collection.createFirst', 'profile')}
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className='space-y-4'>
      {error && (
        <div className='rounded-lg bg-red-50 p-3 flex gap-2'>
          <AlertCircle className='h-4 w-4 text-red-600 flex-shrink-0 mt-0.5' />
          <p className='text-sm text-red-700'>{error}</p>
        </div>
      )}

      <div className='flex items-center justify-between'>
        <h2 className='text-2xl font-bold'>
          {t('profile.collection.title', 'profile')} ({allMusics.length})
        </h2>
        <Link href='/profile/collection'>
          <Button variant='outline' size='sm'>
            {t('profile.collection.viewAll', 'profile')}
          </Button>
        </Link>
      </div>

      {/* Search and Filter */}
      <div className='flex flex-col sm:flex-row gap-3'>
        <input
          type='text'
          placeholder='Search by title or artist...'
          value={searchQuery}
          onChange={e => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
          className='flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm'
        />
        <select
          value={genreFilter}
          onChange={e => {
            setGenreFilter(e.target.value);
            setCurrentPage(1);
          }}
          className='px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm'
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
          className='px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm'
        >
          <option value='all'>All Status</option>
          <option value='draft'>Draft</option>
          <option value='published'>Published</option>
        </select>
      </div>

      {/* Results count */}
      <div className='text-sm text-muted-foreground'>
        Showing {musics.length > 0 ? startIndex + 1 : 0}-
        {Math.min(startIndex + ITEMS_PER_PAGE, filteredMusics.length)} of{' '}
        {filteredMusics.length} results
      </div>

      {/* Grid */}
      <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4'>
        {musics.map(music => (
          <div
            key={music.songId}
            className='cursor-pointer select-none group'
            onClick={() => handleMusicClick(music)}
          >
            <div className='relative w-full aspect-square max-w-[260px] mx-auto'>
              <div className='absolute inset-0 rounded-full bg-gradient-to-br from-slate-400/70 via-slate-700 to-slate-950 shadow-2xl border border-slate-700/60 group-hover:shadow-indigo-500/50 transition-all duration-300'>
                <div className='absolute inset-1.5 rounded-full border border-white/5' />
                <div className='absolute inset-3 rounded-full border border-white/10 opacity-70' />
                <div className='absolute inset-4 rounded-full overflow-hidden shadow-inner animate-spin-slow group-hover:animate-[spin_7s_linear_infinite]'>
                  <Image
                    src={music.imageUrl}
                    alt={music.title}
                    fill
                    className='object-cover rounded-full transition-transform duration-500 group-hover:scale-110'
                  />
                  <div className='absolute inset-0 rounded-full bg-gradient-to-t from-black/55 via-transparent to-transparent' />
                </div>
                <div className='absolute inset-10 rounded-full border border-white/15' />
                <div className='absolute top-3 left-3 flex flex-col gap-1 text-[11px]'>
                  <Badge
                    className={`${
                      music.isPublic
                        ? 'bg-green-500/90 border-green-400/30'
                        : 'bg-slate-700/80 border-slate-500/30'
                    } text-white shadow-lg backdrop-blur-sm`}
                  >
                    {music.isPublic ? (
                      <Globe className='w-3 h-3 mr-1' />
                    ) : (
                      <Lock className='w-3 h-3 mr-1' />
                    )}
                    {music.isPublic
                      ? t('profile.collection.public', 'profile')
                      : t('profile.collection.private', 'profile')}
                  </Badge>
                  <Badge
                    className={`${
                      music.status === 'published'
                        ? 'bg-indigo-500/90 border-indigo-400/40'
                        : 'bg-slate-600/80 border-slate-500/40'
                    } text-white shadow-lg backdrop-blur-sm capitalize`}
                  >
                    {music.status}
                  </Badge>
                </div>
              </div>
            </div>

            <div className='mt-2 text-center space-y-1'>
              <h4 className='font-semibold text-white text-sm truncate group-hover:text-indigo-300 transition-colors duration-200'>
                {music.title}
              </h4>
              <p className='text-xs text-slate-400 truncate'>{music.artist}</p>
              <p className='text-[11px] uppercase tracking-wide text-slate-500'>
                {music.genre}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className='flex items-center justify-center gap-2 mt-6'>
          <Button
            variant='outline'
            size='sm'
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <div className='flex items-center gap-1'>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <Button
                key={page}
                variant={currentPage === page ? 'default' : 'outline'}
                size='sm'
                onClick={() => setCurrentPage(page)}
                className='w-8 h-8 p-0'
              >
                {page}
              </Button>
            ))}
          </div>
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

      <audio ref={audioRef} className='hidden' />

      {/* Detailed Music Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className='bg-transparent border-0 p-0 text-white max-w-[95vw] sm:max-w-sm md:max-w-md mx-auto !max-h-[90vh]'>
          <div className='bg-slate-900/90 backdrop-blur-md border border-indigo-400/30 rounded-xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden'>
            {selectedMusic && (
              <div className='flex-1 min-h-0 overflow-y-auto p-4 space-y-6'>
                <div className='flex flex-col items-center gap-4 text-center'>
                  <div className='relative w-56 h-56'>
                    <div className='absolute inset-0 rounded-full bg-gradient-to-br from-slate-500 via-slate-800 to-black shadow-2xl border border-slate-600/50' />
                    <div className='absolute inset-1.5 rounded-full border border-white/10' />
                    <div className='absolute inset-3 rounded-full border border-white/5' />
                    <div className='absolute inset-4 rounded-full overflow-hidden shadow-inner animate-spin-slow group-hover:animate-[spin_7s_linear_infinite]'>
                      <Image
                        src={selectedMusic.imageUrl}
                        alt={selectedMusic.title}
                        fill
                        className='object-cover'
                      />
                      <div className='absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent' />
                    </div>
                    <div className='absolute inset-11 rounded-full border border-indigo-500/40 shadow-indigo-500/30 shadow-lg' />
                    <div className='absolute top-3 left-3'>
                      <Badge className='bg-slate-900/70 border border-slate-600/60 text-white'>
                        {selectedMusic.genre}
                      </Badge>
                    </div>
                    <div className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-slate-900 border border-slate-500/80' />
                    <div className='absolute top-4 left-4 w-5 h-5 rounded-full bg-white/20 blur-sm' />
                  </div>

                  <div className='space-y-1'>
                    <DialogTitle className='text-xl font-bold text-white'>
                      {selectedMusic.title}
                    </DialogTitle>
                    <DialogDescription className='text-slate-300 flex items-center justify-center gap-1'>
                      <User className='w-4 h-4 flex-shrink-0' />
                      {selectedMusic.artist}
                    </DialogDescription>
                  </div>
                </div>

                <div className='space-y-2'>
                  <div className='flex items-center gap-2 text-sm'>
                    <Target className='w-4 h-4 text-indigo-400' />
                    <span className='font-medium text-white'>
                      {t('profile.collection.difficulty', 'profile')}:
                    </span>
                  </div>
                  <div className='grid grid-cols-3 gap-2'>
                    {(['easy', 'medium', 'hard'] as Difficulty[]).map(diff => {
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
                          variant='outline'
                          size='sm'
                          onClick={() => {
                            onStartPreloaded(selectedMusic as any, diff);
                            setIsDialogOpen(false);
                          }}
                          className={`h-8 text-sm font-medium transition-all duration-200 ${buttonClass}`}
                        >
                          {t(`profile.collection.${diff}`, 'profile')}
                        </Button>
                      );
                    })}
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
          </div>
        </DialogContent>
      </Dialog>

      {/* Publication Request Form */}
      {selectedMusicForPublication && (
        <PublicationRequestForm
          isOpen={isPublicationFormOpen}
          onClose={() => {
            setIsPublicationFormOpen(false);
            setSelectedMusicForPublication(null);
          }}
          musicId={selectedMusicForPublication.songId}
          musicTitle={selectedMusicForPublication.title}
          onSuccess={handlePublicationSuccess}
        />
      )}
    </div>
  );
}

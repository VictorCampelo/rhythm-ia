'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
  Play,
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
  const [selectedMusicForPublication, setSelectedMusicForPublication] = useState<SavedMusic | null>(null);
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
    const matchesStatus = statusFilter === 'all' || music.status === statusFilter;
    return matchesSearch && matchesGenre && matchesStatus;
  });

  // Get unique genres for filter
  const genres = Array.from(
    new Set(allMusics.map(m => m.genre).filter(Boolean))
  ).sort();

  // Pagination
  const totalPages = Math.ceil(filteredMusics.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const musics = filteredMusics.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const toggleAudioPreview = (music: SavedMusic) => {
    if (playingMusicId === music.songId) {
      audioRef.current?.pause();
      setPlayingMusicId(null);
    } else if (audioRef.current) {
      audioRef.current.src = music.musicUrl;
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
      const response = await fetch('/api/community-gallery/remove-from-collection', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ musicId }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.error?.message || 'Failed to remove music from collection');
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
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
        {musics.map(music => (
          <Card key={music.songId} className='overflow-hidden'>
            <div className='relative h-48 w-full'>
              <Image
                src={music.imageUrl}
                alt={music.title}
                fill
                className='object-cover'
              />
              <div className='absolute top-2 right-2 flex gap-2'>
                {music.isPublic ? (
                  <Badge className='bg-green-500/80'>
                    <Globe className='w-3 h-3 mr-1' />
                    {t('profile.collection.public', 'profile')}
                  </Badge>
                ) : (
                  <Badge variant='secondary'>
                    <Lock className='w-3 h-3 mr-1' />
                    {t('profile.collection.private', 'profile')}
                  </Badge>
                )}
              </div>
            </div>
            <CardHeader>
              <CardTitle className='line-clamp-1'>{music.title}</CardTitle>
              <CardDescription className='line-clamp-1'>
                {music.artist} • {music.genre}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='space-y-2'>
                <div className='flex gap-2'>
                  <Button
                    size='sm'
                    variant='outline'
                    onClick={() => toggleAudioPreview(music)}
                    title='Preview audio'
                  >
                    {playingMusicId === music.songId ? (
                      <Pause className='w-4 h-4' />
                    ) : (
                      <Volume2 className='w-4 h-4' />
                    )}
                  </Button>
                  <Button
                    size='sm'
                    className='flex-1'
                    onClick={() => handleMusicClick(music)}
                  >
                    <Play className='w-4 h-4 mr-1' />
                    {t('profile.collection.play', 'profile')}
                  </Button>
                  <Link href={`/studio?edit=${music.songId}`}>
                    <Button size='sm' variant='outline'>
                      <Edit className='w-4 h-4' />
                    </Button>
                  </Link>
                </div>
                <div className='flex gap-2'>
                  <Button
                    size='sm'
                    variant='outline'
                    className='flex-1'
                    onClick={() => handleRequestPublication(music)}
                  >
                    <Send className='w-4 h-4 mr-1' />
                    Publish
                  </Button>
                  <Button
                    size='sm'
                    variant='outline'
                    onClick={() => handleRemoveFromCollection(music.songId)}
                    disabled={isRemoving === music.songId}
                  >
                    {isRemoving === music.songId ? (
                      <Loader2 className='w-4 h-4 animate-spin' />
                    ) : (
                      <Trash2 className='w-4 h-4' />
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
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
              <>
                <div className='relative flex-shrink-0'>
                  <div className='relative w-full aspect-[4/3]'>
                    <Image
                      src={selectedMusic.imageUrl}
                      alt={selectedMusic.title}
                      fill
                      className='object-cover'
                    />
                    <div className='absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent' />
                  </div>

                  <div className='absolute top-2 right-2'>
                    <Badge
                      variant='secondary'
                      className='bg-slate-700/80 text-white border-slate-600/50 hover:bg-slate-600/50 mr-6'
                    >
                      {selectedMusic.genre}
                    </Badge>
                  </div>
                </div>

                <div className='flex-1 min-h-0 overflow-y-auto'>
                  <div className='p-4 space-y-3'>
                    <div className='text-left space-y-1'>
                      <DialogTitle className='text-lg font-bold text-white'>
                        {selectedMusic.title}
                      </DialogTitle>
                      <DialogDescription className='text-slate-300 flex items-center gap-1'>
                        <User className='w-4 h-4 flex-shrink-0' />{' '}
                        {selectedMusic.artist}
                      </DialogDescription>
                    </div>

                    <div className='space-y-2'>
                      <div className='flex items-center gap-2 text-sm'>
                        <Target className='w-4 h-4 text-indigo-400' />
                        <span className='font-medium text-white'>
                          {t('profile.collection.difficulty', 'profile')}:
                        </span>
                      </div>
                      <div className='grid grid-cols-3 gap-2'>
                        {(['easy', 'medium', 'hard'] as Difficulty[]).map(
                          diff => {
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
                          }
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </>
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

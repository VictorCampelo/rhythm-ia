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
import { SearchFilter } from '@/components/ui/search-filter';
import { useUserPoints } from '@/hooks/use-user-points';
import { Check, Coins, Loader2, Music, Pause, Play, Plus } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

interface CommunityGalleryMusicItem {
  _id: string;
  musicId: string;
  title: string;
  artist: string;
  creatorEmail: string;
  pointPrice: number;
  publishedAt: string;
  publishedBy: string;
  totalPurchases: number;
  totalEarnings: number;
  status: 'published' | 'archived';
  music: {
    songId: string;
    title: string;
    artist: string;
    genre: string;
    difficulty: string | number;
    imageUrl: string;
    musicUrl: string;
    duration?: number;
    bpm?: number;
  } | null;
  isInUserCollection: boolean;
}

interface MusicPreviewDialogProps {
  music: CommunityGalleryMusicItem | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCollection: (musicId: string) => void;
  isAddingToCollection: boolean;
}

function MusicPreviewDialog({
  music,
  isOpen,
  onClose,
  onAddToCollection,
  isAddingToCollection,
}: MusicPreviewDialogProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setIsPlaying(false);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    }
  }, [isOpen]);

  const togglePlayback = () => {
    if (!audioRef.current || !music?.music) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  if (!music?.music) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='bg-transparent border-0 p-0 text-white max-w-[95vw] sm:max-w-md max-h-[85vh] mx-auto'>
        <div className='bg-slate-900/90 backdrop-blur-md border border-indigo-400/30 rounded-xl shadow-2xl max-h-full flex flex-col'>
          <div className='relative flex-shrink-0'>
            <div className='relative w-full aspect-[4/3]'>
              <Image
                src={music.music.imageUrl}
                alt={music.music.title}
                fill
                className='object-cover rounded-t-xl'
              />
              <div className='absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent rounded-t-xl' />
            </div>

            <div className='absolute top-2 right-2 flex gap-2'>
              <Badge
                variant='secondary'
                className='bg-slate-700/80 text-white border-slate-600/50'
              >
                {music.music.genre}
              </Badge>
              {music.pointPrice > 0 && (
                <Badge className='bg-yellow-600/80 text-white border-yellow-500/50'>
                  <Coins className='w-3 h-3 mr-1' />
                  {music.pointPrice}
                </Badge>
              )}
            </div>
          </div>

          <div className='flex-1 min-h-0 overflow-y-auto p-4 space-y-4'>
            <div className='text-left space-y-1'>
              <DialogTitle className='text-lg font-bold text-white'>
                {music.music.title}
              </DialogTitle>
              <DialogDescription className='text-slate-300'>
                {music.music.artist}
              </DialogDescription>
              <p className='text-xs text-slate-400'>
                Created by {music.creatorEmail}
              </p>
            </div>

            {/* Audio Controls - Simple Play Button */}
            <div className='flex justify-center py-2'>
              <Button
                onClick={togglePlayback}
                className='bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 rounded-full w-16 h-16 p-0 shadow-lg hover:shadow-indigo-500/50 transition-all'
              >
                {isPlaying ? (
                  <Pause className='w-7 h-7' />
                ) : (
                  <Play className='w-7 h-7 ml-1' />
                )}
              </Button>
            </div>

            {(() => {
              const buttonVariant = music.isInUserCollection
                ? 'outline'
                : 'default';
              let buttonBgClass = '';
              if (music.isInUserCollection) {
                buttonBgClass =
                  'bg-green-600/20 border-green-500/50 text-green-300';
              } else if (music.pointPrice > 0) {
                buttonBgClass = 'bg-yellow-600 hover:bg-yellow-700';
              } else {
                buttonBgClass = 'bg-indigo-600 hover:bg-indigo-700';
              }

              let buttonIcon;
              if (isAddingToCollection) {
                buttonIcon = <Loader2 className='w-4 h-4 mr-2 animate-spin' />;
              } else if (music.isInUserCollection) {
                buttonIcon = <Check className='w-4 h-4 mr-2' />;
              } else {
                buttonIcon = <Plus className='w-4 h-4 mr-2' />;
              }

              let buttonText = 'Add to Collection (Free)';
              if (music.isInUserCollection) {
                buttonText = 'In Collection';
              } else if (music.pointPrice > 0) {
                buttonText = `Add for ${music.pointPrice} points`;
              }

              return (
                <Button
                  onClick={() => onAddToCollection(music.musicId)}
                  disabled={music.isInUserCollection || isAddingToCollection}
                  className={`w-full ${buttonBgClass}`}
                  variant={buttonVariant}
                >
                  {buttonIcon}
                  {buttonText}
                </Button>
              );
            })()}
          </div>

          <audio ref={audioRef} src={music.music.musicUrl} preload='metadata'>
            <track kind='captions' />
          </audio>
        </div>
      </DialogContent>
    </Dialog>
  );
}

const ITEMS_PER_PAGE = 12;

export function CommunityGalleryTab() {
  const [allMusics, setAllMusics] = useState<CommunityGalleryMusicItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMusic, setSelectedMusic] =
    useState<CommunityGalleryMusicItem | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isAddingToCollection, setIsAddingToCollection] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState<string>('all');
  const router = useRouter();
  const {
    points,
    isAuthenticated,
    refreshData: refreshUserPoints,
  } = useUserPoints();

  useEffect(() => {
    fetchCommunityGalleryMusic();
  }, []);

  const fetchCommunityGalleryMusic = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/community-gallery/music');
      const data = await response.json();

      if (response.ok && data.success) {
        setAllMusics(data.data || []);
        setCurrentPage(1);
      } else {
        console.error('Failed to fetch community gallery music:', data.error);
        toast.error('Failed to load community gallery music');
      }
    } catch (error) {
      console.error('Failed to fetch community gallery music:', error);
      toast.error('Failed to load community gallery music');
    } finally {
      setIsLoading(false);
    }
  };

  // Filter and search logic
  const filteredMusics = allMusics.filter(music => {
    const matchesSearch =
      music.music?.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      music.music?.artist.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGenre =
      genreFilter === 'all' || music.music?.genre === genreFilter;
    return matchesSearch && matchesGenre;
  });

  // Get unique genres for filter
  const genres = Array.from(
    new Set(allMusics.map(m => m.music?.genre).filter(Boolean))
  ).sort();

  // Pagination
  const totalPages = Math.ceil(filteredMusics.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const musics = filteredMusics.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleMusicClick = (music: CommunityGalleryMusicItem) => {
    setSelectedMusic(music);
    setIsPreviewOpen(true);
  };

  const handleAddToCollection = async (musicId: string) => {
    if (!isAuthenticated) {
      router.push('/auth/signin');
      return;
    }
    setIsAddingToCollection(true);
    try {
      const response = await fetch('/api/community-gallery/add-to-collection', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ musicId }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast.success(data.data.message);

        // Update the music item in the list
        setAllMusics(prev =>
          prev.map(music =>
            music.musicId === musicId
              ? { ...music, isInUserCollection: true }
              : music
          )
        );

        // Update selected music if it's the same one
        if (selectedMusic?.musicId === musicId) {
          setSelectedMusic(prev =>
            prev ? { ...prev, isInUserCollection: true } : null
          );
        }

        // Refresh user points
        await refreshUserPoints();

        // Close preview dialog
        setIsPreviewOpen(false);
      } else {
        toast.error(data.error?.message || 'Failed to add music to collection');
      }
    } catch (error) {
      console.error('Failed to add music to collection:', error);
      toast.error('Failed to add music to collection');
    } finally {
      setIsAddingToCollection(false);
    }
  };

  if (isLoading) {
    return (
      <div className='flex items-center justify-center py-12'>
        <Loader2 className='w-8 h-8 animate-spin text-muted-foreground' />
      </div>
    );
  }

  if (musics.length === 0) {
    return (
      <Card>
        <CardContent className='flex flex-col items-center justify-center py-12'>
          <Music className='w-16 h-16 text-muted-foreground mb-4' />
          <h3 className='text-lg font-semibold mb-2'>
            No Community Music Available
          </h3>
          <p className='text-muted-foreground text-center'>
            Check back later for new music from the community!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className='space-y-4'>
      <div className='flex items-center justify-between'>
        <h2 className='text-2xl font-bold'>Community Gallery</h2>
        <div className='flex items-center gap-2 px-3 py-2 rounded-lg bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800/50'>
          <Coins className='w-5 h-5 text-yellow-600 dark:text-yellow-400' />
          <span className='font-semibold text-yellow-900 dark:text-yellow-200'>
            {points} points
          </span>
        </div>
      </div>

      {/* Search and Filter */}
      <SearchFilter
        searchTerm={searchQuery}
        setSearchTerm={(value) => {
          setSearchQuery(value);
          setCurrentPage(1);
        }}
        filters={[
          {
            name: 'genre',
            value: genreFilter,
            options: [
              { value: 'all', label: 'All Genres' },
              ...genres
                .filter((genre): genre is string => Boolean(genre))
                .map(genre => ({ value: genre, label: genre }))
            ],
            onChange: (value) => {
              setGenreFilter(value);
              setCurrentPage(1);
            }
          }
        ]}
        clearFilters={() => {
          setSearchQuery('');
          setGenreFilter('all');
          setCurrentPage(1);
        }}
        hasActiveFilters={!!(searchQuery || genreFilter !== 'all')}
        filteredCount={filteredMusics.length}
      />

      {/* Results count */}
      <div className='text-sm text-muted-foreground'>
        Showing {musics.length > 0 ? startIndex + 1 : 0}-
        {Math.min(startIndex + ITEMS_PER_PAGE, filteredMusics.length)} of{' '}
        {filteredMusics.length} results
      </div>

      {/* Grid */}
      <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4'>
        {musics.map((music, index) => (
          <button
            key={music._id}
            className='w-full text-left cursor-pointer select-none group focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-xl p-1'
            onClick={() => handleMusicClick(music)}
          >
            <div className='relative w-full aspect-square max-w-[220px] mx-auto'>
              <div className='absolute inset-0 rounded-full bg-gradient-to-br from-slate-400/50 via-slate-700 to-slate-950 shadow-2xl border border-slate-700/60 group-hover:shadow-indigo-500/40 transition-all duration-300'>
                <div className='absolute inset-1 rounded-full border border-white/5' />
                <div className='absolute inset-2 rounded-full border border-white/10 opacity-70' />
                <div className='absolute inset-3 rounded-full overflow-hidden shadow-inner'>
                  <Image
                    src={music.music?.imageUrl || '/placeholder.jpg'}
                    alt={music.music?.title || music.title}
                    fill
                    priority={index < 4} // Prioritize first 4 images (above the fold)
                    className='object-cover rounded-full transition-transform duration-500 group-hover:scale-110'
                  />
                  <div className='absolute inset-0 rounded-full bg-gradient-to-t from-black/55 via-transparent to-transparent' />
                </div>
                <div className='absolute inset-7 rounded-full border border-white/15 animate-spin-slow group-hover:animate-[spin_6s_linear_infinite]' />

                <div className='absolute top-3 left-3 flex flex-col gap-1 text-[11px]'>
                  {music.isInUserCollection && (
                    <Badge className='bg-green-500/90 border border-green-400/30 text-white shadow-lg backdrop-blur-sm'>
                      <Check className='w-3 h-3 mr-1' />
                      Owned
                    </Badge>
                  )}
                </div>
                {music.pointPrice > 0 && (
                  <div className='absolute top-3 right-3'>
                    <Badge className='bg-yellow-500/90 border border-yellow-400/30 text-white shadow-lg backdrop-blur-sm'>
                      <Coins className='w-3 h-3 mr-1' />
                      {music.pointPrice}
                    </Badge>
                  </div>
                )}
              </div>
            </div>

            <div className='mt-2 text-center space-y-1'>
              <h4 className='font-semibold text-white text-sm truncate group-hover:text-indigo-300 transition-colors duration-200'>
                {music.music?.title || music.title}
              </h4>
              <p className='text-xs text-slate-400 truncate'>
                {music.music?.artist || music.artist}
              </p>
              <p className='text-[11px] uppercase tracking-wide text-slate-500'>
                {music.music?.genre || 'Unknown'}
              </p>
              {music.pointPrice > 0 ? (
                <p className='text-[11px] text-yellow-300 font-semibold'>
                  {music.pointPrice} points
                </p>
              ) : (
                <p className='text-[11px] text-green-300 font-semibold'>
                  Free to add
                </p>
              )}
            </div>
          </button>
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

      <MusicPreviewDialog
        music={selectedMusic}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        onAddToCollection={handleAddToCollection}
        isAddingToCollection={isAddingToCollection}
      />
    </div>
  );
}

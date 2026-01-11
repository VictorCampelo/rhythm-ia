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
import { useUserPoints } from '@/hooks/use-user-points';
import {
  Check,
  Coins,
  Loader2,
  Music,
  Pause,
  Play,
  Plus
} from 'lucide-react';
import Image from 'next/image';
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

            {/* Add to Collection Button */}
            <Button
              onClick={() => onAddToCollection(music.musicId)}
              disabled={music.isInUserCollection || isAddingToCollection}
              className={`w-full ${music.isInUserCollection
                ? 'bg-green-600/20 border-green-500/50 text-green-300'
                : music.pointPrice > 0
                  ? 'bg-yellow-600 hover:bg-yellow-700'
                  : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              variant={music.isInUserCollection ? 'outline' : 'default'}
            >
              {isAddingToCollection ? (
                <Loader2 className='w-4 h-4 mr-2 animate-spin' />
              ) : music.isInUserCollection ? (
                <Check className='w-4 h-4 mr-2' />
              ) : (
                <Plus className='w-4 h-4 mr-2' />
              )}
              {music.isInUserCollection
                ? 'In Collection'
                : music.pointPrice > 0
                  ? `Add for ${music.pointPrice} points`
                  : 'Add to Collection (Free)'}
            </Button>
          </div>

          <audio ref={audioRef} src={music.music.musicUrl} preload='metadata' />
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
  const { points, refreshData: refreshUserPoints } = useUserPoints();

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
  const musics = filteredMusics.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const handleMusicClick = (music: CommunityGalleryMusicItem) => {
    setSelectedMusic(music);
    setIsPreviewOpen(true);
  };

  const handleAddToCollection = async (musicId: string) => {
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
      </div>

      {/* Results count */}
      <div className='text-sm text-muted-foreground'>
        Showing {musics.length > 0 ? startIndex + 1 : 0}-
        {Math.min(startIndex + ITEMS_PER_PAGE, filteredMusics.length)} of{' '}
        {filteredMusics.length} results
      </div>

      {/* Grid */}
      <div className='grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3'>
        {musics.map(music => (
          <Card
            key={music._id}
            className='overflow-hidden cursor-pointer hover:shadow-lg transition-shadow'
          >
            {/* Enhanced CD Vinyl Design */}
            <div className='relative h-36 w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-3 overflow-hidden'>
              {/* Background glow effect */}
              <div className='absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-transparent' />
              <div className='relative w-28 h-28'>
                {/* Outer vinyl ring with enhanced gradient */}
                <div className='absolute inset-0 rounded-full bg-gradient-to-br from-slate-600 via-slate-700 to-black shadow-xl border border-slate-600/30' />

                {/* Vinyl grooves effect */}
                <div className='absolute inset-0.5 rounded-full border border-slate-500/20' />
                <div className='absolute inset-1 rounded-full border border-slate-500/15' />
                <div className='absolute inset-1.5 rounded-full border border-slate-500/10' />

                {/* CD/Vinyl with rotating image */}
                <div className='absolute inset-2 rounded-full overflow-hidden animate-spin-slow shadow-inner'>
                  <Image
                    src={music.music?.imageUrl || '/placeholder.jpg'}
                    alt={music.music?.title || music.title}
                    fill
                    className='object-cover'
                    priority
                  />
                  {/* Image overlay for vinyl effect */}
                  <div className='absolute inset-0 bg-gradient-to-br from-transparent via-black/5 to-black/20' />
                </div>

                {/* Center label with enhanced design */}
                <div className='absolute inset-10 rounded-full bg-gradient-to-br from-indigo-500 via-indigo-600 to-indigo-800 shadow-lg border border-indigo-400/30' />

                {/* Center dot */}
                <div className='absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-slate-900 shadow-sm' />

                {/* Enhanced shine effect */}
                <div className='absolute inset-0 rounded-full bg-gradient-to-br from-white/20 via-white/5 to-transparent' />
                <div className='absolute top-2 left-2 w-4 h-4 rounded-full bg-white/10 blur-sm' />
              </div>

              {/* Enhanced badges with better positioning */}
              <div className='absolute top-2 right-2 flex flex-col gap-1'>
                {music.isInUserCollection && (
                  <Badge className='bg-green-500/90 hover:bg-green-500 text-white text-xs shadow-lg backdrop-blur-sm border border-green-400/30'>
                    <Check className='w-2.5 h-2.5 mr-0.5' />
                    Owned
                  </Badge>
                )}
                {music.pointPrice > 0 && (
                  <Badge className='bg-yellow-500/90 hover:bg-yellow-500 text-white text-xs shadow-lg backdrop-blur-sm border border-yellow-400/30'>
                    <Coins className='w-2.5 h-2.5 mr-0.5' />
                    {music.pointPrice}
                  </Badge>
                )}
              </div>

              {/* Subtle reflection effect at bottom */}
              <div className='absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-slate-900/20 to-transparent' />
            </div>

            <CardHeader className='p-2'>
              <CardTitle className='line-clamp-1 text-sm'>
                {music.music?.title || music.title}
              </CardTitle>
              <CardDescription className='line-clamp-1 text-xs'>
                {music.music?.artist || music.artist}
              </CardDescription>
            </CardHeader>
            <CardContent className='p-2'>
              <div className='flex gap-1'>
                <Button
                  size='sm'
                  variant='outline'
                  onClick={e => {
                    e.stopPropagation();
                    handleMusicClick(music);
                  }}
                  title='Preview music'
                  className='flex-1 h-7 text-xs'
                >
                  <Play className='w-3 h-3 mr-0.5' />
                  Play
                </Button>
                <Button
                  size='sm'
                  onClick={e => {
                    e.stopPropagation();
                    handleMusicClick(music);
                  }}
                  disabled={music.isInUserCollection}
                  className='flex-1 h-7 text-xs'
                >
                  {music.isInUserCollection ? (
                    <Check className='w-3 h-3' />
                  ) : (
                    <Plus className='w-3 h-3' />
                  )}
                </Button>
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

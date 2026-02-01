'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { SearchFilter } from '@/components/ui/search-filter';
import { useUserPoints } from '@/hooks/use-user-points';
import { useIntl } from '@/providers/IntlProvider';
import { Check, Coins, Loader2, Music, Pause, Play, Plus } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { MusicCard } from './shared/MusicCard';
import { SongDetailModalShell } from './shared/SongDetailModalShell';
import { TabEmptyState } from './shared/TabEmptyState';
import { TabFilterHeader } from './shared/TabFilterHeader';
import { TabLayout } from './shared/TabLayout';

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
  const { t } = useIntl();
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
    <SongDetailModalShell
      open={isOpen}
      onOpenChange={onClose}
      imageSlot={
        <Image
          src={music.music.imageUrl}
          alt={music.music.title}
          fill
          className='object-cover rounded-t-xl'
        />
      }
      topRightSlot={
        <div className='flex gap-2'>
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
      }
    >
      <div className='p-4 space-y-4'>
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

          let buttonText = t(
            'tabs.communityGallery.addToCollectionFree',
            'songs'
          );
          if (music.isInUserCollection) {
            buttonText = t('tabs.communityGallery.inCollection', 'songs');
          } else if (music.pointPrice > 0) {
            buttonText = t(
              'tabs.communityGallery.addForPoints',
              'songs'
            ).replace('{points}', String(music.pointPrice));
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

        <audio ref={audioRef} src={music.music.musicUrl} preload='metadata'>
          <track kind='captions' />
        </audio>
      </div>
    </SongDetailModalShell>
  );
}

const ITEMS_PER_PAGE = 12;

export function CommunityGalleryTab() {
  const { t } = useIntl();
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
  const { isAuthenticated, refreshData: refreshUserPoints } = useUserPoints();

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
        toast.error(t('tabs.communityGallery.errors.loadFailed', 'songs'));
      }
    } catch (error) {
      console.error('Failed to fetch community gallery music:', error);
      toast.error(t('tabs.communityGallery.errors.loadFailed', 'songs'));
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

        // Update the music item in the list - optimized to prevent all cards re-rendering
        const musicIndex = allMusics.findIndex(m => m.musicId === musicId);
        if (musicIndex !== -1) {
          setAllMusics(prev => {
            const newMusics = [...prev];
            newMusics[musicIndex] = {
              ...newMusics[musicIndex],
              isInUserCollection: true,
            };
            return newMusics;
          });
        }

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
        toast.error(
          data.error?.message ||
            t('tabs.communityGallery.errors.addFailed', 'songs')
        );
      }
    } catch (error) {
      console.error('Failed to add music to collection:', error);
      toast.error(t('tabs.communityGallery.errors.addFailed', 'songs'));
    } finally {
      setIsAddingToCollection(false);
    }
  };

  if (isLoading) {
    return (
      <TabLayout showBackground header={null}>
        <div className='flex items-center justify-center py-12'>
          <Loader2 className='w-8 h-8 animate-spin text-slate-400' />
        </div>
      </TabLayout>
    );
  }

  if (musics.length === 0) {
    return (
      <TabLayout showBackground header={null}>
        <TabEmptyState
          icon={Music}
          title={t('tabs.communityGallery.empty.title', 'songs')}
          description={t('tabs.communityGallery.empty.description', 'songs')}
        />
      </TabLayout>
    );
  }

  return (
    <>
      <TabLayout
        showBackground
        header={
          <TabFilterHeader title={t('tabs.communityGallery.label', 'songs')}>
            <SearchFilter
              searchTerm={searchQuery}
              setSearchTerm={value => {
                setSearchQuery(value);
                setCurrentPage(1);
              }}
              filters={[
                {
                  name: 'genre',
                  value: genreFilter,
                  options: [
                    {
                      value: 'all',
                      label: t('tabs.communityGallery.allGenres', 'songs'),
                    },
                    ...genres
                      .filter((genre): genre is string => Boolean(genre))
                      .map(genre => ({ value: genre, label: genre })),
                  ],
                  onChange: value => {
                    setGenreFilter(value);
                    setCurrentPage(1);
                  },
                },
              ]}
              clearFilters={() => {
                setSearchQuery('');
                setGenreFilter('all');
                setCurrentPage(1);
              }}
              hasActiveFilters={!!(searchQuery || genreFilter !== 'all')}
              filteredCount={filteredMusics.length}
            />
          </TabFilterHeader>
        }
      >
        <div className='text-sm text-slate-400 mb-2'>
          {t('tabs.communityGallery.showingResults', 'songs')
            .replace('{start}', String(musics.length > 0 ? startIndex + 1 : 0))
            .replace(
              '{end}',
              String(
                Math.min(startIndex + ITEMS_PER_PAGE, filteredMusics.length)
              )
            )
            .replace('{total}', String(filteredMusics.length))}
        </div>
        <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 pb-10 pt-2'>
          {musics.map((music, index) => (
            <MusicCard
              key={music._id}
              imageUrl={music.music?.imageUrl || '/placeholder.jpg'}
              title={music.music?.title || music.title}
              artist={music.music?.artist || music.artist}
              onClick={() => handleMusicClick(music)}
              imagePriority={index < 4}
              badgesLeft={
                music.isInUserCollection ? (
                  <Badge className='bg-green-500/90 border border-green-400/30 text-white shadow-lg backdrop-blur-sm'>
                    <Check className='w-3 h-3 mr-1' />
                    {t('tabs.communityGallery.owned', 'songs')}
                  </Badge>
                ) : null
              }
              badgesRight={
                music.pointPrice > 0 ? (
                  <Badge className='bg-yellow-500/90 border border-yellow-400/30 text-white shadow-lg backdrop-blur-sm'>
                    <Coins className='w-3 h-3 mr-1' />
                    {music.pointPrice}
                  </Badge>
                ) : null
              }
              subtitle={
                <>
                  <p className='text-[11px] uppercase tracking-wide text-slate-500'>
                    {music.music?.genre ||
                      t('tabs.communityGallery.unknownGenre', 'songs')}
                  </p>
                  {music.pointPrice > 0 ? (
                    <p className='text-[11px] text-yellow-300 font-semibold'>
                      {music.pointPrice}{' '}
                      {t('tabs.communityGallery.points', 'songs')}
                    </p>
                  ) : (
                    <p className='text-[11px] text-green-300 font-semibold'>
                      {t('tabs.communityGallery.freeToAdd', 'songs')}
                    </p>
                  )}
                </>
              }
            />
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
              {t('previous', 'common')}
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
              {t('next', 'common')}
            </Button>
          </div>
        )}
      </TabLayout>

      <MusicPreviewDialog
        music={selectedMusic}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        onAddToCollection={handleAddToCollection}
        isAddingToCollection={isAddingToCollection}
      />
    </>
  );
}

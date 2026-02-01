'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { SearchFilter } from '@/components/ui/search-filter';
import { useUserPoints } from '@/hooks/use-user-points';
import { useIntl } from '@/providers/IntlProvider';
import {
  Check,
  Coins,
  Crown,
  Loader2,
  Pause,
  Play,
  ShoppingCart,
} from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { MusicCard } from './shared/MusicCard';
import { SongDetailModalShell } from './shared/SongDetailModalShell';
import { TabEmptyState } from './shared/TabEmptyState';
import { TabFilterHeader } from './shared/TabFilterHeader';
import { TabLayout } from './shared/TabLayout';

interface PremiumSong {
  _id: string;
  songId: string;
  title: string;
  artist: string;
  genre: string;
  difficulty: string | number;
  imageUrl: string;
  musicUrl: string;
  duration?: number;
  bpm?: number;
  price?: number;
  pointPrice?: number;
  accessLevel?: 'free' | 'premium' | 'premium_plus';
  isPurchased: boolean;
}

interface MusicPreviewDialogProps {
  music: PremiumSong | null;
  isOpen: boolean;
  onClose: () => void;
  onPurchase: (songId: string) => void;
  isPurchasing: boolean;
}

function MusicPreviewDialog({
  music,
  isOpen,
  onClose,
  onPurchase,
  isPurchasing,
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
    if (!audioRef.current || !music) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  if (!music) return null;

  const songPrice = music.price || music.pointPrice || 0;

  return (
    <SongDetailModalShell
      open={isOpen}
      onOpenChange={onClose}
      imageSlot={
        <Image
          src={music.imageUrl}
          alt={music.title}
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
            {music.genre}
          </Badge>
          {music.accessLevel === 'premium_plus' && (
            <Badge className='bg-purple-600/80 text-white border-purple-500/50'>
              <Crown className='w-3 h-3 mr-1' />
              Premium Plus
            </Badge>
          )}
          {songPrice > 0 && (
            <Badge className='bg-yellow-600/80 text-white border-yellow-500/50'>
              <Coins className='w-3 h-3 mr-1' />
              {songPrice}
            </Badge>
          )}
        </div>
      }
    >
      <div className='p-4 space-y-4'>
        <div className='text-left space-y-1'>
          <DialogTitle className='text-lg font-bold text-white'>
            {music.title}
          </DialogTitle>
          <DialogDescription className='text-slate-300'>
            {music.artist}
          </DialogDescription>
        </div>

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
          const buttonVariant = music.isPurchased ? 'outline' : 'default';
          let buttonBgClass = '';
          if (music.isPurchased) {
            buttonBgClass =
              'bg-green-600/20 border-green-500/50 text-green-300';
          } else {
            buttonBgClass =
              'bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700';
          }

          let buttonIcon;
          if (isPurchasing) {
            buttonIcon = <Loader2 className='w-4 h-4 mr-2 animate-spin' />;
          } else if (music.isPurchased) {
            buttonIcon = <Check className='w-4 h-4 mr-2' />;
          } else {
            buttonIcon = <ShoppingCart className='w-4 h-4 mr-2' />;
          }

          let buttonText = t('tabs.premium.purchase', 'songs').replace(
            '{points}',
            String(songPrice)
          );
          if (music.isPurchased) {
            buttonText = t('tabs.premium.owned', 'songs');
          }

          return (
            <Button
              onClick={() => onPurchase(music.songId)}
              disabled={music.isPurchased || isPurchasing}
              className={`w-full ${buttonBgClass}`}
              variant={buttonVariant}
            >
              {buttonIcon}
              {buttonText}
            </Button>
          );
        })()}

        <audio ref={audioRef} src={music.musicUrl} preload='metadata'>
          <track kind='captions' />
        </audio>
      </div>
    </SongDetailModalShell>
  );
}

const ITEMS_PER_PAGE = 12;

export function PremiumSongsTab() {
  const { t } = useIntl();
  const [allSongs, setAllSongs] = useState<PremiumSong[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSong, setSelectedSong] = useState<PremiumSong | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState<string>('all');
  const router = useRouter();
  const { isAuthenticated, refreshData: refreshUserPoints } = useUserPoints();

  useEffect(() => {
    fetchPremiumSongs();
  }, []);

  const fetchPremiumSongs = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/songs/premium');
      const data = await response.json();

      if (response.ok && data.success) {
        setAllSongs(data.data.songs || []);
        setCurrentPage(1);
      } else {
        console.error('Failed to fetch premium songs:', data.error);
        toast.error(t('tabs.premium.errors.loadFailed', 'songs'));
      }
    } catch (error) {
      console.error('Failed to fetch premium songs:', error);
      toast.error(t('tabs.premium.errors.loadFailed', 'songs'));
    } finally {
      setIsLoading(false);
    }
  };

  const filteredSongs = allSongs.filter(song => {
    const matchesSearch =
      song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      song.artist.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGenre = genreFilter === 'all' || song.genre === genreFilter;
    return matchesSearch && matchesGenre;
  });

  const genres = Array.from(
    new Set(allSongs.map(s => s.genre).filter(Boolean))
  ).sort();

  const totalPages = Math.ceil(filteredSongs.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const songs = filteredSongs.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleSongClick = (song: PremiumSong) => {
    setSelectedSong(song);
    setIsPreviewOpen(true);
  };

  const handlePurchase = async (songId: string) => {
    if (!isAuthenticated) {
      router.push('/auth/signin');
      return;
    }
    setIsPurchasing(true);
    try {
      const response = await fetch('/api/songs/premium', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ songId }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast.success(data.data.message);

        // Update the song item in the list - optimized to prevent all cards re-rendering
        const songIndex = allSongs.findIndex(s => s.songId === songId);
        if (songIndex !== -1) {
          setAllSongs(prev => {
            const newSongs = [...prev];
            newSongs[songIndex] = { ...newSongs[songIndex], isPurchased: true };
            return newSongs;
          });
        }

        if (selectedSong?.songId === songId) {
          setSelectedSong(prev =>
            prev ? { ...prev, isPurchased: true } : null
          );
        }

        await refreshUserPoints();
        setIsPreviewOpen(false);
      } else {
        toast.error(
          data.error?.message ||
            t('tabs.premium.errors.purchaseFailed', 'songs')
        );
      }
    } catch (error) {
      console.error('Failed to purchase song:', error);
      toast.error(t('tabs.premium.errors.purchaseFailed', 'songs'));
    } finally {
      setIsPurchasing(false);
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

  if (songs.length === 0) {
    return (
      <TabLayout showBackground header={null}>
        <TabEmptyState
          icon={Crown}
          title={t('tabs.premium.empty.title', 'songs')}
          description={t('tabs.premium.empty.description', 'songs')}
        />
      </TabLayout>
    );
  }

  return (
    <>
      <TabLayout
        showBackground
        header={
          <TabFilterHeader title={t('tabs.premium.label', 'songs')}>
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
                      label: t('tabs.premium.allGenres', 'songs'),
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
              filteredCount={filteredSongs.length}
            />
          </TabFilterHeader>
        }
      >
        <div className='text-sm text-slate-400 mb-2'>
          {t('tabs.premium.showingResults', 'songs')
            .replace('{start}', String(songs.length > 0 ? startIndex + 1 : 0))
            .replace(
              '{end}',
              String(
                Math.min(startIndex + ITEMS_PER_PAGE, filteredSongs.length)
              )
            )
            .replace('{total}', String(filteredSongs.length))}
        </div>
        <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 pb-10 pt-2'>
          {songs.map((song, index) => {
            const songPrice = song.price || song.pointPrice || 0;
            return (
              <MusicCard
                key={song._id}
                imageUrl={song.imageUrl || '/placeholder.jpg'}
                title={song.title}
                artist={song.artist}
                onClick={() => handleSongClick(song)}
                imagePriority={index < 4}
                badgesLeft={
                  song.isPurchased ? (
                    <Badge className='bg-green-500/90 border border-green-400/30 text-white shadow-lg backdrop-blur-sm'>
                      <Check className='w-3 h-3 mr-1' />
                      {t('tabs.premium.owned', 'songs')}
                    </Badge>
                  ) : song.accessLevel === 'premium_plus' ? (
                    <Badge className='bg-purple-500/90 border border-purple-400/30 text-white shadow-lg backdrop-blur-sm'>
                      <Crown className='w-3 h-3 mr-1' />
                      Plus
                    </Badge>
                  ) : null
                }
                badgesRight={
                  songPrice > 0 ? (
                    <Badge className='bg-yellow-500/90 border border-yellow-400/30 text-white shadow-lg backdrop-blur-sm'>
                      <Coins className='w-3 h-3 mr-1' />
                      {songPrice}
                    </Badge>
                  ) : null
                }
                subtitle={
                  <>
                    <p className='text-[11px] uppercase tracking-wide text-slate-500'>
                      {song.genre || t('tabs.premium.unknownGenre', 'songs')}
                    </p>
                    <p className='text-[11px] text-yellow-300 font-semibold'>
                      {songPrice} {t('tabs.premium.points', 'songs')}
                    </p>
                  </>
                }
              />
            );
          })}
        </div>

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
        music={selectedSong}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        onPurchase={handlePurchase}
        isPurchasing={isPurchasing}
      />
    </>
  );
}

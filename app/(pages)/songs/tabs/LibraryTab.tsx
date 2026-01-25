'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { useAccessControl } from '@/hooks/use-access-control';
import { Music as MusicType } from '@/lib/types/collections';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Image from 'next/image';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { SearchFilter } from '../../../components/ui/search-filter';
import { DetailedSongDialog } from './library/DetailedSongDialog';
import { PremiumNotice } from './library/PremiumNotice';
import { SongCard } from './library/SongCard';

interface LibraryTabProps {
  onStartPreloaded: (music: MusicType, difficulty: Difficulty) => void;
  isLoggedIn: boolean;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 20,
    scale: 0.95,
  },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 25,
    },
  },
};

const backdropVariants = {
  hidden: {
    opacity: 0,
    scale: 1.05,
    filter: 'blur(10px)',
  },
  visible: {
    opacity: 1,
    scale: 1,
    filter: 'blur(20px)',
    transition: {
      duration: 0.6,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
  exit: {
    opacity: 0,
    scale: 1.05,
    filter: 'blur(10px)',
    transition: {
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

export default function LibraryTab({
  onStartPreloaded,
  isLoggedIn,
}: LibraryTabProps) {
  const shouldReduceMotion = useReducedMotion();
  const { isPremium, isPremiumPlus } = useAccessControl();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [selectedSeason, setSelectedSeason] = useState('all');
  const [selectedGameDifficulty, setSelectedGameDifficulty] =
    useState<Difficulty>('medium');
  const [detailedSong, setDetailedSong] = useState<MusicType | null>(null);
  const [hoveredSong, setHoveredSong] = useState<MusicType | null>(null);
  const [musics, setMusics] = useState<MusicType[]>([]);
  const [loading, setLoading] = useState(true);
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchMusic = async () => {
      setLoading(true);
      try {
        let res;
        if (isLoggedIn) {
          res = await fetch(
            '/api/musics?includeUserStats=true&includeSeasons=true'
          );
        } else {
          res = await fetch('/api/musics?includeSeasons=true');
        }

        // Check if response is OK and has content
        if (!res.ok) {
          console.error('API response not OK:', res.status, res.statusText);
          setMusics([]);
          return;
        }

        // Check if response body exists
        const contentType = res.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          console.error('Response is not JSON:', contentType);
          setMusics([]);
          return;
        }

        // Get text first to check if response is empty
        const text = await res.text();
        if (!text || text.trim() === '') {
          console.error('Response body is empty');
          setMusics([]);
          return;
        }

        // Parse JSON
        const data = JSON.parse(text);

        // Handle API response format
        const musicArray = data?.data || data;
        setMusics(Array.isArray(musicArray) ? musicArray : []);
      } catch (error) {
        console.error('Failed to fetch music:', error);
        // Set to empty array if there's an error
        setMusics([]);
      } finally {
        setLoading(false);
      }
    };
    fetchMusic();
  }, [isLoggedIn]);

  const handleImageError = (songId: string) => {
    setImageErrors(prev => new Set(prev).add(songId));
  };

  const canAccessSong = useCallback(
    (song: MusicType): boolean => {
      if (!song.isPremium && !song.isExclusive) return true;

      if (song.accessLevel) {
        if (song.accessLevel === 'free') return true;
        if (song.accessLevel === 'premium' && (isPremium() || isPremiumPlus()))
          return true;
        if (song.accessLevel === 'premium_plus' && isPremiumPlus()) return true;
        return false;
      }

      if (song.premiumLevel) {
        if (song.premiumLevel === 'basic') return true;
        if (song.premiumLevel === 'premium' && (isPremium() || isPremiumPlus()))
          return true;
        if (song.premiumLevel === 'premium_plus' && isPremiumPlus())
          return true;
        return false;
      }

      if (song.isExclusive) {
        return isPremium() || isPremiumPlus();
      }

      if (song.isPremium) {
        return isPremium() || isPremiumPlus();
      }

      return true;
    },
    [isPremium, isPremiumPlus]
  );

  const genres: string[] = useMemo(() => {
    if (!Array.isArray(musics) || musics.length === 0) return [];
    const allGenres = [...new Set(musics.map(song => song.genre))];
    return ['all', ...allGenres];
  }, [musics]);

  const seasons: string[] = useMemo(() => {
    if (!Array.isArray(musics) || musics.length === 0) return [];
    const allSeasons = [
      ...new Set(
        musics
          .map(song => song.season?.name)
          .filter((name): name is string => Boolean(name))
      ),
    ];
    return ['all', ...allSeasons];
  }, [musics]);

  const filteredSongs: MusicType[] = useMemo(() => {
    if (!Array.isArray(musics)) return [];
    const filtered = musics.filter(song => {
      const matchesSearch =
        song.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        song.artist.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesGenre =
        selectedGenre === 'all' || song.genre === selectedGenre;
      const hasAccess = canAccessSong(song);

      return matchesSearch && matchesGenre && hasAccess;
    });

    return filtered;
  }, [musics, searchTerm, selectedGenre, canAccessSong]);

  const handleSongClick = useCallback((song: MusicType) => {
    setDetailedSong(song);
  }, []);

  return (
    <div className='relative h-full flex flex-col'>
      <AnimatePresence mode='wait'>
        {detailedSong && (
          <motion.div
            key='backdrop'
            variants={backdropVariants}
            initial='hidden'
            animate='visible'
            exit='exit'
            className='absolute inset-0 w-full h-full -z-10 will-change-transform'
          >
            {detailedSong.imageUrl && (
              <Image
                src={detailedSong.imageUrl}
                alt='Song artwork background'
                fill
                className='object-cover scale-110'
                loading='lazy'
                onError={() =>
                  handleImageError(
                    detailedSong.songId || detailedSong._id?.toString() || ''
                  )
                }
              />
            )}
            <div className='absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/90 to-slate-900/60' />
          </motion.div>
        )}
      </AnimatePresence>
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
          <h2 className='text-4xl font-bold text-white'>Library</h2>
          <SearchFilter
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            filters={[
              {
                name: 'genre',
                value: selectedGenre,
                options: genres.map(genre => ({
                  value: genre,
                  label: genre === 'all'
                    ? 'All Genres'
                    : genre
                })),
                onChange: (value) => setSelectedGenre(value)
              },
              {
                name: 'difficulty',
                value: selectedDifficulty,
                options: [
                  { value: 'all', label: 'All Difficulties' },
                  { value: 'easy', label: 'Easy' },
                  { value: 'normal', label: 'Normal' },
                  { value: 'hard', label: 'Hard' },
                  { value: 'expert', label: 'Expert' },
                  { value: 'master', label: 'Master' }
                ],
                onChange: (value) => setSelectedDifficulty(value)
              },
              {
                name: 'season',
                value: selectedSeason,
                options: seasons.map(season => ({
                  value: season,
                  label: season === 'all'
                    ? 'All Seasons'
                    : season
                })),
                onChange: (value) => setSelectedSeason(value)
              }
            ]}
            clearFilters={() => {
              setSearchTerm('');
              setSelectedGenre('all');
              setSelectedDifficulty('all');
              setSelectedSeason('all');
            }}
            hasActiveFilters={!!(searchTerm || selectedGenre !== 'all' || selectedDifficulty !== 'all' || selectedSeason !== 'all')}
            filteredCount={filteredSongs.length}
          />
        </motion.div>

        <div className='flex-1 overflow-y-auto min-h-0 px-3 sm:px-6 mb-4 sm:mb-6'>
          <motion.div
            variants={containerVariants}
            initial='hidden'
            animate='show'
            className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 pb-10 pt-10'
          >
            {loading
              ? [...Array(12)].map((_, i) => (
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
              : Array.isArray(filteredSongs)
                ? filteredSongs.map((song, index) => (
                  <SongCard
                    key={song._id?.toString() || song.songId || `song-${index}`}
                    song={song}
                    isLoggedIn={isLoggedIn}
                    onClick={() => handleSongClick(song)}
                    shouldReduceMotion={!!shouldReduceMotion}
                    handleImageError={handleImageError}
                    imageErrors={imageErrors}
                    onHover={setHoveredSong}
                  />
                ))
                : null}
          </motion.div>
        </div>

        <PremiumNotice isLoggedIn={isLoggedIn} />
      </div>

      <DetailedSongDialog
        detailedSong={detailedSong}
        open={!!detailedSong}
        onClose={() => setDetailedSong(null)}
        isLoggedIn={isLoggedIn}
        selectedGameDifficulty={selectedGameDifficulty}
        setSelectedGameDifficulty={setSelectedGameDifficulty}
        onStartPreloaded={onStartPreloaded}
        handleImageError={handleImageError}
        imageErrors={imageErrors}
      />

      <AnimatePresence>
        {hoveredSong && hoveredSong.imageUrl && (
          <motion.div
            key={
              hoveredSong.songId ||
              hoveredSong._id?.toString() ||
              hoveredSong.title
            }
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className='pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-2xl'
          >
            <Image
              src={hoveredSong.imageUrl}
              alt={hoveredSong.title}
              fill
              className='object-cover scale-110 blur-md opacity-75'
            />
            <div className='absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/60 to-slate-900/45' />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

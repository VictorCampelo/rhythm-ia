'use client';

import { Music as MusicType } from '@/lib/types/collections';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { AnimatePresence } from 'framer-motion';
import { ChevronLeft, Home } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { PremiumNotice } from './library/PremiumNotice';
import { SearchAndFilterSection } from './library/SearchAndFilterSection';
import { ImmersiveRightPanel } from './library/components/ImmersiveRightPanel';
import { SongListItem } from './library/components/SongListItem';

interface LibraryTabProps {
  onStartPreloaded: (music: MusicType, difficulty: Difficulty) => void;
  isLoggedIn: boolean;
}

export default function LibraryTab({
  onStartPreloaded: _onStartPreloaded,
  isLoggedIn,
}: LibraryTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [selectedSeason, setSelectedSeason] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [detailedSong, setDetailedSong] = useState<MusicType | null>(null);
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

        if (!res.ok) {
          console.error('API response not OK:', res.status, res.statusText);
          setMusics([]);
          return;
        }

        const contentType = res.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          console.error('Response is not JSON:', contentType);
          setMusics([]);
          return;
        }

        const text = await res.text();
        if (!text || text.trim() === '') {
          console.error('Response body is empty');
          setMusics([]);
          return;
        }

        const data = JSON.parse(text);
        const musicArray = data?.data || data;
        setMusics(Array.isArray(musicArray) ? musicArray : []);

        // Auto-select first song if available
        if (Array.isArray(musicArray) && musicArray.length > 0) {
          setDetailedSong(musicArray[0]);
        }
      } catch (error) {
        console.error('Failed to fetch music:', error);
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

  const canAccessSong = useCallback((_song: MusicType): boolean => {
    // Simplified access check - you can expand this
    return true;
  }, []);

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

  const clearFilters = useCallback(() => {
    setSearchTerm('');
    setSelectedGenre('all');
    setSelectedDifficulty('all');
    setSelectedSeason('all');
  }, []);

  const handleSongClick = useCallback((song: MusicType) => {
    setDetailedSong(song);
  }, []);

  const hasActiveFilters =
    searchTerm ||
    selectedGenre !== 'all' ||
    selectedDifficulty !== 'all' ||
    selectedSeason !== 'all';

  return (
    <div className='relative h-full flex overflow-hidden bg-slate-900'>
      {/* Two Column Layout */}
      <div className='flex w-full h-full'>
        {/* Left Panel - Song List (30-40%) */}
        <div className='w-[35%] flex-shrink-0 flex flex-col bg-slate-900/95 backdrop-blur-xl border-r border-slate-700/50'>
          {/* Top Navigation Bar */}
          <div className='flex-shrink-0 flex items-center gap-2 p-4 border-b border-slate-700/50'>
            <button className='w-10 h-10 flex items-center justify-center bg-blue-500/20 hover:bg-blue-500/30 rounded-lg text-blue-300 transition-colors'>
              <ChevronLeft className='w-5 h-5' />
            </button>
            <button className='w-10 h-10 flex items-center justify-center bg-blue-500/20 hover:bg-blue-500/30 rounded-lg text-blue-300 transition-colors'>
              <Home className='w-5 h-5' />
            </button>
            <div className='flex-1 flex items-center justify-center'>
              <div className='bg-white/10 px-6 py-2 rounded-lg'>
                <div className='text-white font-semibold text-lg'>挑战</div>
                <div className='text-slate-300 text-xs text-center'>
                  CHALLENGE
                </div>
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className='flex-shrink-0 p-4 border-b border-slate-700/50'>
            <SearchAndFilterSection
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              showFilters={showFilters}
              setShowFilters={setShowFilters}
              selectedGenre={selectedGenre}
              setSelectedGenre={setSelectedGenre}
              selectedDifficulty={selectedDifficulty}
              setSelectedDifficulty={setSelectedDifficulty}
              selectedSeason={selectedSeason}
              setSelectedSeason={setSelectedSeason}
              genres={genres}
              seasons={seasons}
              clearFilters={clearFilters}
              hasActiveFilters={!!hasActiveFilters}
              filteredSongsCount={filteredSongs.length}
            />
          </div>

          {/* Song List */}
          <div className='flex-1 overflow-y-auto p-4 space-y-3'>
            {loading ? (
              <div className='space-y-3'>
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className='h-24 bg-slate-800/40 rounded-lg animate-pulse'
                  />
                ))}
              </div>
            ) : (
              <AnimatePresence>
                {filteredSongs.map(song => (
                  <SongListItem
                    key={
                      song._id?.toString() ||
                      song.songId ||
                      `song-${Math.random()}`
                    }
                    song={song}
                    isSelected={
                      detailedSong?.songId === song.songId ||
                      detailedSong?._id?.toString() === song._id?.toString()
                    }
                    onClick={() => handleSongClick(song)}
                    imageErrors={imageErrors}
                    handleImageError={handleImageError}
                  />
                ))}
              </AnimatePresence>
            )}
          </div>

          <PremiumNotice isLoggedIn={isLoggedIn} />
        </div>

        {/* Right Panel - Immersive Visual (60-70%) */}
        <div className='flex-1 relative'>
          <ImmersiveRightPanel song={detailedSong} />
        </div>
      </div>
    </div>
  );
}

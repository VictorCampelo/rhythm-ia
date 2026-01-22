'use client';

import { Music as MusicType } from '@/lib/types/collections';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { useUserData } from '@/contexts/UserDataContext';
import { useIntl } from '@/providers/IntlProvider';
import { useSession } from 'next-auth/react';
import { useAccessControl } from '@/hooks/use-access-control';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import {
  ArrowUpDown,
  ChevronLeft,
  Filter,
  Home,
  Search,
  Music,
  Users,
  UploadCloud,
  FileMusic,
} from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { CascadingSongList } from './components/CascadingSongList';
import { GameLikeRightPanel } from './components/GameLikeRightPanel';
import { ExperimentalHeaderIcons } from '@/components/layout/ExperimentalHeaderIcons';

export default function ExperimentalPage() {
  const router = useRouter();
  const { t, locale, setLocale } = useIntl();
  const { data: session } = useSession();
  const { points, hasActiveSubscription, subscriptionType, loading: pointsLoading } = useUserData();
  const { isPremium, isPremiumPlus } = useAccessControl();
  
  const isLoggedIn = !!session?.user;
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [detailedSong, setDetailedSong] = useState<MusicType | null>(null);
  const [musics, setMusics] = useState<MusicType[]>([]);
  const [loading, setLoading] = useState(true);
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());
  const [volume, setVolume] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const [showMobileModal, setShowMobileModal] = useState(false);

  // Detect mobile
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768 || 'ontouchstart' in window);
    };
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);


  const menuItems = [
    {
      id: 'library',
      label: t('tabs.library.label', 'songs'),
      icon: Music,
      href: '/experimental',
      disabled: false,
    },
    {
      id: 'community',
      label: t('tabs.community.label', 'songs'),
      icon: Users,
      href: '/community-experimental',
      disabled: false,
    },
    {
      id: 'uploads',
      label: t('tabs.uploads.label', 'songs'),
      icon: UploadCloud,
      href: '/upload-experimental',
      disabled: false,
    },
    {
      id: 'collection',
      label: t('tabs.collection.label', 'songs'),
      icon: FileMusic,
      href: '/collection-experimental',
      disabled: false,
    },
  ];


  useEffect(() => {
    const fetchMusic = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/musics?includeSeasons=true');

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
  }, []);

  const handleImageError = (songId: string) => {
    setImageErrors(prev => new Set(prev).add(songId));
  };

  const canAccessSong = useCallback(
    (song: MusicType): boolean => {
      // Free songs are always accessible
      if (!song.isPremium && !song.isExclusive) return true;

      // Check accessLevel
      if (song.accessLevel) {
        if (song.accessLevel === 'free') return true;
        if (song.accessLevel === 'premium' && (isPremium() || isPremiumPlus()))
          return true;
        if (song.accessLevel === 'premium_plus' && isPremiumPlus()) return true;
        return false;
      }

      // Check premiumLevel
      if (song.premiumLevel) {
        if (song.premiumLevel === 'basic') return true;
        if (song.premiumLevel === 'premium' && (isPremium() || isPremiumPlus()))
          return true;
        if (song.premiumLevel === 'premium_plus' && isPremiumPlus()) return true;
        return false;
      }

      // Check isExclusive
      if (song.isExclusive) {
        return isPremium() || isPremiumPlus();
      }

      // Check isPremium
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

  const filteredSongs: MusicType[] = useMemo(() => {
    if (!Array.isArray(musics)) return [];
    const filtered = musics.filter(song => {
      const matchesSearch =
        song.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        song.artist.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesGenre =
        selectedGenre === 'all' || song.genre === selectedGenre;

      // Show all songs in the list, access control is handled in play buttons
      return matchesSearch && matchesGenre;
    });

    return filtered;
  }, [musics, searchTerm, selectedGenre]);

  const handleSongClick = useCallback((song: MusicType) => {
    setDetailedSong(song);
    if (isMobile) {
      setShowMobileModal(true);
    }
  }, [isMobile]);

  const handleStartGame = useCallback(
    (music: MusicType, difficulty: Difficulty) => {
      // Check authentication
      if (!isLoggedIn) {
        toast.error(t('page.loginRequired', 'songs') || 'Please sign in to play');
        router.push('/auth/signin');
        return;
      }

      // Check access to song
      if (!canAccessSong(music)) {
        const isExclusive = music.isExclusive || 
          music.accessLevel === 'premium_plus' || 
          music.premiumLevel === 'premium_plus';
        
        if (isExclusive) {
          toast.error(t('premium.exclusiveRequired', 'songs') || 'Premium Plus subscription required');
        } else {
          toast.error(t('premium.premiumRequired', 'songs') || 'Premium subscription required');
        }
        router.push('/store');
        return;
      }

      const baseJsonUrl = music.jsonUrl.replace('.json', '');
      const jsonUrlWithDifficulty = `${baseJsonUrl}-${difficulty}.json`;

      const params = new URLSearchParams({
        songId: music.songId,
        title: music.title,
        artist: music.artist,
        musicUrl: music.musicUrl,
        imageUrl: music.imageUrl,
        jsonUrl: jsonUrlWithDifficulty,
        difficulty: difficulty,
      });
      // Navigate to mode selection first, then to game
      router.push(`/game-mode-selection?${params.toString()}`);
    },
    [router, isLoggedIn, canAccessSong, t]
  );

  return (
    <div className='relative h-screen w-screen overflow-hidden flex flex-col'>
      {/* Background - Will be shown through panels */}
      {detailedSong?.imageUrl && (
        <div className='absolute inset-0 -z-10'>
          <Image
            src={detailedSong.imageUrl}
            alt={detailedSong.title}
            fill
            className='object-cover'
            priority
          />
          <div className='absolute inset-0 bg-slate-900/20' />
        </div>
      )}

      {/* Two Column Layout */}
      <div className='flex flex-col md:flex-row w-full h-screen relative p-2 sm:p-4 md:p-6 gap-2 sm:gap-4 md:gap-6 overflow-hidden'>
        {/* Left Panel - Song List (30% on desktop, full width on mobile) */}
        <div className='w-full md:w-[30%] lg:w-[28%] flex-shrink-0 flex flex-col relative z-10 bg-slate-900/30 backdrop-blur-sm md:border-r border-slate-700/30 rounded-xl shadow-xl overflow-hidden h-full'>
          {/* Top Navigation Bar with Game-like Icons */}
          <div className='flex-shrink-0 relative'>
            {/* Gradient Background for Header */}
            <div className='absolute inset-0 bg-gradient-to-r from-blue-500/10 via-yellow-500/5 to-blue-500/10' />
            <div className='relative flex items-center justify-between gap-1.5 sm:gap-2 p-2 sm:p-3 border-b border-slate-700/30'>
              <div className='flex items-center gap-1.5 sm:gap-2'>
                {/* Top Left Corner - Back Button (Game-like) */}
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => router.back()}
                  className='w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center bg-yellow-400/90 hover:bg-yellow-400 rounded-lg shadow-lg shadow-yellow-500/50 text-slate-900 transition-all'
                >
                  <ChevronLeft className='w-4 h-4 sm:w-5 sm:h-5 font-bold' />
                </motion.button>

                {/* Home Button */}
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => router.push('/new-home')}
                  className='w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center bg-blue-500/30 hover:bg-blue-500/40 rounded-lg text-blue-300 transition-all border border-blue-400/30'
                >
                  <Home className='w-3.5 h-3.5 sm:w-4 sm:h-4' />
                </motion.button>
              </div>

              {/* Header Icons - Mobile only */}
              {isMobile && (
                <ExperimentalHeaderIcons
                  menuItems={menuItems}
                  volume={volume}
                  onVolumeChange={setVolume}
                  inline={true}
                />
              )}
            </div>
          </div>

          {/* Search Bar */}
          <div className='flex-shrink-0 p-4 border-b border-slate-700/30 bg-slate-900/20 backdrop-blur-sm'>
            <div className='relative'>
              <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-blue-300' />
              <input
                type='text'
                placeholder='Search songs...'
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className='w-full pl-10 pr-10 py-2.5 bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all'
              />
              <button
                onClick={() => setShowFilters(!showFilters)}
                className='absolute right-3 top-1/2 transform -translate-y-1/2 text-blue-300 hover:text-blue-200'
              >
                <Filter className='w-5 h-5' />
              </button>
            </div>

            {/* Filters */}
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className='mt-3 space-y-2'
              >
                <select
                  value={selectedGenre}
                  onChange={e => setSelectedGenre(e.target.value)}
                  className='w-full px-3 py-2 bg-slate-800/60 border border-blue-500/30 rounded-lg text-white text-sm focus:outline-none focus:border-blue-400'
                >
                  <option value='all'>All Genres</option>
                  {genres
                    .filter(g => g !== 'all')
                    .map(genre => (
                      <option key={genre} value={genre}>
                        {genre}
                      </option>
                    ))}
                </select>
              </motion.div>
            )}
          </div>

          {/* Song List - Cascading */}
          <div className='flex-1 overflow-y-auto min-h-0 scrollbar-thin scrollbar-thumb-blue-500/30 scrollbar-track-slate-800/30'>
            {loading ? (
              <div className='space-y-3 p-6'>
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className='h-24 bg-slate-800/40 rounded-xl animate-pulse border border-blue-500/10'
                  />
                ))}
              </div>
            ) : (
              <CascadingSongList
                songs={filteredSongs}
                selectedSong={detailedSong}
                onSelect={handleSongClick}
                onStartGame={handleStartGame}
                imageErrors={imageErrors}
                handleImageError={handleImageError}
              />
            )}
          </div>
        </div>

        {/* Right Panel - Song Details and Ranking (70% on desktop, modal on mobile) */}
        {isMobile ? (
          // Mobile: Show as modal
          <AnimatePresence>
            {showMobileModal && detailedSong && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className='fixed top-0 left-0 right-0 bottom-0 z-[9999] flex items-center justify-center p-4'
                onClick={() => setShowMobileModal(false)}
              >
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className='absolute inset-0 bg-black/80 backdrop-blur-md'
                />
                
                {/* Modal Content */}
                <motion.div
                  initial={{ scale: 0.9, y: 20, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  exit={{ scale: 0.9, y: 20, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className='relative w-full h-full max-h-[90vh] bg-slate-900/95 backdrop-blur-2xl rounded-2xl overflow-hidden border-2 border-blue-500/40 shadow-2xl flex flex-col'
                >
                  <GameLikeRightPanel 
                    song={detailedSong} 
                    onStartGame={handleStartGame}
                    onClose={() => setShowMobileModal(false)}
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        ) : (
          // Desktop: Show as side panel
          <div className='flex-1 w-full md:w-auto relative z-10 rounded-xl overflow-hidden min-h-[50vh] md:min-h-0'>
            <GameLikeRightPanel song={detailedSong} onStartGame={handleStartGame} />

            {/* Top Right Corner Icons - Header Elements */}
            <ExperimentalHeaderIcons
              menuItems={menuItems}
              volume={volume}
              onVolumeChange={setVolume}
            />
          </div>
        )}
      </div>
    </div>
  );
}

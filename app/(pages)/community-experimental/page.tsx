'use client';

import { ExperimentalHeaderIcons } from '@/components/layout/ExperimentalHeaderIcons';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { useIntl } from '@/providers/IntlProvider';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  FileMusic,
  Filter,
  Home,
  Music,
  Search,
  UploadCloud,
  Users
} from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CascadingCommunityList } from './components/CascadingCommunityList';
import { CommunityRightPanel } from './components/CommunityRightPanel';

interface CommunityMusicItem {
  _id: string;
  musicId: string;
  title: string;
  artist: string;
  creatorEmail: string;
  pointPrice: number;
  publishedAt: string;
  totalPurchases: number;
  totalEarnings: number;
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

export default function CommunityExperimentalPage() {
  const router = useRouter();
  const { t } = useIntl();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [selectedSort, setSelectedSort] = useState<'newest' | 'popular' | 'price'>('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedMusic, setSelectedMusic] = useState<CommunityMusicItem | null>(null);
  const [volume, setVolume] = useState(1);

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

  const [musics, setMusics] = useState<CommunityMusicItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());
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

  useEffect(() => {
    const fetchMusic = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/community-gallery/music');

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

        const data = await res.json();
        const musicArray = data?.data || [];
        setMusics(Array.isArray(musicArray) ? musicArray : []);

        // Auto-select first music if available
        if (Array.isArray(musicArray) && musicArray.length > 0) {
          setSelectedMusic(musicArray[0]);
        }
      } catch (error) {
        console.error('Failed to fetch community music:', error);
        setMusics([]);
      } finally {
        setLoading(false);
      }
    };
    fetchMusic();
  }, []);

  const handleImageError = (musicId: string) => {
    setImageErrors(prev => new Set(prev).add(musicId));
  };

  const genres: string[] = useMemo(() => {
    if (!Array.isArray(musics) || musics.length === 0) return [];
    const allGenres = musics
      .map(item => item.music?.genre)
      .filter((g): g is string => !!g);
    return ['all', ...new Set(allGenres)];
  }, [musics]);

  const filteredAndSortedMusics: CommunityMusicItem[] = useMemo(() => {
    if (!Array.isArray(musics)) return [];

    let filtered = musics.filter(item => {
      if (!item.music) return false;
      const matchesSearch =
        item.music.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.music.artist.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.creatorEmail.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesGenre =
        selectedGenre === 'all' || item.music.genre === selectedGenre;
      return matchesSearch && matchesGenre;
    });

    // Sort
    if (selectedSort === 'newest') {
      filtered.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
    } else if (selectedSort === 'popular') {
      filtered.sort((a, b) => (b.totalPurchases || 0) - (a.totalPurchases || 0));
    } else if (selectedSort === 'price') {
      filtered.sort((a, b) => a.pointPrice - b.pointPrice);
    }

    return filtered;
  }, [musics, searchTerm, selectedGenre, selectedSort]);

  const handleMusicClick = useCallback((music: CommunityMusicItem) => {
    setSelectedMusic(music);
    if (isMobile) {
      setShowMobileModal(true);
    }
  }, [isMobile]);

  const handleStartGame = useCallback(
    (music: CommunityMusicItem, difficulty: Difficulty) => {
      if (!music.music) return;
      const baseJsonUrl = music.music.musicUrl.replace('.mp3', '').replace('.wav', '');
      const jsonUrlWithDifficulty = `${baseJsonUrl}-${difficulty}.json`;

      const params = new URLSearchParams({
        songId: music.music.songId,
        title: music.music.title,
        artist: music.music.artist,
        musicUrl: music.music.musicUrl,
        imageUrl: music.music.imageUrl,
        jsonUrl: jsonUrlWithDifficulty,
        difficulty: difficulty,
      });
      // Navigate to mode selection first, then to game
      router.push(`/game-mode-selection?${params.toString()}`);
    },
    [router]
  );

  return (
    <div className='relative h-screen w-screen overflow-hidden flex flex-col'>
      {/* Background - Will be shown through panels */}
      {selectedMusic?.music?.imageUrl && (
        <div className='absolute inset-0 -z-10'>
          <Image
            src={selectedMusic.music.imageUrl}
            alt={selectedMusic.music.title}
            fill
            className='object-cover'
            priority
          />
          <div className='absolute inset-0 bg-slate-900/20' />
        </div>
      )}

      {/* Two Column Layout */}
      <div className='flex flex-col md:flex-row w-full h-screen relative p-2 sm:p-4 md:p-6 gap-2 sm:gap-4 md:gap-6 overflow-hidden'>
        {/* Left Panel - Music List (30% on desktop, full width on mobile) */}
        <div className='w-full md:w-[30%] lg:w-[28%] flex-shrink-0 flex flex-col relative z-10 bg-slate-900/30 backdrop-blur-sm md:border-r border-slate-700/30 rounded-xl shadow-xl overflow-hidden h-full'>
          {/* Top Navigation Bar */}
          <div className='flex-shrink-0 relative'>
            <div className='absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-emerald-500/10' />
            <div className='relative flex items-center justify-between gap-1.5 sm:gap-2 p-2 sm:p-3 border-b border-slate-700/30'>
              <div className='flex items-center gap-1.5 sm:gap-2'>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => router.back()}
                  className='w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center bg-emerald-400/90 hover:bg-emerald-400 rounded-lg shadow-lg shadow-emerald-500/50 text-slate-900 transition-all'
                >
                  <ChevronLeft className='w-4 h-4 sm:w-5 sm:h-5 font-bold' />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => router.push('/new-home')}
                  className='w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center bg-teal-500/30 hover:bg-teal-500/40 rounded-lg text-teal-300 transition-all border border-teal-400/30'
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
          <div className='flex-shrink-0 p-4 md:p-6 border-b border-slate-700/30 bg-slate-900/20 backdrop-blur-sm'>
            <div className='relative'>
              <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-emerald-300' />
              <input
                type='text'
                placeholder='Search community music...'
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className='w-full pl-10 pr-10 py-2.5 bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all'
              />
              <button
                onClick={() => setShowFilters(!showFilters)}
                className='absolute right-3 top-1/2 transform -translate-y-1/2 text-emerald-300 hover:text-emerald-200'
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
                  className='w-full px-3 py-2 bg-slate-800/60 border border-emerald-500/30 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-400'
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
                <select
                  value={selectedSort}
                  onChange={e => setSelectedSort(e.target.value as 'newest' | 'popular' | 'price')}
                  className='w-full px-3 py-2 bg-slate-800/60 border border-emerald-500/30 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-400'
                >
                  <option value='newest'>Newest</option>
                  <option value='popular'>Most Popular</option>
                  <option value='price'>Price: Low to High</option>
                </select>
              </motion.div>
            )}
          </div>

          {/* Music List - Cascading */}
          <div className='flex-1 overflow-y-auto min-h-0 scrollbar-thin scrollbar-thumb-emerald-500/30 scrollbar-track-slate-800/30 p-2 sm:p-4'>
            {loading ? (
              <div className='space-y-3 p-4'>
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className='h-24 bg-slate-800/40 rounded-xl animate-pulse border border-emerald-500/10'
                  />
                ))}
              </div>
            ) : (
              <CascadingCommunityList
                musics={filteredAndSortedMusics}
                selectedMusic={selectedMusic}
                onSelect={handleMusicClick}
                onStartGame={handleStartGame}
                imageErrors={imageErrors}
                handleImageError={handleImageError}
              />
            )}
          </div>
        </div>

        {/* Right Panel - Music Details (70% on desktop, modal on mobile) */}
        {isMobile ? (
          // Mobile: Show as modal
          <AnimatePresence>
            {showMobileModal && selectedMusic && (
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
                  className='relative w-full h-full max-h-[90vh] bg-slate-900/95 backdrop-blur-2xl rounded-2xl overflow-hidden border-2 border-emerald-500/40 shadow-2xl flex flex-col'
                >
                  <CommunityRightPanel
                    music={selectedMusic}
                    onStartGame={handleStartGame}
                    onClose={() => setShowMobileModal(false)}
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        ) : (
          // Desktop: Show as side panel
          <div className='flex-1 w-full md:w-auto relative z-10 rounded-xl overflow-hidden min-h-[50vh] md:min-h-0' style={{ verticalAlign: 'middle' }}>
            <CommunityRightPanel
              music={selectedMusic}
              onStartGame={handleStartGame}
            />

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

'use client';

import { Difficulty } from '@/lib/types/game-canvas-types';
import { useIntl } from '@/providers/IntlProvider';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FileMusic,
  Filter,
  Music,
  Search,
  ShoppingBag,
  UploadCloud,
  Users
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CascadingCommunityList } from './components/CascadingCommunityList';
import { CommunityRightPanel } from './components/CommunityRightPanel';
import { ExperimentalTwoColumnLayout } from '../experimental/components/ExperimentalTwoColumnLayout';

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

  // Search Bar and Filters Component - Store Style
  const searchBarContent = (
    <div className='flex-shrink-0 p-3 md:p-4 border-b border-slate-700/30 bg-slate-800/30'>
      {/* Search Bar */}
      <div className='relative mb-2.5'>
        <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-emerald-400' />
        <input
          type='text'
          placeholder='Search products...'
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className='w-full pl-10 pr-10 py-2 bg-slate-800/60 backdrop-blur-sm border border-slate-700/50 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/30 transition-all text-sm'
        />
        <motion.button
          onClick={() => setShowFilters(!showFilters)}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className={`absolute right-2 top-1/2 transform -translate-y-1/2 p-1.5 rounded-lg transition-all ${
            showFilters
              ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-500/50'
              : 'text-slate-400 hover:text-emerald-300 hover:bg-slate-700/50'
          }`}
        >
          <Filter className='w-4 h-4' />
        </motion.button>
      </div>

      {/* Quick Filters */}
      <div className='flex items-center gap-1.5 flex-wrap'>
        <motion.button
          onClick={() => setSelectedSort('newest')}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
            selectedSort === 'newest'
              ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-500/50'
              : 'bg-slate-800/50 text-slate-300 border border-slate-700/50 hover:bg-slate-700/50'
          }`}
        >
          Newest
        </motion.button>
        <motion.button
          onClick={() => setSelectedSort('popular')}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
            selectedSort === 'popular'
              ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-500/50'
              : 'bg-slate-800/50 text-slate-300 border border-slate-700/50 hover:bg-slate-700/50'
          }`}
        >
          Popular
        </motion.button>
        <motion.button
          onClick={() => setSelectedSort('price')}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
            selectedSort === 'price'
              ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-500/50'
              : 'bg-slate-800/50 text-slate-300 border border-slate-700/50 hover:bg-slate-700/50'
          }`}
        >
          Price
        </motion.button>
      </div>

      {/* Advanced Filters */}
      {showFilters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className='mt-2.5 pt-2.5 border-t border-slate-700/30 space-y-2'
        >
          <label className='block text-xs font-semibold text-slate-400 mb-1'>Genre</label>
          <select
            value={selectedGenre}
            onChange={e => setSelectedGenre(e.target.value)}
            className='w-full px-3 py-2 bg-slate-800/60 border border-slate-700/50 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/30 transition-all'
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
  );

  // Left Panel Content - Music List
  const leftPanelContent = (
    <div className='flex-1 overflow-y-auto min-h-0 scrollbar-thin scrollbar-thumb-emerald-500/20 scrollbar-track-transparent'>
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
        <div className='space-y-4 p-4 md:p-5'>
          {/* Page Title */}
          <div className='mb-4 pb-4 border-b border-emerald-500/10'>
            <div className='flex items-center gap-2 mb-2'>
              <div className='p-2 rounded-lg bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30'>
                <ShoppingBag className='w-5 h-5 text-emerald-300' />
              </div>
              <h1 className='text-2xl sm:text-3xl md:text-4xl font-black bg-gradient-to-r from-emerald-300 via-teal-300 to-emerald-300 bg-clip-text text-transparent'>
                {t('community.store', 'Store')}
              </h1>
            </div>
            <p className='text-sm text-emerald-300 font-semibold'>
              {t('community.browseProducts', 'Browse and purchase music')}
            </p>
          </div>

          {/* Music List */}
          <CascadingCommunityList
            musics={filteredAndSortedMusics}
            selectedMusic={selectedMusic}
            onSelect={handleMusicClick}
            onStartGame={handleStartGame}
            imageErrors={imageErrors}
            handleImageError={handleImageError}
          />
        </div>
      )}
    </div>
  );

  // Right Panel Content
  const rightPanelContent = (
    <CommunityRightPanel
      music={selectedMusic}
      onStartGame={handleStartGame}
    />
  );

  // Mobile Modal Content
  const mobileModalContent = selectedMusic ? (
    <CommunityRightPanel
      music={selectedMusic}
      onStartGame={handleStartGame}
      onClose={() => setShowMobileModal(false)}
    />
  ) : null;

  return (
    <ExperimentalTwoColumnLayout
      leftPanelContent={leftPanelContent}
      leftPanelExtraHeader={searchBarContent}
      leftPanelWidth='md:w-[35%] lg:w-[32%]'
      rightPanelContent={rightPanelContent}
      headerGradient='from-emerald-500/10 via-teal-500/5 to-emerald-500/10'
      backgroundImageUrl={selectedMusic?.music?.imageUrl}
      showFloatingElements={false}
      volume={volume}
      onVolumeChange={setVolume}
      menuItems={menuItems}
      isMobile={isMobile}
      mobileModalContent={mobileModalContent}
      showMobileModal={showMobileModal && !!selectedMusic}
      onCloseMobileModal={() => setShowMobileModal(false)}
    />
  );
}

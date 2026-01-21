'use client';

import { Music as MusicType } from '@/lib/types/collections';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { useUserData } from '@/contexts/UserDataContext';
import { useIntl } from '@/providers/IntlProvider';
import { useSession } from 'next-auth/react';
import { motion } from 'framer-motion';
import {
  ArrowUpDown,
  ChevronLeft,
  Filter,
  Home,
  Search,
  Star,
  Globe,
  Crown,
  Check,
  Menu,
  Volume2,
  Music,
  Users,
  UploadCloud,
  FileMusic,
} from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CascadingSongList } from './components/CascadingSongList';
import { GameLikeRightPanel } from './components/GameLikeRightPanel';

export default function ExperimentalPage() {
  const router = useRouter();
  const { t, locale, setLocale } = useIntl();
  const { data: session } = useSession();
  const { points, hasActiveSubscription, subscriptionType, loading: pointsLoading } = useUserData();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [detailedSong, setDetailedSong] = useState<MusicType | null>(null);
  const [musics, setMusics] = useState<MusicType[]>([]);
  const [loading, setLoading] = useState(true);
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [volume, setVolume] = useState(1);

  const languages = [
    { code: 'pt', name: 'Português', flag: '🇧🇷' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'ja', name: '日本語', flag: '🇯🇵' },
    { code: 'zh', name: '中文', flag: '🇨🇳' },
  ];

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
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.menu-dropdown') && !target.closest('.menu-button')) {
        setShowMenu(false);
        setShowLanguageMenu(false);
      }
    };
    if (showMenu || showLanguageMenu) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [showMenu, showLanguageMenu]);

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
    (_song: MusicType): boolean => {
      return true;
    },
    []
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
      const hasAccess = canAccessSong(song);

      return matchesSearch && matchesGenre && hasAccess;
    });

    return filtered;
  }, [musics, searchTerm, selectedGenre, canAccessSong]);

  const handleSongClick = useCallback((song: MusicType) => {
    setDetailedSong(song);
  }, []);

  const handleStartGame = useCallback(
    (music: MusicType, difficulty: Difficulty) => {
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
      router.push(`/game?${params.toString()}`);
    },
    [router]
  );

  return (
    <div className='relative h-screen w-screen overflow-hidden'>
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
      <div className='flex w-full h-full relative p-4 md:p-6 gap-4 md:gap-6'>
        {/* Left Panel - Song List (30%) */}
        <div className='w-[30%] flex-shrink-0 flex flex-col relative z-10 bg-slate-900/30 backdrop-blur-sm border-r border-slate-700/30 rounded-xl shadow-xl overflow-hidden'>
          {/* Top Navigation Bar with Game-like Icons */}
          <div className='flex-shrink-0 relative'>
            {/* Gradient Background for Header */}
            <div className='absolute inset-0 bg-gradient-to-r from-blue-500/10 via-yellow-500/5 to-blue-500/10' />
            <div className='relative flex items-center gap-2 p-3 border-b border-slate-700/30'>
              {/* Top Left Corner - Back Button (Game-like) */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.back()}
                className='w-10 h-10 flex items-center justify-center bg-yellow-400/90 hover:bg-yellow-400 rounded-lg shadow-lg shadow-yellow-500/50 text-slate-900 transition-all'
              >
                <ChevronLeft className='w-5 h-5 font-bold' />
              </motion.button>

              {/* Home Button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push('/new-home')}
                className='w-10 h-10 flex items-center justify-center bg-blue-500/30 hover:bg-blue-500/40 rounded-lg text-blue-300 transition-all border border-blue-400/30'
              >
                <Home className='w-4 h-4' />
              </motion.button>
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
          <div className='flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-blue-500/30 scrollbar-track-slate-800/30'>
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

        {/* Right Panel - Song Details and Ranking (70%) */}
        <div className='flex-1 relative z-10 rounded-xl overflow-hidden'>
          <GameLikeRightPanel song={detailedSong} onStartGame={handleStartGame} />

          {/* Top Right Corner Icons - Header Elements */}
          <div className='absolute top-4 right-4 flex items-center gap-2 z-20 flex-wrap'>
            {/* Volume Control */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setVolume(volume > 0 ? 0 : 1)}
              className={`w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg text-white border border-white/20 transition-all ${volume > 0 ? '' : 'opacity-50'}`}
              title={t('nav.volume', 'main')}
            >
              <Volume2 className='w-5 h-5' />
            </motion.button>

            {/* Language Selector */}
            <div className='relative'>
              <motion.button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowLanguageMenu(!showLanguageMenu);
                }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className='menu-button w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg text-white border border-white/20 transition-all'
                title={t('nav.language', 'main')}
              >
                <Globe className='w-5 h-5' />
              </motion.button>

              {showLanguageMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className='menu-dropdown absolute top-full right-0 mt-2 bg-slate-800/95 backdrop-blur-xl rounded-xl border border-slate-700/50 shadow-2xl overflow-hidden z-50 min-w-[180px]'
                >
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setLocale(lang.code as any);
                        setShowLanguageMenu(false);
                      }}
                      className={`w-full px-4 py-3 text-left flex items-center gap-3 hover:bg-slate-700/50 transition-colors ${locale === lang.code
                        ? 'bg-purple-500/20 text-purple-300'
                        : 'text-slate-300'
                        }`}
                    >
                      <span className='text-xl'>{lang.flag}</span>
                      <span className='font-medium'>{lang.name}</span>
                      {locale === lang.code && (
                        <Check className='w-4 h-4 ml-auto text-purple-400' />
                      )}
                    </button>
                  ))}
                </motion.div>
              )}
            </div>

            {/* User Points Display */}
            {session?.user && (
              <motion.div
                whileHover={{ scale: 1.05 }}
                className='flex items-center gap-1.5 px-3 py-1.5 h-10 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 rounded-lg backdrop-blur-sm'
              >
                <Star className='w-4 h-4 text-yellow-400' />
                {pointsLoading ? (
                  <div className='w-12 h-3 bg-yellow-500/30 rounded animate-pulse' />
                ) : (
                  <>
                    <span className='text-yellow-300 font-bold text-xs'>
                      {(points || 0).toLocaleString()}
                    </span>
                    <span className='text-yellow-400/70 text-[10px]'>pts</span>
                  </>
                )}
              </motion.div>
            )}

            {/* Premium Indicator */}
            {hasActiveSubscription && (
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                whileTap={{ scale: 0.9 }}
                className={`w-10 h-10 flex items-center justify-center backdrop-blur-sm rounded-lg border border-white/20 transition-all ${subscriptionType?.includes('plus')
                  ? 'bg-gradient-to-br from-purple-500/40 to-pink-500/40 text-purple-300'
                  : 'bg-gradient-to-br from-yellow-500/40 to-orange-500/40 text-yellow-300'
                  }`}
                title={subscriptionType?.includes('plus') ? t('premium.premiumPlus', 'main') : t('premium.premium', 'main')}
              >
                {subscriptionType?.includes('plus') ? (
                  <Crown className='w-5 h-5' />
                ) : (
                  <Star className='w-5 h-5' />
                )}
              </motion.div>
            )}

            {/* Menu Icon with Dropdown */}
            <div className='relative'>
              <motion.button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                className={`menu-button w-10 h-10 flex items-center justify-center backdrop-blur-sm rounded-lg border border-white/20 transition-all ${showMenu
                  ? 'bg-purple-500/40 text-white'
                  : 'bg-white/10 hover:bg-white/20 text-white'
                  }`}
              >
                <Menu className='w-5 h-5' />
              </motion.button>

              {showMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  onClick={(e) => e.stopPropagation()}
                  className='menu-dropdown absolute top-full right-0 mt-2 bg-slate-800/95 backdrop-blur-xl rounded-xl border border-slate-700/50 shadow-2xl overflow-hidden z-50 min-w-[200px]'
                >
                  {menuItems.map((button) => (
                    <button
                      key={button.id}
                      onClick={() => {
                        router.push(button.href);
                        setShowMenu(false);
                      }}
                      disabled={button.disabled}
                      className={`w-full px-4 py-3 text-left flex items-center gap-3 hover:bg-slate-700/50 transition-colors ${button.disabled
                        ? 'opacity-50 cursor-not-allowed text-slate-500'
                        : 'text-slate-300'
                        }`}
                    >
                      <button.icon className='w-5 h-5' />
                      {button.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

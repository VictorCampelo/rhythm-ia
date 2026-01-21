'use client';

import { Difficulty } from '@/lib/types/game-canvas-types';
import { useUserData } from '@/contexts/UserDataContext';
import { useIntl } from '@/providers/IntlProvider';
import { useSession } from 'next-auth/react';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  Home,
  Search,
  Filter,
  Music,
  Loader2,
  Star,
  Globe,
  Crown,
  Check,
  Menu,
  Volume2,
  Users,
  UploadCloud,
  FileMusic,
} from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CascadingCollectionList } from './components/CascadingCollectionList';
import { CollectionRightPanel } from './components/CollectionRightPanel';
import { FloatingElements } from './components/FloatingElements';

interface CollectionMusic {
  songId: string;
  title: string;
  artist: string;
  genre: string;
  difficulty: number;
  imageUrl: string;
  musicUrl: string;
  jsonUrl: string;
  isPublic: boolean;
  status: 'draft' | 'published';
  version: number;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
  bestScore?: number;
}

export default function CollectionExperimentalPage() {
  const router = useRouter();
  const { t, locale, setLocale } = useIntl();
  const { data: session } = useSession();
  const { points, hasActiveSubscription, subscriptionType, loading: pointsLoading } = useUserData();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [detailedMusic, setDetailedMusic] = useState<CollectionMusic | null>(null);
  const [musics, setMusics] = useState<CollectionMusic[]>([]);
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
    fetchCollection();
  }, []);

  const fetchCollection = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/user/collection?limit=1000');
      if (res.ok) {
        const data = await res.json();
        if (data?.success && data?.data) {
          const musicList = data.data.musics || data.data || [];
          
          // Fetch best scores for each music
          if (session?.user?.email && musicList.length > 0) {
            const scoresPromises = musicList.map(async (music: CollectionMusic) => {
              try {
                const statsResponse = await fetch(
                  `/api/user-song-stats?songId=${encodeURIComponent(music.songId)}`
                );
                if (statsResponse.ok) {
                  const statsData = await statsResponse.json();
                  const stats = statsData?.data || statsData;
                  // The API returns bestScore directly
                  return {
                    ...music,
                    bestScore: stats?.bestScore || stats?.score || 0,
                  };
                }
              } catch (error) {
                console.error(`Failed to fetch score for ${music.songId}:`, error);
              }
              return { ...music, bestScore: 0 };
            });

            const musicsWithScores = await Promise.all(scoresPromises);
            setMusics(musicsWithScores);
            
            // Auto-select first music if available
            if (musicsWithScores.length > 0) {
              setDetailedMusic(musicsWithScores[0]);
            }
          } else {
            const musicsWithScores = musicList.map((m: CollectionMusic) => ({ ...m, bestScore: 0 }));
            setMusics(musicsWithScores);
            // Auto-select first music if available
            if (musicsWithScores.length > 0) {
              setDetailedMusic(musicsWithScores[0]);
            }
          }
        }
      }
    } catch (error) {
      console.error('Failed to fetch collection:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageError = (songId: string) => {
    setImageErrors(prev => new Set(prev).add(songId));
  };

  const genres: string[] = useMemo(() => {
    if (!Array.isArray(musics) || musics.length === 0) return [];
    const allGenres = [...new Set(musics.map(music => music.genre).filter(Boolean))];
    return ['all', ...allGenres];
  }, [musics]);

  const filteredMusics: CollectionMusic[] = useMemo(() => {
    if (!Array.isArray(musics)) return [];
    const filtered = musics.filter(music => {
      const matchesSearch =
        music.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        music.artist.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesGenre =
        selectedGenre === 'all' || music.genre === selectedGenre;
      const matchesStatus =
        selectedStatus === 'all' || music.status === selectedStatus;
      return matchesSearch && matchesGenre && matchesStatus;
    });
    return filtered;
  }, [musics, searchTerm, selectedGenre, selectedStatus]);

  const handleStartGame = useCallback(
    (music: CollectionMusic, difficulty: Difficulty) => {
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
      {detailedMusic?.imageUrl && (
        <div className='absolute inset-0 -z-10'>
          <Image
            src={detailedMusic.imageUrl}
            alt={detailedMusic.title}
            fill
            className='object-cover'
            priority
          />
          <div className='absolute inset-0 bg-slate-900/20' />
        </div>
      )}

      {/* Background Pattern */}
      <FloatingElements />

      {/* Two Column Layout */}
      <div className='flex w-full h-full relative p-4 md:p-6 gap-4 md:gap-6'>
        {/* Left Panel - Collection List (30%) */}
        <div className='w-[30%] flex-shrink-0 flex flex-col relative z-10 bg-slate-900/30 backdrop-blur-sm border-r border-slate-700/30 rounded-xl shadow-xl overflow-hidden'>
          {/* Top Navigation Bar */}
          <div className='flex-shrink-0 relative'>
            <div className='absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10' />
            <div className='relative flex items-center gap-2 p-3 border-b border-slate-700/30'>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.back()}
                className='w-10 h-10 flex items-center justify-center bg-indigo-400/90 hover:bg-indigo-400 rounded-lg shadow-lg shadow-indigo-500/50 text-slate-900 transition-all'
              >
                <ChevronLeft className='w-5 h-5 font-bold' />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push('/new-home')}
                className='w-10 h-10 flex items-center justify-center bg-purple-500/30 hover:bg-purple-500/40 rounded-lg text-purple-300 transition-all border border-purple-400/30'
              >
                <Home className='w-4 h-4' />
              </motion.button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className='flex-shrink-0 p-4 border-b border-slate-700/30 bg-slate-900/40 backdrop-blur-xl'>
            <div className='relative mb-3'>
              <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400' />
              <input
                type='text'
                placeholder='Search your collection...'
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className='w-full pl-10 pr-4 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all text-sm'
              />
            </div>

            <div className='flex items-center gap-2'>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  showFilters
                    ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-500/50'
                    : 'bg-slate-800/50 text-slate-300 border border-slate-700/50 hover:bg-slate-700/50'
                }`}
              >
                <Filter className='w-3.5 h-3.5' />
                Filters
              </motion.button>

              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className='flex-1 flex gap-2'
                >
                  <select
                    value={selectedGenre}
                    onChange={e => setSelectedGenre(e.target.value)}
                    className='flex-1 px-2 py-1.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white text-xs focus:outline-none focus:border-indigo-500/50'
                  >
                    {genres.map(genre => (
                      <option key={genre} value={genre}>
                        {genre === 'all' ? 'All Genres' : genre}
                      </option>
                    ))}
                  </select>
                  <select
                    value={selectedStatus}
                    onChange={e => setSelectedStatus(e.target.value)}
                    className='flex-1 px-2 py-1.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white text-xs focus:outline-none focus:border-indigo-500/50'
                  >
                    <option value='all'>All Status</option>
                    <option value='published'>Published</option>
                    <option value='draft'>Draft</option>
                  </select>
                </motion.div>
              )}
            </div>
          </div>

          {/* Collection List */}
          <div className='flex-1 overflow-hidden'>
            {loading ? (
              <div className='flex items-center justify-center h-full'>
                <div className='text-center'>
                  <Loader2 className='w-8 h-8 text-indigo-400 animate-spin mx-auto mb-2' />
                  <p className='text-white/60 text-sm'>Loading collection...</p>
                </div>
              </div>
            ) : filteredMusics.length === 0 ? (
              <div className='flex items-center justify-center h-full'>
                <div className='text-center max-w-xs px-6'>
                  <div className='w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center mx-auto mb-4'>
                    <Music className='w-8 h-8 text-indigo-400' />
                  </div>
                  <h3 className='text-lg font-bold text-white mb-2'>No music found</h3>
                  <p className='text-slate-400 text-sm'>
                    {musics.length === 0
                      ? "You haven't created any music yet. Start creating in the Studio!"
                      : 'Try adjusting your filters or search term.'}
                  </p>
                </div>
              </div>
            ) : (
              <CascadingCollectionList
                musics={filteredMusics}
                selectedMusic={detailedMusic}
                onSelect={setDetailedMusic}
                onStartGame={handleStartGame}
                imageErrors={imageErrors}
                handleImageError={handleImageError}
              />
            )}
          </div>
        </div>

        {/* Right Panel - Music Details (70%) */}
        <div className='flex-1 relative z-10 rounded-xl overflow-hidden'>
          {detailedMusic ? (
            <CollectionRightPanel
              music={detailedMusic}
              onStartGame={handleStartGame}
              onRefresh={fetchCollection}
            />
          ) : (
            <div className='absolute inset-0 flex items-center justify-center bg-slate-900/30 backdrop-blur-sm rounded-xl'>
              <div className='text-center'>
                <Music className='w-16 h-16 text-indigo-400/30 mx-auto mb-4' />
                <p className='text-white/40 text-lg'>Select a music to view details</p>
              </div>
            </div>
          )}

          {/* Top Right Corner Icons - Header Elements */}
          <div className='absolute top-4 right-4 flex items-center gap-2 z-20'>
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

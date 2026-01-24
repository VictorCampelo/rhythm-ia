'use client';

import { Difficulty } from '@/lib/types/game-canvas-types';
import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import {
  FileMusic,
  Filter,
  Loader2,
  Music,
  Search,
  UploadCloud,
  Users,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ExperimentalTwoColumnLayout } from '../experimental/components/ExperimentalTwoColumnLayout';
import { CascadingCollectionList } from './components/CascadingCollectionList';
import { CollectionRightPanel } from './components/CollectionRightPanel';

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
  const { t } = useIntl();
  const { data: session } = useSession();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [detailedMusic, setDetailedMusic] = useState<CollectionMusic | null>(
    null
  );
  const [musics, setMusics] = useState<CollectionMusic[]>([]);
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
      href: '/community',
      disabled: false,
    },
    {
      id: 'community-gallery',
      label: t('tabs.communityGallery.label', 'Community Music'),
      icon: Users,
      href: '/community-gallery',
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
            const scoresPromises = musicList.map(
              async (music: CollectionMusic) => {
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
                  console.error(
                    `Failed to fetch score for ${music.songId}:`,
                    error
                  );
                }
                return { ...music, bestScore: 0 };
              }
            );

            const musicsWithScores = await Promise.all(scoresPromises);
            setMusics(musicsWithScores);

            // Auto-select first music if available
            if (musicsWithScores.length > 0) {
              setDetailedMusic(musicsWithScores[0]);
            }
          } else {
            const musicsWithScores = musicList.map((m: CollectionMusic) => ({
              ...m,
              bestScore: 0,
            }));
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
    const allGenres = [
      ...new Set(musics.map(music => music.genre).filter(Boolean)),
    ];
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
      // Navigate to mode selection first, then to game
      router.push(`/game-mode-selection?${params.toString()}`);
    },
    [router]
  );

  const handleSelectMusic = useCallback(
    (music: CollectionMusic) => {
      setDetailedMusic(music);
      if (isMobile) {
        setShowMobileModal(true);
      }
    },
    [isMobile]
  );

  // Search and Filters Component
  const searchBarContent = (
    <div className='flex-shrink-0 p-3 border-b border-slate-700/30 bg-slate-900/40 backdrop-blur-xl'>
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
  );

  // Left Panel Content - Collection List
  const leftPanelContent = (
    <div className='flex-1 overflow-y-auto min-h-0'>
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
            <h3 className='text-lg font-bold text-white mb-2'>
              No music found
            </h3>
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
          onSelect={handleSelectMusic}
          onStartGame={handleStartGame}
          imageErrors={imageErrors}
          handleImageError={handleImageError}
        />
      )}
    </div>
  );

  // Right Panel Content
  const rightPanelContent = detailedMusic ? (
    <CollectionRightPanel
      music={detailedMusic}
      onStartGame={handleStartGame}
      onRefresh={fetchCollection}
    />
  ) : (
    <div className='w-full h-full flex items-center justify-center bg-slate-900/30 backdrop-blur-sm rounded-xl'>
      <div className='text-center px-4'>
        <Music className='w-12 h-12 md:w-16 md:h-16 text-indigo-400/30 mx-auto mb-4' />
        <p className='text-white/40 text-sm md:text-lg'>
          Select a music to view details
        </p>
      </div>
    </div>
  );

  // Mobile Modal Content
  const mobileModalContent = detailedMusic ? (
    <CollectionRightPanel
      music={detailedMusic}
      onStartGame={handleStartGame}
      onRefresh={fetchCollection}
      onClose={() => setShowMobileModal(false)}
    />
  ) : null;

  return (
    <ExperimentalTwoColumnLayout
      leftPanelContent={leftPanelContent}
      leftPanelExtraHeader={searchBarContent}
      leftPanelWidth='md:w-[35%] lg:w-[32%]'
      rightPanelContent={rightPanelContent}
      headerGradient='from-indigo-500/10 via-purple-500/5 to-indigo-500/10'
      backgroundImageUrl={detailedMusic?.imageUrl}
      showFloatingElements={true}
      volume={volume}
      onVolumeChange={setVolume}
      menuItems={menuItems}
      isMobile={isMobile}
      mobileModalContent={mobileModalContent}
      showMobileModal={showMobileModal && !!detailedMusic}
      onCloseMobileModal={() => setShowMobileModal(false)}
    />
  );
}

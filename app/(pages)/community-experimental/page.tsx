'use client';

import { Difficulty } from '@/lib/types/game-canvas-types';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  Home,
  Search,
  Filter,
  ArrowUpDown,
  MessageCircle,
  Mail,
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
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [selectedSort, setSelectedSort] = useState<'newest' | 'popular' | 'price'>('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedMusic, setSelectedMusic] = useState<CommunityMusicItem | null>(null);
  const [musics, setMusics] = useState<CommunityMusicItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());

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
  }, []);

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
      router.push(`/game?${params.toString()}`);
    },
    [router]
  );

  return (
    <div className='relative h-screen w-screen overflow-hidden'>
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
      <div className='flex w-full h-full relative'>
        {/* Left Panel - Music List (30%) */}
        <div className='w-[30%] flex-shrink-0 flex flex-col relative z-10 bg-slate-900/30 backdrop-blur-sm border-r border-slate-700/30'>
          {/* Top Navigation Bar */}
          <div className='flex-shrink-0 relative'>
            <div className='absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-emerald-500/10' />
            <div className='relative flex items-center gap-2 p-3 border-b border-slate-700/30'>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.back()}
                className='w-10 h-10 flex items-center justify-center bg-emerald-400/90 hover:bg-emerald-400 rounded-lg shadow-lg shadow-emerald-500/50 text-slate-900 transition-all'
              >
                <ChevronLeft className='w-5 h-5 font-bold' />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className='w-10 h-10 flex items-center justify-center bg-teal-500/30 hover:bg-teal-500/40 rounded-lg text-teal-300 transition-all border border-teal-400/30'
              >
                <Home className='w-4 h-4' />
              </motion.button>
            </div>
          </div>

          {/* Search Bar */}
          <div className='flex-shrink-0 p-4 border-b border-slate-700/30 bg-slate-900/20 backdrop-blur-sm'>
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
          <div className='flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-emerald-500/30 scrollbar-track-slate-800/30'>
            {loading ? (
              <div className='space-y-3 p-6'>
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

        {/* Right Panel - Music Details (70%) */}
        <div className='flex-1 relative z-10'>
          <CommunityRightPanel
            music={selectedMusic}
            onStartGame={handleStartGame}
          />

          {/* Top Right Corner Icons */}
          <div className='absolute top-4 right-4 flex items-center gap-3 z-20'>
            <motion.button
              whileHover={{ scale: 1.1, rotate: 180 }}
              whileTap={{ scale: 0.9 }}
              className='w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg text-white border border-white/20 transition-all'
            >
              <ArrowUpDown className='w-5 h-5' />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className='w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg text-white border border-white/20 transition-all relative'
            >
              <MessageCircle className='w-5 h-5' />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className='w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg text-white border border-white/20 transition-all relative'
            >
              <Mail className='w-5 h-5' />
              <span className='absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-slate-900' />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}

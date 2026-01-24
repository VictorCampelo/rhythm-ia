'use client';

import { Difficulty } from '@/lib/types/game-canvas-types';
import { MusicPlayer } from '@/lib/utils/music-player';
import { motion } from 'framer-motion';
import {
  Check,
  Clock,
  Coins,
  Pause,
  Play,
  ShoppingBag,
  User,
  Users,
  Volume2,
  VolumeX,
  X,
  TrendingUp,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

// Helper to convert R2 URLs to proxy URLs for CORS
const getProxyUrl = (url: string): string => {
  if (url && url.includes('data.rhyffy.com')) {
    return `/api/r2-proxy?url=${encodeURIComponent(url)}&format=audio`;
  }
  return url;
};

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

interface CommunityRightPanelProps {
  music: CommunityMusicItem | null;
  onStartGame: (music: CommunityMusicItem, difficulty: Difficulty) => void;
  onClose?: () => void;
}

export function CommunityRightPanel({
  music,
  onStartGame,
  onClose,
}: CommunityRightPanelProps) {
  const { data: session } = useSession();
  const [loaded, setLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isAddingToCollection, setIsAddingToCollection] = useState(false);
  const [userPoints, setUserPoints] = useState<number | null>(null);
  const musicPlayerRef = useRef<MusicPlayer | null>(null);
  const timeUpdateIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (music?.music?.imageUrl) {
      setLoaded(false);
      const timer = setTimeout(() => setLoaded(true), 300);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [music?.music?.imageUrl]);

  // Initialize music player
  useEffect(() => {
    if (!music?.music?.musicUrl) {
      if (musicPlayerRef.current) {
        musicPlayerRef.current.dispose();
        musicPlayerRef.current = null;
      }
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      return;
    }

    const initializePlayer = async () => {
      try {
        if (musicPlayerRef.current) {
          musicPlayerRef.current.dispose();
        }

        const audioUrl = getProxyUrl(music.music!.musicUrl);
        const player = new MusicPlayer(audioUrl, () => {
          setIsPlaying(false);
          setCurrentTime(0);
        });

        await player.load();
        musicPlayerRef.current = player;
        setDuration(player.getDuration());
        setCurrentTime(0);
      } catch (err) {
        console.error('Failed to load audio:', err);
      }
    };

    initializePlayer();

    return () => {
      if (musicPlayerRef.current) {
        musicPlayerRef.current.dispose();
        musicPlayerRef.current = null;
      }
      setIsPlaying(false);
      setCurrentTime(0);
    };
  }, [music?.music?.musicUrl]);

  // Update current time while playing
  useEffect(() => {
    if (isPlaying && musicPlayerRef.current) {
      timeUpdateIntervalRef.current = setInterval(() => {
        if (musicPlayerRef.current) {
          setCurrentTime(musicPlayerRef.current.getCurrentTime());
        }
      }, 100);
    } else {
      if (timeUpdateIntervalRef.current) {
        clearInterval(timeUpdateIntervalRef.current);
        timeUpdateIntervalRef.current = null;
      }
    }

    return () => {
      if (timeUpdateIntervalRef.current) {
        clearInterval(timeUpdateIntervalRef.current);
      }
    };
  }, [isPlaying]);

  // Fetch user points
  useEffect(() => {
    if (session?.user) {
      fetch('/api/user-points')
        .then(res => res.json())
        .then(data => {
          if (data?.success && data?.data?.points !== undefined) {
            setUserPoints(data.data.points);
          }
        })
        .catch(() => setUserPoints(null));
    }
  }, [session]);

  const togglePlayPause = () => {
    if (!musicPlayerRef.current) return;

    if (isPlaying) {
      musicPlayerRef.current.pause();
      setIsPlaying(false);
    } else {
      musicPlayerRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    if (musicPlayerRef.current) {
      const audioElement = (musicPlayerRef.current as any).audioElement;
      if (audioElement) {
        audioElement.volume = newVolume;
      }
    }
    if (newVolume === 0) {
      setIsMuted(true);
    } else if (isMuted) {
      setIsMuted(false);
    }
  };

  const toggleMute = () => {
    if (isMuted) {
      handleVolumeChange(0.5);
    } else {
      handleVolumeChange(0);
    }
  };

  const handleSeek = (newTime: number) => {
    if (!musicPlayerRef.current) return;
    musicPlayerRef.current.seek(newTime);
    setCurrentTime(newTime);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAddToCollection = async () => {
    if (!music || !session?.user) {
      toast.error('Please sign in to purchase music');
      return;
    }

    if (music.isInUserCollection) {
      toast.info('This music is already in your collection');
      return;
    }

    if (userPoints !== null && userPoints < music.pointPrice) {
      toast.error(`Insufficient points. You need ${music.pointPrice} points.`);
      return;
    }

    setIsAddingToCollection(true);
    try {
      const res = await fetch('/api/community-gallery/add-to-collection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ musicId: music.musicId }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success('Music purchased and added to your collection!');
        // Refresh the music data
        window.location.reload();
      } else {
        toast.error(data.message || 'Failed to purchase music');
      }
    } catch (error) {
      console.error('Failed to add to collection:', error);
      toast.error('Failed to purchase music');
    } finally {
      setIsAddingToCollection(false);
    }
  };

  if (!music || !music.music) {
    return (
      <div className='w-full h-full flex items-center justify-center bg-slate-900/30 backdrop-blur-sm rounded-xl'>
        <div className='text-center px-4'>
          <ShoppingBag className='w-16 h-16 text-slate-500 mx-auto mb-4' />
          <p className='text-white/60 text-xl mb-2 font-semibold'>Browse Store</p>
          <p className='text-white/40 text-sm'>
            Select a product to view details
          </p>
        </div>
      </div>
    );
  }

  const isPopular = (music.totalPurchases || 0) >= 10;
  const isNew = (Date.now() - new Date(music.publishedAt).getTime()) / (1000 * 60 * 60 * 24) < 7;

  return (
    <div className={`relative w-full h-full ${onClose ? 'flex flex-col overflow-hidden' : 'overflow-hidden'} bg-slate-900/40 backdrop-blur-md rounded-xl border border-slate-700/30`}>
      {/* Close Button - Mobile only */}
      {onClose && (
        <button
          onClick={onClose}
          className='absolute top-4 right-4 z-50 w-10 h-10 flex items-center justify-center bg-red-500/90 hover:bg-red-500 rounded-lg text-white shadow-lg'
        >
          <X className='w-5 h-5' />
        </button>
      )}

      {/* Main Content */}
      <div className={`relative flex flex-col z-10 w-full h-full ${onClose ? 'flex-1 overflow-y-auto min-h-0' : 'overflow-hidden'}`}>
        <div className={`flex flex-col h-full ${onClose ? 'p-4 sm:p-6' : 'p-3 md:p-4'} gap-2 md:gap-3`}>
          {/* Product Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className='relative w-full h-48 md:h-56 rounded-lg overflow-hidden shadow-xl border border-emerald-500/30 flex-shrink-0'
          >
            <Image
              src={music.music.imageUrl}
              alt={music.music.title}
              fill
              className='object-cover'
              priority
            />
            
            {/* Badges */}
            <div className='absolute top-3 left-3 flex flex-col gap-2 z-10'>
              {isNew && (
                <div className='px-2.5 py-1 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg text-white text-xs font-bold shadow-lg flex items-center gap-1'>
                  <span>NEW</span>
                </div>
              )}
              {isPopular && (
                <div className='px-2.5 py-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg text-white text-xs font-bold shadow-lg flex items-center gap-1'>
                  <TrendingUp className='w-3 h-3' />
                  <span>HOT</span>
                </div>
              )}
            </div>

            {music.isInUserCollection && (
              <div className='absolute top-3 right-3 z-10'>
                <div className='px-3 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg shadow-lg flex items-center gap-1.5'>
                  <Check className='w-4 h-4 text-white' />
                  <span className='text-xs font-bold text-white'>OWNED</span>
                </div>
              </div>
            )}
          </motion.div>

          {/* Product Info */}
          <div className='flex-1 min-h-0 flex flex-col gap-2 md:gap-2.5'>
            {/* Title and Artist */}
            <div className='flex-shrink-0'>
              <h1 className='text-lg md:text-xl font-bold text-white mb-1 line-clamp-2'>
                {music.music.title}
              </h1>
              <p className='text-sm md:text-base text-slate-300 mb-2 line-clamp-1'>
                {music.music.artist}
              </p>
              
              {/* Tags */}
              <div className='flex items-center gap-1.5 flex-wrap mb-2'>
                <span className='px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded text-xs font-medium border border-emerald-500/30'>
                  {music.music.genre}
                </span>
                {music.music.difficulty && (
                  <span className='px-2 py-0.5 bg-slate-700/50 text-slate-300 rounded text-xs border border-slate-600/50'>
                    {typeof music.music.difficulty === 'number' ? music.music.difficulty.toFixed(2) : music.music.difficulty}
                  </span>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className='flex items-center gap-3 text-xs text-slate-400 flex-shrink-0'>
              {music.music.duration && (
                <div className='flex items-center gap-1'>
                  <Clock className='w-3 h-3' />
                  <span>{formatTime(music.music.duration)}</span>
                </div>
              )}
              {music.totalPurchases > 0 && (
                <div className='flex items-center gap-1'>
                  <Users className='w-3 h-3' />
                  <span>{music.totalPurchases}</span>
                </div>
              )}
            </div>

            {/* Price Section */}
            <div className='bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-lg p-2.5 border border-yellow-500/40 flex-shrink-0'>
              <div className='flex items-center justify-between mb-1'>
                <span className='text-xs text-slate-300 font-medium'>Price</span>
                {session?.user && userPoints !== null && (
                  <span className='text-[10px] text-slate-400'>
                    <span className='text-blue-400 font-semibold'>{userPoints}</span>
                  </span>
                )}
              </div>
              <div className='flex items-center gap-1.5'>
                <Coins className='w-4 h-4 text-yellow-400' />
                <span className='text-xl font-bold text-yellow-300'>
                  {music.pointPrice}
                </span>
                <span className='text-xs text-slate-400'>pts</span>
              </div>
            </div>

            {/* Audio Preview */}
            <div className='bg-slate-800/50 rounded-lg p-2.5 border border-slate-700/50 flex-shrink-0'>
              <div className='mb-2'>
                <div className='flex items-center justify-between text-[10px] text-slate-400 mb-1'>
                  <span>Preview</span>
                  <span>{formatTime(currentTime)} / {formatTime(duration)}</span>
                </div>
                <div
                  className='w-full h-1 bg-slate-700/50 rounded-full cursor-pointer relative'
                  onClick={e => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const percent = (e.clientX - rect.left) / rect.width;
                    const newTime = percent * duration;
                    handleSeek(newTime);
                  }}
                >
                  <div
                    className='h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all'
                    style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
                  />
                </div>
              </div>

              <div className='flex items-center justify-center gap-2'>
                <button
                  onClick={toggleMute}
                  className='p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700/50 transition-all'
                >
                  {isMuted ? (
                    <VolumeX className='w-3.5 h-3.5' />
                  ) : (
                    <Volume2 className='w-3.5 h-3.5' />
                  )}
                </button>
                <motion.button
                  onClick={togglePlayPause}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className='w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/50'
                >
                  {isPlaying ? (
                    <Pause className='w-4 h-4 text-white' />
                  ) : (
                    <Play className='w-4 h-4 text-white ml-0.5' />
                  )}
                </motion.button>
              </div>
            </div>

            {/* Purchase Button */}
            <div className='flex-shrink-0 mt-auto'>
              {music.isInUserCollection ? (
                <motion.button
                  onClick={() => onStartGame(music, 'medium')}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className='w-full px-4 py-3 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-500 text-white rounded-lg text-sm font-bold shadow-xl shadow-emerald-500/50 hover:shadow-emerald-500/70 transition-all flex items-center justify-center gap-2'
                >
                  <Play className='w-4 h-4' />
                  Play Game
                </motion.button>
              ) : (
                <div className='space-y-2'>
                  {session?.user && userPoints !== null && userPoints < music.pointPrice && (
                    <div className='bg-red-500/20 border border-red-500/30 rounded-lg p-2 text-center'>
                      <p className='text-red-300 text-xs'>
                        Need <span className='font-bold'>{music.pointPrice - userPoints}</span> more
                      </p>
                    </div>
                  )}
                  {session?.user ? (
                    <motion.button
                      onClick={handleAddToCollection}
                      disabled={isAddingToCollection || (userPoints !== null && userPoints < music.pointPrice)}
                      whileHover={
                        userPoints !== null && userPoints >= music.pointPrice
                          ? { scale: 1.02 }
                          : {}
                      }
                      whileTap={
                        userPoints !== null && userPoints >= music.pointPrice
                          ? { scale: 0.98 }
                          : {}
                      }
                      className={`w-full px-4 py-3 rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                        userPoints !== null && userPoints >= music.pointPrice
                          ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:from-yellow-600 hover:to-orange-600 shadow-xl shadow-yellow-500/50'
                          : 'bg-slate-700/50 text-slate-400 border border-slate-600/50 cursor-not-allowed'
                      }`}
                    >
                      {isAddingToCollection ? (
                        <>
                          <div className='w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin' />
                          <span>Processing...</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className='w-4 h-4' />
                          <span>Purchase</span>
                        </>
                      )}
                    </motion.button>
                  ) : (
                    <motion.a
                      href='/auth/signin'
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className='w-full px-4 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-lg text-sm font-bold hover:from-emerald-600 hover:to-teal-600 transition-all shadow-xl shadow-emerald-500/50 flex items-center justify-center gap-2'
                    >
                      <ShoppingBag className='w-4 h-4' />
                      Sign In to Purchase
                    </motion.a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

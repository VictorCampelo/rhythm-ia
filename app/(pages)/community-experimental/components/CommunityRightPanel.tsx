'use client';

import { Difficulty } from '@/lib/types/game-canvas-types';
import { MusicPlayer } from '@/lib/utils/music-player';
import { motion } from 'framer-motion';
import {
  Play,
  Music,
  Clock,
  Pause,
  Coins,
  ShoppingBag,
  Check,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { FloatingElements } from './FloatingElements';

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
}

export function CommunityRightPanel({
  music,
  onStartGame,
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
      <div className='absolute inset-0 flex items-center justify-center'>
        <div className='text-center'>
          <p className='text-white/60 text-xl mb-2'>Select a music</p>
          <p className='text-white/40 text-sm'>
            Choose a music from the community gallery
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className='relative w-full h-full overflow-hidden'>
      {/* Base Background with Music Image */}
      {music.music.imageUrl && (
        <motion.div
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: loaded ? 0.95 : 0.9, scale: 1 }}
          transition={{ duration: 0.8 }}
          className='absolute inset-0'
        >
          <Image
            src={music.music.imageUrl}
            alt={music.music.title || 'Background'}
            fill
            className='object-cover blur-2xl scale-110'
            priority
          />
          <div className='absolute inset-0 bg-gradient-to-br from-slate-900/30 via-slate-900/20 to-slate-900/30' />
        </motion.div>
      )}

      {/* Floating Elements */}
      <FloatingElements />

      {/* Main Content - Centered */}
      <div className='absolute inset-0 flex items-center justify-center z-10'>
        <div className='w-full max-w-4xl px-8'>
          {/* Large Music Cover */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className='flex flex-col items-center mb-8'
          >
            <div className='relative w-64 h-64 md:w-80 md:h-80 rounded-2xl overflow-hidden shadow-2xl border-4 border-white/20 mb-6'>
              <Image
                src={music.music.imageUrl}
                alt={music.music.title}
                fill
                className='object-cover'
              />
              <div className='absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent' />
            </div>

            {/* Music Info */}
            <div className='text-center mb-6'>
              <h1 className='text-4xl md:text-5xl font-bold text-white mb-2 drop-shadow-lg'>
                {music.music.title}
              </h1>
              <p className='text-xl md:text-2xl text-slate-300 mb-4'>
                {music.music.artist}
              </p>
              <div className='flex items-center justify-center gap-4 text-sm text-slate-400'>
                {music.music.duration && (
                  <div className='flex items-center gap-1'>
                    <Clock className='w-4 h-4' />
                    <span>{formatTime(music.music.duration)}</span>
                  </div>
                )}
                <div className='flex items-center gap-1'>
                  <User className='w-4 h-4' />
                  <span>{music.creatorEmail}</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Audio Player Controls */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className='bg-slate-900/80 backdrop-blur-2xl rounded-2xl p-6 border-2 border-emerald-500/40 shadow-2xl mb-6'
          >
            {/* Progress Bar */}
            <div className='mb-4'>
              <div className='flex items-center justify-between text-xs text-slate-400 mb-2'>
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
              <div
                className='w-full h-2 bg-slate-700/50 rounded-full cursor-pointer relative group'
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
                <div
                  className='absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-emerald-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity'
                  style={{ left: `${duration > 0 ? (currentTime / duration) * 100 : 0}%`, transform: 'translate(-50%, -50%)' }}
                />
              </div>
            </div>

            {/* Controls */}
            <div className='flex items-center justify-center gap-4'>
              {/* Volume Control */}
              <div className='flex items-center gap-2'>
                <button
                  onClick={toggleMute}
                  className='p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/50 transition-all'
                >
                  {isMuted ? (
                    <VolumeX className='w-5 h-5' />
                  ) : (
                    <Volume2 className='w-5 h-5' />
                  )}
                </button>
                <input
                  type='range'
                  min='0'
                  max='1'
                  step='0.01'
                  value={volume}
                  onChange={e => handleVolumeChange(parseFloat(e.target.value))}
                  className='w-24 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500'
                />
              </div>

              {/* Play/Pause Button */}
              <motion.button
                onClick={togglePlayPause}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className='w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-2xl shadow-emerald-500/50 border-2 border-white/20'
              >
                {isPlaying ? (
                  <Pause className='w-8 h-8 text-white' />
                ) : (
                  <Play className='w-8 h-8 text-white ml-1' />
                )}
              </motion.button>

              {/* Play Game Button */}
              <motion.button
                onClick={() => onStartGame(music, 'medium')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className='px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold shadow-lg hover:from-purple-600 hover:to-pink-600 transition-all flex items-center gap-2'
              >
                <Play className='w-5 h-5' />
                Play Game
              </motion.button>
            </div>
          </motion.div>

          {/* Purchase Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className='bg-slate-900/80 backdrop-blur-2xl rounded-2xl p-6 border-2 border-yellow-500/40 shadow-2xl'
          >
            <div className='flex items-center justify-between'>
              <div>
                <div className='flex items-center gap-3 mb-2'>
                  <Coins className='w-6 h-6 text-yellow-400' />
                  <span className='text-2xl font-bold text-yellow-400'>
                    {music.pointPrice} Points
                  </span>
                </div>
                {session?.user && userPoints !== null && (
                  <p className='text-sm text-slate-400'>
                    You have <span className='text-blue-400 font-semibold'>{userPoints}</span> points
                  </p>
                )}
                {music.isInUserCollection && (
                  <div className='flex items-center gap-2 mt-2'>
                    <Check className='w-5 h-5 text-emerald-400' />
                    <span className='text-emerald-400 font-semibold'>Already in your collection</span>
                  </div>
                )}
              </div>

              {session?.user && !music.isInUserCollection && (
                <motion.button
                  onClick={handleAddToCollection}
                  disabled={isAddingToCollection || (userPoints !== null && userPoints < music.pointPrice)}
                  whileHover={
                    userPoints !== null && userPoints >= music.pointPrice
                      ? { scale: 1.05 }
                      : {}
                  }
                  whileTap={
                    userPoints !== null && userPoints >= music.pointPrice
                      ? { scale: 0.95 }
                      : {}
                  }
                  className={`px-8 py-4 rounded-xl font-bold text-lg transition-all flex items-center gap-3 ${
                    userPoints !== null && userPoints >= music.pointPrice
                      ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:from-yellow-600 hover:to-orange-600 shadow-2xl shadow-yellow-500/50'
                      : 'bg-slate-700/50 text-slate-400 border border-slate-600/50 cursor-not-allowed'
                  }`}
                >
                  {isAddingToCollection ? (
                    <>
                      <div className='w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin' />
                      Purchasing...
                    </>
                  ) : (
                    <>
                      <ShoppingBag className='w-6 h-6' />
                      Purchase
                    </>
                  )}
                </motion.button>
              )}

              {!session?.user && (
                <motion.a
                  href='/auth/signin'
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className='px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-bold text-lg hover:from-emerald-600 hover:to-teal-600 transition-all shadow-2xl shadow-emerald-500/50 flex items-center gap-3'
                >
                  <ShoppingBag className='w-6 h-6' />
                  Sign In to Purchase
                </motion.a>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

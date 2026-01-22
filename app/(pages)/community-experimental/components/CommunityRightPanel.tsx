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
  X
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
    <div className={`relative w-full ${onClose ? 'h-full flex flex-col overflow-hidden' : 'h-full overflow-hidden'} bg-slate-900/30 backdrop-blur-sm rounded-xl`} style={{ textAlign: 'left', position: 'static', verticalAlign: 'middle', left: 'unset', top: 'unset' }}>
      {/* Base Background with Music Image */}
      {music.music.imageUrl && (
        <motion.div
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: loaded ? 1 : 0.9, scale: 1 }}
          transition={{ duration: 0.8 }}
          className='absolute inset-0 pointer-events-none'
        >
          <Image
            src={music.music.imageUrl}
            alt={music.music.title || 'Background'}
            fill
            className='object-cover blur-md scale-110'
            style={{ filter: 'blur(7px)' }}
            priority
          />
          <div
            className='absolute inset-0 bg-gradient-to-br from-slate-900/30 via-slate-900/20 to-slate-900/30'
            style={{ background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.3) 0%, rgba(15, 23, 42, 0.2) 50%, rgba(15, 23, 42, 0.3) 100%)' }}
          />
        </motion.div>
      )}

      {/* Floating Elements */}
      <FloatingElements />

      {/* Main Content */}
      <div className={`relative flex flex-col z-10 ${onClose ? 'flex-1 overflow-y-auto min-h-0' : 'w-full h-full flex items-center justify-center'}`}>
        {/* Close Button - Mobile only */}
        {onClose && (
          <button
            onClick={onClose}
            className='absolute top-4 right-4 z-50 w-10 h-10 flex items-center justify-center bg-red-500/90 hover:bg-red-500 rounded-lg text-white shadow-lg'
          >
            <X className='w-5 h-5' />
          </button>
        )}

        {/* Main Content - Compact Layout */}
        <div className={`${onClose ? 'flex-1 flex flex-col items-center justify-center gap-4 md:gap-3 p-4 sm:p-6 md:p-4' : 'w-full h-full flex items-center justify-center z-10 p-3 md:p-4'}`} style={{ textAlign: 'left', position: 'static', verticalAlign: 'middle' }}>
          <div className={`${onClose ? 'flex-1 flex flex-col items-center justify-center gap-4 md:gap-3 overflow-y-auto w-full' : 'flex flex-col items-center justify-center gap-2 md:gap-3 w-full max-w-2xl'}`} style={{ textAlign: 'left', position: 'static', verticalAlign: 'middle', left: 'unset', top: 'unset' }}>
            {/* Compact Music Cover and Info */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className='flex flex-col items-center w-full max-w-xl'
            >
              {/* Image and Title Row */}
              {onClose !== undefined ? (
                // Mobile: Centered layout
                <div className='flex flex-col items-center gap-3 sm:gap-4 mb-3 sm:mb-4 w-full'>
                  <div className='relative w-48 h-48 sm:w-56 sm:h-56 flex-shrink-0 rounded-lg overflow-hidden shadow-lg border-2 border-white/20'>
                    <Image
                      src={music.music.imageUrl}
                      alt={music.music.title}
                      fill
                      className='object-cover'
                    />
                  </div>
                  <div className='flex flex-col items-center text-center w-full'>
                    <h1 className='text-xl sm:text-2xl font-bold text-white mb-1 sm:mb-0.5 drop-shadow-lg px-2'>
                      {music.music.title}
                    </h1>
                    <p className='text-sm sm:text-base text-slate-300 mb-2 sm:mb-1.5 px-2'>
                      {music.music.artist}
                    </p>
                    <div className='flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap'>
                      <span className='px-2 sm:px-3 py-1 text-xs sm:text-sm bg-emerald-500/90 text-white font-semibold rounded'>
                        {music.music.genre}
                      </span>
                      {music.music.difficulty && (
                        <span className='px-2 sm:px-3 py-1 text-xs sm:text-sm bg-teal-500/90 text-white font-semibold rounded'>
                          {typeof music.music.difficulty === 'number' ? music.music.difficulty.toFixed(2) : music.music.difficulty}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                // Desktop: Horizontal layout
                <div className='flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4 w-full'>
                  <div className={`relative w-20 h-20 md:w-24 md:h-24 flex-shrink-0 rounded-lg overflow-hidden shadow-lg border-2 border-white/20`}>
                    <Image
                      src={music.music.imageUrl}
                      alt={music.music.title}
                      fill
                      className='object-cover'
                    />
                  </div>
                  <div className='flex-1 min-w-0'>
                    <h1 className='text-lg md:text-xl font-bold text-white mb-1 sm:mb-0.5 truncate drop-shadow-lg'>
                      {music.music.title}
                    </h1>
                    <p className='text-xs md:text-sm text-slate-300 mb-2 sm:mb-1.5 truncate'>
                      {music.music.artist}
                    </p>
                    <div className='flex items-center gap-1.5 sm:gap-2 flex-wrap'>
                      <span className='px-2 sm:px-3 py-1 text-[10px] md:text-xs bg-emerald-500/90 text-white font-semibold rounded'>
                        {music.music.genre}
                      </span>
                      {music.music.difficulty && (
                        <span className='px-2 sm:px-3 py-1 text-[10px] md:text-xs bg-teal-500/90 text-white font-semibold rounded'>
                          {typeof music.music.difficulty === 'number' ? music.music.difficulty.toFixed(2) : music.music.difficulty}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Compact Stats Row */}
              <div className={`flex items-center justify-center gap-2 sm:gap-3 ${onClose ? 'text-xs sm:text-sm' : 'text-[10px] md:text-xs'} text-slate-400 w-full flex-wrap`}>
                {music.music.duration && (
                  <div className='flex items-center gap-1'>
                    <Clock className='w-3 h-3' />
                    <span>{formatTime(music.music.duration)}</span>
                  </div>
                )}
                <div className='flex items-center gap-1'>
                  <User className='w-3 h-3' />
                  <span className='truncate max-w-[120px]' title={music.creatorEmail}>{music.creatorEmail}</span>
                </div>
                {music.totalPurchases > 0 && (
                  <div className='flex items-center gap-1'>
                    <Users className='w-3 h-3' />
                    <span>{music.totalPurchases}</span>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Compact Audio Player Controls */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className='bg-slate-900/80 backdrop-blur-2xl rounded-lg p-2.5 md:p-3 border-2 border-emerald-500/40 shadow-xl w-full max-w-xl'
            >
              {/* Progress Bar */}
              <div className={`${onClose ? 'mb-3 sm:mb-4' : 'mb-2'}`}>
                <div className={`flex items-center justify-between ${onClose ? 'text-xs sm:text-sm mb-2' : 'text-[10px] md:text-xs mb-1'} text-slate-400`}>
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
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

              {/* Compact Controls */}
              <div className='flex items-center justify-center gap-2'>
                {/* Volume Control */}
                <div className='flex items-center gap-1'>
                  <button
                    onClick={toggleMute}
                    className='p-1 rounded text-slate-300 hover:text-white hover:bg-slate-800/50 transition-all'
                  >
                    {isMuted ? (
                      <VolumeX className='w-3.5 h-3.5' />
                    ) : (
                      <Volume2 className='w-3.5 h-3.5' />
                    )}
                  </button>
                  <input
                    type='range'
                    min='0'
                    max='1'
                    step='0.01'
                    value={volume}
                    onChange={e => handleVolumeChange(parseFloat(e.target.value))}
                    className='w-16 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500'
                  />
                </div>

                {/* Play/Pause Button */}
                <motion.button
                  onClick={togglePlayPause}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className={`${onClose ? 'w-14 h-14 sm:w-16 sm:h-16' : 'w-10 h-10'} rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/50 border-2 border-white/20`}
                >
                  {isPlaying ? (
                    <Pause className={`${onClose ? 'w-7 h-7 sm:w-8 sm:h-8' : 'w-5 h-5'} text-white`} />
                  ) : (
                    <Play className={`${onClose ? 'w-7 h-7 sm:w-8 sm:h-8' : 'w-5 h-5'} text-white ${!onClose ? 'ml-0.5' : 'sm:ml-0.5'}`} />
                  )}
                </motion.button>

                {/* Play Game Button */}
                <motion.button
                  onClick={() => onStartGame(music, 'medium')}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className='px-3 py-1.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-semibold text-xs md:text-sm shadow-lg hover:from-purple-600 hover:to-pink-600 transition-all flex items-center gap-1.5'
                >
                  <Play className='w-3.5 h-3.5' />
                  <span>Play</span>
                </motion.button>
              </div>
            </motion.div>

            {/* Compact Purchase Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className={`bg-slate-900/80 backdrop-blur-2xl rounded-lg ${onClose ? 'p-4 sm:p-5 md:p-3' : 'p-2.5 md:p-3'} border-2 border-yellow-500/40 shadow-xl w-full max-w-xl`}
            >
              <div className='flex items-center justify-between gap-2 flex-wrap'>
                <div className='flex items-center gap-1.5'>
                  <Coins className='w-4 h-4 text-yellow-400' />
                  <span className='text-base md:text-lg font-bold text-yellow-400'>
                    {music.pointPrice}
                  </span>
                  {session?.user && userPoints !== null && (
                    <span className='text-[10px] md:text-xs text-slate-400'>
                      (You: <span className='text-blue-400 font-semibold'>{userPoints}</span>)
                    </span>
                  )}
                </div>

                {music.isInUserCollection && (
                  <div className='flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/20 rounded-lg border border-emerald-500/30'>
                    <Check className='w-3.5 h-3.5 text-emerald-400' />
                    <span className='text-emerald-400 font-semibold text-xs'>Owned</span>
                  </div>
                )}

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
                    className={`px-3 py-1.5 rounded-lg font-semibold text-xs md:text-sm transition-all flex items-center gap-1.5 ${userPoints !== null && userPoints >= music.pointPrice
                      ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:from-yellow-600 hover:to-orange-600 shadow-lg shadow-yellow-500/50'
                      : 'bg-slate-700/50 text-slate-400 border border-slate-600/50 cursor-not-allowed'
                      }`}
                  >
                    {isAddingToCollection ? (
                      <>
                        <div className='w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin' />
                        <span>Buying...</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className='w-3.5 h-3.5' />
                        <span>Buy</span>
                      </>
                    )}
                  </motion.button>
                )}

                {!session?.user && (
                  <motion.a
                    href='/auth/signin'
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className='px-3 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-lg font-semibold text-xs md:text-sm hover:from-emerald-600 hover:to-teal-600 transition-all shadow-lg shadow-emerald-500/50 flex items-center gap-1.5'
                  >
                    <ShoppingBag className='w-3.5 h-3.5' />
                    <span>Sign In</span>
                  </motion.a>
                )}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Mobile: Inline Play Game Button */}
        {onClose && music.isInUserCollection && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className='flex-shrink-0 p-4 bg-slate-900/95 backdrop-blur-2xl border-t border-slate-700/30 flex flex-col gap-3 z-20'
          >
            <motion.button
              onClick={() => {
                if (music.music) {
                  onStartGame(music, 'medium' as Difficulty);
                  if (onClose) onClose();
                }
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className='w-full px-6 py-4 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-500 text-white rounded-xl text-base font-bold shadow-2xl shadow-emerald-500/50 hover:shadow-emerald-500/70 transition-all flex items-center justify-center gap-3'
            >
              <Play className='w-5 h-5' />
              Play Game
            </motion.button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

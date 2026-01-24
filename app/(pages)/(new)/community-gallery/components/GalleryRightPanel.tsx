'use client';

import { Difficulty } from '@/lib/types/game-canvas-types';
import { MusicPlayer } from '@/lib/utils/music-player';
import { motion } from 'framer-motion';
import {
  Check,
  Coins,
  Crown,
  Loader2,
  Music,
  Pause,
  Play,
  ShoppingCart,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

interface CommunityMusic {
  _id: string;
  musicId: string;
  title: string;
  artist: string;
  creatorEmail: string;
  pointPrice: number;
  publishedAt: string;
  publishedBy: string;
  totalPurchases: number;
  totalEarnings: number;
  status: 'published' | 'archived';
  music: {
    songId: string;
    title: string;
    artist: string;
    genre: string;
    imageUrl: string;
    musicUrl: string;
    jsonUrl: string;
    difficulty?: string | number;
    duration?: number;
    bpm?: number;
  } | null;
  isInUserCollection: boolean;
}

interface GalleryRightPanelProps {
  music: CommunityMusic;
  onStartGame: (music: CommunityMusic, difficulty: Difficulty) => void;
  onPurchase: (music: CommunityMusic) => void;
  onClose?: () => void;
  userPoints: number;
  purchasing: boolean;
}

const getProxyUrl = (url: string): string => {
  if (url && url.includes('data.rhyffy.com')) {
    return `/api/r2-proxy?url=${encodeURIComponent(url)}&format=audio`;
  }
  return url;
};

export function GalleryRightPanel({
  music,
  onStartGame,
  onPurchase,
  onClose,
  userPoints,
  purchasing,
}: GalleryRightPanelProps) {
  const [loaded, setLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<Difficulty>('medium');
  const musicPlayerRef = useRef<MusicPlayer | null>(null);

  const canAfford = userPoints >= (music.pointPrice || 0);
  const isOwned = music.isInUserCollection;
  const isFree = !music.pointPrice || music.pointPrice === 0;

  useEffect(() => {
    if (!music?.music?.imageUrl) return;

    setLoaded(false);
    const timer = setTimeout(() => setLoaded(true), 300);
    return () => clearTimeout(timer);
  }, [music?.music?.imageUrl]);

  useEffect(() => {
    if (!music?.music?.musicUrl) {
      return;
    }

    const proxyUrl = getProxyUrl(music.music.musicUrl);
    const player = new MusicPlayer(proxyUrl, () => {
      setIsPlaying(false);
    });
    musicPlayerRef.current = player;

    return () => {
      player.stop();
      musicPlayerRef.current = null;
    };
  }, [music?.music?.musicUrl]);

  const togglePlay = () => {
    const player = musicPlayerRef.current;
    if (!player) return;

    if (isPlaying) {
      player.pause();
      setIsPlaying(false);
    } else {
      player.play();
      setIsPlaying(true);
    }
  };

  const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];

  if (!music.music) {
    return (
      <div className='w-full h-full flex items-center justify-center bg-slate-900/30 backdrop-blur-sm rounded-xl'>
        <div className='text-center px-4'>
          <Music className='w-12 h-12 text-slate-400 mx-auto mb-4' />
          <p className='text-white/40 text-sm'>Music data not available</p>
        </div>
      </div>
    );
  }

  return (
    <div className='relative w-full h-full flex flex-col bg-slate-900/40 backdrop-blur-xl rounded-xl overflow-hidden'>
      {onClose && (
        <button
          onClick={onClose}
          className='absolute top-4 right-4 z-50 w-8 h-8 flex items-center justify-center bg-black/50 hover:bg-black/70 rounded-full transition-all backdrop-blur-sm'
        >
          <X className='w-4 h-4 text-white' />
        </button>
      )}

      <div className='relative h-64 md:h-80 flex-shrink-0'>
        <motion.div
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: loaded ? 1 : 0, scale: loaded ? 1 : 1.1 }}
          transition={{ duration: 0.5 }}
          className='absolute inset-0'
        >
          <Image
            src={music.music.imageUrl}
            alt={music.music.title}
            fill
            className='object-cover'
            priority
          />
        </motion.div>

        <div className='absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent' />

        <div className='absolute bottom-0 left-0 right-0 p-6'>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className='flex items-start justify-between mb-3'>
              <div className='flex-1'>
                <h1 className='text-2xl md:text-3xl font-black text-white mb-2'>
                  {music.music.title}
                </h1>
                <p className='text-lg text-slate-300 mb-2'>
                  {music.music.artist}
                </p>
                <div className='flex items-center gap-2 flex-wrap'>
                  <span className='px-3 py-1 bg-purple-500/30 text-purple-200 rounded-full text-sm backdrop-blur-sm'>
                    {music.music.genre}
                  </span>
                  {music.creatorEmail && (
                    <span className='px-3 py-1 bg-pink-500/30 text-pink-200 rounded-full text-sm backdrop-blur-sm flex items-center gap-1.5'>
                      <User className='w-3.5 h-3.5' />
                      {music.creatorEmail}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className='flex-1 overflow-y-auto p-6 space-y-6'>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className='bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-xl p-6 border border-purple-500/20'
        >
          <div className='flex items-center justify-between mb-4'>
            <h3 className='text-lg font-bold text-white flex items-center gap-2'>
              <Sparkles className='w-5 h-5 text-purple-400' />
              {isOwned ? 'Owned' : 'Purchase Info'}
            </h3>
            {isOwned && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className='px-3 py-1 bg-green-500/20 text-green-300 rounded-full text-sm font-bold flex items-center gap-1.5'
              >
                <Crown className='w-4 h-4' />
                In Collection
              </motion.div>
            )}
          </div>

          {!isOwned && (
            <div className='space-y-4'>
              <div className='flex items-center justify-between p-4 bg-slate-800/50 rounded-lg'>
                <div className='flex items-center gap-3'>
                  <div className='p-2 bg-yellow-500/20 rounded-lg'>
                    <Coins className='w-5 h-5 text-yellow-400' />
                  </div>
                  <div>
                    <p className='text-sm text-slate-400'>Price</p>
                    <p className='text-xl font-black text-yellow-300'>
                      {isFree ? 'FREE' : `${music.pointPrice} points`}
                    </p>
                  </div>
                </div>
                <div className='text-right'>
                  <p className='text-sm text-slate-400'>Your Balance</p>
                  <p
                    className={
                      canAfford
                        ? 'text-xl font-black text-green-400'
                        : 'text-xl font-black text-red-400'
                    }
                  >
                    {userPoints} points
                  </p>
                </div>
              </div>

              <motion.button
                onClick={() => onPurchase(music)}
                disabled={!canAfford || purchasing}
                whileHover={canAfford && !purchasing ? { scale: 1.02 } : {}}
                whileTap={canAfford && !purchasing ? { scale: 0.98 } : {}}
                className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all ${
                  canAfford && !purchasing
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-lg shadow-purple-500/50'
                    : 'bg-slate-700/50 text-slate-500 cursor-not-allowed'
                }`}
              >
                {purchasing ? (
                  <>
                    <Loader2 className='w-5 h-5 animate-spin' />
                    Processing...
                  </>
                ) : canAfford ? (
                  <>
                    <ShoppingCart className='w-5 h-5' />
                    {isFree
                      ? 'Add to Collection (Free)'
                      : `Purchase for ${music.pointPrice} points`}
                  </>
                ) : (
                  <>
                    <Coins className='w-5 h-5' />
                    Insufficient Points
                  </>
                )}
              </motion.button>
            </div>
          )}

          {isOwned && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className='p-4 bg-green-500/10 border border-green-500/20 rounded-lg'
            >
              <p className='text-sm text-green-300 text-center flex items-center justify-center gap-2'>
                <Check className='w-4 h-4' />
                You own this music. Start playing now!
              </p>
            </motion.div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className='bg-slate-800/30 rounded-xl p-6 border border-slate-700/50'
        >
          <h3 className='text-lg font-bold text-white mb-4 flex items-center gap-2'>
            <Music className='w-5 h-5 text-purple-400' />
            Music Preview
          </h3>

          <div className='flex items-center justify-center py-2'>
            <motion.button
              onClick={togglePlay}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className='w-16 h-16 flex items-center justify-center bg-gradient-to-r from-purple-600 to-pink-600 rounded-full text-white shadow-lg shadow-purple-500/50'
            >
              {isPlaying ? (
                <Pause className='w-7 h-7' />
              ) : (
                <Play className='w-7 h-7 ml-0.5' />
              )}
            </motion.button>
          </div>
        </motion.div>

        {(isOwned || isFree) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className='bg-slate-800/30 rounded-xl p-6 border border-slate-700/50'
          >
            <h3 className='text-lg font-bold text-white mb-4'>
              Select Difficulty
            </h3>
            <div className='grid grid-cols-3 gap-3 mb-4'>
              {difficulties.map(diff => (
                <motion.button
                  key={diff}
                  onClick={() => setSelectedDifficulty(diff)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`py-3 px-4 rounded-lg font-bold text-sm capitalize transition-all ${
                    selectedDifficulty === diff
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                      : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {diff}
                </motion.button>
              ))}
            </div>

            <motion.button
              onClick={() => onStartGame(music, selectedDifficulty)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className='w-full py-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white rounded-xl font-bold text-lg flex items-center justify-center gap-2 shadow-lg shadow-green-500/50'
            >
              <Play className='w-5 h-5' />
              Start Game
            </motion.button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

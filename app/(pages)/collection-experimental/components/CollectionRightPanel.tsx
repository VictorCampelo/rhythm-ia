'use client';

import { Difficulty } from '@/lib/types/game-canvas-types';
import { MusicPlayer } from '@/lib/utils/music-player';
import { motion } from 'framer-motion';
import {
  Play,
  Pause,
  Music,
  Clock,
  Globe,
  Lock,
  Calendar,
  Edit,
  Star,
  Send,
  Loader2,
} from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { FloatingElements } from './FloatingElements';
import { PublicationRequestForm } from '../../songs/components/PublicationRequestForm';
import { toast } from 'sonner';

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
}

interface CollectionRightPanelProps {
  music: CollectionMusic;
  onStartGame: (music: CollectionMusic, difficulty: Difficulty) => void;
  onRefresh?: () => void;
}

// Helper to convert R2 URLs to proxy URLs for CORS
const getProxyUrl = (url: string): string => {
  if (url && url.includes('data.rhyffy.com')) {
    return `/api/r2-proxy?url=${encodeURIComponent(url)}&format=audio`;
  }
  return url;
};

export function CollectionRightPanel({
  music,
  onStartGame,
  onRefresh,
}: CollectionRightPanelProps) {
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('medium');
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPublicationFormOpen, setIsPublicationFormOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const musicPlayerRef = useRef<MusicPlayer | null>(null);

  useEffect(() => {
    if (music?.imageUrl) {
      setLoaded(false);
      const timer = setTimeout(() => setLoaded(true), 300);
      return () => clearTimeout(timer);
    }
  }, [music?.imageUrl]);

  // Initialize music player when music changes
  useEffect(() => {
    if (!music?.musicUrl) {
      if (musicPlayerRef.current) {
        musicPlayerRef.current.dispose();
        musicPlayerRef.current = null;
      }
      setIsPlaying(false);
      return;
    }

    const initPlayer = async () => {
      try {
        if (musicPlayerRef.current) {
          musicPlayerRef.current.dispose();
        }

        const proxyUrl = getProxyUrl(music.musicUrl);
        musicPlayerRef.current = new MusicPlayer(proxyUrl, () => {
          setIsPlaying(false);
          setCurrentTime(0);
        });

        await musicPlayerRef.current.load();
        setDuration(musicPlayerRef.current.getDuration());

        // Update time periodically
        const interval = setInterval(() => {
          if (musicPlayerRef.current) {
            setCurrentTime(musicPlayerRef.current.getCurrentTime());
          }
        }, 100);

        return () => {
          clearInterval(interval);
        };
      } catch (error) {
        console.error('Failed to initialize music player:', error);
      }
    };

    initPlayer();

    return () => {
      if (musicPlayerRef.current) {
        musicPlayerRef.current.dispose();
        musicPlayerRef.current = null;
      }
    };
  }, [music?.musicUrl]);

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
      musicPlayerRef.current.setVolume(newVolume);
    }
  };

  const toggleMute = () => {
    if (musicPlayerRef.current) {
      if (isMuted) {
        musicPlayerRef.current.setVolume(volume);
        setIsMuted(false);
      } else {
        musicPlayerRef.current.setVolume(0);
        setIsMuted(true);
      }
    }
  };

  const handleSeek = (time: number) => {
    if (musicPlayerRef.current) {
      musicPlayerRef.current.seek(time);
      setCurrentTime(time);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 1) return 'from-emerald-500 to-green-600';
    if (difficulty <= 2) return 'from-blue-500 to-indigo-600';
    if (difficulty <= 3) return 'from-amber-500 to-orange-600';
    if (difficulty <= 4) return 'from-red-500 to-pink-600';
    return 'from-purple-500 to-pink-600';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleEdit = () => {
    router.push(`/studio?edit=${music.songId}`);
  };

  const handleTogglePublic = async () => {
    setIsUpdating(true);
    try {
      const response = await fetch('/api/user/collection/update', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          songId: music.songId,
          isPublic: !music.isPublic,
        }),
      });

      const data = await response.json();

      if (response.ok && data?.success) {
        toast.success(
          music.isPublic
            ? 'Music set to private'
            : 'Music set to public'
        );
        if (onRefresh) {
          onRefresh();
        }
      } else {
        toast.error(data?.message || 'Failed to update music');
      }
    } catch (error) {
      console.error('Failed to update music:', error);
      toast.error('Failed to update music');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRequestPublication = () => {
    setIsPublicationFormOpen(true);
  };

  const handlePublicationSuccess = () => {
    setIsPublicationFormOpen(false);
    toast.success('Publication request submitted successfully!');
    if (onRefresh) {
      onRefresh();
    }
  };

  return (
    <>
      <div className='relative w-full h-full overflow-hidden bg-slate-900/30 backdrop-blur-sm rounded-xl'>
        {/* Base Background with Music Image - Blurred */}
        {music?.imageUrl && (
          <motion.div
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: loaded ? 0.95 : 0.9, scale: 1 }}
            transition={{ duration: 0.8 }}
            className='absolute inset-0'
          >
            <Image
              src={music.imageUrl}
              alt={music.title || 'Background'}
              fill
              className='object-cover blur-md scale-110'
              priority
            />
            <div className='absolute inset-0 bg-gradient-to-br from-slate-900/30 via-slate-900/20 to-slate-900/30' />
          </motion.div>
        )}

        {/* Floating Elements */}
        <FloatingElements />

        {/* Main Content */}
        <div className='absolute inset-0 flex flex-col z-10'>
          {/* Top Header - Music Info - Centered */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className='flex-shrink-0 p-6 space-y-4 bg-slate-900/80 backdrop-blur-2xl border-b border-slate-700/30'
          >
            {/* Centered Image - Sharp Square */}
            {music?.imageUrl && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 }}
                className='flex justify-center mb-4'
              >
                <div className='relative w-48 h-48 rounded-2xl overflow-hidden shadow-2xl border-4 border-white/20'>
                  <Image
                    src={music.imageUrl}
                    alt={music.title || 'Music Cover'}
                    fill
                    className='object-cover'
                    priority
                  />
                </div>
              </motion.div>
            )}

            {/* Music Title and Artist - Centered */}
            <div className='space-y-2 text-center'>
              <h1 className='text-3xl lg:text-4xl font-bold text-white'>{music.title}</h1>
              <p className='text-xl text-slate-300 flex items-center justify-center gap-2'>{music.artist}</p>
            </div>

            {/* Badges - Centered */}
            <div className='flex items-center justify-center gap-2 flex-wrap'>
              <span className='px-3 py-1 bg-indigo-500/90 text-white text-sm font-semibold rounded'>
                {music.genre}
              </span>
              <span
                className={`px-3 py-1 text-white text-sm font-semibold rounded ${
                  music.status === 'published' ? 'bg-green-500/90' : 'bg-yellow-500/90'
                }`}
              >
                {music.status.toUpperCase()}
              </span>
              {music.isPublic ? (
                <span className='px-3 py-1 bg-blue-500/90 text-white text-sm font-semibold rounded flex items-center gap-1'>
                  <Globe className='w-3 h-3' />
                  Public
                </span>
              ) : (
                <span className='px-3 py-1 bg-slate-500/90 text-white text-sm font-semibold rounded flex items-center gap-1'>
                  <Lock className='w-3 h-3' />
                  Private
                </span>
              )}
            </div>

            {/* Difficulty Bar - Centered */}
            {music.difficulty > 0 && (
              <div
                className={`h-14 rounded-lg bg-gradient-to-r ${getDifficultyColor(
                  music.difficulty
                )} p-1 flex items-center justify-center px-5`}
              >
                <div className='flex items-center gap-3'>
                  <span className='text-3xl font-bold text-white'>
                    *{music.difficulty.toFixed(2)}
                  </span>
                  <span className='text-base text-white/90'>{music.genre}</span>
                </div>
              </div>
            )}

            {/* Dates - Centered */}
            <div className='flex items-center justify-center gap-4 text-sm text-slate-300 flex-wrap'>
              <div className='flex items-center gap-1'>
                <Calendar className='w-4 h-4' />
                <span>Created: {formatDate(music.createdAt)}</span>
              </div>
              {music.updatedAt !== music.createdAt && (
                <div className='flex items-center gap-1'>
                  <Edit className='w-4 h-4' />
                  <span>Updated: {formatDate(music.updatedAt)}</span>
                </div>
              )}
            </div>

            {/* Action Buttons - Edit and Publish - Centered */}
            <div className='flex items-center justify-center gap-3 pt-4 flex-wrap'>
              <motion.button
                onClick={handleEdit}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className='flex items-center gap-2 px-5 py-2.5 bg-indigo-500/90 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-all shadow-lg'
              >
                <Edit className='w-4 h-4' />
                Edit
              </motion.button>

              <motion.button
                onClick={handleTogglePublic}
                disabled={isUpdating}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all shadow-lg ${
                  music.isPublic
                    ? 'bg-slate-600/90 hover:bg-slate-600 text-white'
                    : 'bg-blue-500/90 hover:bg-blue-500 text-white'
                }`}
              >
                {isUpdating ? (
                  <Loader2 className='w-4 h-4 animate-spin' />
                ) : music.isPublic ? (
                  <>
                    <Lock className='w-4 h-4' />
                    Make Private
                  </>
                ) : (
                  <>
                    <Globe className='w-4 h-4' />
                    Make Public
                  </>
                )}
              </motion.button>

              {music.status === 'draft' && (
                <motion.button
                  onClick={handleRequestPublication}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className='flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-lg text-sm font-medium transition-all shadow-lg'
                >
                  <Send className='w-4 h-4' />
                  Request Publication
                </motion.button>
              )}
            </div>
          </motion.div>

          {/* Spacer */}
          <div className='flex-1' />

          {/* Music Player Section - Centered */}
          {music.musicUrl && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className='flex-shrink-0 p-8 bg-slate-900/80 backdrop-blur-2xl border-t border-slate-700/30'
            >
              <div className='max-w-2xl mx-auto space-y-6'>
                {/* Progress Bar - Single Bar */}
                <div className='space-y-2'>
                  <div className='flex items-center justify-between text-xs text-slate-300'>
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                  <div className='relative h-2 bg-slate-700/50 rounded-full overflow-hidden'>
                    <motion.div
                      className='absolute inset-y-0 left-0 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full'
                      style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
                    />
                    <input
                      type='range'
                      min={0}
                      max={duration || 0}
                      value={currentTime}
                      onChange={e => handleSeek(Number(e.target.value))}
                      className='absolute inset-0 w-full h-full opacity-0 cursor-pointer'
                    />
                  </div>
                </div>

                {/* Controls - Centered */}
                <div className='flex items-center justify-center gap-6'>
                  {/* Volume Control */}
                  <div className='flex items-center gap-2'>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={toggleMute}
                      className='w-10 h-10 flex items-center justify-center text-slate-300 hover:text-white transition-all rounded-lg bg-slate-800/50 hover:bg-slate-700/50'
                      title={isMuted ? 'Unmute' : 'Mute'}
                    >
                      <Music className='w-5 h-5' />
                    </motion.button>
                    <input
                      type='range'
                      min={0}
                      max={1}
                      step={0.01}
                      value={isMuted ? 0 : volume}
                      onChange={e => handleVolumeChange(Number(e.target.value))}
                      className='w-24 h-1 bg-slate-700/50 rounded-full appearance-none cursor-pointer accent-indigo-500'
                    />
                  </div>

                  {/* Play/Pause Button - Large and Centered */}
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={togglePlayPause}
                    className='w-16 h-16 flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 rounded-full text-white transition-all shadow-lg shadow-indigo-500/50'
                  >
                    {isPlaying ? (
                      <Pause className='w-8 h-8' />
                    ) : (
                      <Play className='w-8 h-8 ml-1' />
                    )}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Fixed Bottom Right - Play and Difficulty Controls */}
        <motion.div
          initial={{ opacity: 0, x: 50, y: 50 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ delay: 0.7 }}
          className='fixed bottom-8 right-8 z-50 flex flex-col gap-3'
        >
          {/* Difficulty Selector */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className='bg-slate-900/80 backdrop-blur-2xl rounded-xl p-2 border-2 border-indigo-500/40 shadow-xl'
          >
            <div className='flex items-center gap-2'>
              {(['easy', 'medium', 'hard'] as Difficulty[]).map(diff => (
                <motion.button
                  key={diff}
                  onClick={() => setSelectedDifficulty(diff)}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    selectedDifficulty === diff
                      ? diff === 'easy'
                        ? 'bg-green-500/90 text-white shadow-md shadow-green-500/50'
                        : diff === 'medium'
                          ? 'bg-yellow-500/90 text-white shadow-md shadow-yellow-500/50'
                          : 'bg-red-500/90 text-white shadow-md shadow-red-500/50'
                      : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                  }`}
                >
                  {diff.toUpperCase()}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Play Game Button */}
          <motion.button
            onClick={() => onStartGame(music, selectedDifficulty)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className='px-8 py-4 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white rounded-xl text-base font-bold shadow-2xl shadow-purple-500/50 hover:shadow-purple-500/70 transition-all flex items-center justify-center gap-3'
          >
            <Play className='w-5 h-5' />
            Play Game
          </motion.button>
        </motion.div>
      </div>

      {/* Publication Request Form Dialog */}
      <PublicationRequestForm
        isOpen={isPublicationFormOpen}
        onClose={() => setIsPublicationFormOpen(false)}
        musicId={music.songId}
        musicTitle={music.title}
        onSuccess={handlePublicationSuccess}
      />
    </>
  );
}

'use client';

import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import {
  RotateCcw,
  Home,
  Trophy,
  Zap,
  Target,
  Star,
  TrendingUp,
  Share2,
  Facebook,
  Instagram,
  MessageCircle,
  Linkedin,
  X,
  Check,
} from 'lucide-react';
import { FloatingElements } from '../../experimental/components/FloatingElements';
import { useState } from 'react';

interface ExperimentalResultsScreenProps {
  isVisible: boolean;
  score: number;
  maxCombo: number;
  accuracy: number;
  onRestart: () => void;
  onQuit: () => void;
  artworkUrl?: string | null;
  songTitle?: string;
  songArtist?: string;
}

export function ExperimentalResultsScreen({
  isVisible,
  score,
  maxCombo,
  accuracy,
  onRestart,
  onQuit,
  artworkUrl,
  songTitle,
  songArtist,
}: ExperimentalResultsScreenProps) {
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isVisible) return null;

  // Calculate performance rating
  const getPerformanceRating = () => {
    if (accuracy >= 95)
      return { text: 'PERFECT', color: 'text-yellow-400', icon: Star };
    if (accuracy >= 85)
      return { text: 'EXCELLENT', color: 'text-green-400', icon: TrendingUp };
    if (accuracy >= 70)
      return { text: 'GOOD', color: 'text-blue-400', icon: Target };
    return { text: 'NICE TRY', color: 'text-purple-400', icon: Trophy };
  };

  const rating = getPerformanceRating();
  const RatingIcon = rating.icon;

  const getShareUrl = () => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams({
      score: score.toString(),
      maxCombo: maxCombo.toString(),
      accuracy: accuracy.toFixed(1),
    });
    if (songTitle) params.set('songName', songTitle);
    return `${window.location.origin}/results?${params.toString()}`;
  };

  const getShareText = () => {
    const songName = songTitle || 'this song';
    return `I scored ${score.toLocaleString()} points with ${accuracy.toFixed(1)}% accuracy and ${maxCombo}x max combo on ${songName}!`;
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  const shareToSocial = (platform: string) => {
    const url = encodeURIComponent(getShareUrl());
    const text = encodeURIComponent(getShareText());

    let shareUrl = '';

    switch (platform) {
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}&quote=${text}`;
        break;
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${text}&url=${url}`;
        break;
      case 'instagram':
        navigator.clipboard.writeText(`${getShareText()} ${getShareUrl()}`);
        window.open('https://www.instagram.com/', '_blank');
        return;
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${text}%20${url}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
        break;
    }

    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=400');
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className='fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6'
      >
        {/* Backdrop with Pulsing Effect */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{
            opacity: [0.6, 0.8, 0.6],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className='absolute inset-0 bg-black/70 backdrop-blur-md'
        />

        {/* Background with Artwork */}
        {artworkUrl && (
          <div className='absolute inset-0'>
            <Image
              src={artworkUrl}
              alt={songTitle || 'Background'}
              fill
              className='object-cover blur-2xl opacity-20'
            />
          </div>
        )}

        {/* Floating Elements */}
        <FloatingElements />

        {/* Modal Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 50 }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          className='relative z-10 w-full max-w-3xl'
        >
          <div className='bg-slate-900/95 backdrop-blur-2xl rounded-3xl p-6 md:p-10 border-2 border-white/10 shadow-2xl relative overflow-hidden'>
            {/* Animated Background Glow */}
            <motion.div
              animate={{
                opacity: [0.1, 0.3, 0.1],
                scale: [1, 1.02, 1],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className='absolute inset-0 bg-gradient-to-br from-purple-500/10 via-blue-500/10 to-pink-500/10'
            />

            {/* Shimmer Effect */}
            <motion.div
              animate={{
                x: ['-100%', '100%'],
              }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: 'linear',
              }}
              className='absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent'
            />

            {/* Header Section */}
            <div className='text-center mb-8 relative z-10'>
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                className='mb-4'
              >
                <motion.div
                  animate={{
                    rotate: [0, 10, -10, 0],
                    scale: [1, 1.1, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className='inline-block'
                >
                  <RatingIcon
                    className={`w-16 h-16 md:w-20 md:h-20 ${rating.color} mx-auto drop-shadow-2xl`}
                  />
                </motion.div>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className={`text-5xl md:text-6xl font-bold ${rating.color} mb-3 drop-shadow-2xl`}
              >
                {rating.text}
              </motion.h1>

              {songTitle && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className='text-slate-300 text-lg md:text-xl'
                >
                  <div className='font-semibold'>{songTitle}</div>
                  {songArtist && (
                    <div className='text-slate-400 text-sm md:text-base mt-1'>
                      {songArtist}
                    </div>
                  )}
                </motion.div>
              )}
            </div>

            {/* Stats Grid with Enhanced Animations */}
            <div className='grid grid-cols-3 gap-4 md:gap-6 mb-8 relative z-10'>
              {/* Score Card */}
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
                whileHover={{ scale: 1.05, y: -5 }}
                className='bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-xl rounded-2xl p-5 md:p-6 border-2 border-purple-500/40 shadow-xl text-center relative overflow-hidden group'
              >
                <motion.div
                  animate={{
                    opacity: [0.3, 0.6, 0.3],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className='absolute inset-0 bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-purple-500/10'
                />
                <div className='relative z-10'>
                  <motion.div
                    animate={{
                      rotate: [0, 15, -15, 0],
                      scale: [1, 1.1, 1],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  >
                    <Trophy className='w-8 h-8 md:w-10 md:h-10 text-purple-400 mx-auto mb-3 drop-shadow-lg' />
                  </motion.div>
                  <div className='text-purple-300 text-xs md:text-sm font-semibold mb-2 uppercase tracking-wider'>
                    Score
                  </div>
                  <motion.div
                    key={score}
                    initial={{ scale: 1.5, opacity: 0, y: -20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    className='text-white font-bold text-2xl md:text-3xl drop-shadow-lg'
                  >
                    {score.toLocaleString()}
                  </motion.div>
                </div>
              </motion.div>

              {/* Combo Card */}
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.6, type: 'spring', stiffness: 200 }}
                whileHover={{ scale: 1.05, y: -5 }}
                className='bg-gradient-to-br from-orange-500/20 to-yellow-500/20 backdrop-blur-xl rounded-2xl p-5 md:p-6 border-2 border-orange-500/40 shadow-xl text-center relative overflow-hidden group'
              >
                <motion.div
                  animate={{
                    opacity: [0.3, 0.6, 0.3],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className='absolute inset-0 bg-gradient-to-r from-orange-500/10 via-yellow-500/10 to-orange-500/10'
                />
                <div className='relative z-10'>
                  <motion.div
                    animate={{
                      rotate: [0, -20, 20, 0],
                      scale: [1, 1.15, 1],
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  >
                    <Zap className='w-8 h-8 md:w-10 md:h-10 text-orange-400 mx-auto mb-3 drop-shadow-lg' />
                  </motion.div>
                  <div className='text-orange-300 text-xs md:text-sm font-semibold mb-2 uppercase tracking-wider'>
                    Max Combo
                  </div>
                  <motion.div
                    key={maxCombo}
                    initial={{ scale: 1.5, opacity: 0, y: -20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    className='text-white font-bold text-2xl md:text-3xl drop-shadow-lg'
                  >
                    {maxCombo}x
                  </motion.div>
                </div>
              </motion.div>

              {/* Accuracy Card */}
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.7, type: 'spring', stiffness: 200 }}
                whileHover={{ scale: 1.05, y: -5 }}
                className='bg-gradient-to-br from-green-500/20 to-emerald-500/20 backdrop-blur-xl rounded-2xl p-5 md:p-6 border-2 border-green-500/40 shadow-xl text-center relative overflow-hidden group'
              >
                <motion.div
                  animate={{
                    opacity: [0.3, 0.6, 0.3],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className='absolute inset-0 bg-gradient-to-r from-green-500/10 via-emerald-500/10 to-green-500/10'
                />
                <div className='relative z-10'>
                  <motion.div
                    animate={{
                      scale: [1, 1.1, 1],
                      rotate: [0, 10, -10, 0],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  >
                    <Target className='w-8 h-8 md:w-10 md:h-10 text-green-400 mx-auto mb-3 drop-shadow-lg' />
                  </motion.div>
                  <div className='text-green-300 text-xs md:text-sm font-semibold mb-2 uppercase tracking-wider'>
                    Accuracy
                  </div>
                  <motion.div
                    key={Math.floor(accuracy)}
                    initial={{ scale: 1.5, opacity: 0, y: -20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    className='text-white font-bold text-2xl md:text-3xl drop-shadow-lg'
                  >
                    {accuracy.toFixed(1)}%
                  </motion.div>
                </div>
              </motion.div>
            </div>

            {/* Action Buttons */}
            <div className='flex gap-4 md:gap-6 relative z-10'>
              <motion.button
                initial={{ opacity: 0, x: -50, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{ delay: 0.8, type: 'spring', stiffness: 200 }}
                whileHover={{ scale: 1.05, y: -3 }}
                whileTap={{ scale: 0.95 }}
                onClick={onRestart}
                className='relative flex-1 flex items-center justify-center gap-3 px-6 py-4 md:py-5 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white rounded-xl font-bold text-base md:text-lg shadow-xl hover:shadow-blue-500/50 transition-all overflow-hidden group'
              >
                <motion.div
                  animate={{
                    x: ['-100%', '100%'],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  className='absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent'
                />
                <div className='relative z-10 flex items-center gap-2'>
                  <RotateCcw className='w-5 h-5 md:w-6 md:h-6' />
                  <span>Play Again</span>
                </div>
              </motion.button>

              <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.85, type: 'spring', stiffness: 200 }}
                whileHover={{ scale: 1.05, y: -3 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowShareModal(true)}
                className='flex items-center justify-center gap-3 px-6 py-4 md:py-5 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-xl font-bold text-base md:text-lg shadow-xl hover:shadow-purple-500/50 transition-all'
              >
                <Share2 className='w-5 h-5 md:w-6 md:h-6' />
                <span className='hidden md:inline'>Share</span>
              </motion.button>

              <motion.button
                initial={{ opacity: 0, x: 50, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{ delay: 0.9, type: 'spring', stiffness: 200 }}
                whileHover={{ scale: 1.05, y: -3 }}
                whileTap={{ scale: 0.95 }}
                onClick={onQuit}
                className='flex-1 flex items-center justify-center gap-3 px-6 py-4 md:py-5 bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 text-white rounded-xl font-bold text-base md:text-lg shadow-xl transition-all'
              >
                <Home className='w-5 h-5 md:w-6 md:h-6' />
                <span>Home</span>
              </motion.button>
            </div>

            {/* Performance Message */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{
                opacity: [0.7, 1, 0.7],
                y: 0,
              }}
              transition={{
                opacity: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
                initial: { delay: 1 },
              }}
              className='mt-6 text-center text-sm md:text-base text-slate-400 relative z-10'
            >
              {accuracy >= 95
                ? 'Outstanding performance! You nailed it! 🎯'
                : accuracy >= 85
                  ? 'Great job! Keep pushing your limits! 💪'
                  : accuracy >= 70
                    ? 'Nice work! Practice makes perfect! ✨'
                    : 'Good effort! Every game makes you better! 🌟'}
            </motion.p>
          </div>
        </motion.div>
      </motion.div>

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowShareModal(false)}
            className='fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm'
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              onClick={e => e.stopPropagation()}
              className='bg-slate-900/95 backdrop-blur-2xl rounded-2xl p-6 md:p-8 border-2 border-white/10 shadow-2xl max-w-md w-full relative'
            >
              <div className='flex items-center justify-between mb-6'>
                <h3 className='text-2xl font-bold text-white'>
                  Share Your Score
                </h3>
                <button
                  onClick={() => setShowShareModal(false)}
                  className='text-slate-400 hover:text-white transition-colors'
                >
                  <X className='w-6 h-6' />
                </button>
              </div>

              {/* Share URL Input */}
              <div className='mb-6'>
                <label className='block text-sm font-semibold text-slate-300 mb-2'>
                  Share Link
                </label>
                <div className='relative'>
                  <input
                    type='text'
                    readOnly
                    value={getShareUrl()}
                    className='w-full bg-slate-800/50 border border-slate-700 rounded-lg p-3 pr-12 text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500'
                  />
                  <button
                    onClick={handleCopyLink}
                    className='absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-white transition-colors'
                  >
                    {copied ? (
                      <Check className='w-5 h-5 text-green-400' />
                    ) : (
                      <Share2 className='w-5 h-5' />
                    )}
                  </button>
                </div>
                {copied && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className='mt-2 text-sm text-green-400'
                  >
                    Link copied to clipboard!
                  </motion.p>
                )}
              </div>

              {/* Social Media Buttons */}
              <div>
                <label className='block text-sm font-semibold text-slate-300 mb-4'>
                  Share on Social Media
                </label>
                <div className='flex justify-center gap-4'>
                  <button
                    onClick={() => shareToSocial('facebook')}
                    className='w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors shadow-lg hover:scale-110'
                  >
                    <Facebook className='h-6 w-6 text-white' />
                  </button>

                  <button
                    onClick={() => shareToSocial('twitter')}
                    className='w-12 h-12 bg-sky-500 rounded-full flex items-center justify-center hover:bg-sky-600 transition-colors shadow-lg hover:scale-110'
                  >
                    <svg
                      className='h-6 w-6 text-white'
                      fill='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path d='M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z' />
                    </svg>
                  </button>

                  <button
                    onClick={() => shareToSocial('instagram')}
                    className='w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center hover:from-purple-600 hover:to-pink-600 transition-colors shadow-lg hover:scale-110'
                  >
                    <Instagram className='h-6 w-6 text-white' />
                  </button>

                  <button
                    onClick={() => shareToSocial('whatsapp')}
                    className='w-12 h-12 bg-green-500 rounded-full flex items-center justify-center hover:bg-green-600 transition-colors shadow-lg hover:scale-110'
                  >
                    <MessageCircle className='h-6 w-6 text-white' />
                  </button>

                  <button
                    onClick={() => shareToSocial('linkedin')}
                    className='w-12 h-12 bg-blue-700 rounded-full flex items-center justify-center hover:bg-blue-800 transition-colors shadow-lg hover:scale-110'
                  >
                    <Linkedin className='h-6 w-6 text-white' />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AnimatePresence>
  );
}

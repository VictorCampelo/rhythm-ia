'use client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { GameResultWithUser } from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import {
  Clock,
  Flame,
  Heart,
  Laptop,
  MessageCircle,
  Music,
  Share2,
  Smartphone,
  Target,
} from 'lucide-react';
import { useState } from 'react';
import { CommentsSection } from './CommentsSection';
import { GetAchievementBadge } from './GetAchievementBadge';
import { getRank } from './GetRank';

export const CommunityResultCard = ({
  result,
}: {
  result: GameResultWithUser;
}) => {
  const { t } = useIntl();
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(result.likes || 0);
  const [isLiking, setIsLiking] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState(result.comments || 0);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  const { rank, bgColor, color } = getRank(result.accuracy);
  const achievement = GetAchievementBadge(result);

  const platformIcon =
    result.platform === 'web' ? (
      <Laptop className='w-3 h-3 text-blue-400' />
    ) : (
      <Smartphone className='w-3 h-3 text-green-400' />
    );

  const handleLike = async () => {
    if (isLiking) return;
    setIsLiking(true);
    try {
      const response = await fetch(`/api/community-results/${result.id}/like`, {
        method: 'POST',
      });
      if (response.ok) {
        const data = await response.json();
        setLiked(data.liked);
        setLikes(data.likes);
      }
    } catch (error) {
      console.error('Error liking result:', error);
    } finally {
      setIsLiking(false);
    }
  };

  const handleComment = async () => {
    if (!newComment.trim() || isSubmittingComment) return;
    setIsSubmittingComment(true);
    try {
      const response = await fetch(
        `/api/community-results/${result.id}/comment`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ comment: newComment }),
        }
      );
      if (response.ok) {
        setNewComment('');
        setComments(prev => prev + 1);
      }
    } catch (error) {
      console.error('Error commenting:', error);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
    >
      <Card className='bg-slate-800/40 border border-slate-700/50 hover:border-purple-500/40 transition-all duration-200 group overflow-hidden'>
        <CardContent className='p-4'>
          {/* Header: User and Rank */}
          <div className='flex items-center justify-between mb-3'>
            <div className='flex items-center gap-2.5 flex-1 min-w-0'>
              <div className='w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center border border-purple-500/40 flex-shrink-0'>
                <span className='text-sm font-bold text-purple-200'>
                  {result.user?.name
                    ? result.user.name.charAt(0).toUpperCase()
                    : 'U'}
                </span>
              </div>
              <div className='flex-1 min-w-0'>
                <div className='flex items-center gap-1.5 mb-0.5'>
                  <p className='font-semibold text-sm text-white truncate'>
                    {result.user?.name ||
                      t('community.unknownUser', 'community')}
                  </p>
                  {platformIcon}
                </div>
                <div className='flex items-center gap-1.5 text-xs text-slate-400'>
                  <Clock className='w-3 h-3' />
                  <span>
                    {new Date(result.playedAt).toLocaleString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            </div>
            <div
              className={`w-10 h-10 rounded-lg ${bgColor} flex items-center justify-center text-lg font-black ${color} border border-white/10 flex-shrink-0`}
            >
              {rank}
            </div>
          </div>

          {/* Song Name */}
          <div className='mb-3'>
            <div className='flex items-center gap-2 mb-2'>
              <Music className='w-4 h-4 text-purple-400' />
              <span
                className='font-semibold text-sm text-white truncate'
                title={result.songName}
              >
                {result.songName}
              </span>
              {achievement && (
                <Badge
                  className={`${achievement.color} border text-xs font-semibold px-1.5 py-0.5`}
                >
                  {achievement.icon}
                  <span className='ml-1'>{achievement.text}</span>
                </Badge>
              )}
            </div>
          </div>

          {/* Stats: Score and Accuracy */}
          <div className='grid grid-cols-2 gap-2 mb-3'>
            <div className='text-center p-2.5 rounded-lg bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/20'>
              <div className='flex items-center justify-center gap-1 mb-1'>
                <Flame className='w-3.5 h-3.5 text-yellow-400' />
                <span className='text-xs text-yellow-300 font-semibold'>
                  {t('community.score', 'community')}
                </span>
              </div>
              <p className='text-lg font-black text-yellow-300'>
                {result.score.toLocaleString()}
              </p>
            </div>
            <div className='text-center p-2.5 rounded-lg bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/20'>
              <div className='flex items-center justify-center gap-1 mb-1'>
                <Target className='w-3.5 h-3.5 text-blue-400' />
                <span className='text-xs text-blue-300 font-semibold'>
                  {t('community.accuracy', 'community')}
                </span>
              </div>
              <p className='text-lg font-black text-blue-300'>
                {result.accuracy.toFixed(1)}%
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className='flex items-center gap-2 pt-2 border-t border-slate-700/50'>
            <motion.button
              onClick={handleLike}
              disabled={isLiking}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all text-xs font-semibold ${
                isLiking
                  ? 'bg-slate-700/50 text-gray-500 cursor-not-allowed'
                  : liked
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                    : 'bg-slate-700/50 text-gray-400 hover:bg-red-500/10 hover:text-red-400 border border-slate-600/50'
              }`}
            >
              {isLiking ? (
                <div className='w-3 h-3 animate-spin rounded-full border-2 border-gray-500 border-t-transparent' />
              ) : (
                <Heart
                  className={`w-3.5 h-3.5 ${liked ? 'fill-current' : ''}`}
                />
              )}
              <span>{likes}</span>
            </motion.button>
            <motion.button
              onClick={() => setShowComments(!showComments)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className='flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-700/50 text-gray-400 hover:bg-blue-500/10 hover:text-blue-400 transition-all text-xs font-semibold border border-slate-600/50'
            >
              <MessageCircle className='w-3.5 h-3.5' />
              <span>{comments}</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className='flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-700/50 text-gray-400 hover:bg-green-500/10 hover:text-green-400 transition-all text-xs font-semibold border border-slate-600/50'
            >
              <Share2 className='w-3.5 h-3.5' />
            </motion.button>
          </div>

          {/* Comments Section */}
          {showComments && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className='mt-3 pt-3 border-t border-slate-700/50'
            >
              <div className='mb-3'>
                <textarea
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  placeholder={t('community.addComment', 'community')}
                  className='w-full p-2.5 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white text-sm placeholder-gray-400 resize-none focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/30'
                  rows={2}
                  maxLength={500}
                />
                <div className='flex justify-between items-center mt-1.5'>
                  <span className='text-xs text-gray-500'>
                    {newComment.length}/500
                  </span>
                  <Button
                    onClick={handleComment}
                    disabled={!newComment.trim() || isSubmittingComment}
                    size='sm'
                    className='bg-purple-600 hover:bg-purple-700 text-white text-xs h-7 px-3 disabled:opacity-50'
                  >
                    {isSubmittingComment
                      ? t('community.sending', 'community')
                      : t('community.comment', 'community')}
                  </Button>
                </div>
              </div>
              <CommentsSection resultId={result.id} refreshTrigger={comments} />
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

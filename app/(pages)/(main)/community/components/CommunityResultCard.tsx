'use client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { GameResultWithUser } from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';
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
  const { rank, color, bgColor } = getRank(result.score, result.accuracy);
  const achievement = GetAchievementBadge(result.score, result.accuracy, t);
  const [liked, setLiked] = useState(result.isLiked || false);
  const [likes, setLikes] = useState(result.likes || 0);
  const [comments, setComments] = useState(result.comments || 0);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isLiking, setIsLiking] = useState(false);

  const platformIcon = result.deviceInfo?.isMobile ? (
    <div className='flex items-center gap-1 px-2 py-1 rounded-full bg-blue-500/20 border border-blue-400/50'>
      <Smartphone className='w-3 h-3 text-blue-400' />
      <span className='text-xs text-blue-300 font-medium'>
        {t('community.mobile', 'community')}
      </span>
    </div>
  ) : (
    <div className='flex items-center gap-1 px-2 py-1 rounded-full bg-green-500/20 border border-green-400/50'>
      <Laptop className='w-3 h-3 text-green-400' />
      <span className='text-xs text-green-300 font-medium'>
        {t('community.desktop', 'community')}
      </span>
    </div>
  );

  const handleLike = async () => {
    if (isLiking) return;

    setIsLiking(true);
    const previousLiked = liked;
    const previousLikes = likes;

    setLiked(!liked);
    setLikes(prev => (liked ? prev - 1 : prev + 1));

    try {
      const response = await fetch(`/api/game-results/${result.id}/like`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const { success, data } = await response.json();
        if (success && data) {
          setLiked(data.isLiked);
          setLikes(data.totalLikes);
        }
      } else {
        setLiked(previousLiked);
        setLikes(previousLikes);
      }
    } catch (error) {
      console.error('Error toggling like:', error);
      setLiked(previousLiked);
      setLikes(previousLikes);
    } finally {
      setIsLiking(false);
    }
  };

  const handleComment = async () => {
    if (!newComment.trim() || isSubmittingComment) return;

    setIsSubmittingComment(true);
    try {
      const response = await fetch(`/api/game-results/${result.id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: newComment.trim() }),
      });

      if (response.ok) {
        setNewComment('');
        setComments(prev => prev + 1);
      } else {
        const error = await response.json();
        alert(
          error.error?.message ||
            error.error ||
            t('community.errorAddingComment', 'community')
        );
      }
    } catch (error) {
      console.error('Error adding comment:', error);
      alert(t('community.errorComment', 'community'));
    } finally {
      setIsSubmittingComment(false);
    }
  };

  return (
    <Card className='bg-gradient-to-br from-slate-800/80 via-slate-800/60 to-purple-900/20 border border-slate-700/50 hover:border-purple-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/10 group'>
      <CardContent className='p-0'>
        <div className='p-4 border-b border-slate-700/50'>
          <div className='flex items-center justify-between mb-3'>
            <div className='flex items-center gap-3'>
              <div className='w-10 h-10 rounded-full bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center border-2 border-purple-400/50'>
                <span className='text-sm font-bold text-purple-200'>
                  {result.user?.name
                    ? result.user.name.charAt(0).toUpperCase()
                    : 'U'}
                </span>
              </div>
              <div>
                <div className='flex items-center gap-2'>
                  <p className='font-bold text-purple-300'>
                    {result.user?.name ||
                      t('community.unknownUser', 'community')}
                  </p>
                  {platformIcon}
                </div>
                <div className='flex items-center gap-2 text-xs text-gray-400'>
                  <Clock className='w-3 h-3' />
                  <span>
                    {new Date(result.playedAt).toLocaleString('pt-BR')}
                  </span>
                </div>
              </div>
            </div>
            <div
              className={`w-12 h-12 rounded-xl ${bgColor} flex items-center justify-center text-xl font-black ${color} shadow-lg`}
            >
              {rank}
            </div>
          </div>

          <div className='mb-4'>
            <div className='flex items-center gap-2 mb-2'>
              <Music className='w-4 h-4 text-purple-400' />
              <span
                className='font-bold text-white truncate'
                title={result.songName}
              >
                {result.songName}
              </span>
              {achievement && (
                <Badge
                  className={`${achievement.color} border text-xs font-bold`}
                >
                  {achievement.icon}
                  <span className='ml-1'>{achievement.text}</span>
                </Badge>
              )}
            </div>
            <div className='grid grid-cols-2 gap-4'>
              <div className='text-center p-3 rounded-lg bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/20'>
                <div className='flex items-center justify-center gap-1 mb-1'>
                  <Flame className='w-4 h-4 text-yellow-400' />
                  <span className='text-xs text-yellow-300 font-medium'>
                    {t('community.score', 'community')}
                  </span>
                </div>
                <p className='text-xl font-black text-yellow-400'>
                  {result.score.toLocaleString()}
                </p>
              </div>
              <div className='text-center p-3 rounded-lg bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/20'>
                <div className='flex items-center justify-center gap-1 mb-1'>
                  <Target className='w-4 h-4 text-blue-400' />
                  <span className='text-xs text-blue-300 font-medium'>
                    {t('community.accuracy', 'community')}
                  </span>
                </div>
                <p className='text-xl font-black text-blue-400'>
                  {result.accuracy.toFixed(1)}%
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className='p-4'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-4'>
              <button
                onClick={handleLike}
                disabled={isLiking}
                className={`flex items-center gap-2 px-3 py-2 rounded-full transition-all duration-200 ${
                  isLiking
                    ? 'bg-slate-600/50 text-gray-500 border border-slate-500/50 cursor-not-allowed'
                    : liked
                      ? 'bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500/30'
                      : 'bg-slate-700/50 text-gray-400 hover:bg-red-500/10 hover:text-red-400 border border-slate-600/50'
                }`}
              >
                {isLiking ? (
                  <div className='w-4 h-4 animate-spin rounded-full border-2 border-gray-500 border-t-transparent' />
                ) : (
                  <Heart
                    className={`w-4 h-4 ${liked ? 'fill-current' : ''} transition-all duration-200`}
                  />
                )}
                <span className='text-sm font-medium'>{likes}</span>
              </button>
              <button
                onClick={() => setShowComments(!showComments)}
                className='flex items-center gap-2 px-3 py-2 rounded-full bg-slate-700/50 text-gray-400 hover:bg-blue-500/10 hover:text-blue-400 transition-all duration-200 border border-slate-600/50'
              >
                <MessageCircle className='w-4 h-4' />
                <span className='text-sm font-medium'>{comments}</span>
              </button>
              <button className='flex items-center gap-2 px-3 py-2 rounded-full bg-slate-700/50 text-gray-400 hover:bg-green-500/10 hover:text-green-400 transition-all duration-200 border border-slate-600/50'>
                <Share2 className='w-4 h-4' />
              </button>
            </div>
          </div>
        </div>

        {showComments && (
          <div className='border-t border-slate-700/50 p-4 bg-slate-800/30'>
            <div className='mb-4'>
              <div className='flex gap-3'>
                <div className='flex-1'>
                  <textarea
                    value={newComment}
                    onChange={e => setNewComment(e.target.value)}
                    placeholder={t('community.addComment', 'community')}
                    className='w-full p-3 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-gray-400 resize-none focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50'
                    rows={3}
                    maxLength={500}
                  />
                  <div className='flex justify-between items-center mt-2'>
                    <span className='text-xs text-gray-500'>
                      {newComment.length}/500{' '}
                      {t('community.characters', 'community')}
                    </span>
                    <Button
                      onClick={handleComment}
                      disabled={!newComment.trim() || isSubmittingComment}
                      size='sm'
                      className='bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-50'
                    >
                      {isSubmittingComment
                        ? t('community.sending', 'community')
                        : t('community.comment', 'community')}
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <CommentsSection resultId={result.id} refreshTrigger={comments} />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { GameResultWithUser } from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';
import { AnimatePresence, motion } from 'framer-motion';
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
  const { toast } = useToast();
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

    const newLikedState = !liked;
    setLiked(newLikedState);
    setLikes(prev => (newLikedState ? prev + 1 : prev - 1));
    setIsLiking(true);

    try {
      const response = await fetch(`/api/game-results/${result.id}/like`, {
        method: 'POST',
      });
      if (!response.ok) {
        // Revert on error
        setLiked(!newLikedState);
        setLikes(prev => (newLikedState ? prev - 1 : prev + 1));
      }
    } catch (error) {
      console.error('Error liking:', error);
      setLiked(!newLikedState);
      setLikes(prev => (newLikedState ? prev - 1 : prev + 1));
    } finally {
      setIsLiking(false);
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: 'Rhytyfy Community',
      text: `Confira o resultado de ${result.user?.name || 'um usuário'} em ${result.songName}!`,
      url: globalThis.location?.href || '',
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(
          `${shareData.text} ${shareData.url}`
        );
        toast({
          title: t('community.linkCopied', 'community'),
          description: t('community.linkCopiedDesc', 'community'),
        });
      }
    } catch (error) {
      console.error('Error sharing:', error);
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

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Card className='group relative bg-slate-900/40 border border-white/5 hover:border-indigo-500/30 transition-all duration-300 rounded-2xl overflow-hidden backdrop-blur-md'>
      <CardContent className='p-3 sm:p-4'>
        <div className='flex flex-col gap-3'>
          {/* Header Area */}
          <div className='flex items-center justify-between gap-3'>
            <div className='flex items-center gap-3 min-w-0'>
              <div className='relative shrink-0'>
                <div className='w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-white/10 overflow-hidden flex items-center justify-center shadow-inner'>
                  {result.user?.image ? (
                    <img
                      src={result.user.image}
                      alt=''
                      className='w-full h-full object-cover'
                    />
                  ) : (
                    <span className='text-sm font-black text-indigo-300'>
                      {result.user?.name?.charAt(0) || '?'}
                    </span>
                  )}
                </div>
                <div className='absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-slate-900 rounded-full' />
              </div>
              <div className='min-w-0'>
                <div className='flex items-center gap-2 mb-0.5'>
                  <h3
                    className='font-black text-white text-sm truncate uppercase tracking-tight'
                    title={result.user?.name}
                  >
                    {result.user?.name || t('community.anonymous', 'community')}
                  </h3>
                  {platformIcon}
                </div>
                <div className='flex items-center gap-2 text-[10px] font-bold text-slate-500'>
                  <Clock className='w-3 h-3' />
                  {formatDate(result.playedAt)}
                </div>
              </div>
            </div>

            <div
              className={`p-1.5 rounded-lg ${bgColor} border border-current/20 shadow-lg min-w-[32px] text-center shrink-0`}
            >
              <span
                className={`text-base font-black ${color} tracking-tighter`}
              >
                {rank}
              </span>
            </div>
          </div>

          {/* Combined Info Row */}
          <div className='flex flex-col sm:flex-row items-center gap-3 p-2 rounded-xl bg-slate-950/40 border border-white/5'>
            <div className='flex items-center gap-2 min-w-0 flex-1 w-full sm:w-auto'>
              <div className='p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 shrink-0'>
                <Music className='w-3.5 h-3.5 text-indigo-400' />
              </div>
              <p
                className='font-black text-white truncate text-xs flex-1'
                title={result.songName}
              >
                {result.songName}
              </p>
              {achievement && (
                <div
                  className={`${achievement.color} px-2 py-0.5 rounded-full border border-current/20 flex items-center gap-1 shrink-0`}
                >
                  <span className='text-[8px] font-black uppercase tracking-widest'>
                    {achievement.text}
                  </span>
                </div>
              )}
            </div>

            <div className='flex items-center gap-4 shrink-0 px-2 border-l border-white/5 hidden sm:flex'>
              <div className='flex items-center gap-1.5'>
                <Flame className='w-3 h-3 text-orange-500' />
                <span className='text-xs font-black text-white tabular-nums'>
                  {result.score.toLocaleString()}
                </span>
              </div>
              <div className='flex items-center gap-1.5'>
                <Target className='w-3 h-3 text-emerald-500' />
                <span className='text-xs font-black text-white tabular-nums'>
                  {result.accuracy.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>

          {/* Mobile Stats Row */}
          <div className='flex items-center justify-between gap-4 px-2 sm:hidden'>
            <div className='flex items-center gap-1.5'>
              <Flame className='w-3 h-3 text-orange-500' />
              <span className='text-xs font-black text-white tabular-nums'>
                {result.score.toLocaleString()}
              </span>
            </div>
            <div className='flex items-center gap-1.5'>
              <Target className='w-3 h-3 text-emerald-500' />
              <span className='text-xs font-black text-white tabular-nums'>
                {result.accuracy.toFixed(1)}%
              </span>
            </div>
          </div>

          {/* Compact Interaction Bar */}
          <div className='flex items-center justify-between border-t border-white/5 pt-2'>
            <div className='flex items-center gap-1.5'>
              <button
                onClick={handleLike}
                disabled={isLiking}
                className={`group/btn flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all duration-300 ${
                  liked
                    ? 'bg-rose-500/10 text-rose-400'
                    : 'text-slate-500 hover:bg-rose-500/5 hover:text-rose-400'
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 transition-transform group-active/btn:scale-125 ${liked ? 'fill-current' : ''}`}
                />
                <span className='text-[10px] font-black tabular-nums'>
                  {likes}
                </span>
              </button>

              <button
                onClick={() => setShowComments(!showComments)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all duration-300 ${
                  showComments
                    ? 'bg-indigo-500/10 text-indigo-400'
                    : 'text-slate-500 hover:bg-indigo-500/5 hover:text-indigo-400'
                }`}
              >
                <MessageCircle className='w-3.5 h-3.5' />
                <span className='text-[10px] font-black tabular-nums'>
                  {comments}
                </span>
              </button>
            </div>

            <button
              onClick={handleShare}
              className='p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 transition-all active:scale-95'
            >
              <Share2 className='w-3.5 h-3.5' />
            </button>
          </div>
        </div>

        {/* Comments Section */}
        <AnimatePresence>
          {showComments && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className='overflow-hidden bg-slate-950/40 rounded-xl mt-3 border border-white/5'
            >
              <div className='p-4 space-y-4'>
                <div className='space-y-3'>
                  <textarea
                    value={newComment}
                    onChange={e => setNewComment(e.target.value)}
                    placeholder={t('community.addComment', 'community')}
                    className='w-full p-3 bg-slate-900/50 border border-white/10 rounded-xl text-white text-sm placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 transition-all resize-none'
                    rows={2}
                  />
                  <div className='flex items-center justify-between'>
                    <span className='text-[8px] font-black text-slate-600 uppercase tracking-widest'>
                      {newComment.length} / 500
                    </span>
                    <Button
                      onClick={handleComment}
                      disabled={!newComment.trim() || isSubmittingComment}
                      className='bg-indigo-600 hover:bg-indigo-500 text-white font-black px-4 rounded-lg h-8 text-xs shadow-lg'
                    >
                      {isSubmittingComment ? (
                        <div className='w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin' />
                      ) : (
                        t('community.comment', 'community')
                      )}
                    </Button>
                  </div>
                </div>

                <div className='pt-2'>
                  <CommentsSection
                    resultId={result.id}
                    refreshTrigger={comments}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
};

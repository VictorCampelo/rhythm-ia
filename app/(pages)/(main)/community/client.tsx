'use client';

import { useState, useEffect, useCallback } from 'react';
import { GameResultWithUser } from '@/lib/types/collections';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Trophy,
  Users,
  Flame,
  Target,
  TrendingUp,
  Music,
  Laptop,
  Smartphone,
  Heart,
  MessageCircle,
  Share2,
  Star,
  Crown,
  Medal,
  Award,
  Zap,
  Clock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIntl } from '@/providers/IntlProvider';

const CommentsSection = ({
  resultId,
  refreshTrigger,
}: {
  resultId: string;
  refreshTrigger?: number;
}) => {
  const { t } = useIntl();
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchComments = useCallback(
    async (pageNum = 1, reset = false) => {
      setLoading(true);
      try {
        const response = await fetch(
          `/api/game-results/${resultId}/comments?page=${pageNum}&limit=5`
        );
        if (response.ok) {
          const data = await response.json();
          if (reset) {
            setComments(data.comments);
          } else {
            setComments(prev => [...prev, ...data.comments]);
          }
          setHasMore(data.comments.length === 5);
        }
      } catch (error) {
        console.error('Error fetching comments:', error);
      } finally {
        setLoading(false);
      }
    },
    [resultId]
  );

  useEffect(() => {
    fetchComments(1, true);
  }, [resultId, refreshTrigger, fetchComments]);

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchComments(nextPage);
  };

  return (
    <div className='space-y-3'>
      <h4 className='text-sm font-bold text-purple-300 mb-3'>
        {t('community.comments', 'community')} ({comments.length})
      </h4>

      {comments.length === 0 && !loading ? (
        <p className='text-gray-500 text-sm text-center py-4'>
          {t('community.noComments', 'community')}
        </p>
      ) : (
        <div className='space-y-3'>
          {comments.map(comment => (
            <div
              key={comment.id}
              className='bg-slate-700/30 rounded-lg p-3 border border-slate-600/30'
            >
              <div className='flex items-start justify-between mb-2'>
                <div className='flex items-center gap-2'>
                  <div className='w-6 h-6 rounded-full bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center'>
                    <span className='text-xs font-bold text-purple-200'>
                      {comment.user?.name
                        ? comment.user.name.charAt(0).toUpperCase()
                        : 'U'}
                    </span>
                  </div>
                  <span className='text-sm font-medium text-purple-300'>
                    {comment.user?.name || t('community.user', 'community')}
                  </span>
                  <span className='text-xs text-gray-500'>
                    {new Date(comment.createdAt).toLocaleDateString('pt-BR')}
                  </span>
                </div>
              </div>
              <p className='text-sm text-gray-300 leading-relaxed'>
                {comment.content}
              </p>
            </div>
          ))}
        </div>
      )}

      {loading && (
        <div className='flex justify-center py-4'>
          <div className='animate-spin rounded-full h-6 w-6 border-b-2 border-purple-400'></div>
        </div>
      )}

      {hasMore && !loading && comments.length > 0 && (
        <button
          onClick={loadMore}
          className='w-full py-2 text-sm text-purple-400 hover:text-purple-300 transition-colors'
        >
          {t('community.loadMoreComments', 'community')}
        </button>
      )}
    </div>
  );
};

const getRank = (
  score: number,
  accuracy: number
): { rank: string; color: string; bgColor: string } => {
  if (accuracy === 100 && score > 100000)
    return {
      rank: 'S+',
      color: 'text-yellow-400',
      bgColor: 'bg-gradient-to-br from-yellow-500/30 to-yellow-600/30',
    };
  if (accuracy > 98 && score > 90000)
    return {
      rank: 'S',
      color: 'text-yellow-400',
      bgColor: 'bg-gradient-to-br from-yellow-500/20 to-yellow-600/20',
    };
  if (accuracy > 95 && score > 75000)
    return {
      rank: 'A',
      color: 'text-green-400',
      bgColor: 'bg-gradient-to-br from-green-500/20 to-green-600/20',
    };
  if (accuracy > 90 && score > 50000)
    return {
      rank: 'B',
      color: 'text-blue-400',
      bgColor: 'bg-gradient-to-br from-blue-500/20 to-blue-600/20',
    };
  if (accuracy > 80 && score > 25000)
    return {
      rank: 'C',
      color: 'text-orange-400',
      bgColor: 'bg-gradient-to-br from-orange-500/20 to-orange-600/20',
    };
  if (accuracy > 70)
    return {
      rank: 'D',
      color: 'text-gray-400',
      bgColor: 'bg-gradient-to-br from-gray-500/20 to-gray-600/20',
    };
  return {
    rank: 'E',
    color: 'text-red-500',
    bgColor: 'bg-gradient-to-br from-red-500/20 to-red-600/20',
  };
};

const getAchievementBadge = (score: number, accuracy: number, t: any) => {
  if (accuracy === 100)
    return {
      text: t('community.perfect', 'community'),
      color: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50',
      icon: <Crown className='w-3 h-3' />,
    };
  if (accuracy > 98)
    return {
      text: t('community.legendary', 'community'),
      color: 'bg-purple-500/20 text-purple-300 border-purple-500/50',
      icon: <Star className='w-3 h-3' />,
    };
  if (accuracy > 95)
    return {
      text: t('community.epic', 'community'),
      color: 'bg-blue-500/20 text-blue-300 border-blue-500/50',
      icon: <Zap className='w-3 h-3' />,
    };
  if (score > 100000)
    return {
      text: t('community.master', 'community'),
      color: 'bg-green-500/20 text-green-300 border-green-500/50',
      icon: <Target className='w-3 h-3' />,
    };
  return null;
};

const CommunityResultCard = ({ result }: { result: GameResultWithUser }) => {
  const { t } = useIntl();
  const { rank, color, bgColor } = getRank(result.score, result.accuracy);
  const achievement = getAchievementBadge(result.score, result.accuracy, t);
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
        const data = await response.json();
        setLiked(data.isLiked);
        setLikes(data.totalLikes);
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
        alert(error.error || t('community.errorAddingComment', 'community'));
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
              <span className='font-bold text-white'>{result.songName}</span>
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

const LeaderboardItem = ({ result, rank }: { result: any; rank: number }) => {
  const { t } = useIntl();
  const getRankIcon = () => {
    if (rank === 1) return <Crown className='w-5 h-5 text-yellow-400' />;
    if (rank === 2) return <Medal className='w-5 h-5 text-gray-400' />;
    if (rank === 3) return <Award className='w-5 h-5 text-amber-500' />;
    return <span className='text-sm font-bold text-purple-300'>#{rank}</span>;
  };

  return (
    <div className='flex items-center p-3 rounded-lg hover:bg-slate-700/50 transition-all duration-200 group'>
      <div className='w-8 h-8 rounded-full bg-gradient-to-br from-purple-600/30 to-pink-600/30 flex items-center justify-center mr-3 border border-purple-500/30'>
        {getRankIcon()}
      </div>
      <div className='flex-1'>
        <div className='flex items-center gap-2'>
          <p className='font-bold text-sm text-purple-300 group-hover:text-purple-200'>
            {result.user?.name || t('community.unknownUser', 'community')}
          </p>
          <Badge className='bg-slate-700/50 text-gray-300 text-xs px-2 py-0.5'>
            {result.totalGames} {t('community.games', 'community')}
          </Badge>
        </div>
        <div className='flex items-center gap-3 mt-1'>
          <span className='text-xs text-gray-400'>
            {result.accuracy ? result.accuracy.toFixed(1) : '0.0'}%{' '}
            {t('community.accuracyLabel', 'community')}
          </span>
          <span className='text-xs text-gray-500'>•</span>
          <span className='text-xs text-gray-400'>
            {result.lastPlayed
              ? new Date(result.lastPlayed).toLocaleDateString('pt-BR')
              : t('community.neverPlayed', 'community')}
          </span>
        </div>
      </div>
      <div className='text-right'>
        <div className='text-lg font-bold text-yellow-400'>
          {result.score ? result.score.toLocaleString() : '0'}
        </div>
        <div className='text-xs text-gray-500'>
          {t('community.points', 'community')}
        </div>
      </div>
    </div>
  );
};

interface SongStat {
  _id: string;
  totalPlays: number;
  avgScore: number;
  avgAccuracy: number;
  sRanks: number;
}

const SongStatsCard = ({ stats }: { stats: SongStat[] }) => {
  const { t } = useIntl();
  return (
    <Card className='bg-gradient-to-br from-slate-800/60 via-slate-800/40 to-purple-900/20 border border-slate-700/50'>
      <CardHeader>
        <CardTitle className='flex items-center gap-2 text-purple-300'>
          <TrendingUp className='text-green-400' />
          {t('community.trendingSongs', 'community')}
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-3'>
        {stats.slice(0, 5).map((stat, index) => (
          <div
            key={stat._id}
            className='p-3 rounded-lg bg-slate-700/30 hover:bg-slate-700/50 transition-all duration-200 border border-slate-600/30'
          >
            <div className='flex items-center justify-between mb-2'>
              <div className='flex items-center gap-2'>
                <div className='w-6 h-6 rounded-full bg-gradient-to-br from-green-500/30 to-blue-500/30 flex items-center justify-center text-xs font-bold text-green-300'>
                  {index + 1}
                </div>
                <p className='font-bold text-sm text-green-300'>{stat._id}</p>
              </div>
              <Badge className='bg-yellow-500/20 text-yellow-300 border-yellow-500/50 text-xs'>
                {stat.sRanks} S-Ranks
              </Badge>
            </div>
            <div className='grid grid-cols-2 gap-2 text-xs'>
              <div className='text-gray-400'>
                <span className='text-purple-300 font-medium'>
                  {stat.totalPlays}
                </span>{' '}
                {t('community.plays', 'community')}
              </div>
              <div className='text-gray-400'>
                <span className='text-blue-300 font-medium'>
                  {stat.avgScore.toFixed(0)}
                </span>{' '}
                {t('community.pts (avg)', 'community')}
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

const CommunityStats = () => {
  const { t } = useIntl();
  const [stats, setStats] = useState<{
    totalUsers: number;
    todayGames: number;
    avgAccuracy: number;
    todaySRanks: number;
    hasData: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/community-stats');
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (error) {
        console.error('Error fetching community stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  if (loading) {
    return (
      <Card className='bg-gradient-to-br from-slate-800/60 via-slate-800/40 to-purple-900/20 border border-slate-700/50'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2 text-purple-300'>
            <Users className='text-purple-400' />
            {t('community.communityStats', 'community')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-2 gap-4'>
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className='text-center p-3 rounded-lg bg-slate-700/30 animate-pulse'
              >
                <div className='h-8 bg-slate-600/50 rounded mb-2'></div>
                <div className='h-4 bg-slate-600/50 rounded'></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!stats || !stats.hasData) {
    return (
      <Card className='bg-gradient-to-br from-slate-800/60 via-slate-800/40 to-purple-900/20 border border-slate-700/50'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2 text-purple-300'>
            <Users className='text-purple-400' />
            {t('community.communityStats', 'community')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='text-center py-8'>
            <p className='text-gray-400 text-sm'>
              {t('community.statsUnavailable', 'community')}
            </p>
            <p className='text-gray-500 text-xs mt-1'>
              {t('community.startPlaying', 'community')}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className='bg-gradient-to-br from-slate-800/60 via-slate-800/40 to-purple-900/20 border border-slate-700/50'>
      <CardHeader>
        <CardTitle className='flex items-center gap-2 text-purple-300'>
          <Users className='text-purple-400' />
          {t('community.communityStats', 'community')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className='grid grid-cols-2 gap-4'>
          <div className='text-center p-3 rounded-lg bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20'>
            <div className='text-2xl font-black text-purple-400 mb-1'>
              {formatNumber(stats.totalUsers)}
            </div>
            <div className='text-xs text-gray-400'>
              {t('community.registeredPlayers', 'community')}
            </div>
          </div>
          <div className='text-center p-3 rounded-lg bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20'>
            <div className='text-2xl font-black text-blue-400 mb-1'>
              {formatNumber(stats.todayGames)}
            </div>
            <div className='text-xs text-gray-400'>
              {t('community.todayGames', 'community')}
            </div>
          </div>
          <div className='text-center p-3 rounded-lg bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20'>
            <div className='text-2xl font-black text-green-400 mb-1'>
              {stats.avgAccuracy > 0 ? `${stats.avgAccuracy}%` : '0%'}
            </div>
            <div className='text-xs text-gray-400'>
              {t('community.averageAccuracy', 'community')}
            </div>
          </div>
          <div className='text-center p-3 rounded-lg bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/20'>
            <div className='text-2xl font-black text-yellow-400 mb-1'>
              {formatNumber(stats.todaySRanks)}
            </div>
            <div className='text-xs text-gray-400'>
              {t('community.todaySRanks', 'community')}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export function CommunityResultsContent() {
  const { t } = useIntl();
  const [results, setResults] = useState<GameResultWithUser[]>([]);
  const [leaderboard, setLeaderboard] = useState<GameResultWithUser[]>([]);
  const [songStats, setSongStats] = useState<SongStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetchCommunityData = async () => {
      setLoading(true);
      try {
        const [feedRes, leaderboardRes, songsStatsRes] = await Promise.all([
          fetch('/api/community-results'),
          fetch('/api/leaderboard?limit=5'),
          fetch('/api/songs-stats'),
        ]);

        const feedData = await feedRes.json();
        const leaderboardData = await leaderboardRes.json();
        const songsStatsData = await songsStatsRes.json();

        setResults(Array.isArray(feedData) ? feedData : []);
        setLeaderboard(leaderboardData?.leaderboard || []);
        setSongStats(Array.isArray(songsStatsData) ? songsStatsData : []);
      } catch (error) {
        console.error('Failed to fetch community data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCommunityData();
  }, []);

  if (loading) return <CommunityResultsLoading />;

  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 relative overflow-hidden'>
      <div className='absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-slate-900/50 to-slate-900'></div>
        <div className='absolute top-0 left-1/4 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl animate-pulse'></div>
        <div className='absolute bottom-0 right-1/4 w-72 h-72 bg-pink-500/10 rounded-full blur-3xl animate-pulse delay-1000'></div>

        <div className='relative max-w-7xl mx-auto p-4 sm:p-6 md:p-8'>
          <header className='text-center mb-12'>
            <div className='flex items-center justify-center gap-4 mb-6'>
              <div className='relative'>
                <div className='p-4 rounded-full bg-gradient-to-br from-purple-500/30 via-pink-500/30 to-purple-500/30 shadow-2xl shadow-purple-500/25'>
                  <Users className='w-12 h-12 text-purple-400' />
                </div>
                <div className='absolute -top-2 -right-2 w-6 h-6 bg-green-400 rounded-full animate-bounce flex items-center justify-center'>
                  <div className='w-2 h-2 bg-green-900 rounded-full'></div>
                </div>
              </div>
            </div>
            <h1 className='text-4xl sm:text-5xl md:text-6xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent mb-4 drop-shadow-2xl'>
              {t('community.title', 'community')}
            </h1>
            <p className='text-lg sm:text-xl text-gray-300 font-medium'>
              {t('community.subtitle', 'community')}
            </p>
            <div className='flex items-center justify-center gap-2 mt-4'>
              <Flame className='w-5 h-5 text-orange-400' />
              <span className='text-purple-300 font-bold'>
                {t('community.liveFeed', 'community')}
              </span>
              <Flame className='w-5 h-5 text-orange-400' />
            </div>
          </header>

          <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
            <div className='lg:col-span-2 space-y-6'>
              <div>
                <div className='flex items-center justify-between mb-6'>
                  <h2 className='text-2xl font-black text-white flex items-center gap-3'>
                    <div className='w-2 h-2 bg-green-400 rounded-full animate-pulse'></div>
                    {t('community.communityFeed', 'community')}
                  </h2>
                  <Badge className='bg-gradient-to-r from-purple-600/30 to-pink-600/30 text-purple-200 border border-purple-400/50 px-3 py-1'>
                    {results.length}{' '}
                    {t('community.recentActivities', 'community')}
                  </Badge>
                </div>
                <div className='space-y-6'>
                  {results.map((result, index) => (
                    <CommunityResultCard
                      key={
                        result.id ||
                        `${result.userId}-${result.playedAt}-${index}`
                      }
                      result={result}
                    />
                  ))}
                </div>
                <div className='flex justify-between items-center mt-8 pt-6 border-t border-slate-700/50'>
                  <Button
                    onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                    disabled={page === 1}
                    variant='outline'
                    className='border-2 border-purple-500/50 text-purple-300 hover:bg-purple-900/50 font-bold px-6 py-3 disabled:opacity-50'
                  >
                    ← {t('community.previous', 'community')}
                  </Button>
                  <div className='flex items-center gap-2 px-4 py-2 bg-slate-700/50 rounded-full border border-slate-600'>
                    <span className='text-sm text-gray-300 font-bold'>
                      {t('community.page', 'community')}
                    </span>
                    <span className='text-lg text-purple-300 font-black'>
                      {page}
                    </span>
                  </div>
                  <Button
                    onClick={() => setPage(prev => prev + 1)}
                    variant='outline'
                    className='border-2 border-purple-500/50 text-purple-300 hover:bg-purple-900/50 font-bold px-6 py-3'
                  >
                    {t('community.next', 'community')} →
                  </Button>
                </div>
              </div>
            </div>

            <div className='lg:col-span-1 space-y-6'>
              <CommunityStats />

              <Card className='bg-gradient-to-br from-slate-800/60 via-slate-800/40 to-purple-900/20 border border-slate-700/50'>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2 text-purple-300'>
                    <Trophy className='text-yellow-400' />
                    {t('community.hallOfFame', 'community')}
                  </CardTitle>
                </CardHeader>
                <CardContent className='space-y-2'>
                  {leaderboard && leaderboard.length > 0 ? (
                    leaderboard
                      .slice(0, 5)
                      .map((result, i) => (
                        <LeaderboardItem
                          key={result.id || `leaderboard-${i}`}
                          result={result}
                          rank={i + 1}
                        />
                      ))
                  ) : (
                    <p className='text-gray-400 text-center'>
                      {t('community.noRanking', 'community')}
                    </p>
                  )}
                </CardContent>
              </Card>

              <SongStatsCard stats={songStats} />
            </div>
          </div>
      </div>
    </div>
  );
}

export function CommunityResultsLoading() {
  return (
    <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
      <div className='lg:col-span-2 space-y-6'>
        {[...Array(5)].map((_, i) => (
          <Card
            key={i}
            className='bg-slate-800/50 border-slate-700/50 h-48 animate-pulse'
          >
            <CardContent className='p-4'>
              <div className='flex items-center gap-3 mb-4'>
                <div className='w-10 h-10 rounded-full bg-slate-700/50'></div>
                <div className='flex-1'>
                  <div className='h-4 bg-slate-700/50 rounded mb-2'></div>
                  <div className='h-3 bg-slate-700/50 rounded w-1/2'></div>
                </div>
              </div>
              <div className='grid grid-cols-2 gap-4 mb-4'>
                <div className='h-16 bg-slate-700/50 rounded-lg'></div>
                <div className='h-16 bg-slate-700/50 rounded-lg'></div>
              </div>
              <div className='flex justify-between'>
                <div className='flex gap-2'>
                  <div className='h-8 w-16 bg-slate-700/50 rounded-full'></div>
                  <div className='h-8 w-16 bg-slate-700/50 rounded-full'></div>
                  <div className='h-8 w-16 bg-slate-700/50 rounded-full'></div>
                </div>
                <div className='h-4 w-20 bg-slate-700/50 rounded'></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className='lg:col-span-1 space-y-6'>
        {[...Array(3)].map((_, i) => (
          <Card
            key={i}
            className='bg-slate-800/50 border-slate-700/50 h-64 animate-pulse'
          >
            <CardContent className='p-4'>
              <div className='h-6 bg-slate-700/50 rounded mb-4'></div>
              <div className='space-y-3'>
                {[...Array(4)].map((_, j) => (
                  <div key={j} className='h-12 bg-slate-700/50 rounded'></div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

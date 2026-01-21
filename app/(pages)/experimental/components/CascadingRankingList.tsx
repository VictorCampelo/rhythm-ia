'use client';

import { GameResultWithUser } from '@/lib/types/collections';
import { motion } from 'framer-motion';
import { Medal } from 'lucide-react';
import Image from 'next/image';
import { useSession } from 'next-auth/react';

const formatTimeAgo = (date: Date | string): string => {
  const now = new Date();
  const past = new Date(date);
  const diffInSeconds = Math.floor((now.getTime() - past.getTime()) / 1000);

  if (diffInSeconds < 60) return 'just now';
  if (diffInSeconds < 3600)
    return `${Math.floor(diffInSeconds / 60)} minutes ago`;
  if (diffInSeconds < 86400)
    return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 2592000)
    return `${Math.floor(diffInSeconds / 86400)} days ago`;
  if (diffInSeconds < 31536000)
    return `${Math.floor(diffInSeconds / 2592000)} months ago`;
  return `${Math.floor(diffInSeconds / 31536000)} years ago`;
};

interface CascadingRankingListProps {
  leaderboard: GameResultWithUser[];
  loading: boolean;
}

const getRank = (
  score: number,
  accuracy: number
): { rank: string; color: string } => {
  if (accuracy === 100 && score > 100000)
    return { rank: 'SS', color: 'text-blue-400' };
  if (accuracy > 98 && score > 90000)
    return { rank: 'S', color: 'text-green-400' };
  if (accuracy > 95 && score > 75000)
    return { rank: 'A', color: 'text-green-400' };
  if (accuracy > 90 && score > 50000)
    return { rank: 'B', color: 'text-blue-400' };
  return { rank: 'C', color: 'text-orange-400' };
};

export function CascadingRankingList({
  leaderboard,
  loading,
}: CascadingRankingListProps) {
  const { data: session } = useSession();

  if (loading) {
    return (
      <div className='space-y-3 p-4'>
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className='h-20 bg-slate-800/30 rounded-lg animate-pulse'
          />
        ))}
      </div>
    );
  }

  return (
    <div className='relative h-full overflow-y-auto p-4'>
      {leaderboard.map((result, index) => {
        const rank = index + 1;
        const rankInfo = getRank(result.score, result.accuracy);
        const userId = (session?.user as any)?.id;
        const isCurrentUser = userId && result.userId === userId;

        // Cascading effect - each item offset more
        const offsetX = index * 6;
        const offsetY = index * 3;
        const zIndex = leaderboard.length - index;

        return (
          <motion.div
            key={result.id}
            initial={{ opacity: 0, x: -30, y: 10 }}
            animate={{
              opacity: 1,
              x: offsetX,
              y: offsetY,
            }}
            transition={{
              delay: index * 0.03,
              type: 'spring',
              stiffness: 120,
            }}
            style={{ zIndex }}
            className={`relative mb-2 ${
              isCurrentUser
                ? 'shadow-2xl shadow-yellow-500/40'
                : 'shadow-lg shadow-black/30'
            }`}
          >
            <div
              className={`flex items-center p-3 rounded-lg transition-all ${
                isCurrentUser
                  ? 'bg-yellow-500/90 border-2 border-yellow-400/60'
                  : 'bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 hover:bg-slate-800/60'
              }`}
            >
              {/* Rank Badge */}
              <div
                className={`w-12 h-12 flex items-center justify-center rounded-full font-bold text-lg mr-4 flex-shrink-0 ${
                  rank <= 3
                    ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-slate-900'
                    : 'bg-slate-700/50 text-slate-300'
                }`}
              >
                {rank <= 3 ? (
                  <Medal className='w-6 h-6' />
                ) : (
                  <span>#{rank}</span>
                )}
              </div>

              {/* Avatar */}
              <div className='w-12 h-12 rounded-full bg-slate-700/50 mr-4 overflow-hidden flex-shrink-0 ring-2 ring-slate-600/50'>
                {result.user?.image ? (
                  <Image
                    src={result.user.image}
                    alt={result.user?.name || 'User'}
                    width={48}
                    height={48}
                    className='object-cover'
                  />
                ) : (
                  <div className='w-full h-full flex items-center justify-center text-slate-400 text-sm font-bold'>
                    {result.user?.name?.[0]?.toUpperCase() || '?'}
                  </div>
                )}
              </div>

              {/* Player Info */}
              <div className='flex-1 min-w-0'>
                <p
                  className={`font-bold text-base truncate ${
                    isCurrentUser ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  {result.user?.name || 'Unknown User'}
                </p>
                <div className='flex items-center gap-3 text-xs mt-1'>
                  <span
                    className={
                      isCurrentUser ? 'text-slate-700' : 'text-slate-400'
                    }
                  >
                    COMBO {result.maxCombo}x
                  </span>
                  <span
                    className={
                      isCurrentUser ? 'text-slate-700' : 'text-slate-400'
                    }
                  >
                    ACCURACY {result.accuracy.toFixed(2)}%
                  </span>
                  {result.notes && (
                    <>
                      {result.notes.perfect !== undefined && (
                        <span
                          className={
                            isCurrentUser ? 'text-slate-700' : 'text-slate-400'
                          }
                        >
                          PERFECT {result.notes.perfect}
                        </span>
                      )}
                      {result.notes.good !== undefined && (
                        <span
                          className={
                            isCurrentUser ? 'text-slate-700' : 'text-slate-400'
                          }
                        >
                          GOOD {result.notes.good}
                        </span>
                      )}
                      {result.notes.miss !== undefined && (
                        <span
                          className={
                            isCurrentUser ? 'text-slate-700' : 'text-slate-400'
                          }
                        >
                          MISS {result.notes.miss}
                        </span>
                      )}
                    </>
                  )}
                  {result.playedAt && (
                    <span
                      className={
                        isCurrentUser ? 'text-slate-600' : 'text-slate-500'
                      }
                    >
                      {formatTimeAgo(result.playedAt)}
                    </span>
                  )}
                </div>
              </div>

              {/* Score */}
              <div className='text-right mr-4 flex-shrink-0'>
                <div
                  className={`text-2xl font-black ${
                    isCurrentUser ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  {result.score.toLocaleString()}
                </div>
              </div>

              {/* Grade */}
              <div
                className={`w-14 h-14 flex items-center justify-center rounded-lg font-bold text-xl flex-shrink-0 ${
                  rankInfo.rank === 'SS'
                    ? 'bg-blue-500/30 border-2 border-blue-400/50 text-blue-300'
                    : rankInfo.rank === 'S'
                      ? 'bg-green-500/30 border-2 border-green-400/50 text-green-300'
                      : 'bg-green-500/30 border-2 border-green-400/50 text-green-300'
                }`}
              >
                {rankInfo.rank}
              </div>

            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

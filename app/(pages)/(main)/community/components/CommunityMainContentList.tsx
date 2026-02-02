'use client';
import { Button } from '@/components/ui/button';
import { TabsContent } from '@/components/ui/tabs';
import { GameResultWithUser } from '@/lib/types/collections';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { CommunityResultCard } from './CommunityResultCard';
import { CommunityStats } from './CommunityStats';
import FameHall from './FameHall';

export function CommunityMainContent(props: {
  t: (key: string, namespace?: string) => string;
  results: GameResultWithUser[];
  leaderboard: GameResultWithUser[];
  loading: boolean;
  page: number;
  setPage: React.Dispatch<React.SetStateAction<number>>;
}) {
  // Helper function to get rank color and icon based on score/accuracy
  const getRankStyle = (result: GameResultWithUser) => {
    const accuracy = result.accuracy || 0;
    if (accuracy >= 98) {
      return {
        gradient: 'from-yellow-500/20 via-amber-500/10 to-orange-500/20',
        border: 'border-yellow-500/40',
        glow: 'shadow-yellow-500/20',
        icon: <Trophy className='w-4 h-4 text-yellow-400' />,
        label: 'S+',
        labelColor: 'text-yellow-400 bg-yellow-500/20',
      };
    } else if (accuracy >= 95) {
      return {
        gradient: 'from-purple-500/20 via-violet-500/10 to-indigo-500/20',
        border: 'border-purple-500/40',
        glow: 'shadow-purple-500/20',
        icon: <Sparkles className='w-4 h-4 text-purple-400' />,
        label: 'S',
        labelColor: 'text-purple-400 bg-purple-500/20',
      };
    } else if (accuracy >= 90) {
      return {
        gradient: 'from-cyan-500/20 via-sky-500/10 to-blue-500/20',
        border: 'border-cyan-500/40',
        glow: 'shadow-cyan-500/20',
        icon: <Zap className='w-4 h-4 text-cyan-400' />,
        label: 'A',
        labelColor: 'text-cyan-400 bg-cyan-500/20',
      };
    } else if (accuracy >= 80) {
      return {
        gradient: 'from-emerald-500/20 via-green-500/10 to-teal-500/20',
        border: 'border-emerald-500/40',
        glow: 'shadow-emerald-500/20',
        icon: <Flame className='w-4 h-4 text-emerald-400' />,
        label: 'B',
        labelColor: 'text-emerald-400 bg-emerald-500/20',
      };
    } else if (accuracy >= 70) {
      return {
        gradient: 'from-orange-500/20 via-amber-500/10 to-yellow-500/20',
        border: 'border-orange-500/40',
        glow: 'shadow-orange-500/20',
        icon: null,
        label: 'C',
        labelColor: 'text-orange-400 bg-orange-500/20',
      };
    } else {
      return {
        gradient: 'from-slate-500/20 via-gray-500/10 to-zinc-500/20',
        border: 'border-slate-500/40',
        glow: 'shadow-slate-500/20',
        icon: null,
        label: 'D',
        labelColor: 'text-slate-400 bg-slate-500/20',
      };
    }
  };

  return (
    <div className='flex-1 overflow-y-auto custom-scrollbar'>
      {/* Decorative background elements */}
      <div className='fixed inset-0 pointer-events-none overflow-hidden'>
        <div className='absolute top-20 left-10 w-72 h-72 bg-indigo-500/5 rounded-full blur-[100px]' />
        <div className='absolute bottom-40 right-20 w-96 h-96 bg-purple-500/5 rounded-full blur-[120px]' />
        <div className='absolute top-1/2 left-1/3 w-64 h-64 bg-cyan-500/5 rounded-full blur-[80px]' />
      </div>

      <div className='relative p-4 sm:p-6 lg:p-8 max-w-[1800px] mx-auto w-full'>
        <TabsContent
          value='feed'
          className='m-0 space-y-8 focus-visible:outline-none'
        >
          {/* Feed Header with Stats */}
          <div className='flex flex-wrap items-center justify-between gap-4 mb-6'>
            <div className='flex items-center gap-3'>
              <div className='p-2.5 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30'>
                <Flame className='w-5 h-5 text-indigo-400' />
              </div>
              <div>
                <h2 className='text-lg font-black text-white uppercase tracking-tight'>
                  {props.t('community.recentActivity', 'community')}
                </h2>
                <p className='text-xs text-slate-500 font-medium'>
                  {props.results.length}{' '}
                  {props.t('community.results', 'community')}
                </p>
              </div>
            </div>

            {/* Rank Legend */}
            <div className='flex flex-wrap items-center gap-2'>
              {[
                {
                  label: 'S+',
                  color:
                    'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
                },
                {
                  label: 'S',
                  color:
                    'bg-purple-500/20 text-purple-400 border-purple-500/30',
                },
                {
                  label: 'A',
                  color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
                },
                {
                  label: 'B',
                  color:
                    'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
                },
                {
                  label: 'C',
                  color:
                    'bg-orange-500/20 text-orange-400 border-orange-500/30',
                },
              ].map(rank => (
                <span
                  key={rank.label}
                  className={`px-2 py-1 text-[10px] font-black rounded-lg border ${rank.color}`}
                >
                  {rank.label}
                </span>
              ))}
            </div>
          </div>

          {/* Results Grid with Enhanced Cards */}
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5'>
            <AnimatePresence mode='popLayout'>
              {props.results.map((result, index) => {
                const rankStyle = getRankStyle(result);
                return (
                  <motion.div
                    key={
                      result.id ||
                      `${result.userId}-${result.playedAt}-${index}`
                    }
                    initial={{ opacity: 0, y: 30, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{
                      duration: 0.4,
                      delay: index * 0.04,
                      ease: [0.25, 0.46, 0.45, 0.94],
                    }}
                    className='group'
                  >
                    <div
                      className={`relative rounded-2xl bg-gradient-to-br ${rankStyle.gradient} ${rankStyle.border} border backdrop-blur-md overflow-hidden shadow-lg ${rankStyle.glow} hover:shadow-xl transition-all duration-300 hover:-translate-y-1`}
                    >
                      {/* Glow Effect on Hover */}
                      <div
                        className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br ${rankStyle.gradient} blur-xl`}
                      />

                      <div className='relative'>
                        <CommunityResultCard result={result} />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Empty State */}
          {props.results.length === 0 && !props.loading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className='text-center py-24 px-6 rounded-3xl bg-gradient-to-br from-slate-900/80 to-slate-800/40 border border-white/10 backdrop-blur-xl shadow-2xl'
            >
              <div className='relative w-20 h-20 mx-auto mb-6'>
                <div className='absolute inset-0 bg-indigo-500/30 rounded-full blur-xl animate-pulse' />
                <div className='relative w-full h-full rounded-full bg-gradient-to-br from-indigo-500/30 to-purple-500/30 flex items-center justify-center border border-indigo-500/30'>
                  <Clock className='w-10 h-10 text-indigo-400' />
                </div>
              </div>
              <h3 className='text-2xl font-black text-white mb-3 uppercase tracking-tight'>
                {props.t('community.emptyForNow', 'community')}
              </h3>
              <p className='text-slate-400 font-medium max-w-md mx-auto'>
                {props.t('community.noResults', 'community')}
              </p>
            </motion.div>
          )}

          {/* Enhanced Pagination */}
          <div className='flex items-center justify-center gap-4 pt-4'>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className='flex items-center gap-3 p-2 rounded-2xl bg-gradient-to-r from-slate-900/90 to-slate-800/90 border border-white/10 backdrop-blur-xl shadow-2xl'
            >
              <Button
                onClick={() => props.setPage(prev => Math.max(prev - 1, 1))}
                disabled={props.page === 1}
                variant='ghost'
                className='h-12 w-12 p-0 rounded-xl font-black text-slate-400 hover:text-white hover:bg-indigo-500/20 disabled:opacity-30 transition-all group'
              >
                <ChevronLeft className='w-5 h-5 group-hover:-translate-x-0.5 transition-transform' />
              </Button>

              <div className='flex items-center gap-2 px-6 py-2 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30'>
                <span className='text-[10px] font-black text-slate-500 uppercase tracking-widest'>
                  {props.t('community.page', 'community')}
                </span>
                <span className='text-2xl font-black bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent'>
                  {props.page}
                </span>
              </div>

              <Button
                onClick={() => props.setPage(prev => prev + 1)}
                variant='ghost'
                disabled={props.results.length < 20}
                className='h-12 w-12 p-0 rounded-xl font-black text-slate-400 hover:text-white hover:bg-indigo-500/20 disabled:opacity-30 transition-all group'
              >
                <ChevronRight className='w-5 h-5 group-hover:translate-x-0.5 transition-transform' />
              </Button>
            </motion.div>
          </div>
        </TabsContent>

        <TabsContent
          value='rankings'
          className='m-0 space-y-8 focus-visible:outline-none'
        >
          <div className='grid grid-cols-1 lg:grid-cols-12 gap-8 items-start'>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className='lg:col-span-4 space-y-8'
            >
              <div className='sticky top-4'>
                <div className='p-1 rounded-3xl bg-gradient-to-br from-indigo-500/20 via-purple-500/10 to-pink-500/20 border border-white/10'>
                  <CommunityStats />
                </div>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className='lg:col-span-8'
            >
              <FameHall leaderboard={props.leaderboard} />
            </motion.div>
          </div>
        </TabsContent>
      </div>
    </div>
  );
}

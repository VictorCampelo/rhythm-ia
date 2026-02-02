'use client';
import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GameResultWithUser } from '@/lib/types/collections';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Play,
  Sparkles,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import { SongStat } from './SongStat';

export interface CommunityStatsSummary {
  totalUsers?: number;
  totalResults?: number;
  todayStats?: {
    avgAccuracy?: number;
    sRanks?: number;
    activeNow?: number;
  };
}

export interface CommunityHeaderProps {
  t: (key: string, namespace?: string) => string;
  results: GameResultWithUser[];
  communityStats: CommunityStatsSummary | null;
  songStats: SongStat[];
}

export function CommunityHeader(props: CommunityHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className='shrink-0 p-6 sm:p-8 pb-4 space-y-6'
    >
      {/* Decorative Background Elements */}
      <div className='absolute inset-0 overflow-hidden pointer-events-none'>
        <div className='absolute -top-20 -right-20 w-64 h-64 bg-indigo-500/10 rounded-full blur-[100px] animate-pulse' />
        <div className='absolute -top-10 -left-10 w-48 h-48 bg-purple-500/10 rounded-full blur-[80px] animate-pulse delay-1000' />
      </div>

      <div className='relative flex flex-col lg:flex-row items-center justify-between gap-8'>
        {/* Header Info */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className='flex items-center gap-5'
        >
          <motion.div
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
            className='p-4 rounded-3xl bg-gradient-to-br from-indigo-500/30 via-purple-500/20 to-pink-500/30 border border-indigo-400/30 shadow-2xl shadow-indigo-500/20 backdrop-blur-xl'
          >
            <Users className='w-8 h-8 text-indigo-300' />
          </motion.div>
          <div className='space-y-1'>
            <motion.h1
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className='text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight uppercase bg-gradient-to-r from-white via-indigo-200 to-purple-200 bg-clip-text text-transparent'
            >
              {props.t('community.community', 'community')}
            </motion.h1>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className='flex items-center gap-3 text-xs font-bold text-slate-400 uppercase tracking-wider'
            >
              <div className='relative'>
                <div className='w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse' />
                <div className='absolute inset-0 w-2.5 h-2.5 rounded-full bg-green-400 animate-ping opacity-75' />
              </div>
              {props.results.length > 0
                ? `${props.results.length} ${props.t('community.realTimeActivities', 'community')}`
                : props.t('community.connectingFeed', 'community')}
            </motion.div>
          </div>
        </motion.div>

        {/* Navigation Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className='w-full lg:w-max'
        >
          <TabsList className='grid grid-cols-2 w-full lg:w-[380px] h-14 bg-slate-900/80 border border-white/10 backdrop-blur-2xl p-1.5 rounded-2xl ring-1 ring-white/5 shadow-xl'>
            <TabsTrigger
              value='feed'
              className='text-xs font-black uppercase tracking-wider rounded-xl transition-all duration-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-indigo-500 data-[state=active]:text-white data-[state=active]:shadow-xl data-[state=active]:shadow-indigo-500/30 hover:bg-white/5'
            >
              <Zap className='w-4 h-4 mr-2' />
              {props.t('community.feed', 'community')}
            </TabsTrigger>
            <TabsTrigger
              value='rankings'
              className='text-xs font-black uppercase tracking-wider rounded-xl transition-all duration-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-purple-500 data-[state=active]:text-white data-[state=active]:shadow-xl data-[state=active]:shadow-purple-500/30 hover:bg-white/5'
            >
              <Sparkles className='w-4 h-4 mr-2' />
              {props.t('community.rankings', 'community')}
            </TabsTrigger>
          </TabsList>
        </motion.div>

        {/* Quick Stats Summary */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className='hidden xl:flex items-center gap-8 px-8 py-4 rounded-3xl bg-gradient-to-r from-white/5 via-white/10 to-white/5 border border-white/10 backdrop-blur-2xl shadow-xl'
        >
          <motion.div
            whileHover={{ scale: 1.05 }}
            className='flex items-center gap-4 pr-8 border-r border-white/10'
          >
            <div className='p-2.5 rounded-xl bg-gradient-to-br from-indigo-500/20 to-indigo-600/20 border border-indigo-400/30'>
              <Users className='w-5 h-5 text-indigo-300' />
            </div>
            <div className='flex flex-col'>
              <span className='text-lg font-black text-white leading-none'>
                {props.communityStats?.totalUsers !== undefined &&
                props.communityStats.totalUsers >= 1000
                  ? `${(props.communityStats.totalUsers / 1000).toFixed(1)}K+`
                  : (props.communityStats?.totalUsers ?? '...')}
              </span>
              <span className='text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5'>
                {props.t('community.players', 'community')}
              </span>
            </div>
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.05 }}
            className='flex items-center gap-4'
          >
            <div className='p-2.5 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 border border-emerald-400/30'>
              <TrendingUp className='w-5 h-5 text-emerald-300' />
            </div>
            <div className='flex flex-col'>
              <span className='text-lg font-black text-white leading-none'>
                {props.communityStats?.totalResults !== undefined &&
                props.communityStats.totalResults >= 1000
                  ? `${(props.communityStats.totalResults / 1000).toFixed(1)}K+`
                  : (props.communityStats?.totalResults ?? '...')}
              </span>
              <span className='text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5'>
                {props.t('community.matches', 'community')}
              </span>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Dashboard Sub-strip: Stats & Trending Horizontal */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className='flex flex-col md:flex-row items-stretch md:items-center gap-4'
      >
        {/* Community Stats Badges */}
        <div className='flex items-center gap-3 overflow-x-auto scrollbar-hide py-2 pr-6 border-r border-white/10'>
          {[
            {
              label: props.t('community.averageAccuracy', 'community'),
              value: props.communityStats?.todayStats?.avgAccuracy
                ? `${props.communityStats.todayStats.avgAccuracy}%`
                : '...',
              icon: BarChart3,
              color: 'text-emerald-300',
              bg: 'from-emerald-500/20 to-emerald-600/20',
              border: 'border-emerald-400/30',
              shadow: 'shadow-emerald-500/10',
            },
            {
              label: props.t('community.todaySRanks', 'community'),
              value: props.communityStats?.todayStats?.sRanks ?? '...',
              icon: Sparkles,
              color: 'text-yellow-300',
              bg: 'from-yellow-500/20 to-amber-500/20',
              border: 'border-yellow-400/30',
              shadow: 'shadow-yellow-500/10',
            },
            {
              label: props.t('community.activeNow', 'community'),
              value: props.communityStats?.todayStats?.activeNow ?? '...',
              icon: Users,
              color: 'text-blue-300',
              bg: 'from-blue-500/20 to-blue-600/20',
              border: 'border-blue-400/30',
              shadow: 'shadow-blue-500/10',
            },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.5 + index * 0.1 }}
              whileHover={{ scale: 1.05, y: -2 }}
              className={`flex-shrink-0 flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-gradient-to-br ${stat.bg} border ${stat.border} hover:bg-white/10 transition-all duration-300 shadow-lg ${stat.shadow} cursor-default`}
            >
              <div className={`p-2 rounded-xl bg-white/10`}>
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              <div className='flex flex-col'>
                <span className='text-sm font-black text-white leading-none'>
                  {stat.value}
                </span>
                <span className='text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-0.5'>
                  {stat.label}
                </span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Trending Songs Chips */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className='flex-1 flex items-center gap-4 overflow-hidden bg-gradient-to-r from-slate-900/60 via-pink-950/40 to-slate-900/60 border border-pink-500/20 rounded-2xl px-5 py-3.5 backdrop-blur-xl shadow-xl shadow-pink-500/5'
        >
          <div className='flex items-center gap-3 shrink-0 border-r border-white/10 pr-5'>
            <motion.div
              animate={{
                rotate: [0, 15, -15, 0],
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className='p-2 rounded-xl bg-gradient-to-br from-pink-500/20 to-rose-500/20 border border-pink-400/30 shadow-lg shadow-pink-500/20'
            >
              <TrendingUp className='w-4 h-4 text-pink-400' />
            </motion.div>
            <div className='flex flex-col'>
              <span className='text-xs font-black text-pink-300 uppercase tracking-wide'>
                {props.t('community.trending', 'community')}
              </span>
              <span className='text-[9px] font-medium text-slate-500'>
                Top 4 songs
              </span>
            </div>
          </div>

          <div className='flex items-center gap-3 overflow-x-auto scrollbar-hide w-full py-1'>
            {props.songStats.slice(0, 4).map((song, index) => (
              <motion.div
                key={song._id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.7 + index * 0.12 }}
                whileHover={{ scale: 1.08, y: -3 }}
                className='flex-shrink-0 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-gradient-to-r hover:from-pink-500/15 hover:to-rose-500/15 transition-all duration-300 cursor-default group border border-white/5 hover:border-pink-500/30 shadow-md hover:shadow-pink-500/10'
              >
                <div className='relative'>
                  <motion.div
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                    className='w-8 h-8 rounded-lg bg-gradient-to-br from-pink-500/30 to-rose-500/30 border border-pink-400/40 flex items-center justify-center shrink-0 shadow-lg shadow-pink-500/20 group-hover:shadow-pink-500/40'
                  >
                    <Play className='w-3.5 h-3.5 text-pink-300 group-hover:text-pink-200 group-hover:scale-110 transition-all' />
                  </motion.div>
                  <span className='absolute -top-1 -right-1 w-4 h-4 rounded-full bg-pink-500/80 border border-pink-400/50 flex items-center justify-center text-[8px] font-black text-white'>
                    {index + 1}
                  </span>
                </div>
                <div className='flex flex-col min-w-0'>
                  <span className='text-xs font-bold text-slate-200 group-hover:text-pink-100 transition-colors truncate max-w-[120px]'>
                    {song._id}
                  </span>
                  <span className='text-[9px] text-slate-500 group-hover:text-pink-300/60 transition-colors'>
                    {song._id?.toLocaleString() ?? 0} plays
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

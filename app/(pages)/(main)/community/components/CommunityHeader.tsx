'use client';
import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GameResultWithUser } from '@/lib/types/collections';
import {
  BarChart3,
  Play,
  Sparkles,
  TrendingUp,
  Users
} from 'lucide-react';

export function CommunityHeader(props: {
  t: (key: string, namespace?: string) => string;
  results: GameResultWithUser[];
  communityStats: {
    totalUsers?: number;
    totalResults?: number;
    todayStats?: {
      avgAccuracy?: number;
      sRanks?: number;
      activeNow?: number;
    };
  } | null;
  songStats: { _id: string }[];
}) {
  return (<div className='shrink-0 p-4 sm:p-6 pb-2 space-y-4'>
    <div className='flex flex-col lg:flex-row items-center justify-between gap-6'>
      {/* Header Info */}
      <div className='flex items-center gap-4'>
        <div className='p-2.5 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/20 shadow-lg shadow-indigo-500/10'>
          <Users className='w-6 h-6 text-indigo-400' />
        </div>
        <div>
          <h1 className='text-xl sm:text-2xl font-black tracking-tightest uppercase text-white'>
            {props.t('community.community', 'community')}
          </h1>
          <div className='flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest'>
            <div className='w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse' />
            {props.results.length > 0 ? `${props.results.length} ${props.t('community.realTimeActivities', 'community')}` : props.t('community.connectingFeed', 'community')}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className='w-full lg:w-max'>
        <TabsList className='grid grid-cols-2 w-full lg:w-[320px] h-11 bg-slate-900/60 border border-white/10 backdrop-blur-xl p-1 rounded-xl ring-1 ring-white/5'>
          <TabsTrigger value='feed' className='text-[10px] font-black uppercase tracking-widest rounded-lg transition-all data-[state=active]:bg-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-indigo-500/20'>
            {props.t('community.feed', 'community')}
          </TabsTrigger>
          <TabsTrigger value='rankings' className='text-[10px] font-black uppercase tracking-widest rounded-lg transition-all data-[state=active]:bg-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-purple-500/20'>
            {props.t('community.rankings', 'community')}
          </TabsTrigger>
        </TabsList>
      </div>

      {/* Quick Stats Summary */}
      <div className='hidden xl:flex items-center gap-6 px-6 py-2.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl'>
        <div className='flex items-center gap-3 pr-6 border-r border-white/10'>
          <div className='p-1.5 rounded-lg bg-indigo-500/10'>
            <Users className='w-3.5 h-3.5 text-indigo-400' />
          </div>
          <div className='flex flex-col'>
            <span className='text-xs font-black text-white leading-none'>
              {props.communityStats?.totalUsers !== undefined && props.communityStats.totalUsers >= 1000 ? `${(props.communityStats.totalUsers / 1000).toFixed(1)}K+` : props.communityStats?.totalUsers ?? '...'}
            </span>
            <span className='text-[8px] font-black text-slate-500 uppercase tracking-tighter'>
              {props.t('community.players', 'community')}
            </span>
          </div>
        </div>
        <div className='flex items-center gap-3'>
          <div className='p-1.5 rounded-lg bg-emerald-500/10'>
            <TrendingUp className='w-3.5 h-3.5 text-emerald-400' />
          </div>
          <div className='flex flex-col'>
            <span className='text-xs font-black text-white leading-none'>
              {props.communityStats?.totalResults !== undefined && props.communityStats.totalResults >= 1000 ? `${(props.communityStats.totalResults / 1000).toFixed(1)}K+` : props.communityStats?.totalResults ?? '...'}
            </span>
            <span className='text-[8px] font-black text-slate-500 uppercase tracking-tighter'>
              {props.t('community.matches', 'community')}
            </span>
          </div>
        </div>
      </div>
    </div>

    {/* Dashboard Sub-strip: Stats & Trending Horizontal */}
    <div className='flex flex-col md:flex-row items-stretch md:items-center gap-3'>
      {/* Community Stats Badges */}
      <div className='flex items-center gap-2 overflow-x-auto scrollbar-hide py-1 pr-4 border-r border-white/5'>
        {[{
          label: props.t('community.averageAccuracy', 'community'),
          value: props.communityStats?.todayStats?.avgAccuracy ? `${props.communityStats.todayStats.avgAccuracy}%` : '...',
          icon: BarChart3,
          color: 'text-emerald-400',
          bg: 'bg-emerald-500/10'
        }, {
          label: props.t('community.todaySRanks', 'community'),
          value: props.communityStats?.todayStats?.sRanks ?? '...',
          icon: Sparkles,
          color: 'text-yellow-400',
          bg: 'bg-yellow-500/10'
        }, {
          label: props.t('community.activeNow', 'community'),
          value: props.communityStats?.todayStats?.activeNow ?? '...',
          icon: Users,
          color: 'text-blue-400',
          bg: 'bg-blue-500/10'
        }].map(stat => <div key={stat.label} className='flex-shrink-0 flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors'>
          <stat.icon className={`w-3 h-3 ${stat.color}`} />
          <div className='flex flex-col'>
            <span className='text-[10px] font-black text-white leading-none'>
              {stat.value}
            </span>
            <span className='text-[7px] font-bold text-slate-500 uppercase tracking-widest'>
              {stat.label}
            </span>
          </div>
        </div>)}
      </div>

      {/* Trending Songs Chips */}
      <div className='flex-1 flex items-center gap-3 overflow-hidden bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 backdrop-blur-md'>
        <div className='flex items-center gap-2 shrink-0 border-r border-white/10 pr-3'>
          <TrendingUp className='w-3.5 h-3.5 text-pink-400' />
          <span className='text-[8px] font-black text-slate-500 uppercase tracking-widest'>
            {props.t('community.trending', 'community')}
          </span>
        </div>
        <div className='p-1.5 flex items-center gap-4 overflow-x-auto scrollbar-hide w-full'>
          {props.songStats.slice(0, 4).map((song) => <div key={song._id} className='flex-shrink-0 flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-white/5 transition-colors cursor-default group'>
            <div className='w-5 h-5 rounded-md bg-pink-500/10 border border-pink-500/20 flex items-center justify-center shrink-0'>
              <Play className='w-2.5 h-2.5 text-pink-400 group-hover:scale-110 transition-transform' />
            </div>
            <span className='text-[10px] font-black text-slate-300 group-hover:text-pink-300 transition-colors truncate max-w-[120px]'>
              {song._id}
            </span>
          </div>)}
        </div>
      </div>
    </div>
  </div>);
}

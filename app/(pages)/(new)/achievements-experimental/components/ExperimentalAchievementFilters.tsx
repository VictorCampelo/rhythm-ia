'use client';

import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { ExperimentalAchievementsFilter } from './useExperimentalAchievementsData';

interface FilterInfo {
  value: string;
  label: string;
  count: number;
}

interface ExperimentalAchievementFiltersProps {
  filters: FilterInfo[];
  activeFilter: ExperimentalAchievementsFilter;
  onFilterChange: (value: ExperimentalAchievementsFilter) => void;
  search: string;
  onSearchChange: (value: string) => void;
}

export function ExperimentalAchievementFilters({
  filters,
  activeFilter,
  onFilterChange,
  search,
  onSearchChange,
}: ExperimentalAchievementFiltersProps) {
  return (
    <div className='rounded-2xl border border-white/10 bg-slate-900/50 p-3 space-y-3'>
      <div className='relative'>
        <Search className='absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400' />
        <input
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          placeholder='Buscar conquistas'
          className='w-full rounded-xl border border-white/5 bg-white/5 py-2 pl-10 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-yellow-400/40 focus:outline-none'
        />
      </div>
      <div className='grid grid-cols-2 sm:flex sm:flex-wrap gap-2'>
        {filters.map(filter => (
          <motion.button
            key={filter.value}
            whileTap={{ scale: 0.95 }}
            onClick={() => onFilterChange(filter.value)}
            className={`flex-1 rounded-xl border px-3 py-2 text-left text-xs font-black uppercase tracking-widest transition ${
              activeFilter === filter.value
                ? 'border-yellow-400 bg-yellow-500/10 text-yellow-200'
                : 'border-white/10 bg-white/5 text-slate-400'
            }
            `}
          >
            <span>{filter.label}</span>
            <span className='float-right text-[10px]'>{filter.count}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

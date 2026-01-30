'use client';

import { Button } from '@/components/ui/button';
import { AnimatePresence, motion } from 'framer-motion';
import { Filter, Search, X } from 'lucide-react';
import { useState } from 'react';

interface TabSearchHeaderProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  filterPanelContent: React.ReactNode;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
  /** Label for the clear-filters button (e.g. "Clear") */
  clearButtonLabel: string;
  /** Label shown next to the dot when filters are active (e.g. "Active filters") */
  activeFiltersLabel: string;
  countLabel: React.ReactNode;
  shouldReduceMotion?: boolean;
}

const inputClassName =
  'w-full pl-10 sm:pl-12 pr-12 sm:pr-16 py-2.5 sm:py-3 bg-slate-800/60 backdrop-blur-xl border border-slate-600/50 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-400/20 transition-all duration-200 text-sm';

export function TabSearchHeader({
  searchValue,
  onSearchChange,
  searchPlaceholder,
  filterPanelContent,
  onClearFilters,
  hasActiveFilters,
  clearButtonLabel,
  activeFiltersLabel,
  countLabel,
  shouldReduceMotion = false,
}: TabSearchHeaderProps) {
  const [showFilters, setShowFilters] = useState(false);

  return (
    <div className='flex flex-col gap-3 sm:gap-4'>
      <div className='relative'>
        <Search className='absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 sm:w-5 sm:h-5' />
        <input
          type='text'
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={e => onSearchChange(e.target.value)}
          className={inputClassName}
        />
        <Button
          variant='ghost'
          size='sm'
          onClick={() => setShowFilters(!showFilters)}
          className='absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 h-7 w-7 sm:h-8 sm:w-8 p-0 hover:bg-slate-700/50 rounded-lg transition-colors duration-200'
        >
          <Filter className='w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400' />
        </Button>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -10 }}
            transition={{
              duration: shouldReduceMotion ? 0.1 : 0.25,
              ease: 'easeInOut',
            }}
            className='overflow-hidden'
          >
            <div className='bg-slate-800/40 backdrop-blur-xl rounded-xl p-3 sm:p-4 border border-slate-600/30'>
              <div className='flex flex-col gap-2.5 sm:gap-3'>
                {filterPanelContent}
                {hasActiveFilters && (
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={onClearFilters}
                    className='px-2.5 sm:px-3 py-2 border-slate-600/50 hover:bg-slate-700/50 text-slate-300 hover:text-white text-sm transition-colors duration-200'
                  >
                    <X className='w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2' />
                    {clearButtonLabel}
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: shouldReduceMotion ? 0 : 0.15 }}
        className='flex items-center justify-between'
      >
        <div className='text-slate-400 text-xs sm:text-sm'>{countLabel}</div>
        {hasActiveFilters && (
          <div className='flex items-center gap-1.5 sm:gap-2'>
            <motion.div
              className='w-1.5 h-1.5 sm:w-2 sm:h-2 bg-indigo-400 rounded-full'
              animate={{ scale: [1, 1.2, 1] }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
            <span className='text-xs text-indigo-300'>
              {activeFiltersLabel}
            </span>
          </div>
        )}
      </motion.div>
    </div>
  );
}

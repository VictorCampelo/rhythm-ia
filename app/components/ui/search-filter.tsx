import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useIntl } from '@/providers/IntlProvider';
import { Filter, Search, X } from 'lucide-react';
import { useState } from 'react';

export interface SearchFilterProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  filters: {
    name: string;
    value: string;
    options: { value: string; label: string }[];
    onChange: (value: string) => void;
  }[];
  clearFilters: () => void;
  hasActiveFilters: boolean;
  filteredCount: number;
}

export function SearchFilter({
  searchTerm,
  setSearchTerm,
  filters,
  clearFilters,
  hasActiveFilters,
  filteredCount,
}: SearchFilterProps) {
  const { t } = useIntl();
  const [showFilters, setShowFilters] = useState(false);

  return (
    <div className='flex flex-col gap-3'>
      <div className='flex items-center gap-2'>
        <div className='relative flex-1'>
          <Search className='absolute left-3.5 top-1/2 transform -translate-y-1/2 text-white/20 w-3.5 h-3.5' />
          <input
            type='text'
            placeholder={t('tabs.search.placeholder', 'songs')}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className='w-full pl-10 pr-10 py-2.5 bg-white/[0.03] border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:border-primary/50 focus:bg-white/[0.05] transition-all text-xs font-bold uppercase tracking-widest'
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className='absolute right-10 top-1/2 transform -translate-y-1/2 p-1 text-white/20 hover:text-white transition-colors'
            >
              <X size={14} />
            </button>
          )}
          <button
            onClick={() => setShowFilters(true)}
            className={`absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 flex items-center justify-center rounded-lg transition-all ${
              hasActiveFilters
                ? 'bg-primary text-white shadow-lg shadow-primary/20'
                : 'bg-white/5 text-white/40 hover:bg-white/10'
            }`}
          >
            <Filter className='w-3.5 h-3.5' />
          </button>
        </div>
      </div>

      <Dialog open={showFilters} onOpenChange={setShowFilters}>
        <DialogContent className='bg-slate-900 border-white/5 text-white w-[92vw] sm:max-w-md'>
          <DialogHeader>
            <DialogTitle className='text-xl font-black uppercase tracking-tighter'>
              {t('tabs.library.filters.activeFilters', 'songs')}
            </DialogTitle>
          </DialogHeader>

          <div className='space-y-6 pt-4'>
            <div className='grid grid-cols-1 gap-4'>
              {filters.map(filter => (
                <div key={filter.name} className='space-y-2'>
                  <label className='text-[10px] font-black uppercase tracking-[0.2em] text-white/20 ml-1'>
                    {filter.name}
                  </label>
                  <select
                    value={filter.value}
                    onChange={e => {
                      filter.onChange(e.target.value);
                    }}
                    className='w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-xs font-bold uppercase tracking-wider focus:outline-none focus:border-primary/40 appearance-none cursor-pointer hover:bg-white/10 transition-colors'
                  >
                    {filter.options.map(option => (
                      <option
                        key={option.value}
                        value={option.value}
                        className='bg-slate-900 text-white'
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div className='flex gap-3 pt-2'>
              {hasActiveFilters && (
                <Button
                  variant='outline'
                  onClick={() => {
                    clearFilters();
                    setShowFilters(false);
                  }}
                  className='flex-1 border-white/10 text-white/40 hover:text-white hover:bg-white/5 bg-transparent'
                >
                  {t('tabs.search.reset', 'songs')}
                </Button>
              )}
              <Button
                onClick={() => setShowFilters(false)}
                className='flex-1 bg-primary hover:bg-primary/90 text-white font-bold'
              >
                {t('common.done', 'common') || 'FECHAR'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <div className='flex items-center gap-2 px-1'>
        <div className='w-1 h-1 rounded-full bg-primary animate-pulse' />
        <span className='text-[10px] font-black uppercase tracking-[0.3em] text-white/20'>
          <span className='text-white/60'>{filteredCount}</span>{' '}
          {t('tabs.search.results', 'songs')}
        </span>
      </div>
    </div>
  );
}

import { Button } from '@/components/ui/button';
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
  const [showFilters, setShowFilters] = useState(false);

  return (
    <div className='flex flex-col gap-3'>
      <div className='relative'>
        <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4' />
        <input
          type='text'
          placeholder='Search...'
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className='w-full pl-10 pr-10 py-2 bg-slate-800/60 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm'
        />
        <Button
          variant='ghost'
          size='sm'
          onClick={() => setShowFilters(!showFilters)}
          className='absolute right-2 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0 hover:bg-slate-700/50 rounded-lg'
        >
          <Filter className='w-4 h-4 text-slate-400' />
        </Button>
      </div>

      {showFilters && (
        <div className='bg-slate-800/40 border border-slate-700 rounded-lg p-3 space-y-2'>
          {filters.map((filter) => (
            <select
              key={filter.name}
              value={filter.value}
              onChange={(e) => filter.onChange(e.target.value)}
              className='w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white text-sm'
            >
              {filter.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          ))}

          {hasActiveFilters && (
            <Button
              variant='outline'
              size='sm'
              onClick={clearFilters}
              className='w-full mt-2 border-slate-600 hover:bg-slate-700/50 text-slate-300 text-sm'
            >
              <X className='w-4 h-4 mr-2' />
              Clear Filters
            </Button>
          )}
        </div>
      )}

      <div className='text-slate-400 text-xs'>
        <span className='font-medium text-white'>{filteredCount}</span> items found
      </div>
    </div>
  );
}

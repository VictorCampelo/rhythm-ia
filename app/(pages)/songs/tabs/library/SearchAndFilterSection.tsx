import { Button } from '@/components/ui/button';
import { Search, Filter, X } from 'lucide-react';
import { useIntl } from '@/providers/IntlProvider';

interface SearchAndFilterSectionProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  showFilters: boolean;
  setShowFilters: (value: boolean) => void;
  selectedGenre: string;
  setSelectedGenre: (value: string) => void;
  selectedDifficulty: string;
  setSelectedDifficulty: (value: string) => void;
  selectedSeason: string;
  setSelectedSeason: (value: string) => void;
  genres: string[];
  seasons: string[];
  clearFilters: () => void;
  hasActiveFilters: boolean;
  filteredSongsCount: number;
}

export function SearchAndFilterSection({
  searchTerm,
  setSearchTerm,
  showFilters,
  setShowFilters,
  selectedGenre,
  setSelectedGenre,
  selectedDifficulty,
  setSelectedDifficulty,
  selectedSeason,
  setSelectedSeason,
  genres,
  seasons,
  clearFilters,
  hasActiveFilters,
  filteredSongsCount,
}: SearchAndFilterSectionProps) {
  const { t } = useIntl();

  return (
    <div className='flex flex-col gap-3 sm:gap-4'>
      <div className='relative'>
        <Search className='absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4 sm:w-5 sm:h-5' />
        <input
          type='text'
          placeholder={t('search', 'songs.tabs.library')}
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className='w-full pl-10 sm:pl-12 pr-12 sm:pr-16 py-2.5 sm:py-3 bg-slate-800/60 backdrop-blur-xl border border-slate-600/50 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-400/20 transition-all duration-200 text-sm'
        />
        <Button
          variant='ghost'
          size='sm'
          onClick={() => setShowFilters(!showFilters)}
          className='absolute right-1.5 sm:right-2 top-1/2 transform -translate-y-1/2 h-7 w-7 sm:h-8 sm:w-8 p-0 hover:bg-slate-700/50 rounded-lg transition-colors duration-200'
        >
          <Filter className='w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400' />
        </Button>
      </div>

      {showFilters && (
        <div className='bg-slate-800/40 backdrop-blur-xl rounded-xl p-3 sm:p-4 border border-slate-600/30'>
          <div className='flex flex-col gap-2.5 sm:gap-3'>
            <select
              value={selectedGenre}
              onChange={e => setSelectedGenre(e.target.value)}
              className='w-full px-2.5 sm:px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:border-indigo-400/60 transition-all duration-200 text-sm'
            >
              {genres.map(genre => (
                <option
                  key={genre}
                  value={genre}
                  className='bg-slate-800'
                >
                  {genre === 'all'
                    ? t('filters.allGenres', 'songs.tabs.library')
                    : genre}
                </option>
              ))}
            </select>
            <select
              value={selectedSeason}
              onChange={e => setSelectedSeason(e.target.value)}
              className='w-full px-2.5 sm:px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:border-indigo-400/60 transition-all duration-200 text-sm'
            >
              {seasons.map(season => (
                <option
                  key={season}
                  value={season}
                  className='bg-slate-800'
                >
                  {season === 'all'
                    ? t('filters.allSeasons', 'songs.tabs.library')
                    : season}
                </option>
              ))}
            </select>
            <select
              value={selectedDifficulty}
              onChange={e => setSelectedDifficulty(e.target.value)}
              className='w-full px-2.5 sm:px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:border-indigo-400/60 transition-all duration-200 text-sm'
            >
              <option value='all' className='bg-slate-800'>
                {t('filters.allDifficulties', 'songs.tabs.library')}
              </option>
              <option value='easy' className='bg-slate-800'>
                {t('difficulty.easy', 'songs.tabs.library')}
              </option>
              <option value='normal' className='bg-slate-800'>
                {t('difficulty.normal', 'songs.tabs.library')}
              </option>
              <option value='hard' className='bg-slate-800'>
                {t('difficulty.hard', 'songs.tabs.library')}
              </option>
              <option value='expert' className='bg-slate-800'>
                {t('difficulty.expert', 'songs.tabs.library')}
              </option>
              <option value='master' className='bg-slate-800'>
                {t('difficulty.master', 'songs.tabs.library')}
              </option>
            </select>
            {hasActiveFilters && (
              <Button
                variant='outline'
                size='sm'
                onClick={clearFilters}
                className='px-2.5 sm:px-3 py-2 border-slate-600/50 hover:bg-slate-700/50 text-slate-300 hover:text-white text-sm transition-colors duration-200'
              >
                <X className='w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2' />
                {t('filters.clear', 'songs.tabs.library')}
              </Button>
            )}
          </div>
        </div>
      )}

      <div className='flex items-center justify-between'>
        <div className='text-slate-400 text-xs sm:text-sm'>
          <span className='font-medium text-white'>
            {filteredSongsCount}
          </span>{' '}
          {filteredSongsCount === 1
            ? t('stats.music', 'songs.tabs.library')
            : t('stats.musicPlural', 'songs.tabs.library')}{' '}
          {filteredSongsCount === 1
            ? t('stats.found', 'songs.tabs.library')
            : t('stats.foundPlural', 'songs.tabs.library')}
        </div>
        {hasActiveFilters && (
          <div className='flex items-center gap-1.5 sm:gap-2'>
            <div className='w-1.5 h-1.5 sm:w-2 sm:h-2 bg-indigo-400 rounded-full animate-pulse' />
            <span className='text-xs text-indigo-300'>
              {t('filters.activeFilters', 'songs.tabs.library')}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
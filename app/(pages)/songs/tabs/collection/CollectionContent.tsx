'use client';

import { Button } from '@/components/ui/button';
import { SearchFilter } from '@/components/ui/search-filter';
import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import { Globe, Loader2, Lock } from 'lucide-react';
import { MusicCard } from '../shared/MusicCard';
import { TabFilterHeader } from '../shared/TabFilterHeader';
import { TabLayout } from '../shared/TabLayout';
import { TabLoadingGrid } from '../shared/TabLoadingGrid';
import { containerVariants } from '../shared/tab-motion-variants';

interface SavedMusic {
  songId: string;
  title: string;
  artist: string;
  genre: string;
  difficulty: number;
  imageUrl: string;
  musicUrl: string;
  jsonUrl: string;
  isPublic: boolean;
  status: 'draft' | 'published';
  version: number;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
  rarity: string;
  pointPrice: number;
  // Game statistics
  precision: number;
  bestScore: number;
  rank: string;
}

interface CollectionContentProps {
  musics: SavedMusic[];
  total: number;
  totalPages: number;
  currentPage: number;
  isLoading: boolean;
  isLoadingMore: boolean;
  searchQuery: string;
  genreFilter: string;
  statusFilter: string;
  genresFromApi: string[];
  shouldReduceMotion: boolean;
  loadMoreSentinelRef: React.RefObject<HTMLDivElement | null>;
  onSearchChange: (value: string) => void;
  onGenreChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onClearFilters: () => void;
  onMusicClick: (music: SavedMusic) => void;
  onMusicHover: (music: SavedMusic | null) => void;
  onLoadMore: () => void;
}

const POINT_VALUES = {
  common: 10,
  uncommon: 20,
  rare: 50,
  epic: 100,
  legendary: 200,
};

export function CollectionContent({
  musics,
  total,
  totalPages,
  currentPage,
  isLoading,
  isLoadingMore,
  searchQuery,
  genreFilter,
  statusFilter,
  genresFromApi,
  shouldReduceMotion,
  loadMoreSentinelRef,
  onSearchChange,
  onGenreChange,
  onStatusChange,
  onClearFilters,
  onMusicClick,
  onMusicHover,
  onLoadMore,
}: CollectionContentProps) {
  const { t } = useIntl();

  return (
    <TabLayout
      showBackground
      header={
        <div className='space-y-4'>
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0.1 : 0.4,
              ease: 'easeOut',
            }}
          >
            <TabFilterHeader
              title={t('tabs.collection.title', 'songs')}
              subtitle={t('tabs.collection.subtitle', 'songs')}
            />
          </motion.div>
          <SearchFilter
            searchTerm={searchQuery}
            setSearchTerm={onSearchChange}
            filters={[
              {
                name: t('tabs.library.filters.genre', 'songs'),
                value: genreFilter,
                options: [
                  {
                    value: 'all',
                    label: t('tabs.collection.allGenres', 'songs'),
                  },
                  ...genresFromApi.map(genre => ({
                    value: genre,
                    label: genre,
                  })),
                ],
                onChange: onGenreChange,
              },
              {
                name: t('tabs.collection.status', 'songs'),
                value: statusFilter,
                options: [
                  {
                    value: 'all',
                    label: t('tabs.collection.allStatus', 'songs'),
                  },
                  {
                    value: 'draft',
                    label: t('tabs.collection.draft', 'songs'),
                  },
                  {
                    value: 'published',
                    label: t('tabs.collection.published', 'songs'),
                  },
                ],
                onChange: onStatusChange,
              },
            ]}
            clearFilters={onClearFilters}
            hasActiveFilters={genreFilter !== 'all' || statusFilter !== 'all'}
            filteredCount={total}
          />
        </div>
      }
    >
      <motion.div
        variants={containerVariants(!!shouldReduceMotion)}
        initial='hidden'
        animate='show'
        className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 pb-10 pt-10'
      >
        {isLoading ? (
          <TabLoadingGrid count={6} shouldReduceMotion={!!shouldReduceMotion} />
        ) : (
          musics.map(music => (
            <MusicCard
              key={music.songId}
              imageUrl={music.imageUrl}
              title={music.title}
              artist={music.artist}
              onClick={() => onMusicClick(music)}
              onHoverStart={() => onMusicHover(music)}
              onHoverEnd={() => onMusicHover(null)}
              badgesLeft={
                music.isPublic ? (
                  <div className='bg-gradient-to-r from-green-500/40 to-emerald-500/40 backdrop-blur-sm border border-green-400/60 rounded-full w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center shadow-lg'>
                    <Globe className='w-3 h-3 sm:w-4 sm:h-4 text-green-200' />
                  </div>
                ) : (
                  <div className='bg-gradient-to-r from-yellow-500/40 to-orange-500/40 backdrop-blur-sm border border-yellow-400/60 rounded-full w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center shadow-lg'>
                    <Lock className='w-3 h-3 sm:w-4 sm:h-4 text-yellow-200' />
                  </div>
                )
              }
              badgesRight={
                <div className='text-xs px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full font-bold border backdrop-blur-sm bg-indigo-500/30 text-indigo-200 border-indigo-400/50'>
                  {music.difficulty}
                </div>
              }
              subtitle={
                <>
                  {music.genre ? (
                    <span className='text-slate-400'>{music.genre}</span>
                  ) : null}
                  <span className='font-semibold'>
                    {music.pointPrice > 0 ? (
                      <span className='text-yellow-300'>
                        {POINT_VALUES[
                          music.rarity as keyof typeof POINT_VALUES
                        ] || music.pointPrice}{' '}
                        points
                      </span>
                    ) : (
                      <span className='text-green-300'>FREE</span>
                    )}
                  </span>
                </>
              }
              precision={music.precision}
              bestScore={music.bestScore}
              rank={music.rank}
              imagePriority
            />
          ))
        )}
        <div ref={loadMoreSentinelRef} className='h-4 w-full' aria-hidden />
      </motion.div>
      {totalPages > 1 && (
        <div className='flex flex-col sm:flex-row items-center justify-center gap-3 py-3'>
          <span className='text-sm text-slate-400'>
            {t('collection.showing', 'songs')} {musics.length}{' '}
            {t('collection.of', 'songs')} {total}
          </span>
          {currentPage < totalPages && (
            <Button
              variant='outline'
              size='sm'
              onClick={onLoadMore}
              disabled={isLoadingMore}
              className='min-w-[140px]'
            >
              {isLoadingMore ? (
                <>
                  <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                  {t('collection.loading', 'songs')}
                </>
              ) : (
                t('collection.loadMore', 'songs')
              )}
            </Button>
          )}
        </div>
      )}
    </TabLayout>
  );
}

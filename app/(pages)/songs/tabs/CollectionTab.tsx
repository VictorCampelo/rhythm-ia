'use client';

import { LoginButton } from '@/components/auth/LoginButton';
import { Music as MusicType } from '@/lib/types/collections';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { useIntl } from '@/providers/IntlProvider';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Music } from 'lucide-react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CollectionContent } from './collection/CollectionContent';
import { CollectionMusicDetailsModal } from './collection/CollectionMusicDetailsModal';
import { PublishModal } from './collection/CollectionPublishModal';
import { TabEmptyState } from './shared/TabEmptyState';

// Helper to convert R2 URLs to proxy URLs for CORS
const getProxyUrl = (url: string): string => {
  if (url && url.includes('data.rhyffy.com')) {
    return `/api/r2-proxy?url=${encodeURIComponent(url)}&format=audio`;
  }
  return url;
};

export interface SavedMusic {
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

interface CollectionTabProps {
  onStartPreloaded: (music: MusicType, difficulty: Difficulty) => void;
}

const ITEMS_PER_PAGE = 12;

export function CollectionTab({ onStartPreloaded }: CollectionTabProps) {
  const { data: session } = useSession();
  const { t } = useIntl();
  const [musics, setMusics] = useState<SavedMusic[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [genresFromApi, setGenresFromApi] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const loadMoreSentinelRef = useRef<HTMLDivElement>(null);
  const [playingMusicId, setPlayingMusicId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedMusic, setSelectedMusic] = useState<SavedMusic | null>(null);
  const [isPublicationFormOpen, setIsPublicationFormOpen] = useState(false);
  const [selectedMusicForPublication, setSelectedMusicForPublication] =
    useState<SavedMusic | null>(null);
  const [isRemoving, setIsRemoving] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedDialogDifficulty, setSelectedDialogDifficulty] =
    useState<Difficulty>('medium');
  const [hoveredMusic, setHoveredMusic] = useState<SavedMusic | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearchQuery(searchQuery), 400);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const shouldReduceMotion = useReducedMotion();

  const fetchCollection = useCallback(
    async (overridePage?: number, append = false) => {
      if (append) setIsLoadingMore(true);
      else setIsLoading(true);
      try {
        const page = overridePage ?? currentPage;
        const params = new URLSearchParams();
        params.set('page', String(page));
        params.set('limit', String(ITEMS_PER_PAGE));
        if (debouncedSearchQuery) params.set('search', debouncedSearchQuery);
        if (genreFilter !== 'all') params.set('genre', genreFilter);
        if (statusFilter !== 'all') params.set('status', statusFilter);

        const response = await fetch(
          `/api/users/me/collection?${params.toString()}`,
          { credentials: 'include' }
        );

        if (response.status === 401) return;
        if (response.status === 403) return;

        const data = await response.json();

        if (data.success) {
          const newMusics = data.data?.musics || [];
          if (append) {
            setMusics(prev => [...prev, ...newMusics]);
            setCurrentPage(p => p + 1);
          } else {
            setMusics(newMusics);
            setTotal(data.data?.total ?? 0);
            setTotalPages(data.data?.totalPages ?? 0);
            setGenresFromApi(data.data?.genres || []);
          }
        }
      } catch (error) {
        console.error('Failed to fetch collection:', error);
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [currentPage, debouncedSearchQuery, genreFilter, statusFilter]
  );

  const loadMore = useCallback(() => {
    if (currentPage >= totalPages || isLoading || isLoadingMore) return;
    fetchCollection(currentPage + 1, true);
  }, [currentPage, totalPages, isLoading, isLoadingMore, fetchCollection]);

  useEffect(() => {
    const sentinel = loadMoreSentinelRef.current;
    if (!sentinel || currentPage >= totalPages || isLoading || isLoadingMore)
      return;
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) loadMore();
      },
      { rootMargin: '200px', threshold: 0.1 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [currentPage, totalPages, isLoading, isLoadingMore, loadMore]);

  useEffect(() => {
    if (session?.user) {
      fetchCollection(1);
    }
  }, [
    session,
    debouncedSearchQuery,
    genreFilter,
    statusFilter,
    fetchCollection,
  ]);

  if (!session?.user) {
    return (
      <div className='flex flex-col items-center justify-center h-full'>
        <p className='text-lg text-white mb-4'>
          {t('collection.loginRequired', 'songs')}
        </p>
        <LoginButton />
      </div>
    );
  }

  const toggleAudioPreview = (music: SavedMusic) => {
    if (playingMusicId === music.songId) {
      audioRef.current?.pause();
      setPlayingMusicId(null);
    } else if (audioRef.current) {
      // Use proxy for R2 URLs to avoid CORS issues
      audioRef.current.src = getProxyUrl(music.musicUrl);
      audioRef.current.play();
      setPlayingMusicId(music.songId);
    }
  };

  const handleMusicClick = (music: SavedMusic) => {
    setSelectedMusic(music);
    setIsDialogOpen(true);
    setSelectedDialogDifficulty('medium');
  };

  const handleRequestPublication = (music: SavedMusic) => {
    setSelectedMusicForPublication(music);
    setIsPublicationFormOpen(true);
  };

  const handleRemoveFromCollection = async (musicId: string) => {
    setIsRemoving(musicId);
    try {
      const response = await fetch(
        '/api/community-gallery/remove-from-collection',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ musicId }),
        }
      );

      if (!response.ok) {
        return await response.json();
      }

      const wasLastOnPage = musics.length === 1;
      const pageToFetch = wasLastOnPage
        ? Math.max(1, currentPage - 1)
        : currentPage;
      if (wasLastOnPage) setCurrentPage(pageToFetch);
      await fetchCollection(pageToFetch);
    } catch (err) {
      console.error('Remove from collection error:', err);
    } finally {
      setIsRemoving(null);
    }
  };

  const handlePublicationSuccess = () => {
    // Optionally refresh the collection or show a success message
    setIsPublicationFormOpen(false);
    setSelectedMusicForPublication(null);
  };

  if (total === 0 && !isLoading) {
    return (
      <div className='relative h-full flex flex-col'>
        <div className='absolute inset-0 bg-slate-900/85 -z-20' />
        <div className='relative z-10 flex flex-col h-full'>
          <TabEmptyState
            icon={Music}
            title={t('tabs.collection.empty', 'songs')}
            description={t('tabs.collection.emptyDescription', 'songs')}
            action={{
              label: t('tabs.collection.createFirst', 'songs'),
              href: '/studio',
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className='relative h-full flex flex-col'>
      <CollectionContent
        musics={musics}
        total={total}
        totalPages={totalPages}
        currentPage={currentPage}
        isLoading={isLoading}
        isLoadingMore={isLoadingMore}
        searchQuery={searchQuery}
        genreFilter={genreFilter}
        statusFilter={statusFilter}
        genresFromApi={genresFromApi}
        shouldReduceMotion={!!shouldReduceMotion}
        loadMoreSentinelRef={loadMoreSentinelRef}
        onSearchChange={setSearchQuery}
        onGenreChange={(value: string) => {
          setGenreFilter(value);
          setCurrentPage(1);
        }}
        onStatusChange={(value: string) => {
          setStatusFilter(value);
          setCurrentPage(1);
        }}
        onClearFilters={() => {
          setGenreFilter('all');
          setStatusFilter('all');
          setCurrentPage(1);
        }}
        onMusicClick={(music: SavedMusic) => handleMusicClick(music as any)}
        onMusicHover={setHoveredMusic}
        onLoadMore={loadMore}
      />

      <audio ref={audioRef} className='hidden' />

      <AnimatePresence>
        {hoveredMusic && hoveredMusic.imageUrl && (
          <motion.div
            key={hoveredMusic.songId}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className='pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-2xl'
          >
            <Image
              src={hoveredMusic.imageUrl}
              alt={hoveredMusic.title}
              fill
              className='object-cover scale-110 blur-lg opacity-60'
            />
            <div className='absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/75 to-slate-900/50' />
          </motion.div>
        )}
      </AnimatePresence>

      <CollectionMusicDetailsModal
        onStartPreloaded={onStartPreloaded}
        t={t}
        playingMusicId={playingMusicId}
        isDialogOpen={isDialogOpen}
        setIsDialogOpen={setIsDialogOpen}
        selectedMusic={selectedMusic!}
        isRemoving={isRemoving}
        selectedDialogDifficulty={selectedDialogDifficulty}
        setSelectedDialogDifficulty={setSelectedDialogDifficulty}
        toggleAudioPreview={toggleAudioPreview}
        handleRequestPublication={handleRequestPublication}
        handleRemoveFromCollection={handleRemoveFromCollection}
      ></CollectionMusicDetailsModal>

      <PublishModal
        isPublicationFormOpen={isPublicationFormOpen}
        setIsPublicationFormOpen={setIsPublicationFormOpen}
        selectedMusicForPublication={selectedMusicForPublication}
        setSelectedMusicForPublication={setSelectedMusicForPublication}
        handlePublicationSuccess={handlePublicationSuccess}
      ></PublishModal>
    </div>
  );
}

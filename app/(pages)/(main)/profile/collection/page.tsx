'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useIntl } from '@/providers/IntlProvider';
import {
  Edit,
  Globe,
  Loader2,
  Lock,
  Music,
  Pause,
  Play,
  Trash2,
  Volume2,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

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
}

export default function MyCollectionPage() {
  const { t } = useIntl();
  const router = useRouter();
  const [musics, setMusics] = useState<SavedMusic[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [visibilityFilter, setVisibilityFilter] = useState<string>('all');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [musicToDelete, setMusicToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [searchTag, setSearchTag] = useState('');
  const [playingMusicId, setPlayingMusicId] = useState<string | null>(null);
  const [selectedDifficulties, setSelectedDifficulties] = useState<
    Record<string, 'easy' | 'medium' | 'hard'>
  >({});
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const itemsPerPage = 12;

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCollection();
    }, 300);
    return () => clearTimeout(timer);
  }, [statusFilter, visibilityFilter, currentPage, searchTag]);

  const fetchCollection = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (visibilityFilter !== 'all')
        params.append('isPublic', visibilityFilter);
      if (searchTag) params.append('tag', searchTag);
      params.append('page', currentPage.toString());
      params.append('limit', itemsPerPage.toString());

      const response = await fetch(`/api/user/collection?${params.toString()}`);
      const data = await response.json();

      if (response.ok && data.success) {
        setMusics(data.data.musics);
        setTotalItems(data.data.total);
        setTotalPages(Math.ceil(data.data.total / itemsPerPage));
      }
    } catch (error) {
      console.error('Failed to fetch collection:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!musicToDelete) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/studio/delete/${musicToDelete}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setMusics(prev => prev.filter(m => m.songId !== musicToDelete));
        setDeleteDialogOpen(false);
        setMusicToDelete(null);
      }
    } catch (error) {
      console.error('Failed to delete music:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleAudioPreview = (music: SavedMusic) => {
    if (playingMusicId === music.songId) {
      audioRef.current?.pause();
      setPlayingMusicId(null);
    } else {
      if (audioRef.current) {
        audioRef.current.src = music.musicUrl;
        audioRef.current.play();
        setPlayingMusicId(music.songId);
      }
    }
  };

  const handlePlay = (music: SavedMusic) => {
    const difficulty = selectedDifficulties[music.songId] || 'medium';
    const params = new URLSearchParams({
      songId: music.songId,
      title: music.title,
      artist: music.artist,
      musicUrl: music.musicUrl,
      imageUrl: music.imageUrl,
      jsonUrl: music.jsonUrl,
      difficulty,
    });
    router.push(`/game?${params.toString()}`);
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className='flex items-center justify-center py-12'>
          <Loader2 className='w-8 h-8 animate-spin text-muted-foreground' />
        </div>
      );
    }

    if (musics.length === 0) {
      return (
        <Card>
          <CardContent className='flex flex-col items-center justify-center py-12'>
            <Music className='w-16 h-16 text-muted-foreground mb-4' />
            <h3 className='text-lg font-semibold mb-2'>
              {t('collection.empty', 'profile')}
            </h3>
            <p className='text-muted-foreground text-center mb-4'>
              {t('collection.emptyDescription', 'profile')}
            </p>
            <Link href='/studio'>
              <Button>
                <Music className='w-4 h-4 mr-2' />
                {t('collection.createFirst', 'profile')}
              </Button>
            </Link>
          </CardContent>
        </Card>
      );
    }

    return (
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
        {musics.map(music => (
          <Card key={music.songId} className='overflow-hidden'>
            <div className='relative h-48 w-full'>
              <Image
                src={music.imageUrl}
                alt={music.title}
                fill
                className='object-cover'
              />
              <div className='absolute top-2 right-2 flex gap-2'>
                {music.isPublic ? (
                  <Badge className='bg-green-500/80'>
                    <Globe className='w-3 h-3 mr-1' />
                    {t('collection.public', 'profile')}
                  </Badge>
                ) : (
                  <Badge variant='secondary'>
                    <Lock className='w-3 h-3 mr-1' />
                    {t('collection.private', 'profile')}
                  </Badge>
                )}
                <Badge variant='outline'>v{music.version}</Badge>
              </div>
            </div>
            <CardHeader>
              <CardTitle className='line-clamp-1'>{music.title}</CardTitle>
              <CardDescription className='line-clamp-1'>
                {music.artist} • {music.genre}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='flex flex-wrap gap-1 mb-4'>
                {music.tags?.map((tag, index) => (
                  <Badge
                    key={index + tag}
                    variant='secondary'
                    className='text-xs'
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
              <div className='space-y-2'>
                <div className='flex items-center gap-2'>
                  <span className='text-sm text-muted-foreground min-w-[70px]'>
                    {t('songs.difficulty', 'songs')}:
                  </span>
                  <Select
                    value={selectedDifficulties[music.songId] || 'medium'}
                    onValueChange={(value: 'easy' | 'medium' | 'hard') => {
                      setSelectedDifficulties(prev => ({
                        ...prev,
                        [music.songId]: value,
                      }));
                    }}
                  >
                    <SelectTrigger className='h-8 text-sm'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='easy'>
                        {t('songs.easy', 'songs')}
                      </SelectItem>
                      <SelectItem value='medium'>
                        {t('songs.medium', 'songs')}
                      </SelectItem>
                      <SelectItem value='hard'>
                        {t('songs.hard', 'songs')}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className='flex gap-2'>
                  <Button
                    size='sm'
                    variant='outline'
                    onClick={() => toggleAudioPreview(music)}
                    title='Preview audio'
                  >
                    {playingMusicId === music.songId ? (
                      <Pause className='w-4 h-4' />
                    ) : (
                      <Volume2 className='w-4 h-4' />
                    )}
                  </Button>
                  <Button
                    size='sm'
                    className='flex-1'
                    onClick={() => handlePlay(music)}
                  >
                    <Play className='w-4 h-4 mr-1' />
                    {t('collection.play', 'profile')}
                  </Button>
                  <Link
                    href={`/studio?edit=${music.songId}`}
                    className='flex-1'
                  >
                    <Button size='sm' variant='outline' className='w-full'>
                      <Edit className='w-4 h-4 mr-1' />
                      {t('collection.edit', 'profile')}
                    </Button>
                  </Link>
                  <Button
                    size='sm'
                    variant='destructive'
                    onClick={() => {
                      setMusicToDelete(music.songId);
                      setDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className='w-4 h-4' />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  return (
    <div className='container mx-auto p-6 space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold'>
            {t('collection.title', 'profile')}
          </h1>
          <p className='text-muted-foreground'>
            {t('collection.description', 'profile')}
          </p>
        </div>
        <Link href='/studio'>
          <Button>
            <Music className='w-4 h-4 mr-2' />
            {t('collection.createNew', 'profile')}
          </Button>
        </Link>
      </div>

      <div className='flex gap-4 flex-wrap'>
        <Input
          placeholder={t('collection.searchByTag', 'profile')}
          value={searchTag}
          onChange={e => setSearchTag(e.target.value)}
          className='w-[200px]'
        />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className='w-[180px]'>
            <SelectValue
              placeholder={t('collection.filterStatus', 'profile')}
            />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>
              {t('collection.allStatus', 'profile')}
            </SelectItem>
            <SelectItem value='draft'>
              {t('collection.draft', 'profile')}
            </SelectItem>
            <SelectItem value='published'>
              {t('collection.published', 'profile')}
            </SelectItem>
          </SelectContent>
        </Select>

        <Select value={visibilityFilter} onValueChange={setVisibilityFilter}>
          <SelectTrigger className='w-[180px]'>
            <SelectValue
              placeholder={t('collection.filterVisibility', 'profile')}
            />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>
              {t('collection.allVisibility', 'profile')}
            </SelectItem>
            <SelectItem value='true'>
              {t('collection.public', 'profile')}
            </SelectItem>
            <SelectItem value='false'>
              {t('collection.private', 'profile')}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {renderContent()}

      <audio ref={audioRef} className='hidden' />

      {totalPages > 1 && (
        <div className='flex items-center justify-center gap-2 mt-6'>
          <Button
            variant='outline'
            size='sm'
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1 || isLoading}
          >
            Previous
          </Button>
          <div className='flex items-center gap-1'>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <Button
                key={page}
                variant={currentPage === page ? 'default' : 'outline'}
                size='sm'
                onClick={() => setCurrentPage(page)}
                disabled={isLoading}
                className='w-10'
              >
                {page}
              </Button>
            ))}
          </div>
          <Button
            variant='outline'
            size='sm'
            onClick={() =>
              setCurrentPage(prev => Math.min(totalPages, prev + 1))
            }
            disabled={currentPage === totalPages || isLoading}
          >
            Next
          </Button>
        </div>
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('collection.deleteTitle', 'profile')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('collection.deleteDescription', 'profile')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>
              {t('collection.cancel', 'profile')}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className='bg-destructive text-destructive-foreground hover:bg-destructive/90'
            >
              {isDeleting ? (
                <>
                  <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                  {t('collection.deleting', 'profile')}
                </>
              ) : (
                t('collection.delete', 'profile')
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

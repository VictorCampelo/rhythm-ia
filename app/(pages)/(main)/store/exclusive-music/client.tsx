'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useSession } from 'next-auth/react';
import { useEffect, useState, useCallback } from 'react';
import {
  Music,
  Play,
  Crown,
  Clock,
  Star,
  Lock,
  Coins,
  ArrowLeft,
} from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';
import { useIntl } from '@/providers/IntlProvider';

interface ExclusiveMusic {
  id: string;
  title: string;
  artist: string;
  duration: number;
  difficulty: 'easy' | 'medium' | 'hard';
  bpm: number;
  genre: string;
  isExclusive: boolean;
  requiredFeature: string;
  previewUrl?: string;
  coverArt?: string;
  price?: number;
}

interface UserAccess {
  hasExclusiveAccess: boolean;
  premiumFeatures: string[];
}

export function ExclusiveMusicClient() {
  const { t } = useIntl();
  const { data: session } = useSession();
  const [exclusiveMusic, setExclusiveMusic] = useState<ExclusiveMusic[]>([]);
  const [userAccess, setUserAccess] = useState<UserAccess>({
    hasExclusiveAccess: false,
    premiumFeatures: [],
  });
  const [loading, setLoading] = useState(true);
  const [playingPreview, setPlayingPreview] = useState<string | null>(null);

  const fetchExclusiveMusic = useCallback(async () => {
    try {
      const response = await fetch('/api/store/exclusive-music');
      if (response.ok) {
        const data = await response.json();
        setExclusiveMusic(data);
      }
    } catch (error) {
      console.error('Error fetching exclusive music:', error);
      toast.error(t('exclusiveMusic.failedToLoad', 'exclusiveMusic'));
    }
  }, [t]);

  const fetchUserAccess = useCallback(async () => {
    try {
      const response = await fetch('/api/user-points');
      if (response.ok) {
        const data = await response.json();
        setUserAccess({
          hasExclusiveAccess: data.premiumFeatures.includes('exclusive_music'),
          premiumFeatures: data.premiumFeatures,
        });
      }
    } catch (error) {
      console.error('Error fetching user access:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (session?.user?.email) {
      fetchExclusiveMusic();
      fetchUserAccess();
    }
  }, [session, fetchExclusiveMusic, fetchUserAccess]);

  const playPreview = (musicId: string, previewUrl?: string) => {
    if (!previewUrl) {
      toast.error(t('exclusiveMusic.previewNotAvailable', 'exclusiveMusic'));
      return;
    }

    setPlayingPreview(musicId);
    setTimeout(() => setPlayingPreview(null), 30000);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'medium':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'hard':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!session?.user) {
    return (
      <div className='container mx-auto px-4 py-8 max-w-4xl'>
        <div className='text-center'>
          <h1 className='text-3xl font-bold mb-4'>
            {t('exclusiveMusic.title', 'exclusiveMusic')}
          </h1>
          <p className='text-muted-foreground'>
            {t('exclusiveMusic.loginRequired', 'exclusiveMusic')}
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className='container mx-auto px-4 py-8 max-w-6xl'>
        <div className='text-center'>
          <p>{t('exclusiveMusic.loading', 'exclusiveMusic')}</p>
        </div>
      </div>
    );
  }

  if (!userAccess.hasExclusiveAccess) {
    return (
      <div className='container mx-auto px-4 py-8 max-w-4xl'>
        <div className='mb-6'>
          <Link href='/store'>
            <Button variant='outline' size='sm'>
              <ArrowLeft className='w-4 h-4 mr-2' />
              {t('exclusiveMusic.backToStore', 'exclusiveMusic')}
            </Button>
          </Link>
        </div>

        <Card className='text-center'>
          <CardContent className='p-8'>
            <Lock className='w-16 h-16 mx-auto mb-4 text-muted-foreground' />
            <h2 className='text-2xl font-bold mb-4'>
              {t('exclusiveMusic.accessRequired', 'exclusiveMusic')}
            </h2>
            <p className='text-muted-foreground mb-6'>
              {t('exclusiveMusic.accessRequiredDesc', 'exclusiveMusic')}
            </p>
            <Link href='/store'>
              <Button className='bg-gradient-to-r from-purple-500 to-pink-500'>
                <Coins className='w-4 h-4 mr-2' />
                {t('exclusiveMusic.purchaseAccess', 'exclusiveMusic')}
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 py-8 max-w-6xl'>
      <div className='mb-8'>
        <div className='flex items-center justify-between mb-4'>
          <div>
            <Link href='/store'>
              <Button variant='outline' size='sm' className='mb-4'>
                <ArrowLeft className='w-4 h-4 mr-2' />
                {t('exclusiveMusic.backToStore', 'exclusiveMusic')}
              </Button>
            </Link>
            <h1 className='text-3xl font-bold'>
              {t('exclusiveMusic.exclusiveMusicLibrary', 'exclusiveMusic')}
            </h1>
            <p className='text-muted-foreground'>
              {t('exclusiveMusic.premiumTracksDesc', 'exclusiveMusic')}
            </p>
          </div>
          <Badge className='bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-400 border-purple-500/30'>
            <Crown className='w-4 h-4 mr-1' />
            {t('exclusiveMusic.premiumAccess', 'exclusiveMusic')}
          </Badge>
        </div>
      </div>

      {exclusiveMusic.length === 0 ? (
        <Card>
          <CardContent className='p-8 text-center'>
            <Music className='w-16 h-16 mx-auto mb-4 text-muted-foreground' />
            <h3 className='text-xl font-bold mb-2'>
              {t('exclusiveMusic.noMusicAvailable', 'exclusiveMusic')}
            </h3>
            <p className='text-muted-foreground'>
              {t('exclusiveMusic.noMusicDesc', 'exclusiveMusic')}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {exclusiveMusic.map(music => (
            <Card key={music.id} className='overflow-hidden'>
              <CardHeader className='pb-3'>
                <div className='flex items-start justify-between'>
                  <div className='flex-1'>
                    <CardTitle className='text-lg mb-1'>
                      {music.title}
                    </CardTitle>
                    <p className='text-sm text-muted-foreground'>
                      {music.artist}
                    </p>
                  </div>
                  <Badge className={getDifficultyColor(music.difficulty)}>
                    {music.difficulty}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className='pt-0'>
                <div className='aspect-square bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg mb-4 flex items-center justify-center'>
                  <Music className='w-12 h-12 text-purple-400' />
                </div>

                <div className='space-y-2 mb-4'>
                  <div className='flex items-center justify-between text-sm'>
                    <span className='text-muted-foreground'>
                      {t('exclusiveMusic.duration', 'exclusiveMusic')}
                    </span>
                    <div className='flex items-center'>
                      <Clock className='w-3 h-3 mr-1' />
                      {formatDuration(music.duration)}
                    </div>
                  </div>
                  <div className='flex items-center justify-between text-sm'>
                    <span className='text-muted-foreground'>BPM</span>
                    <span>{music.bpm}</span>
                  </div>
                  <div className='flex items-center justify-between text-sm'>
                    <span className='text-muted-foreground'>
                      {t('exclusiveMusic.genre', 'exclusiveMusic')}
                    </span>
                    <span>{music.genre}</span>
                  </div>
                </div>

                <div className='flex space-x-2'>
                  {music.previewUrl && (
                    <Button
                      size='sm'
                      variant='outline'
                      onClick={() => playPreview(music.id, music.previewUrl)}
                      disabled={playingPreview === music.id}
                      className='flex-1'
                    >
                      <Play className='w-4 h-4 mr-1' />
                      {playingPreview === music.id
                        ? t('exclusiveMusic.playing', 'exclusiveMusic')
                        : t('exclusiveMusic.preview', 'exclusiveMusic')}
                    </Button>
                  )}

                  <Link href={`/game/${music.id}`} className='flex-1'>
                    <Button
                      size='sm'
                      className='w-full bg-gradient-to-r from-purple-500 to-pink-500'
                    >
                      <Star className='w-4 h-4 mr-1' />
                      {t('exclusiveMusic.play', 'exclusiveMusic')}
                    </Button>
                  </Link>
                </div>

                {music.price && (
                  <div className='mt-3 pt-3 border-t'>
                    <div className='flex items-center justify-between'>
                      <span className='text-sm text-muted-foreground'>
                        {t(
                          'exclusiveMusic.individualPurchase',
                          'exclusiveMusic'
                        )}
                      </span>
                      <div className='flex items-center space-x-1'>
                        <Coins className='w-3 h-3 text-yellow-400' />
                        <span className='text-sm font-bold text-yellow-400'>
                          {music.price}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

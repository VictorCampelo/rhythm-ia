'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { MusicMastery } from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';
import { Music, Star, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';

interface MusicMasteryDisplayProps {
  songId: string;
  songName: string;
}

const masteryLevelColors = {
  1: 'bg-gray-500 text-white',
  2: 'bg-green-500 text-white',
  3: 'bg-blue-500 text-white',
  4: 'bg-purple-500 text-white',
  5: 'bg-yellow-500 text-black',
  6: 'bg-orange-500 text-white',
  7: 'bg-red-500 text-white',
  8: 'bg-pink-500 text-white',
  9: 'bg-indigo-500 text-white',
  10: 'bg-gradient-to-r from-yellow-400 to-orange-500 text-black',
};

export function MusicMasteryDisplay({
  songId,
  songName,
}: MusicMasteryDisplayProps) {
  const { t } = useIntl();
  const [userMastery, setUserMastery] = useState<MusicMastery | null>(null);
  const [topMastery, setTopMastery] = useState<MusicMastery[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchMusicMastery = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `/api/music-mastery/${encodeURIComponent(songId)}`
        );
        if (response.ok) {
          const data = await response.json();
          setUserMastery(data.userMastery);
          setTopMastery(data.topMastery);
        }
      } catch (error) {
        console.error('Error fetching music mastery:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMusicMastery();
  }, [songId]);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Music className='w-5 h-5 text-purple-500' />
            {t('musicMasteryDisplay.musicMastery', 'musicMasteryDisplay')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='space-y-3'>
            <div className='h-4 bg-muted/50 rounded animate-pulse'></div>
            <div className='h-3 bg-muted/50 rounded animate-pulse'></div>
            <div className='h-2 bg-muted/50 rounded animate-pulse'></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const masteryLevel = userMastery?.masteryLevel || 0;
  const nextLevelProgress = masteryLevel < 10 ? (masteryLevel / 10) * 100 : 100;

  return (
    <div className='space-y-4'>
      {userMastery && (
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Music className='w-5 h-5 text-purple-500' />
              {t('musicMasteryDisplay.yourMastery', 'musicMasteryDisplay')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='space-y-4'>
              <div className='flex items-center justify-between'>
                <div>
                  <h3 className='font-semibold truncate' title={songName}>
                    {songName}
                  </h3>
                  <p className='text-sm text-muted-foreground'>
                    {t('musicMasteryDisplay.level', 'musicMasteryDisplay')}{' '}
                    {masteryLevel} -{' '}
                    {t(
                      `musicMasteryDisplay.masteryLevels.${masteryLevel}`,
                      'musicMasteryDisplay'
                    )}
                  </p>
                </div>
                <Badge
                  className={
                    masteryLevelColors[
                      masteryLevel as keyof typeof masteryLevelColors
                    ]
                  }
                >
                  <Star className='w-3 h-3 mr-1' />
                  {masteryLevel}/10
                </Badge>
              </div>

              <div className='grid grid-cols-2 gap-4 text-sm'>
                <div>
                  <p className='text-muted-foreground'>
                    {t('musicMasteryDisplay.bestScore', 'musicMasteryDisplay')}
                  </p>
                  <p className='font-semibold'>
                    {userMastery.bestScore.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className='text-muted-foreground'>
                    {t(
                      'musicMasteryDisplay.bestAccuracy',
                      'musicMasteryDisplay'
                    )}
                  </p>
                  <p className='font-semibold'>
                    {userMastery.bestAccuracy.toFixed(1)}%
                  </p>
                </div>
                <div>
                  <p className='text-muted-foreground'>
                    {t('musicMasteryDisplay.bestCombo', 'musicMasteryDisplay')}
                  </p>
                  <p className='font-semibold'>{userMastery.bestCombo}</p>
                </div>
                <div>
                  <p className='text-muted-foreground'>
                    {t(
                      'musicMasteryDisplay.perfectPlays',
                      'musicMasteryDisplay'
                    )}
                  </p>
                  <p className='font-semibold'>{userMastery.perfectPlays}</p>
                </div>
              </div>

              <div className='space-y-2'>
                <div className='flex items-center justify-between text-sm'>
                  <span className='text-muted-foreground'>
                    {t(
                      'musicMasteryDisplay.nextLevelProgress',
                      'musicMasteryDisplay'
                    )}
                  </span>
                  <span className='font-medium'>
                    {nextLevelProgress.toFixed(1)}%
                  </span>
                </div>
                <Progress value={nextLevelProgress} className='h-2' />
              </div>

              <div className='text-xs text-muted-foreground'>
                {t('musicMasteryDisplay.totalPlays', 'musicMasteryDisplay')}:{' '}
                {userMastery.totalPlays} |{' '}
                {t('musicMasteryDisplay.lastPlayed', 'musicMasteryDisplay')}:{' '}
                {new Date(userMastery.lastPlayed).toLocaleDateString()}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {topMastery.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Trophy className='w-5 h-5 text-yellow-500' />
              {t('musicMasteryDisplay.topPlayers', 'musicMasteryDisplay')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='space-y-3'>
              {topMastery.slice(0, 5).map((mastery, index) => (
                <div
                  key={mastery._id?.toString() || index}
                  className='flex items-center justify-between p-2 bg-muted/30 rounded'
                >
                  <div className='flex items-center gap-3'>
                    <div className='w-6 h-6 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 flex items-center justify-center text-xs font-bold text-black'>
                      {index + 1}
                    </div>
                    <div>
                      <p
                        className='font-medium text-sm truncate'
                        title={mastery.songName}
                      >
                        {mastery.songName}
                      </p>
                      <p className='text-xs text-muted-foreground'>
                        {t('musicMasteryDisplay.level', 'musicMasteryDisplay')}{' '}
                        {mastery.masteryLevel} -{' '}
                        {t(
                          `musicMasteryDisplay.masteryLevels.${mastery.masteryLevel}`,
                          'musicMasteryDisplay'
                        )}
                      </p>
                    </div>
                  </div>
                  <div className='text-right'>
                    <p className='text-sm font-semibold'>
                      {mastery.bestScore.toLocaleString()}
                    </p>
                    <p className='text-xs text-muted-foreground'>
                      {mastery.bestAccuracy.toFixed(1)}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, Star, Crown } from 'lucide-react';
import { Music } from '@/lib/types/collections';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { useIntl } from '@/providers/IntlProvider';
import Image from 'next/image';

interface RecommendedMusicProps {
  recommendedMusic: Music[];
  getDifficultyLabel: (difficulty: number | string) => string;
  onStartPreloaded: (music: Music, difficulty: Difficulty) => void;
}

export function RecommendedMusic({
  recommendedMusic,
  getDifficultyLabel,
  onStartPreloaded,
}: RecommendedMusicProps) {
  const { t } = useIntl();

  const getPremiumBadge = (music: Music) => {
    if (!music.isPremium && !music.isExclusive) return null;

    if (music.isExclusive) {
      return (
        <div className='absolute top-1 left-1'>
          <div className='bg-gradient-to-r from-purple-500/40 to-pink-500/40 backdrop-blur-sm border border-purple-400/60 rounded-full w-6 h-6 flex items-center justify-center shadow-lg'>
            <Crown className='w-3 h-3 text-purple-200' />
          </div>
        </div>
      );
    }

    if (music.isPremium) {
      return (
        <div className='absolute top-1 left-1'>
          <div className='bg-gradient-to-r from-yellow-500/40 to-orange-500/40 backdrop-blur-sm border border-yellow-400/60 rounded-full w-6 h-6 flex items-center justify-center shadow-lg'>
            <Star className='w-3 h-3 text-yellow-200' />
          </div>
        </div>
      );
    }

    return null;
  };

  const filteredMusic = recommendedMusic.filter(
    music => !music.isPremium && !music.isExclusive
  );

  return (
    <div className='space-y-4'>
      <h3 className='text-lg font-bold text-white flex items-center gap-2'>
        <Star className='w-5 h-5 text-yellow-400' />
        {t('recommended.title', 'dailyChallenges')}
      </h3>

      <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
        {filteredMusic.map(music => (
          <Card
            key={String(music._id || music.songId)}
            className='bg-slate-800/50 border-slate-700 group hover:bg-slate-800/70 transition-all duration-300'
          >
            <CardContent className='p-4 space-y-3'>
              <div className='flex items-center gap-3'>
                <div className='relative'>
                  <Image
                    src={music.imageUrl}
                    alt={music.title}
                    width={48}
                    height={48}
                    className='w-12 h-12 rounded-lg object-cover'
                    onError={(
                      e: React.SyntheticEvent<HTMLImageElement>
                    ) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                  {getPremiumBadge(music)}
                </div>
                <div className='flex-1 min-w-0'>
                  <h4 className='font-medium text-white truncate'>
                    {music.title}
                  </h4>
                  <p className='text-sm text-slate-400 truncate'>
                    {music.artist}
                  </p>
                </div>
              </div>

              <div className='space-y-2'>
                <div className='text-xs text-slate-400'>
                  {t('difficulty.label', 'dailyChallenges')}:{' '}
                  <span className='text-white font-medium'>
                    {getDifficultyLabel(music.difficulty)}
                  </span>
                </div>
                <div className='grid grid-cols-3 gap-1'>
                  {(['easy', 'medium', 'hard'] as Difficulty[]).map(
                    diff => (
                      <Button
                        key={diff}
                        variant={'outline'}
                        size='sm'
                        onClick={() => {
                          // Logic to set selected difficulty would go here
                        }}
                        className={`
                          h-8 text-xs transition-all duration-200
                          bg-slate-800/50 border-slate-600/50 text-slate-300 hover:bg-slate-700/50
                        `}
                      >
                        {diff === 'easy'
                          ? t('difficulty.easy', 'dailyChallenges')
                          : diff === 'medium'
                            ? t('difficulty.medium', 'dailyChallenges')
                            : t('difficulty.hard', 'dailyChallenges')}
                      </Button>
                    )
                  )}
                </div>
              </div>

              <Button
                onClick={() =>
                  onStartPreloaded(
                    music,
                    'medium' // Default to medium difficulty
                  )
                }
                className='w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white transition-all duration-300 text-sm'
              >
                <Play className='mr-2 h-4 w-4' />
                {t('play.button', 'dailyChallenges')}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
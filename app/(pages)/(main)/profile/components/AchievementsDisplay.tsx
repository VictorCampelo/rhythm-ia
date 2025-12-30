'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useAchievements } from '@/hooks/use-achievements';
import { CheckCircle, Coins, Lock, Star, Trophy } from 'lucide-react';

const rarityColors = {
  common: 'bg-gray-500 text-white',
  rare: 'bg-blue-500 text-white',
  epic: 'bg-purple-500 text-white',
  legendary: 'bg-yellow-500 text-black',
};

const rarityIcons = {
  common: '⭐',
  rare: '🌟',
  epic: '💎',
  legendary: '👑',
};

export function AchievementsDisplay() {
  const {
    achievements,
    userAchievements,
    userPoints,
    loading,
    isAuthenticated,
  } = useAchievements();

  if (loading) {
    return (
      <div className='space-y-4'>
        <div className='h-8 bg-muted/50 rounded animate-pulse'></div>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
          {new Array(6).fill(null).map((_, i) => (
            <div
              key={i}
              className='h-32 bg-muted/50 rounded animate-pulse'
            ></div>
          ))}
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Card>
        <CardContent className='p-6 text-center'>
          <Lock className='w-12 h-12 mx-auto text-muted-foreground mb-4' />
          <p className='text-muted-foreground'>
            Faça login para ver suas conquistas
          </p>
        </CardContent>
      </Card>
    );
  }

  const unlockedAchievementIds = userAchievements.map(ua => ua.achievementId);
  const totalPoints = userPoints?.totalPoints || 0;
  const unlockedCount = userAchievements.length;
  const totalCount = achievements.length;
  const progress = totalCount > 0 ? (unlockedCount / totalCount) * 100 : 0;

  return (
    <div className='space-y-6'>
      <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium flex items-center gap-2'>
              <Trophy className='w-4 h-4 text-yellow-500' />
              Conquistas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>
              {unlockedCount}/{totalCount}
            </div>
            <Progress value={progress} className='mt-2' />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium flex items-center gap-2'>
              <Coins className='w-4 h-4 text-yellow-500' />
              Pontos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>
              {totalPoints.toLocaleString()}
            </div>
            <p className='text-xs text-muted-foreground mt-1'>
              Total acumulado
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium flex items-center gap-2'>
              <Star className='w-4 h-4 text-yellow-500' />
              Progresso
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{progress.toFixed(1)}%</div>
            <p className='text-xs text-muted-foreground mt-1'>Completado</p>
          </CardContent>
        </Card>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
        {Array.isArray(achievements) &&
          achievements.map(achievement => {
            const isUnlocked = unlockedAchievementIds.includes(achievement.id);
            const userAchievement = userAchievements.find(
              ua => ua.achievementId === achievement.id
            );

            return (
              <Card
                key={achievement.id}
                className={`relative overflow-hidden ${isUnlocked ? 'ring-2 ring-yellow-500/50' : ''}`}
              >
                {isUnlocked && (
                  <div className='absolute top-2 right-2'>
                    <CheckCircle className='w-5 h-5 text-green-500' />
                  </div>
                )}

                <CardHeader className='pb-3'>
                  <div className='flex items-center justify-between'>
                    <div className='text-2xl'>{achievement.icon}</div>
                    <Badge className={rarityColors[achievement.rarity]}>
                      {rarityIcons[achievement.rarity]} {achievement.rarity}
                    </Badge>
                  </div>
                  <CardTitle className='text-lg'>{achievement.name}</CardTitle>
                </CardHeader>

                <CardContent className='pt-0'>
                  <p className='text-sm text-muted-foreground mb-3'>
                    {achievement.description}
                  </p>

                  <div className='flex items-center justify-between text-sm'>
                    <span className='text-muted-foreground'>
                      {achievement.requirements.value}{' '}
                      {achievement.requirements.type.replace('_', ' ')}
                    </span>
                    <span className='font-medium text-yellow-500'>
                      +{achievement.pointsReward} pts
                    </span>
                  </div>

                  {isUnlocked && userAchievement && (
                    <div className='mt-3 pt-3 border-t'>
                      <p className='text-xs text-muted-foreground'>
                        Desbloqueado em{' '}
                        {new Date(
                          userAchievement.unlockedAt
                        ).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
      </div>
    </div>
  );
}

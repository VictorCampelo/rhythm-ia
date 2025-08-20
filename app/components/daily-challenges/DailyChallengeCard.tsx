'use client';

import { useDailyChallenges } from '@/hooks/useDailyChallenges';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Calendar, Trophy, Clock } from 'lucide-react';

const challengeIcons = {
  score: '🎯',
  accuracy: '📊',
  combo: '🔥',
  perfect_songs: '💎',
  play_time: '⏱️',
  rank_achievement: '⭐',
};

const challengeColors = {
  score: 'bg-blue-500 text-white',
  accuracy: 'bg-green-500 text-white',
  combo: 'bg-orange-500 text-white',
  perfect_songs: 'bg-purple-500 text-white',
  play_time: 'bg-yellow-500 text-black',
  rank_achievement: 'bg-pink-500 text-white',
};

export function DailyChallengeCard() {
  const { todayChallenge, userChallenge, loading, isAuthenticated } =
    useDailyChallenges();

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Calendar className='w-5 h-5 text-blue-500' />
            Desafio Diário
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

  if (!isAuthenticated) {
    return (
      <Card>
        <CardContent className='p-6 text-center'>
          <Calendar className='w-12 h-12 mx-auto text-muted-foreground mb-4' />
          <p className='text-muted-foreground'>
            Faça login para ver o desafio diário
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!todayChallenge) {
    return (
      <Card>
        <CardContent className='p-6 text-center'>
          <Clock className='w-12 h-12 mx-auto text-muted-foreground mb-4' />
          <p className='text-muted-foreground'>
            Nenhum desafio disponível hoje
          </p>
        </CardContent>
      </Card>
    );
  }

  const progress = userChallenge?.progress || 0;
  const target = todayChallenge.target;
  const progressPercentage = Math.min((progress / target) * 100, 100);
  const isCompleted = userChallenge?.isCompleted || false;

  return (
    <Card className={isCompleted ? 'ring-2 ring-green-500/50' : ''}>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <Calendar className='w-5 h-5 text-blue-500' />
          Desafio Diário
          {isCompleted && (
            <Badge className='bg-green-500 text-white'>
              <Trophy className='w-3 h-3 mr-1' />
              Concluído
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className='space-y-4'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-2'>
              <span className='text-2xl'>
                {challengeIcons[todayChallenge.type]}
              </span>
              <div>
                <h3 className='font-semibold'>{todayChallenge.title}</h3>
                <p className='text-sm text-muted-foreground'>
                  {todayChallenge.description}
                </p>
              </div>
            </div>
            <Badge className={challengeColors[todayChallenge.type]}>
              +{todayChallenge.pointsReward} pts
            </Badge>
          </div>

          <div className='space-y-2'>
            <div className='flex items-center justify-between text-sm'>
              <span className='text-muted-foreground'>Progresso</span>
              <span className='font-medium'>
                {progress.toLocaleString()} / {target.toLocaleString()}
              </span>
            </div>
            <Progress value={progressPercentage} className='h-2' />
          </div>

          {isCompleted && (
            <div className='p-3 bg-green-500/10 rounded-lg border border-green-500/20'>
              <div className='flex items-center gap-2 text-green-600'>
                <Trophy className='w-4 h-4' />
                <span className='text-sm font-medium'>
                  Desafio concluído! +{todayChallenge.pointsReward} pontos
                  ganhos
                </span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

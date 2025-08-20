'use client';

import { useEffect, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  GameResult,
  User,
  UserStats,
  UserAchievement,
  UserPoints,
} from '@/lib/types/collections';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { Trophy, Coins, Star } from 'lucide-react';

interface UserProfileClientProps {
  userId: string;
}

export function UserProfileClient({ userId }: UserProfileClientProps) {
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [bestScores, setBestScores] = useState<GameResult[]>([]);
  const [gameHistory, setGameHistory] = useState<GameResult[]>([]);
  const [userAchievements, setUserAchievements] = useState<UserAchievement[]>(
    []
  );
  const [userPoints, setUserPoints] = useState<UserPoints | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [userRes, statsRes, bestScoresRes, historyRes, achievementsRes] =
          await Promise.all([
            fetch(`/api/users/${userId}/info`),
            fetch(`/api/users/${userId}/stats`),
            fetch(`/api/users/${userId}/best-scores`),
            fetch(`/api/users/${userId}/history`),
            fetch(`/api/users/${userId}/achievements`),
          ]);

        if (userRes.ok) setUser(await userRes.json());
        if (statsRes.ok) setStats(await statsRes.json());
        if (bestScoresRes.ok)
          setBestScores((await bestScoresRes.json()).results);
        if (historyRes.ok) setGameHistory((await historyRes.json()).results);
        if (achievementsRes.ok) {
          const achievementsData = await achievementsRes.json();
          setUserAchievements(achievementsData.achievements || []);
          setUserPoints(achievementsData.points);
        }
      } catch (error) {
        console.error('Failed to fetch user profile data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userId]);

  if (loading) {
    return (
      <div className='container mx-auto p-4'>
        <Skeleton className='h-32 w-32 rounded-full mx-auto' />
        <Skeleton className='h-8 w-48 mx-auto mt-4' />
        <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mt-8'>
          <Skeleton className='h-24 w-full' />
          <Skeleton className='h-24 w-full' />
          <Skeleton className='h-24 w-full' />
        </div>
        <div className='mt-8'>
          <Skeleton className='h-8 w-32 mb-4' />
          <Skeleton className='h-48 w-full' />
        </div>
        <div className='mt-8'>
          <Skeleton className='h-8 w-32 mb-4' />
          <Skeleton className='h-48 w-full' />
        </div>
      </div>
    );
  }

  if (!user) {
    return <div className='text-center p-8'>User not found.</div>;
  }

  return (
    <div className='container mx-auto p-4'>
      <div className='flex flex-col items-center'>
        <Avatar className='w-32 h-32 text-6xl'>
          <AvatarImage src={user.image ?? undefined} />
          <AvatarFallback>{user.name?.[0]}</AvatarFallback>
        </Avatar>
        <h1 className='text-4xl font-bold mt-4'>{user.name}</h1>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mt-8'>
        <Card>
          <CardHeader>
            <CardTitle>Total Score</CardTitle>
          </CardHeader>
          <CardContent>
            <p className='text-3xl font-bold'>
              {stats?.totalScore.toLocaleString() ?? 0}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Games Played</CardTitle>
          </CardHeader>
          <CardContent>
            <p className='text-3xl font-bold'>{stats?.totalGamesPlayed ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Avg. Accuracy</CardTitle>
          </CardHeader>
          <CardContent>
            <p className='text-3xl font-bold'>
              {stats?.avgAccuracy.toFixed(2) ?? 0}%
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Time Played</CardTitle>
          </CardHeader>
          <CardContent>
            <p className='text-3xl font-bold'>
              {Math.floor((stats?.totalPlayTimeInSeconds ?? 0) / 3600)}h
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Trophy className='w-4 h-4 text-yellow-500' />
              Conquistas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className='text-3xl font-bold'>{userAchievements.length}</p>
            <p className='text-sm text-muted-foreground'>Desbloqueadas</p>
          </CardContent>
        </Card>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-2 gap-4 mt-8'>
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Coins className='w-4 h-4 text-yellow-500' />
              Pontos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className='text-3xl font-bold text-yellow-500'>
              {userPoints?.totalPoints.toLocaleString() ?? 0}
            </p>
            <p className='text-sm text-muted-foreground'>Total acumulado</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Star className='w-4 h-4 text-yellow-500' />
              Progresso
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className='text-3xl font-bold'>
              {userAchievements.length > 0
                ? Math.round((userAchievements.length / 13) * 100)
                : 0}
              %
            </p>
            <p className='text-sm text-muted-foreground'>
              Conquistas completadas
            </p>
          </CardContent>
        </Card>
      </div>

      <div className='mt-8'>
        <Tabs defaultValue='achievements' className='w-full'>
          <TabsList className='grid w-full grid-cols-3'>
            <TabsTrigger value='achievements'>Conquistas</TabsTrigger>
            <TabsTrigger value='best-scores'>Melhores Pontuações</TabsTrigger>
            <TabsTrigger value='recent-games'>Jogadas Recentes</TabsTrigger>
          </TabsList>

          <TabsContent value='achievements' className='mt-6'>
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <Trophy className='w-5 h-5 text-yellow-500' />
                  Conquistas Desbloqueadas
                </CardTitle>
              </CardHeader>
              <CardContent>
                {userAchievements.length > 0 ? (
                  <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                    {userAchievements.map(userAchievement => (
                      <Card
                        key={userAchievement.achievementId}
                        className='relative'
                      >
                        <CardContent className='p-4'>
                          <div className='flex items-center gap-3'>
                            <div className='text-2xl'>
                              {userAchievement.achievement?.icon || '🏆'}
                            </div>
                            <div>
                              <h3 className='font-semibold'>
                                {userAchievement.achievement?.name ||
                                  'Conquista'}
                              </h3>
                              <p className='text-sm text-muted-foreground'>
                                {userAchievement.achievement?.description ||
                                  'Descrição não disponível'}
                              </p>
                              <p className='text-xs text-muted-foreground mt-1'>
                                Desbloqueado em{' '}
                                {new Date(
                                  userAchievement.unlockedAt
                                ).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className='text-center p-8'>
                    <Trophy className='w-12 h-12 mx-auto text-muted-foreground mb-4' />
                    <p className='text-muted-foreground'>
                      Nenhuma conquista desbloqueada ainda
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='best-scores' className='mt-6'>
            <Card>
              <CardHeader>
                <CardTitle>Melhores Pontuações</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Música</TableHead>
                      <TableHead>Pontuação</TableHead>
                      <TableHead>Precisão</TableHead>
                      <TableHead>Data</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bestScores.map(result => (
                      <TableRow key={result.id}>
                        <TableCell>
                          <Link
                            href={`/songs/${result.songId}`}
                            className='hover:underline'
                          >
                            {result.songName}
                          </Link>
                        </TableCell>
                        <TableCell>{result.score.toLocaleString()}</TableCell>
                        <TableCell>{result.accuracy.toFixed(2)}%</TableCell>
                        <TableCell>
                          {formatDistanceToNow(new Date(result.playedAt))} atrás
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='recent-games' className='mt-6'>
            <Card>
              <CardHeader>
                <CardTitle>Jogadas Recentes</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Música</TableHead>
                      <TableHead>Pontuação</TableHead>
                      <TableHead>Precisão</TableHead>
                      <TableHead>Data</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {gameHistory.map(result => (
                      <TableRow key={result.id}>
                        <TableCell>
                          <Link
                            href={`/songs/${result.songId}`}
                            className='hover:underline'
                          >
                            {result.songName}
                          </Link>
                        </TableCell>
                        <TableCell>{result.score.toLocaleString()}</TableCell>
                        <TableCell>{result.accuracy.toFixed(2)}%</TableCell>
                        <TableCell>
                          {formatDistanceToNow(new Date(result.playedAt))} atrás
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

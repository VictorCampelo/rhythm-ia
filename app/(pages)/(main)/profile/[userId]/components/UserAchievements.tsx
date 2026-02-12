'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GameResult, UserAchievement } from '@/lib/types/collections';
import { formatDistanceToNow } from 'date-fns';
import { Play, Trophy } from 'lucide-react';
import Link from 'next/link';

interface UserAchievementsProps {
  t: (key: string, namespace?: string) => string;
  bestScores: GameResult[];
  gameHistory: GameResult[];
  userAchievements: UserAchievement[];
}
export function UserAchievements(props: UserAchievementsProps) {
  return (
    <div className='mt-6 sm:mt-8'>
      <Tabs defaultValue='achievements' className='w-full'>
        <TabsList className='grid w-full grid-cols-3 h-12 bg-slate-900/50 p-1'>
          <TabsTrigger
            value='achievements'
            className='text-sm font-bold uppercase tracking-wider'
          >
            {props.t('profile.achievements')}
          </TabsTrigger>
          <TabsTrigger
            value='best-scores'
            className='text-sm font-bold uppercase tracking-wider'
          >
            {props.t('profile.bestScores')}
          </TabsTrigger>
          <TabsTrigger
            value='recent-games'
            className='text-sm font-bold uppercase tracking-wider'
          >
            {props.t('profile.recentGames')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value='achievements' className='mt-4 sm:mt-6'>
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-3 text-xl'>
                <Trophy className='w-6 h-6 text-yellow-500' />
                {props.t('profile.unlockedAchievements')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {props.userAchievements.length > 0 ? (
                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                  {props.userAchievements.map(userAchievement => (
                    <Card
                      key={userAchievement.achievementId}
                      className='relative'
                    >
                      <CardContent className='p-4'>
                        <div className='flex items-center gap-3'>
                          <div className='text-4xl'>
                            {userAchievement.achievement?.icon || '🏆'}
                          </div>
                          <div className='space-y-1'>
                            <h3 className='text-base font-black text-slate-100'>
                              {userAchievement.achievement?.name ||
                                props.t('profile.achievement')}
                            </h3>
                            <p className='text-xs text-muted-foreground leading-relaxed'>
                              {userAchievement.achievement?.description ||
                                props.t('profile.descriptionNotAvailable')}
                            </p>
                            <p className='text-[10px] uppercase font-bold text-slate-500 mt-2 tracking-wider'>
                              {props.t('profile.unlockedOn')}{' '}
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
                    {props.t('profile.noAchievements')}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value='best-scores' className='mt-4 sm:mt-6'>
          <Card>
            <CardHeader>
              <CardTitle>{props.t('profile.bestScores')}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{props.t('profile.music')}</TableHead>
                    <TableHead>{props.t('profile.score')}</TableHead>
                    <TableHead>{props.t('profile.accuracy')}</TableHead>
                    <TableHead>{props.t('profile.date')}</TableHead>
                    <TableHead className='text-right'>
                      {props.t('profile.actions', 'profile')}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {props.bestScores.map(result => (
                    <TableRow key={result.id}>
                      <TableCell>
                        <Link
                          href={`/songs/${result.songId}`}
                          className='hover:underline block truncate max-w-[200px]'
                          title={result.songName}
                        >
                          {result.songName}
                        </Link>
                      </TableCell>
                      <TableCell>{result.score.toLocaleString()}</TableCell>
                      <TableCell>{result.accuracy.toFixed(2)}%</TableCell>
                      <TableCell>
                        {formatDistanceToNow(new Date(result.playedAt))}{' '}
                        {props.t('profile.ago')}
                      </TableCell>
                      <TableCell className='text-right'>
                        <Button
                          asChild
                          variant='ghost'
                          size='sm'
                          className='h-8 w-8 p-0 text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10'
                        >
                          <Link
                            href={`/results?resultId=${result.id}`}
                            title={props.t('results.watchReplay', 'results')}
                          >
                            <Play className='w-4 h-4 fill-current' />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value='recent-games' className='mt-4 sm:mt-6'>
          <Card>
            <CardHeader>
              <CardTitle>{props.t('profile.recentGames')}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{props.t('profile.music')}</TableHead>
                    <TableHead>{props.t('profile.score')}</TableHead>
                    <TableHead>{props.t('profile.accuracy')}</TableHead>
                    <TableHead>{props.t('profile.date')}</TableHead>
                    <TableHead className='text-right'>
                      {props.t('profile.actions', 'profile')}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {props.gameHistory.map(result => (
                    <TableRow key={result.id}>
                      <TableCell>
                        <Link
                          href={`/songs/${result.songId}`}
                          className='hover:underline block truncate max-w-[200px]'
                          title={result.songName}
                        >
                          {result.songName}
                        </Link>
                      </TableCell>
                      <TableCell>{result.score.toLocaleString()}</TableCell>
                      <TableCell>{result.accuracy.toFixed(2)}%</TableCell>
                      <TableCell>
                        {formatDistanceToNow(new Date(result.playedAt))}{' '}
                        {props.t('profile.ago')}
                      </TableCell>
                      <TableCell className='text-right'>
                        <Button
                          asChild
                          variant='ghost'
                          size='sm'
                          className='h-8 w-8 p-0 text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10'
                        >
                          <Link
                            href={`/results?resultId=${result.id}`}
                            title={props.t('results.watchReplay', 'results')}
                          >
                            <Play className='w-4 h-4 fill-current' />
                          </Link>
                        </Button>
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
  );
}

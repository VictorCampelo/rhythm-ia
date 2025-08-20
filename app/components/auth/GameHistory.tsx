'use client';

import React, { useCallback } from 'react';
import { useGameResults } from '@/hooks/useGameResults';
import { GameResult } from '@/lib/types/collections';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Skeleton } from '../ui/skeleton';
import { Monitor, Smartphone, ChevronDown, Clock, Zap } from 'lucide-react';

export function GameHistory() {
  const { fetchGameHistory, loading } = useGameResults();
  const [history, setHistory] = useState<GameResult[]>([]);
  const [type, setType] = useState<'history' | 'best'>('history');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 5;

  const loadHistory = useCallback(
    async (newPage: number) => {
      const data = await fetchGameHistory(type, newPage, limit);
      setHistory(data.results || []);
      setTotal(data.total || 0);
      setPage(newPage);
    },
    [type, limit, fetchGameHistory]
  );

  useEffect(() => {
    loadHistory(1);
  }, [type, loadHistory]);

  const totalPages = Math.ceil(total / limit);

  const getPlatformIcon = (result: GameResult) => {
    const platform = result.deviceInfo?.platform;
    const deviceType = result.deviceInfo?.deviceType;

    if (!platform) return <Monitor className='w-4 h-4 text-muted-foreground' />;
    if (
      platform === 'mobile' ||
      deviceType?.includes('Android') ||
      deviceType?.includes('iPhone')
    ) {
      return <Smartphone className='w-4 h-4 text-muted-foreground' />;
    }
    return <Monitor className='w-4 h-4 text-muted-foreground' />;
  };

  const formatDuration = (seconds: number) => {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Card>
      <CardHeader>
        <div className='flex justify-between items-center'>
          <CardTitle>Game History</CardTitle>
          <div className='flex gap-1'>
            <Button
              size='sm'
              variant={type === 'history' ? 'secondary' : 'ghost'}
              onClick={() => setType('history')}
            >
              Recentes
            </Button>
            <Button
              size='sm'
              variant={type === 'best' ? 'secondary' : 'ghost'}
              onClick={() => setType('best')}
            >
              Melhores
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className='space-y-4'>
            {[...Array(limit)].map((_, i) => (
              <Skeleton key={i} className='h-20 w-full rounded-lg' />
            ))}
          </div>
        ) : history.length === 0 ? (
          <p className='text-muted-foreground text-center py-8'>
            Nenhum jogo encontrado.
          </p>
        ) : (
          <div className='space-y-3'>
            {history.map(result => (
              <GameResultItem
                key={result.id}
                result={result}
                getPlatformIcon={getPlatformIcon}
                formatDuration={formatDuration}
              />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className='flex justify-between items-center mt-4'>
            <Button
              size='sm'
              variant='outline'
              onClick={() => loadHistory(page - 1)}
              disabled={page <= 1 || loading}
            >
              Anterior
            </Button>
            <span className='text-sm text-muted-foreground'>
              Página {page} de {totalPages}
            </span>
            <Button
              size='sm'
              variant='outline'
              onClick={() => loadHistory(page + 1)}
              disabled={page >= totalPages || loading}
            >
              Próxima
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function GameResultItem({
  result,
  getPlatformIcon,
  formatDuration,
}: {
  result: GameResult;
  getPlatformIcon: (result: GameResult) => React.ReactNode;
  formatDuration: (seconds: number) => string;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className='border rounded-lg bg-muted/20 hover:bg-muted/40 transition-colors'>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className='w-full text-left p-3'
      >
        <div className='flex justify-between items-center'>
          <div className='flex items-center gap-3'>
            {getPlatformIcon(result)}
            <div>
              <p className='font-semibold'>{result.songName}</p>
              <p className='text-xs text-muted-foreground'>
                {new Date(result.playedAt).toLocaleString()}
              </p>
            </div>
          </div>
          <div className='flex items-center gap-4'>
            <div className='text-right'>
              <p className='font-bold text-lg text-primary'>
                {result.score.toLocaleString()}
              </p>
              <p className='text-xs text-green-400'>
                {result.accuracy?.toFixed(1) ?? '0.0'}%
              </p>
            </div>
            <ChevronDown
              className={`w-5 h-5 text-muted-foreground transition-transform ${
                isOpen ? 'rotate-180' : ''
              }`}
            />
          </div>
        </div>
      </button>

      {isOpen && (
        <div className='px-3 pb-3 text-sm'>
          <div className='mt-2 pt-2 border-t border-muted/50 grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div className='space-y-1'>
              <p className='font-medium flex items-center gap-1.5'>
                <Zap className='w-4 h-4 text-yellow-400' /> Performance
              </p>
              <ul className='pl-5 space-y-0.5 text-muted-foreground text-xs'>
                <li>Perfect: {result.notes?.perfect ?? 0}</li>
                <li>Good: {result.notes?.good ?? 0}</li>
                <li>Missed: {result.notes?.miss ?? 0}</li>
                <li>Max Combo: {result.maxCombo ?? 0}x</li>
              </ul>
            </div>
            <div className='space-y-1'>
              <p className='font-medium flex items-center gap-1.5'>
                <Clock className='w-4 h-4 text-sky-400' /> Session
              </p>
              <ul className='pl-5 space-y-0.5 text-muted-foreground text-xs'>
                <li>Duração: {formatDuration(result.duration)}</li>
                <li>
                  Dificuldade:{' '}
                  <span className='capitalize'>{result.difficulty}</span>
                </li>
              </ul>
            </div>
          </div>
          {result.deviceInfo && (
            <div className='mt-2 pt-2 border-t border-muted/50 space-y-1'>
              <p className='font-medium flex items-center gap-1.5'>
                <Monitor className='w-4 h-4 text-slate-400' /> Device
              </p>
              <ul className='pl-5 space-y-0.5 text-muted-foreground text-xs'>
                <li>
                  {result.deviceInfo.deviceType} ({result.deviceInfo.platform})
                </li>
                <li>
                  {result.deviceInfo.screenResolution} (
                  {result.deviceInfo.viewportSize})
                </li>
                <li className='truncate'>
                  User Agent: {result.deviceInfo.userAgent}
                </li>
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

'use client';

import ResultsStats from '@/(pages)/(main)/results/components/ResultsStats';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Achievement, GameResult } from '@/lib/types/collections';
import { slugify } from '@/lib/utils/slugify';
import { useIntl } from '@/providers/IntlProvider';
import {
  ArrowLeft,
  Check,
  Facebook,
  Instagram,
  Linkedin,
  MessageCircle,
  Play,
  RotateCw,
  Trophy,
  X,
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { AchievementNotifications } from './components/AchievementNotifications';

function ResultsContentComponent() {
  const { t } = useIntl();
  const params = useSearchParams();
  const router = useRouter();
  const [result, setResult] = useState<GameResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>(
    []
  );
  const [allAchievements, setAllAchievements] = useState<Achievement[]>([]);
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const resultId = params.get('resultId');
  const songName = result?.songName || params.get('songName');
  const isInterrupted = params.get('interrupted') === 'true';

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        const response = await fetch('/api/achievements');
        if (response.ok) {
          const { success, data } = await response.json();
          if (success && data) {
            setAllAchievements(data);
          }
        }
      } catch (error) {
        console.error('Error fetching achievements:', error);
      }
    };

    fetchAchievements();
  }, []);

  useEffect(() => {
    if (resultId) {
      const fetchResult = async () => {
        setLoading(true);
        try {
          const response = await fetch(`/api/game-results/${resultId}`);
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(
              errorData.error?.message ||
                errorData.error ||
                'Failed to fetch results'
            );
          }
          const { success, data } = await response.json();
          if (success && data) {
            setResult(data);
            if (data.unlockedAchievements) {
              setUnlockedAchievements(data.unlockedAchievements);
            }
          }
        } catch (err: any) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };
      fetchResult();
    } else {
      const score = Number.parseInt(params.get('score') || '0', 10);
      const maxCombo = Number.parseInt(params.get('maxCombo') || '0', 10);
      const accuracy = Number.parseFloat(params.get('accuracy') || '0');
      const perfect = Number.parseInt(params.get('perfect') || '0', 10);
      const good = Number.parseInt(params.get('good') || '0', 10);
      const miss = Number.parseInt(params.get('miss') || '0', 10);
      const ok = Number.parseInt(params.get('ok') || '0', 10);
      const early = Number.parseInt(params.get('early') || '0', 10);

      setResult({
        id: 'local',
        userId: 'local',
        songId: params.get('songName') || 'unknown',
        songName: params.get('songName') || t('results.unknownSong', 'results'),
        score,
        accuracy,
        maxCombo,
        notes: { total: perfect + good + miss, perfect, good, miss, ok, early },
        playedAt: new Date(),
        difficulty: 'local',
        duration: 0,
        createdAt: new Date(),
      });
      setLoading(false);
    }
  }, [resultId, params, t]);

  if (loading) {
    return <ResultsLoading />;
  }

  if (error) {
    return (
      <div className='flex items-center justify-center min-h-screen bg-gradient-to-b from-slate-900 to-purple-950'>
        <div className='text-center text-red-400 p-6'>
          <p className='mb-4'>
            {t('results.errorLoading', 'results')} {error}
          </p>
          <Button onClick={() => router.push('/songs')} size='sm'>
            {t('results.backToSongs', 'results')}
          </Button>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className='flex items-center justify-center min-h-screen bg-gradient-to-b from-slate-900 to-purple-950'>
        <div className='text-center text-gray-400 p-6'>
          <p className='mb-4'>{t('results.noResults', 'results')}</p>
          <Button onClick={() => router.push('/songs')} size='sm'>
            {t('results.backToSongs', 'results')}
          </Button>
        </div>
      </div>
    );
  }

  const { score, maxCombo, accuracy, notes, songId } = result;

  let accuracySummary = t('results.summaryGood', 'results');
  if (accuracy >= 95) {
    accuracySummary = t('results.summaryExcellent', 'results');
  } else if (accuracy >= 85) {
    accuracySummary = t('results.summaryGreat', 'results');
  }

  const handleReplay = () => {
    router.push(`/game?songName=${encodeURIComponent(songId)}`);
  };

  const getShareUrl = () => {
    return `${globalThis.location.origin}/results?${params.toString()}`;
  };

  const getShareText = () => {
    return `I scored ${score} points with ${accuracy.toFixed(1)}% accuracy on ${songName}!`;
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  const shareToSocial = (platform: string) => {
    const url = encodeURIComponent(getShareUrl());
    const text = encodeURIComponent(getShareText());

    let shareUrl = '';

    switch (platform) {
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}&quote=${text}`;
        break;
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${text}&url=${url}`;
        break;
      case 'instagram':
        navigator.clipboard.writeText(`${getShareText()} ${getShareUrl()}`);
        window.open('https://www.instagram.com/', '_blank');
        return;
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${text}%20${url}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
        break;
    }

    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=400');
    }
  };

  return (
    <div className='min-h-screen bg-slate-950 text-white flex flex-col relative overflow-hidden'>
      <div className='pointer-events-none absolute inset-0 overflow-hidden'>
        <div className='absolute -top-40 -left-32 h-80 w-80 rounded-full bg-purple-500/25 blur-3xl' />
        <div className='absolute bottom-[-6rem] right-[-4rem] h-96 w-96 rounded-full bg-pink-500/20 blur-3xl' />
        <div className='absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(129,140,248,0.25),_transparent_55%)]' />
        <div className='absolute inset-0 bg-[linear-gradient(to_bottom_right,rgba(15,23,42,0.4),transparent_40%,rgba(76,29,149,0.5))]' />
      </div>

      <AchievementNotifications
        unlockedAchievements={unlockedAchievements}
        allAchievements={allAchievements}
      />

      <div className='relative flex-1 flex flex-col pt-8 pb-10 px-4 sm:px-6 max-w-xl mx-auto w-full'>
        <div className='text-center mb-6 sm:mb-8 space-y-2'>
          <h1 className='text-3xl sm:text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-400 to-amber-300 drop-shadow-[0_0_25px_rgba(244,114,182,0.5)]'>
            {t('results.title', 'results')}
          </h1>
          <p className='text-sm sm:text-base text-slate-300/90 font-medium line-clamp-2'>
            {songName}
          </p>
          {isInterrupted && (
            <div className='inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[10px] font-bold uppercase tracking-wider mt-2'>
              <span className='h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse' />
              {t('results.interrupted', 'results')}
            </div>
          )}
        </div>

        <div className='space-y-6'>
          <div className='relative rounded-3xl bg-slate-900/70 border border-slate-700/70 shadow-[0_18px_60px_rgba(15,23,42,0.95)] overflow-hidden backdrop-blur-2xl'>
            <div className='absolute inset-x-0 -top-32 h-40 bg-gradient-to-b from-purple-500/35 via-transparent to-transparent blur-3xl' />
            <div className='absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-purple-500/10 via-transparent to-transparent opacity-60' />

            <div className='relative p-5 sm:p-6 space-y-5 sm:space-y-6'>
              <ResultsStats
                score={score.toString()}
                combo={null}
                maxCombo={maxCombo.toString()}
                accuracy={accuracy.toFixed(1)}
                accuracyNum={accuracy}
                isExcellentPerformance={accuracy >= 95}
                perfectHits={notes?.perfect?.toString() || '0'}
                goodHits={notes?.good?.toString() || '0'}
                missedHits={notes?.miss?.toString() || '0'}
                songName={songName || ''}
              />

              <div className='flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-900/80 border border-slate-700/80 px-3.5 py-2.5 text-[11px] sm:text-xs'>
                <span className='flex items-center gap-1.5 text-slate-300'>
                  <span className='inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse' />
                  {accuracySummary}
                </span>
                <span className='text-slate-400'>
                  {t('results.perfect', 'results')}: {notes?.perfect ?? 0} •{' '}
                  {t('results.good', 'results')}: {notes?.good ?? 0} •{' '}
                  {t('results.miss', 'results')}: {notes?.miss ?? 0}
                </span>
              </div>
            </div>
          </div>

          <div className='space-y-4'>
            {/* Primary Action: Watch Replay */}
            <Button
              onClick={() => router.push(`/game?replayId=${resultId}`)}
              disabled={!resultId || resultId === 'local'}
              className='w-full relative group bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 hover:from-indigo-500 hover:via-purple-500 hover:to-pink-400 text-white py-6 rounded-3xl font-black text-lg shadow-[0_20px_50px_rgba(139,92,246,0.4)] transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] border border-white/10'
            >
              <div className='absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl' />
              <div className='relative flex items-center justify-center gap-3'>
                <div className='bg-white/20 p-2 rounded-full backdrop-blur-sm group-hover:scale-110 transition-transform'>
                  <Play className='h-5 w-5 fill-current' />
                </div>
                <span className='tracking-tight uppercase'>
                  {t('results.watchReplay', 'results')}
                </span>
              </div>
            </Button>

            <div className='grid grid-cols-3 gap-3'>
              <Button
                onClick={handleReplay}
                variant='outline'
                className='bg-slate-900/60 border-slate-700/50 hover:bg-slate-800/80 hover:border-indigo-400/50 hover:text-white transition-all duration-200 rounded-2xl flex flex-col h-16 sm:h-20 gap-1.5 py-4 group'
              >
                <RotateCw className='h-5 w-5 sm:h-6 sm:w-6 text-indigo-400 group-hover:rotate-180 transition-transform duration-500' />
                <span className='text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 group-hover:text-indigo-300'>
                  {t('results.replay', 'results')}
                </span>
              </Button>

              <Button
                onClick={() => {
                  if (
                    result?.songId &&
                    result.songId !== 'local' &&
                    !result.songId.startsWith('uploaded-')
                  ) {
                    const targetSlug = slugify(
                      result.songName || result.songId
                    );
                    router.push(`/songs/${targetSlug}/results`);
                  } else {
                    router.push('/songs');
                  }
                }}
                variant='outline'
                className={`bg-slate-900/60 border-slate-700/50 hover:bg-slate-800/80 hover:border-yellow-400/50 hover:text-white transition-all duration-200 rounded-2xl flex flex-col h-16 sm:h-20 gap-1.5 py-4 group ${
                  result?.songId?.startsWith('uploaded-')
                    ? 'opacity-60 cursor-not-allowed border-slate-800'
                    : ''
                }`}
                disabled={result?.songId?.startsWith('uploaded-')}
              >
                <Trophy className='h-5 w-5 sm:h-6 sm:w-6 text-yellow-400' />
                <span className='text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 group-hover:text-yellow-300'>
                  {t('results.board', 'results')}
                </span>
              </Button>

              <Button
                onClick={() => router.push('/songs')}
                variant='outline'
                className='bg-slate-900/60 border-slate-700/50 hover:bg-slate-800/80 hover:border-pink-400/50 hover:text-white transition-all duration-200 rounded-2xl flex flex-col h-16 sm:h-20 gap-1.5 py-4 group'
              >
                <ArrowLeft className='h-5 w-5 sm:h-6 sm:w-6 text-pink-400 group-hover:-translate-x-1 transition-transform' />
                <span className='text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 group-hover:text-pink-300'>
                  {t('results.songs', 'results')}
                </span>
              </Button>
            </div>

            <div className='flex items-center justify-center'>
              <button
                type='button'
                onClick={() => setShowShareModal(true)}
                className='inline-flex items-center gap-2 text-[11px] sm:text-xs text-slate-300 hover:text-purple-200 transition-colors'
              >
                <span className='inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-900/80 border border-purple-400/40 text-[10px] font-bold text-purple-200'>
                  +
                </span>
                {t('results.openShare', 'results')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {showShareModal && (
        <div className='fixed inset-0 z-50 flex items-center justify-center px-4 py-6 bg-black/60 backdrop-blur-md'>
          <div className='relative w-full max-w-sm'>
            <div className='absolute -inset-0.5 bg-gradient-to-br from-purple-500/50 via-indigo-500/40 to-sky-400/40 rounded-3xl opacity-80 blur-xl' />
            <div className='relative bg-slate-950/95 border border-slate-700/80 rounded-3xl p-5 sm:p-6 shadow-[0_24px_80px_rgba(15,23,42,0.95)]'>
              <div className='flex items-start justify-between gap-3 mb-5'>
                <div>
                  <h3 className='text-base sm:text-lg font-black tracking-tight text-white'>
                    {t('results.socialShare', 'results')}
                  </h3>
                  <p className='mt-1 text-xs sm:text-sm text-slate-400'>
                    {t('results.shareLinkVia', 'results')}
                  </p>
                </div>
                <Button
                  variant='ghost'
                  size='icon'
                  onClick={() => setShowShareModal(false)}
                  className='h-7 w-7 rounded-full text-slate-400 hover:text-white hover:bg-slate-800'
                >
                  <X className='h-4 w-4' />
                </Button>
              </div>

              <div className='flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-5'>
                <button
                  onClick={() => shareToSocial('facebook')}
                  className='group w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-[0_10px_30px_rgba(59,130,246,0.55)] hover:scale-105 active:scale-95 transition-transform'
                >
                  <Facebook className='h-5 w-5 sm:h-6 sm:w-6 text-white group-hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.6)]' />
                </button>

                <button
                  onClick={() => shareToSocial('twitter')}
                  className='group w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center shadow-[0_10px_30px_rgba(56,189,248,0.55)] hover:scale-105 active:scale-95 transition-transform'
                >
                  <svg
                    className='h-5 w-5 sm:h-6 sm:w-6 text-white group-hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.6)]'
                    fill='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path d='M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z' />
                  </svg>
                </button>

                <button
                  onClick={() => shareToSocial('instagram')}
                  className='group w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-purple-500 via-pink-500 to-amber-400 flex items-center justify-center shadow-[0_10px_30px_rgba(236,72,153,0.55)] hover:scale-105 active:scale-95 transition-transform'
                >
                  <Instagram className='h-5 w-5 sm:h-6 sm:w-6 text-white group-hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.6)]' />
                </button>

                <button
                  onClick={() => shareToSocial('whatsapp')}
                  className='group w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-[0_10px_30px_rgba(16,185,129,0.55)] hover:scale-105 active:scale-95 transition-transform'
                >
                  <MessageCircle className='h-5 w-5 sm:h-6 sm:w-6 text-white group-hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.6)]' />
                </button>

                <button
                  onClick={() => shareToSocial('linkedin')}
                  className='group w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-sky-700 to-blue-900 flex items-center justify-center shadow-[0_10px_30px_rgba(37,99,235,0.6)] hover:scale-105 active:scale-95 transition-transform'
                >
                  <Linkedin className='h-5 w-5 sm:h-6 sm:w-6 text-white group-hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.6)]' />
                </button>
              </div>

              <div className='space-y-3'>
                <p className='text-xs sm:text-sm text-slate-400'>
                  {t('results.copyLink', 'results')}
                </p>
                <div className='flex items-center gap-2 rounded-2xl bg-slate-900/80 border border-slate-700 px-3 py-2.5'>
                  <div className='flex items-center justify-center h-8 w-8 rounded-xl bg-purple-500/10 border border-purple-500/40'>
                    <svg
                      className='h-4 w-4 text-purple-300'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth='2'
                        d='M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1'
                      />
                    </svg>
                  </div>
                  <input
                    type='text'
                    value={getShareUrl()}
                    readOnly
                    className='flex-1 bg-transparent text-[11px] sm:text-xs text-slate-200 outline-none'
                  />
                </div>
                <Button
                  onClick={handleCopyLink}
                  className='w-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500 hover:from-purple-400 hover:via-fuchsia-400 hover:to-pink-400 text-white py-2.5 sm:py-3 rounded-2xl font-semibold text-sm shadow-[0_14px_40px_rgba(168,85,247,0.7)]'
                >
                  {copied ? (
                    <>
                      <Check className='mr-2 h-4 w-4' />
                      {t('results.copied', 'results')}
                    </>
                  ) : (
                    t('results.copy', 'results')
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ResultsContent() {
  return (
    <Suspense fallback={<ResultsLoading />}>
      <ResultsContentComponent />
    </Suspense>
  );
}

export function ResultsLoading() {
  return (
    <div className='min-h-screen bg-slate-950 text-white flex flex-col'>
      {/* Background */}
      <div className='pointer-events-none absolute inset-0 overflow-hidden'>
        <div className='absolute -top-40 -left-32 h-80 w-80 rounded-full bg-purple-500/20 blur-3xl' />
        <div className='absolute bottom-[-6rem] right-[-4rem] h-96 w-96 rounded-full bg-pink-500/10 blur-3xl' />
        <div className='absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(129,140,248,0.18),_transparent_55%)]' />
      </div>

      <div className='relative flex-1 flex flex-col justify-center p-4 sm:p-6 lg:p-8 max-w-xl mx-auto w-full'>
        {/* Header skeleton */}
        <div className='text-center mb-8 space-y-3'>
          <div className='inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur'>
            <Skeleton className='h-5 w-5 rounded-full' />
            <Skeleton className='h-4 w-28' />
          </div>
          <Skeleton className='h-8 sm:h-9 w-48 sm:w-64 mx-auto rounded-xl' />
          <Skeleton className='h-4 w-40 sm:w-56 mx-auto rounded-lg' />
        </div>

        <div className='space-y-5'>
          {/* Main score card */}
          <div className='relative rounded-3xl bg-slate-900/70 border border-white/10 shadow-[0_18px_60px_rgba(15,23,42,0.9)] overflow-hidden backdrop-blur-xl'>
            <div className='absolute inset-x-0 -top-24 h-40 bg-gradient-to-b from-purple-500/25 via-transparent to-transparent blur-3xl' />
            <div className='relative p-5 sm:p-6 space-y-5'>
              {/* Big score */}
              <div className='flex items-center justify-between gap-4'>
                <div className='space-y-2'>
                  <Skeleton className='h-4 w-24 rounded-full' />
                  <Skeleton className='h-8 w-32 rounded-xl' />
                </div>
                <div className='text-right space-y-2'>
                  <Skeleton className='h-3 w-20 ml-auto rounded-full' />
                  <Skeleton className='h-10 w-24 ml-auto rounded-2xl' />
                </div>
              </div>

              {/* Primary stats row */}
              <div className='grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2'>
                {['a', 'b', 'c', 'd'].map(key => (
                  <div
                    key={`primary-skeleton-${key}`}
                    className='rounded-2xl bg-slate-900/70 border border-white/5 px-3 py-3 space-y-2'
                  >
                    <Skeleton className='h-3 w-16 mx-auto rounded-full' />
                    <Skeleton className='h-5 w-10 mx-auto rounded-lg' />
                  </div>
                ))}
              </div>

              {/* Secondary stats */}
              <div className='pt-4 border-t border-white/5'>
                <div className='grid grid-cols-3 gap-3'>
                  {['1', '2', '3'].map(key => (
                    <div
                      key={`secondary-skeleton-${key}`}
                      className='space-y-2'
                    >
                      <Skeleton className='h-3 w-14 mx-auto rounded-full' />
                      <Skeleton className='h-4 w-10 mx-auto rounded-lg' />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons Skeletons */}
          <div className='space-y-4'>
            <Skeleton className='h-16 w-full rounded-3xl' />
            <div className='grid grid-cols-3 gap-3'>
              <Skeleton className='h-16 sm:h-20 w-full rounded-2xl' />
              <Skeleton className='h-16 sm:h-20 w-full rounded-2xl' />
              <Skeleton className='h-16 sm:h-20 w-full rounded-2xl' />
            </div>
            <div className='flex justify-center pt-2'>
              <Skeleton className='h-6 w-32 rounded-full' />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

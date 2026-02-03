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
    <div className='min-h-screen bg-gradient-to-b from-slate-900 to-purple-950 text-white flex flex-col relative'>
      <AchievementNotifications
        unlockedAchievements={unlockedAchievements}
        allAchievements={allAchievements}
      />

      <div className='flex-1 flex flex-col pt-10 pb-10 px-4 max-w-lg mx-auto w-full h-[calc(100vh-100px)]'>
        <div className='text-center mb-6'>
          <h1 className='text-3xl md:text-3xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 mb-2'>
            {t('results.title', 'results')}
          </h1>
          <p className='text-base md:text-lg text-slate-300 truncate'>
            {songName}
          </p>
        </div>

        <div className='space-y-4'>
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

          <div className='grid grid-cols-3 gap-3 mt-10'>
            <Button
              onClick={handleReplay}
              variant='outline'
              size='sm'
              className='bg-transparent border-slate-600 hover:bg-slate-700/50 hover:text-white'
            >
              <RotateCw className='mr-1 h-4 w-4' />
              <span className='hidden sm:inline'>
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
                  // Se o songId for 'local' ou parecer um nome original com acentos,
                  // garantimos que o redirecionamento use o slug canônico.
                  const targetSlug = slugify(result.songName || result.songId);
                  router.push(`/songs/${targetSlug}/results`);
                } else {
                  router.push('/songs');
                }
              }}
              variant='outline'
              size='sm'
              className={`bg-transparent border-slate-600 hover:bg-slate-700/50 hover:text-white ${result?.songId?.startsWith('uploaded-') ? 'opacity-50 cursor-not-allowed' : ''}`}
              disabled={result?.songId?.startsWith('uploaded-')}
              title={
                result?.songId?.startsWith('uploaded-')
                  ? t('results.rankingUnavailable', 'results')
                  : ''
              }
            >
              <Trophy className='mr-1 h-4 w-4' />
              <span className='hidden sm:inline'>
                {t('results.board', 'results')}
              </span>
            </Button>
            <Button
              onClick={() => router.push('/songs')}
              size='sm'
              className='bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500'
            >
              <ArrowLeft className='mr-1 h-4 w-4' />
              <span className='hidden sm:inline'>
                {t('results.songs', 'results')}
              </span>
            </Button>
          </div>
        </div>
      </div>

      {showShareModal && (
        <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50'>
          <div className='bg-white rounded-2xl p-6 w-full max-w-sm mx-4'>
            <div className='flex items-center justify-between mb-6'>
              <h3 className='text-lg font-semibold text-gray-900'>
                {t('results.socialShare', 'results')}
              </h3>
              <Button
                variant='ghost'
                size='sm'
                onClick={() => setShowShareModal(false)}
                className='text-gray-400 hover:text-gray-600'
              >
                <X className='h-4 w-4' />
              </Button>
            </div>

            <p className='text-sm text-gray-500 mb-4'>
              {t('results.shareLinkVia', 'results')}
            </p>

            <div className='flex justify-center gap-4 mb-6'>
              <button
                onClick={() => shareToSocial('facebook')}
                className='w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors'
              >
                <Facebook className='h-6 w-6 text-white' />
              </button>

              <button
                onClick={() => shareToSocial('twitter')}
                className='w-12 h-12 bg-sky-500 rounded-full flex items-center justify-center hover:bg-sky-600 transition-colors'
              >
                <svg
                  className='h-6 w-6 text-white'
                  fill='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path d='M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z' />
                </svg>
              </button>

              <button
                onClick={() => shareToSocial('instagram')}
                className='w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center hover:from-purple-600 hover:to-pink-600 transition-colors'
              >
                <Instagram className='h-6 w-6 text-white' />
              </button>

              <button
                onClick={() => shareToSocial('whatsapp')}
                className='w-12 h-12 bg-green-500 rounded-full flex items-center justify-center hover:bg-green-600 transition-colors'
              >
                <MessageCircle className='h-6 w-6 text-white' />
              </button>

              <button
                onClick={() => shareToSocial('linkedin')}
                className='w-12 h-12 bg-blue-700 rounded-full flex items-center justify-center hover:bg-blue-800 transition-colors'
              >
                <Linkedin className='h-6 w-6 text-white' />
              </button>
            </div>

            <div className='space-y-3'>
              <p className='text-sm text-gray-500'>
                {t('results.copyLink', 'results')}
              </p>
              <div className='flex items-center gap-2 p-3 bg-gray-100 rounded-lg'>
                <svg
                  className='h-5 w-5 text-purple-600'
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
                <input
                  type='text'
                  value={getShareUrl()}
                  readOnly
                  className='flex-1 bg-transparent text-sm text-gray-700 outline-none'
                />
              </div>
              <Button
                onClick={handleCopyLink}
                className='w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-medium'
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
    <div className='min-h-screen bg-gradient-to-b from-slate-900 to-purple-950 text-white flex flex-col'>
      <div className='flex-1 flex flex-col justify-center p-4 max-w-lg mx-auto w-full'>
        <div className='text-center mb-6'>
          <Skeleton className='h-8 w-32 mx-auto mb-2' />
          <Skeleton className='h-5 w-40 mx-auto' />
        </div>

        <div className='space-y-4'>
          <div className='bg-slate-800/50 p-4 rounded-2xl'>
            <div className='grid grid-cols-2 md:grid-cols-4 gap-3 text-center mb-4'>
              {[...Array(4)].map((_, i) => (
                <div key={i}>
                  <Skeleton className='h-6 w-16 mx-auto mb-1' />
                  <Skeleton className='h-3 w-12 mx-auto' />
                </div>
              ))}
            </div>
            <div className='border-t border-slate-700 pt-3'>
              <div className='grid grid-cols-3 gap-3 text-center'>
                {[...Array(3)].map((_, i) => (
                  <div key={i}>
                    <Skeleton className='h-6 w-14 mx-auto mb-1' />
                    <Skeleton className='h-3 w-10 mx-auto' />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className='grid grid-cols-2 gap-3'>
            <Skeleton className='h-9 w-full' />
            <Skeleton className='h-9 w-full' />
          </div>

          <div className='grid grid-cols-2 gap-3'>
            <Skeleton className='h-9 w-full' />
            <Skeleton className='h-9 w-full' />
          </div>
        </div>
      </div>
    </div>
  );
}

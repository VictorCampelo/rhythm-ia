'use client';
import { useState } from 'react';
import {
  Flame,
  Share2,
  CheckCircle,
  XCircle,
  ThumbsUp,
  Facebook,
  Instagram,
  MessageCircle,
  Linkedin,
  X,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIntl } from '@/providers/IntlProvider';

interface ResultsStatsProps {
  score: string | null;
  combo: string | null;
  maxCombo: string | null;
  accuracy: string | null;
  accuracyNum: number;
  isExcellentPerformance: boolean;
  perfectHits: string | null;
  goodHits: string | null;
  missedHits: string | null;
  songName: string;
}

const getRank = (
  score: number,
  accuracy: number,
  t: any
): { rank: string; color: string; message: string } => {
  if (accuracy === 100 && score > 100000)
    return {
      rank: 'S+',
      color: 'text-yellow-400',
      message: t('resultsStats.rankMessages.sPlus', 'resultsStats'),
    };
  if (accuracy > 98 && score > 90000)
    return {
      rank: 'S',
      color: 'text-yellow-400',
      message: t('resultsStats.rankMessages.s', 'resultsStats'),
    };
  if (accuracy > 95 && score > 75000)
    return {
      rank: 'A',
      color: 'text-green-400',
      message: t('resultsStats.rankMessages.a', 'resultsStats'),
    };
  if (accuracy > 90 && score > 50000)
    return {
      rank: 'B',
      color: 'text-blue-400',
      message: t('resultsStats.rankMessages.b', 'resultsStats'),
    };
  if (accuracy > 80 && score > 25000)
    return {
      rank: 'C',
      color: 'text-orange-400',
      message: t('resultsStats.rankMessages.c', 'resultsStats'),
    };
  if (accuracy > 70)
    return {
      rank: 'D',
      color: 'text-gray-400',
      message: t('resultsStats.rankMessages.d', 'resultsStats'),
    };
  return {
    rank: 'E',
    color: 'text-red-500',
    message: t('resultsStats.rankMessages.e', 'resultsStats'),
  };
};

export default function ResultsStats({
  score,
  maxCombo,
  accuracy,
  accuracyNum,
  perfectHits,
  goodHits,
  missedHits,
  songName,
}: ResultsStatsProps) {
  const { t } = useIntl();
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const scoreNum = parseInt(score || '0', 10);
  const rankInfo = getRank(scoreNum, accuracyNum, t);

  const getShareUrl = () => {
    return window.location.href;
  };

  const getShareText = () => {
    return `Eu fiz ${score} pontos com ${accuracy}% de precisão em ${songName}!`;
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

  const statItems = [
    {
      icon: <CheckCircle className='text-teal-400' />,
      label: t('resultsStats.perfect', 'resultsStats'),
      value: perfectHits || '0',
    },
    {
      icon: <ThumbsUp className='text-green-400' />,
      label: t('resultsStats.good', 'resultsStats'),
      value: goodHits || '0',
    },
    {
      icon: <XCircle className='text-red-500' />,
      label: t('resultsStats.missed', 'resultsStats'),
      value: missedHits || '0',
    },
    {
      icon: <Flame className='text-orange-400' />,
      label: t('resultsStats.maxCombo', 'resultsStats'),
      value: `${maxCombo || 0}x`,
    },
  ];

  return (
    <div className='relative w-full max-w-5xl mx-auto flex flex-col items-center gap-8'>
      <div className='flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16'>
        {/* Rank Display */}
        <div className='relative flex flex-col items-center justify-center text-center'>
          <div className='absolute -inset-2 rounded-full bg-gradient-to-br from-purple-600/50 to-pink-600/50 blur-xl'></div>
          <div
            className={`relative text-8xl md:text-9xl font-black ${rankInfo.color} font-mono`}
          >
            {rankInfo.rank}
          </div>
          <p className='mt-2 text-xl font-bold text-gray-200'>
            {rankInfo.message}
          </p>
        </div>

        {/* Score and Accuracy */}
        <div className='flex gap-2 text-center'>
          <div className='p-3 bg-black/20 rounded-lg flex-1'>
            <p className='text-xs text-gray-400'>
              {t('resultsStats.score', 'resultsStats')}
            </p>
            <p className='text-2xl font-bold text-white'>
              {parseInt(score || '0').toLocaleString()}
            </p>
          </div>
          <div className='p-3 bg-black/20 rounded-lg flex-1'>
            <p className='text-xs text-gray-400'>
              {t('resultsStats.accuracy', 'resultsStats')}
            </p>
            <p className='text-2xl font-bold text-white'>{accuracy}%</p>
          </div>
        </div>
      </div>

      {/* Detailed Hit Stats */}
      <div className='w-full max-w-2xl grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-black/20 rounded-xl border border-white/10'>
        {statItems.map((item, index) => (
          <div
            key={index}
            className='flex flex-col items-center justify-center p-3 bg-black/20 rounded-lg'
          >
            <div className='flex items-center gap-2'>
              {item.icon}
              <span className='text-sm text-gray-300'>{item.label}</span>
            </div>
            <p className='mt-1 text-2xl font-bold text-white'>{item.value}</p>
          </div>
        ))}
      </div>

      <div className='mt-4 flex justify-center'>
        <Button
          onClick={() => setShowShareModal(true)}
          className='group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-full overflow-hidden transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-300'
        >
          <Share2 className='w-5 h-5 mr-2 transition-transform duration-300 group-hover:rotate-12' />
          {t('resultsStats.shareResult', 'resultsStats')}
        </Button>
      </div>

      {showShareModal && (
        <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50'>
          <div className='bg-white rounded-2xl p-6 w-full max-w-sm mx-4'>
            <div className='flex items-center justify-between mb-6'>
              <h3 className='text-lg font-semibold text-gray-900'>
                {t('resultsStats.share', 'resultsStats')}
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
              {t('resultsStats.shareResultVia', 'resultsStats')}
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
                {t('resultsStats.copyLink', 'resultsStats')}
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
                    {t('resultsStats.copied', 'resultsStats')}
                  </>
                ) : (
                  t('resultsStats.copy', 'resultsStats')
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

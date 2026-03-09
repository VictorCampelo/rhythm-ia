'use client';
import {
  Flame,
  CheckCircle,
  XCircle,
  ThumbsUp,
  Share2,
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
      message: t('rankMessages.sPlus', 'resultsStats'),
    };
  if (accuracy > 98 && score > 90000)
    return {
      rank: 'S',
      color: 'text-yellow-400',
      message: t('rankMessages.s', 'resultsStats'),
    };
  if (accuracy > 95 && score > 75000)
    return {
      rank: 'A',
      color: 'text-green-400',
      message: t('rankMessages.a', 'resultsStats'),
    };
  if (accuracy > 90 && score > 50000)
    return {
      rank: 'B',
      color: 'text-blue-400',
      message: t('rankMessages.b', 'resultsStats'),
    };
  if (accuracy > 80 && score > 25000)
    return {
      rank: 'C',
      color: 'text-orange-400',
      message: t('rankMessages.c', 'resultsStats'),
    };
  if (accuracy > 70)
    return {
      rank: 'D',
      color: 'text-gray-400',
      message: t('rankMessages.d', 'resultsStats'),
    };
  return {
    rank: 'E',
    color: 'text-red-500',
    message: t('rankMessages.e', 'resultsStats'),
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

  const scoreNum = parseInt(score || '0', 10);
  const rankInfo = getRank(scoreNum, accuracyNum, t);

  const statItems = [
    {
      icon: <CheckCircle className='text-teal-400' />,
      label: t('perfect', 'resultsStats'),
      value: perfectHits || '0',
    },
    {
      icon: <ThumbsUp className='text-green-400' />,
      label: t('good', 'resultsStats'),
      value: goodHits || '0',
    },
    {
      icon: <XCircle className='text-red-500' />,
      label: t('missed', 'resultsStats'),
      value: missedHits || '0',
    },
    {
      icon: <Flame className='text-orange-400' />,
      label: t('maxCombo', 'resultsStats'),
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
              {t('score', 'resultsStats')}
            </p>
            <p className='text-2xl font-bold text-white'>
              {parseInt(score || '0').toLocaleString()}
            </p>
          </div>
          <div className='p-3 bg-black/20 rounded-lg flex-1'>
            <p className='text-xs text-gray-400'>
              {t('accuracy', 'resultsStats')}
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
    </div>
  );
}

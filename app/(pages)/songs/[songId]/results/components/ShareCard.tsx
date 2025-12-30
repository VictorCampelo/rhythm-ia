'use client';

import { useIntl } from '@/providers/IntlProvider';
import { Flame, Target, Trophy } from 'lucide-react';
import Image from 'next/image';

interface ShareCardProps {
  songName: string;
  score: string | null;
  maxCombo: string | null;
  accuracy: string | null;
}

const StatItem = ({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | null;
  color: string;
}) => (
  <div className='flex flex-col items-center justify-center p-3 bg-white/5 rounded-lg text-center'>
    <div
      className='flex items-center justify-center w-10 h-10 mb-2'
      style={{ color }}
    >
      {icon}
    </div>
    <div className='text-xs text-gray-300 font-medium'>{label}</div>
    <div className='text-xl font-bold text-white'>{value || '0'}</div>
  </div>
);

export default function ShareCard({
  songName,
  score,
  maxCombo,
  accuracy,
}: ShareCardProps) {
  const { t } = useIntl();

  return (
    <div
      id='share-card'
      className='w-full bg-gradient-to-br from-gray-900 via-slate-900 to-purple-900/80 p-6 flex flex-col justify-between text-white font-sans rounded-2xl border border-purple-500/20 shadow-2xl'
    >
      <div className='flex items-center justify-between border-b border-white/10 pb-3'>
        <div className='flex items-center gap-3'>
          <Image
            src='/Rhyffy.png'
            alt='Rhyffy Logo'
            width={32}
            height={32}
            className='w-8 h-8 rounded-md object-contain'
          />
          <h1
            className='text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent truncate'
            title={songName}
          >
            {songName}
          </h1>
        </div>
        <div className='text-sm font-semibold text-yellow-400'>
          {t('shareCard.results', 'shareCard')}
        </div>
      </div>

      <div className='grid grid-cols-3 gap-4 my-4'>
        <StatItem
          icon={<Trophy size={28} />}
          label={t('score', 'resultsStats')}
          value={score}
          color='#facc15'
        />
        <StatItem
          icon={<Flame size={28} />}
          label={t('maxCombo', 'resultsStats')}
          value={maxCombo ? `${maxCombo}x` : '0x'}
          color='#fb923c'
        />
        <StatItem
          icon={<Target size={28} />}
          label={t('accuracy', 'resultsStats')}
          value={accuracy ? `${accuracy}%` : '0%'}
          color='#4ade80'
        />
      </div>

      <div className='text-center text-xs text-gray-400 mt-auto'>
        {t('shareCard.playRhyffyNow', 'shareCard')}
      </div>
    </div>
  );
}

'use client';

import { AchievementsDisplay } from '@/(pages)/(main)/achievements/components/AchievementsDisplay';
import { AccessGate } from '@/components/premium/AccessGate';
import { useIntl } from '@/providers/IntlProvider';
import { Trophy } from 'lucide-react';

export default function AchievementsPage() {
  const { t } = useIntl();

  return (
    <AccessGate feature='USER_PROFILE' className='m-4 md:m-8'>
      <div className='container mx-auto px-4 py-8 max-w-7xl'>
        <div className='flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8'>
          <div>
            <h1 className='text-3xl font-black text-white flex items-center gap-3 italic tracking-tighter'>
              <Trophy className='w-10 h-10 text-yellow-500 drop-shadow-[0_0_15px_rgba(234,179,8,0.5)]' />
              {t('profile.achievements', 'profile').toUpperCase()}
            </h1>
            <p className='text-slate-400 font-medium mt-1 ml-1'>
              Explore suas glórias, troféus e marcos alcançados na jornada
              rítmica.
            </p>
          </div>
        </div>

        <div className='bg-slate-900/40 backdrop-blur-sm border border-slate-800/50 rounded-3xl p-6 md:p-8 shadow-2xl'>
          <AchievementsDisplay />
        </div>
      </div>
    </AccessGate>
  );
}

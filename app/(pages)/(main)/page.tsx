'use client';
import Hero from '@/components/layout/Hero';
import { useIntl } from '@/providers/IntlProvider';

export default function Home() {
  const { t } = useIntl();
  
  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-900 to-purple-950'>
      <Hero
        title={t('main.title', 'main')}
        subtitle={t('main.subtitle', 'main')}
        buttonText={t('main.buttonText', 'main')}
        href='/songs'
      />
    </div>
  );
}

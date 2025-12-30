'use client';
import { useIntl } from '@/providers/IntlProvider';
import { useSession } from 'next-auth/react';

export function ProfileInfo() {
  const { t } = useIntl();
  const { data: session } = useSession();

  if (!session?.user) {
    return (
      <p className='text-muted-foreground'>
        {t('profile.signInToView', 'profile')}
      </p>
    );
  }

  return (
    <div className='space-y-4'>
      <div className='flex items-center space-x-4'>
        <div className='w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-xl'>
          {session.user.name?.charAt(0) || 'U'}
        </div>
        <div>
          <h3 className='text-lg font-semibold'>{session.user.name}</h3>
          <p className='text-muted-foreground'>{session.user.email}</p>
        </div>
      </div>
    </div>
  );
}

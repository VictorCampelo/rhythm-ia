'use client';

import { signIn, signOut, useSession } from 'next-auth/react';
import { Button } from '../ui/button';
import { useIntl } from '@/providers/IntlProvider';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';

export function LoginButton() {
  const { t } = useIntl();
  const { data: session, status, update } = useSession();

  const handleSignIn = () => {
    signIn();
  };

  const handleSignOut = () => {
    signOut();
  };

  const handleUpdateSession = () => {
    update();
  };

  if (status === 'loading') {
    return <Button disabled>{t('loginButton.loading', 'loginButton')}</Button>;
  }

  if (session) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant='ghost' className='relative h-8 w-8 rounded-full'>
            <Avatar className='h-8 w-8'>
              <AvatarImage
                src={session.user?.image || ''}
                alt={session.user?.name || ''}
              />
              <AvatarFallback>
                {session.user?.name?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className='w-56' align='end' forceMount>
          <DropdownMenuItem onClick={handleUpdateSession}>
            {t('loginButton.refreshSession', 'loginButton')}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleSignOut}>
            {t('loginButton.signOut', 'loginButton')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <Button onClick={handleSignIn}>
      {t('loginButton.signIn', 'loginButton')}
    </Button>
  );
}

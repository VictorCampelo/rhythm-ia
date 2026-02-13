'use client';

import { useIntl } from '@/providers/IntlProvider';
import { User } from 'lucide-react';
import { signIn, signOut, useSession } from 'next-auth/react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Button } from '../ui/button';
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
    return (
      <Button variant='ghost' size='icon' className='h-8 w-8' disabled>
        <User className='w-4 h-4 opacity-60' />
        <span className='sr-only'>{t('auth.loginButton.loading')}</span>
      </Button>
    );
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
        <DropdownMenuContent className='w-56 z-[150]' align='end' forceMount>
          <DropdownMenuItem onClick={handleUpdateSession}>
            {t('auth.loginButton.refreshSession')}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleSignOut}>
            {t('auth.loginButton.signOut')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <Button
      onClick={handleSignIn}
      variant='ghost'
      size='icon'
      className='h-8 w-8'
      aria-label={t('auth.loginButton.signIn')}
    >
      <User className='w-4 h-4' />
    </Button>
  );
}

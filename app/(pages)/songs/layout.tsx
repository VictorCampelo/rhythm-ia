'use client';

import { AuthModal } from '@/components/auth/AuthModal';
import { useSession } from 'next-auth/react';
import Navbar from '../../components/layout/Navbar';

export default function SongsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session } = useSession();
  const isLoggedIn = !!session?.user;

  return (
    <div className='flex h-screen flex-col overflow-hidden'>
      <Navbar />
      <main className='relative flex-1 min-h-0 overflow-hidden'>
        {children}
      </main>
      {!isLoggedIn && <AuthModal type='login' />}
    </div>
  );
}

'use client';

import { AuthModal } from '@/components/auth/AuthModal';
import { useSession } from 'next-auth/react';
import Navbar from "../../components/layout/Navbar";


export default function SongsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session } = useSession();
  const isLoggedIn = !!session?.user;

  return (
    <div className='flex h-screen flex-col'>
      <Navbar />
      <main className='relative z-10 flex-1 overflow-y-auto'>
        {children}
      </main>
      {!isLoggedIn && <AuthModal type='login' />}
    </div>
  );
}

'use client';

import Navbar from '@/components/layout/Navbar';

export default function SongsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className='flex h-screen flex-col'>
      <Navbar />
      <main className='relative z-10 flex-1 overflow-y-auto lg:overflow-hidden pt-14'>
        {children}
      </main>
    </div>
  );
}

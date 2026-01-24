'use client';

import { DailyRewardModal } from '@/components/engagement/DailyRewardModal';
import Navbar from '@/components/layout/Navbar';
import { usePathname } from 'next/navigation';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isHomePage = pathname === '/';
  const isNewHomePage = pathname === '/new-home';

  return (
    <div className='flex min-h-screen flex-col'>
      {!isHomePage && !isNewHomePage && <Navbar />}
      <DailyRewardModal />
      <main
        className={`relative z-10 flex-1 overflow-y-auto ${!isHomePage && !isNewHomePage ? 'pt-14' : ''}`}
      >
        {children}
      </main>
    </div>
  );
}

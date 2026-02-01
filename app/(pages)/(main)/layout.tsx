import { SubscriptionGuard } from '@/components/auth/SubscriptionGuard';
import { DailyRewardModal } from '@/components/engagement/DailyRewardModal';
import Navbar from '@/components/layout/Navbar';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className='flex min-h-screen flex-col'>
      <Navbar />
      <DailyRewardModal />
      <main className='relative z-10 flex-1 overflow-y-auto pt-14'>
        <SubscriptionGuard>{children}</SubscriptionGuard>
      </main>
    </div>
  );
}

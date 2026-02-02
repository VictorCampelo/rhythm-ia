import { SubscriptionGuard } from '@/components/auth/SubscriptionGuard';
import { DailyRewardModal } from '@/components/engagement/DailyRewardModal';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className='flex min-h-screen flex-col'>
      <DailyRewardModal />
      <main className='relative z-10 flex-1 overflow-y-auto'>
        <SubscriptionGuard>{children}</SubscriptionGuard>
      </main>
    </div>
  );
}

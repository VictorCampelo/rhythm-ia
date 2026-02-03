import { SubscriptionGuard } from '@/components/auth/SubscriptionGuard';
import { DailyRewardModal } from '@/components/engagement/DailyRewardModal';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <DailyRewardModal />
      <SubscriptionGuard>{children}</SubscriptionGuard>
    </>
  );
}

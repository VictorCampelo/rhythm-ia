import { SubscriptionGuard } from '@/components/auth/SubscriptionGuard';
import { DailyRewardModal } from '@/components/engagement/DailyRewardModal';
import Navbar from '../../components/layout/Navbar';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      <DailyRewardModal />
      <SubscriptionGuard>{children}</SubscriptionGuard>
    </>
  );
}

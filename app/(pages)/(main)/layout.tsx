import { SubscriptionGuard } from '@/components/auth/SubscriptionGuard';
import { DailyRewardModal } from '@/components/engagement/DailyRewardModal';
import { GameAccessProvider } from '@/contexts/GameAccessContext';
import Navbar from '../../components/layout/Navbar';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <GameAccessProvider>
      <Navbar />
      <DailyRewardModal />
      <SubscriptionGuard>{children}</SubscriptionGuard>
    </GameAccessProvider>
  );
}

import GameLayoutWrapper from '@/components/layout/GameLayoutWrapper';
import { GameAccessProvider } from '@/contexts/GameAccessContext';

export default function GameLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <GameAccessProvider>
      <GameLayoutWrapper>
        <div
          className='flex flex-col overflow-hidden min-h-[100dvh] h-[100dvh] max-h-[100dvh]'
          style={{
            height: '100dvh',
            minHeight: '100dvh',
            maxHeight: '100dvh',
            paddingBottom: 'env(safe-area-inset-bottom, 0px)',
            paddingLeft: 'env(safe-area-inset-left, 0px)',
            paddingRight: 'env(safe-area-inset-right, 0px)',
          }}
        >
          <main
            className='flex-1 min-h-0 overflow-hidden relative'
            style={{
              flex: '1 1 0%',
              minHeight: 0,
              height: `calc(100dvh)`,
              maxHeight: `calc(100dvh)`,
            }}
          >
            {children}
          </main>
        </div>
      </GameLayoutWrapper>
    </GameAccessProvider>
  );
}

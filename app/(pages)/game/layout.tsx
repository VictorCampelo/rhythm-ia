import GameLayoutWrapper from '@/components/layout/GameLayoutWrapper';
import Navbar from '@/components/layout/Navbar';

export default function GameLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <GameLayoutWrapper>
      <div
        className='flex h-[100dvh] max-h-[100dvh] flex-col overflow-hidden'
        style={{
          height: '100dvh',
          maxHeight: '100dvh',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <div className='shrink-0 flex-none'>
          <Navbar />
        </div>
        <main
          className='flex-1 min-h-0 max-h-full overflow-hidden pt-14'
          style={{
            flex: '1 1 0%',
            minHeight: '0',
            maxHeight: '100%',
            overflow: 'hidden',
          }}
        >
          {children}
        </main>
      </div>
    </GameLayoutWrapper>
  );
}

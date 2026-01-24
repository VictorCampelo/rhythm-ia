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
          paddingTop: '3.5rem',
        }}
      >
        <div className='shrink-0 flex-none'>
          <Navbar />
        </div>
        <main
          className='flex-1 min-h-0 max-h-full overflow-hidden'
          style={{
            flex: '1 1 0%',
            minHeight: 'calc(100dvh - 56px)',
            maxHeight: 'calc(100dvh - 56px)',
            height: 'calc(100dvh - 56px)',
            overflow: 'hidden',
          }}
        >
          {children}
        </main>
      </div>
    </GameLayoutWrapper>
  );
}

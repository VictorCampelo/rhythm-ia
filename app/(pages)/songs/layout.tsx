'use client';


export default function SongsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className='flex h-screen flex-col'>
      <main className='relative z-10 flex-1 overflow-hidden pt-14'>
        {children}
      </main>
    </div>
  );
}

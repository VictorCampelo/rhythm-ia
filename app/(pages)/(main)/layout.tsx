import Navbar from '@/components/layout/Navbar';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className='flex min-h-screen flex-col'>
      <Navbar />
      <main className='relative z-10 flex-1 overflow-y-auto'>{children}</main>
    </div>
  );
}
